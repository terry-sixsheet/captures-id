/**
 * Promotions on the server (Krit, 17 Nov 2026): save the event team's list, pick what each guest sees, count views and taps.
 * The rules themselves live in src/data/promotions.ts (shared with the admin preview).
 */
import type { Prisma } from '@prisma/client';
import { db } from './db';
import { allowedImageUrl } from './storage';
import { formOf, type Answers } from '@/data/form';
import { MAX_PROMOS, dayEnd, dayStart, pickFor, shownStatus, taggedUrl, targetable, toDay, validPromoUrl, type GuestPromo, type PromoAudience, type PromoInput } from '@/data/promotions';
import type { JourneyConfig } from '@/lib/state';

type Row = Awaited<ReturnType<typeof db.promotion.findMany>>[number];
const VIEW_GAP_MS = 30 * 60 * 1000; // one view per guest per promotion per 30 minutes

const liveList = (eventId: string) => db.promotion.findMany({ where: { eventId, status: 'live' }, orderBy: { sortOrder: 'asc' } });

/** What one guest sees in the Profile tab — nothing without brand_marketing consent. */
export async function promosForGuest(eventId: string, slug: string, answers: Answers, marketing: boolean): Promise<GuestPromo[]> {
  if (!marketing) return [];
  return pickFor(await liveList(eventId), answers).map((p) => ({
    id: p.id, placement: p.placement === 'featured' ? 'featured' : 'card', title: p.titleTh, titleEn: p.titleEn, line: p.lineTh, lineEn: p.lineEn,
    label: p.labelTh, labelEn: p.labelEn, image: p.image, url: taggedUrl(p.url, slug, p.id),
  }));
}

/** Record views or a tap — only for promotions this guest is really shown right now. */
export async function recordHits(participationId: string, eventId: string, answers: Answers, marketing: boolean, ids: string[], kind: 'view' | 'tap') {
  if (!marketing) return 0;
  const shown = new Set(pickFor(await liveList(eventId), answers).map((p) => p.id));
  let n = 0;
  for (const id of new Set(ids)) {
    if (!shown.has(id)) continue;
    if (kind === 'view') {
      const recent = await db.promotionHit.findFirst({ where: { promotionId: id, participationId, kind: 'view', at: { gt: new Date(Date.now() - VIEW_GAP_MS) } } });
      if (recent) continue;
    }
    await db.promotionHit.create({ data: { promotionId: id, participationId, kind } });
    n++;
  }
  return n;
}

/** Check and clean the list the editor sends; returns the rows to keep or an error in plain words. */
export function cleanPromos(list: PromoInput[], journey: JourneyConfig): { rows: (Omit<PromoInput, 'start' | 'end'> & { startAt: Date | null; endAt: Date | null })[] } | { error: string } {
  if (!Array.isArray(list)) return { error: 'promotions' };
  if (list.length > MAX_PROMOS) return { error: `At most ${MAX_PROMOS} promotions` };
  const qs = targetable(formOf(journey));
  const rows = [];
  for (const raw of list) {
    const s = (v: unknown, max: number) => String(v ?? '').trim().slice(0, max);
    const name = s(raw.titleTh, 60) || s(raw.titleEn, 60) || 'a promotion';
    const titleTh = s(raw.titleTh, 60);
    if (!titleTh) return { error: 'Every promotion needs a Thai title' };
    if (String(raw.titleTh ?? '').trim().length > 60 || String(raw.titleEn ?? '').trim().length > 60) return { error: `Title: 60 characters max (${name})` };
    if (String(raw.lineTh ?? '').trim().length > 120 || String(raw.lineEn ?? '').trim().length > 120) return { error: `Line: 120 characters max (${name})` };
    if (String(raw.labelTh ?? '').trim().length > 40 || String(raw.labelEn ?? '').trim().length > 40) return { error: `Small label: 40 characters max (${name})` };
    const url = s(raw.url, 500);
    if (!validPromoUrl(url)) return { error: `Link must start with https:// (${name})` };
    const image = s(raw.image, 200);
    if (!allowedImageUrl(image)) return { error: `Picture (${name})` };
    if (raw.placement !== 'featured' && raw.placement !== 'card') return { error: 'placement' };
    if (!['draft', 'live', 'paused'].includes(raw.status)) return { error: 'status' };
    const audience: PromoAudience = {};
    for (const [qid, keys] of Object.entries(raw.audience ?? {})) {
      const q = qs.find((x) => x.id === qid);
      if (!q || !Array.isArray(keys)) return { error: `Who sees it: unknown question (${name})` };
      const ok = keys.filter((k) => q.options.some((o) => o.key === k));
      if (ok.length !== keys.length) return { error: `Who sees it: unknown answer (${name})` };
      if (ok.length) audience[qid] = Array.from(new Set(ok));
    }
    const day = (d: unknown) => (d === '' || d == null ? '' : /^\d{4}-\d{2}-\d{2}$/.test(String(d)) && !Number.isNaN(Date.parse(String(d))) ? String(d) : null);
    const start = day(raw.start), end = day(raw.end);
    if (start === null || end === null) return { error: `Dates (${name})` };
    if (start && end && end < start) return { error: `The end date is before the start (${name})` };
    rows.push({ id: s(raw.id, 40), titleTh, titleEn: s(raw.titleEn, 60), lineTh: s(raw.lineTh, 120), lineEn: s(raw.lineEn, 120), labelTh: s(raw.labelTh, 40), labelEn: s(raw.labelEn, 40),
      image, url, placement: raw.placement, audience, status: raw.status, startAt: dayStart(start), endAt: dayEnd(end) });
  }
  return { rows };
}

/** Save the whole list (order = priority): existing ones updated, new ones created, missing ones deleted (with their counts). */
export async function savePromos(eventId: string, rows: Exclude<ReturnType<typeof cleanPromos>, { error: string }>['rows']) {
  const mine = new Set((await db.promotion.findMany({ where: { eventId }, select: { id: true } })).map((p) => p.id));
  const known = rows.filter((r) => !mine.has(r.id) && r.id).map((r) => r.id);
  if (known.length && (await db.promotion.count({ where: { id: { in: known } } }))) return 'promotion'; // an id of another event's promotion
  await db.$transaction(async (tx) => {
    await tx.promotion.deleteMany({ where: { eventId, id: { notIn: rows.filter((r) => mine.has(r.id)).map((r) => r.id) } } });
    for (const [i, r] of rows.entries()) {
      const { id, ...data } = r;
      const d = { ...data, audience: data.audience as Prisma.InputJsonValue, sortOrder: i };
      if (mine.has(id)) await tx.promotion.update({ where: { id }, data: d });
      else await tx.promotion.create({ data: { ...d, eventId } });
    }
  });
  return '';
}

/** Views, taps and unique guests per promotion. */
async function hitStats(ids: string[]) {
  const total = await db.promotionHit.groupBy({ by: ['promotionId', 'kind'], where: { promotionId: { in: ids } }, _count: { _all: true } });
  const uniq = await db.promotionHit.groupBy({ by: ['promotionId', 'kind', 'participationId'], where: { promotionId: { in: ids } } });
  const get = (id: string, kind: string) => total.find((t) => t.promotionId === id && t.kind === kind)?._count._all ?? 0;
  const people = (id: string, kind: string) => uniq.filter((u) => u.promotionId === id && u.kind === kind).length;
  return (id: string) => ({ views: get(id, 'view'), taps: get(id, 'tap'), viewers: people(id, 'view'), tappers: people(id, 'tap') });
}

export const promoInput = (p: Row): PromoInput => ({
  id: p.id, titleTh: p.titleTh, titleEn: p.titleEn, lineTh: p.lineTh, lineEn: p.lineEn, labelTh: p.labelTh, labelEn: p.labelEn, image: p.image, url: p.url,
  placement: p.placement === 'featured' ? 'featured' : 'card', audience: (p.audience ?? {}) as PromoAudience, status: (['draft', 'live', 'paused'].includes(p.status) ? p.status : 'draft') as PromoInput['status'],
  start: toDay(p.startAt), end: toDay(p.endAt),
});

/** Set up → Promotions: the list with its numbers, the questions it can target, and the answers of guests who agreed to marketing (no names) for the live "matches N guests" count. */
export async function promoAdmin(slug: string) {
  const event = await db.event.findUnique({ where: { slug } });
  if (!event) return null;
  const list = await db.promotion.findMany({ where: { eventId: event.id }, orderBy: { sortOrder: 'asc' } });
  const stats = await hitStats(list.map((p) => p.id));
  const qs = targetable(formOf(event.journey as JourneyConfig));
  const consenting = await db.eventParticipation.findMany({ where: { eventId: event.id, consents: { some: { kind: 'brand_marketing', given: true } } }, select: { answers: true } });
  const pool = consenting.map((p) => Object.fromEntries(qs.map((q) => [q.id, ((p.answers ?? {}) as Answers)[q.id] ?? ''])) as Answers);
  const registered = await db.eventParticipation.count({ where: { eventId: event.id } });
  return {
    promos: list.map((p) => ({ ...promoInput(p), shown: shownStatus(p), ...stats(p.id) })),
    questions: qs, pool, registered, consenting: consenting.length, mktVersion: event.mktVersion,
  };
}

/** Reports + export: one row per promotion. */
export async function promoReport(eventId: string) {
  const list = await db.promotion.findMany({ where: { eventId }, orderBy: { sortOrder: 'asc' } });
  const stats = await hitStats(list.map((p) => p.id));
  return list.map((p) => ({ id: p.id, title: p.titleEn || p.titleTh, placement: p.placement, status: shownStatus(p), ...stats(p.id) }));
}
