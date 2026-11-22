/** Builds the guest's state (the DemoState shape every page reads) from the database. */
import { phase2On } from './phase';
import { EMPTY, type Coupon, type DemoState, type EventPublic, type JourneyConfig, type PointRule } from '@/lib/state';
import { db } from './db';
import { promosForGuest } from './promotions';
import { missionsFor } from './missions';
import { boothCloudMode, syncGuest } from './boothcloud';
import type { Answers } from '@/data/form';
import { canOpen, currentStaff } from './staff';
import { ticketPhone } from './session';
const KIND_ORDER = ['photo', 'gif', 'ai', 'video']; // how a guest's booth files are listed

const TH_MONTHS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
const pad = (n: number) => String(n).padStart(2, '0');
export const thaiDate = (d: Date) => `${d.getDate()} ${TH_MONTHS[d.getMonth()]} ${d.getFullYear() + 543}`;
export const hm = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
/** 0812344821 → 081-234-4821 */
export const fmtPhone = (digits: string) => (digits.length === 10 ? `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}` : digits);
export const fmtScore = (n: number) => n.toLocaleString('en-US');
export const fmtTime = (s: number) => `${Math.floor(s / 60)}:${pad(s % 60)}`;

/** The event whose stages the guest screens show (the sample journey). */
export const MAIN_EVENT = 'nike-move-bkk';

type Prefs = Record<string, unknown>;

export async function couponsByEvent(visible: (e: { slug: string; isPublic: boolean; status: string; linkKey: string | null }) => boolean = () => true): Promise<{ coupons: Record<string, Coupon[]>; pointRules: Record<string, PointRule[]>; journey: Record<string, JourneyConfig>; events: EventPublic[] }> {
  const all = await db.event.findMany({ include: { coupons: { orderBy: { sortOrder: 'asc' }, include: { _count: { select: { codes: true } } } }, pointRules: { orderBy: { stage: 'asc' } } }, orderBy: { dateEn: 'asc' } });
  const coupons: Record<string, Coupon[]> = {};
  const pointRules: Record<string, PointRule[]> = {};
  const journey: Record<string, JourneyConfig> = {};
  const events = all.filter(visible);
  const list: EventPublic[] = [];
  for (const e of events) {
    journey[e.slug] = (e.journey ?? {}) as JourneyConfig;
    list.push({ slug: e.slug, name: e.name, brand: e.brand, date: e.dateTh, dateEn: e.dateEn, place: e.placeTh, placeEn: e.placeEn, status: e.status as EventPublic['status'], public: e.isPublic, look: e.look as EventPublic['look'], passName: e.passName, shareVer: e.shareVersion, mktVer: e.mktVersion, retention: e.retentionUntil ? e.retentionUntil.toISOString() : '' });
    coupons[e.slug] = e.coupons.map((c) => ({
      id: c.id, th: c.th, en: c.en, whereTh: c.whereTh, whereEn: c.whereEn, cost: c.cost, stock: c.stock,
      left: Math.max(0, c.stock - c.issuedBase - c._count.codes), perPerson: c.perPerson, on: c.on, icon: c.icon, prefix: c.prefix,
    }));
    pointRules[e.slug] = e.pointRules.map((r) => ({ stage: r.stage, points: r.points, limitKind: r.limitKind, cap: r.cap }));
  }
  return { coupons, pointRules, journey, events: list };
}

/** Best result per game for every guest at an event, excluding one member — nickname only, top 10. */
async function leaderboards(eventSlug: string, exceptMemberId: string | null) {
  const rows = await db.questAttempt.findMany({
    where: { stage: '05', type: { in: ['tap', 'reaction', 'memory'] }, participation: { event: { slug: eventSlug }, memberId: { not: exceptMemberId ?? '' } } },
    include: { participation: { include: { member: { select: { nickname: true } } } } },
  });
  const best: Record<string, Map<string, number>> = { tap: new Map(), reaction: new Map(), memory: new Map() };
  for (const r of rows) {
    const v = Number((r.result as { value?: number }).value ?? NaN);
    if (!Number.isFinite(v)) continue;
    const m = best[r.type];
    const name = r.participation.member.nickname;
    const cur = m.get(name);
    const better = r.type === 'tap' ? v > (cur ?? -Infinity) : v < (cur ?? Infinity);
    if (cur === undefined || better) m.set(name, v);
  }
  const sort = (k: string) => [...best[k].entries()].map(([name, score]) => ({ name, score }))
    .sort((a, b) => (k === 'tap' ? b.score - a.score : a.score - b.score)).slice(0, 10);
  return { tap: sort('tap'), reaction: sort('reaction'), memory: sort('memory') };
}

/**
 * Which events this browser gets (security review, 15 Nov 2026): listed (public) events that are not drafts, the events this guest joined,
 * the event opened by its own link (`also`, not a draft), and every event a signed-in team member may open. Drafts and private events
 * are never listed to strangers.
 */
export async function buildState(memberId: string | null, also = '', key = ''): Promise<DemoState> {
  const mineP = memberId ? await db.eventParticipation.findMany({ where: { memberId }, select: { id: true, event: { select: { slug: true } } } }) : [];
  const joinedSlugs = new Set(mineP.map((p) => p.event.slug));
  const staff = await currentStaff();
  const { coupons, pointRules, journey, events } = await couponsByEvent((e) => (e.isPublic && e.status !== 'draft') || joinedSlugs.has(e.slug) || (e.slug === also && e.status !== 'draft' && (e.isPublic || !e.linkKey || e.linkKey === key)) || (!!staff && canOpen(staff, e.slug)));
  const lb = await leaderboards(MAIN_EVENT, memberId);
  // a deep copy: the builder below fills the nested objects in place, and EMPTY must stay empty for the next request
  const missions = await missionsFor(events.map((e) => e.slug), mineP.map((p) => p.id)); // Play missions of the events this browser may see
  const base: DemoState = { ...structuredClone(EMPTY), coupons, pointRules, journey, events, phase2: phase2On(), missions, extra: { [`leaderboards:${MAIN_EVENT}`]: lb, boothCloud: boothCloudMode() } };
  if (!memberId) {
    // a number verified by SMS in the last 15 minutes with no CAPTURES ID yet: a reload goes back to "create your CAPTURES ID", not to the phone step
    const pending = await ticketPhone('sign_in');
    if (pending && !(await db.member.findUnique({ where: { phone: pending }, select: { id: true } }))) base.extra.signUpPhone = fmtPhone(pending);
    return base;
  }
  const boothQrs = await syncGuest(memberId); // Captures Booth: pull finished rounds first (their photos show below), then one open session per linked event
  const m = await db.member.findUnique({
    where: { id: memberId },
    include: {
      participations: {
        include: {
          event: true, consents: true, attempts: { orderBy: { at: 'asc' } }, points: { orderBy: { at: 'desc' } },
          redemptions: { include: { coupon: true, code: true }, orderBy: { at: 'asc' } },
          sessions: { where: { status: 'done' }, orderBy: { doneAt: 'asc' }, include: { media: true } },
        },
      },
    },
  });
  if (!m) return base;

  const s: DemoState = { ...base, signedIn: true, member: { nickname: m.nickname, phone: fmtPhone(m.phone), email: m.email, birthYear: m.birthYear, gender: m.gender as DemoState['member']['gender'], memberCode: m.memberCode } };
  const extra: Record<string, unknown> = { ...base.extra };
  const idGallery: Record<string, boolean> = {};

  for (const p of m.participations) {
    const slug = p.event.slug;
    const prefs = (p.prefs ?? {}) as Prefs;
    const consent = (kind: string) => p.consents.find((c) => c.kind === kind)?.given ?? false;
    s.joined[slug] = { passNo: p.passNo, joinedAt: thaiDate(p.joinedAt), shareWithBrand: consent('share_with_brand'), marketing: consent('brand_marketing'), passToken: p.passToken };
    const earned = p.points.reduce((a, e) => a + e.points, 0);
    const spent = p.redemptions.reduce((a, r) => a + r.pointsSpent, 0);
    s.points[slug] = earned - spent;
    s.history.push(...p.points.map((e) => ({ icon: e.icon, what: e.what, whatEn: e.whatEn, at: hm(e.at), points: e.points, slug })));
    s.redemptions.push(...p.redemptions.map((r) => ({ couponId: r.couponId, code: r.code.code, at: hm(r.at), used: r.code.status === 'used', slug, th: r.coupon.th, en: r.coupon.en, cost: r.pointsSpent })));
    extra[`reg:${slug}`] = p.answers;
    extra[`frame:${slug}`] = prefs.frame ?? ''; // '' = no frame picked yet (the QR shows only after a pick)
    extra[`line:${slug}`] = prefs.line ?? true;
    extra[`actions:${slug}`] = Object.keys((prefs.actions as Record<string, string> | undefined) ?? {}); // the action links this guest opened
    s.promos[slug] = await promosForGuest(p.eventId, slug, p.answers as Answers, consent('brand_marketing'));
    extra[`boothSessions:${slug}`] = p.sessions.length;
    extra[`boothQr:${slug}`] = boothQrs[p.id] ?? null; // linked to the Captures Booth: event ID + customer ID + session ID for the booth QR
    // the photos this guest took, one entry per finished booth session (the files come from the booth API's media calls)
    const sessionPts = (sid: string) => p.points.find((e) => e.source === `booth:${sid}` || e.source === `claim:${sid}`)?.points ?? 0;
    extra[`shots:${slug}`] = p.sessions.map((x) => ({ at: hm(x.doneAt ?? x.startedAt), frame: x.frame, booth: x.boothCode, points: sessionPts(x.sessionId),
      media: [...x.media].sort((a, b) => KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind) || a.index - b.index).map((m) => ({ kind: m.kind, index: m.index, url: m.url })) }));
    extra[`profileDone:${slug}`] = p.attempts.some((a) => a.stage === '06');
    idGallery[slug] = consent('display');
    if (slug === 'trailhead-2026') extra.idTrailheadAnswers = p.answers;

    if (slug === MAIN_EVENT) {
      const play = p.attempts.find((a) => a.stage === '03');
      s.playDone = !!play;
      if (play) extra.playResult = play.result;
      s.quizAnswers = (prefs.quizAnswers as Record<number, string>) ?? {};
      extra.playGame = prefs.playGame ?? 'touch';
      s.captureStep = p.sessions.length ? 5 : 1;
      const capRule = pointRules[slug]?.find((r) => r.stage === '04');
      extra[`capAward:${slug}`] = capRule && (!capRule.cap || p.sessions.length <= capRule.cap) ? capRule.points : 0;
      const media = p.sessions.flatMap((x) => x.media);
      s.aiDone = media.some((x) => x.kind === 'ai'); // the booth sent an AI image
      s.liveGallery = {
        photo: (prefs.lgPhoto as number | null) ?? null,
        consent: consent('display'),
        sent: media.some((x) => x.liveGallery === 'sent' || x.liveGallery === 'approved' || x.liveGallery === 'hidden'), // hidden by staff = still sent, just not on screen
        onScreen: media.some((x) => x.liveGallery === 'approved'),
      };
      // games: best per type + plays / last
      const meta: Record<string, { plays: number; at: string; last?: string }> = {};
      const bestVal: Record<string, number> = {};
      for (const a of p.attempts.filter((x) => x.stage === '05')) {
        const r = a.result as { display?: string; value?: number };
        const cur = meta[a.type] ?? { plays: 0, at: '' };
        meta[a.type] = { plays: cur.plays + 1, at: hm(a.at), last: r.display ?? cur.last };
        if (typeof r.value === 'number') {
          const b = bestVal[a.type];
          const better = a.type === 'tap' ? r.value > (b ?? -Infinity) : r.value < (b ?? Infinity);
          if (b === undefined || better) bestVal[a.type] = r.value;
        }
      }
      if (bestVal.tap !== undefined) s.games.tap = fmtScore(bestVal.tap);
      if (bestVal.reaction !== undefined) s.games.reaction = `${bestVal.reaction} ms`;
      if (bestVal.memory !== undefined) s.games.memory = fmtTime(bestVal.memory);
      extra.gameMeta = meta;
      extra.idClaimDone = p.points.some((e) => e.source.startsWith('claim:'));
    }
  }
  s.history.sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0));
  extra.idLiveGallery = idGallery;
  s.extra = extra;
  return s;
}
