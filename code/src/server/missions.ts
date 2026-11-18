/**
 * Play missions on the server (Krit, 18 Nov 2026): save the event team's list, sign the printed QR of each result, let a guest claim one.
 * The QR is a link: <origin>/e/<slug>/missions/claim?c=<token>. The token names the event, mission, result and the mission's QR version,
 * signed with PLAY_QR_SECRET — it carries no personal data and cannot be made up. Reset QR (version + 1) stops older prints.
 */
import { createHmac, timingSafeEqual } from 'crypto';
import { db } from './db';
import { allowedImageUrl } from './storage';
import { playQrSecret } from './qrsecret';
import { MAX_MISSIONS, MAX_RESULTS, type GuestMission, type MissionInput } from '@/data/missions';

type Token = { e: string; m: string; r: string; v: number };
const sig = (body: string) => createHmac('sha256', playQrSecret()).update(`mission:${body}`).digest('base64url').slice(0, 22);

export function signMissionQr(t: Token) {
  const body = Buffer.from(JSON.stringify(t)).toString('base64url');
  return `${body}.${sig(body)}`;
}
export function verifyMissionQr(token: string): Token | null {
  const [body, s] = String(token ?? '').split('.');
  if (!body || !s || s.length !== 22) return null;
  const want = sig(body);
  if (!timingSafeEqual(Buffer.from(want), Buffer.from(s))) return null;
  try {
    const t = JSON.parse(Buffer.from(body, 'base64url').toString()) as Token;
    return t && typeof t.e === 'string' && typeof t.m === 'string' && typeof t.r === 'string' && Number.isInteger(t.v) ? t : null;
  } catch { return null; }
}
export const claimUrl = (origin: string, slug: string, token: string) => `${origin}/e/${slug}/missions/claim?c=${token}`;

const short = (d: Date) => d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Bangkok' });

/** The missions guests see (switched on), with this guest's results. */
export async function missionsFor(slugs: string[], participationIds: string[]): Promise<Record<string, GuestMission[]>> {
  const list = await db.playMission.findMany({ where: { event: { slug: { in: slugs } }, on: true }, include: { results: { orderBy: { sortOrder: 'asc' } }, event: { select: { slug: true } } }, orderBy: { sortOrder: 'asc' } });
  const claims = participationIds.length ? await db.missionClaim.findMany({ where: { participationId: { in: participationIds } } }) : [];
  const out: Record<string, GuestMission[]> = {};
  for (const m of list) {
    const c = claims.find((x) => x.missionId === m.id);
    (out[m.event.slug] ??= []).push({
      id: m.id, name: m.nameTh, nameEn: m.nameEn, how: m.howTh, howEn: m.howEn, where: m.whereTh, whereEn: m.whereEn, image: m.image,
      results: m.results.map((r) => ({ id: r.id, label: r.labelTh, labelEn: r.labelEn, points: r.points })),
      claimed: c ? { resultId: c.resultId, points: c.points, at: short(c.at) } : null,
    });
  }
  return out;
}

export type ClaimOutcome = { ok: true; already: boolean; missionId: string; resultId: string; points: number } | { ok: false; error: string };

/** A guest scanned a result QR. The first claim per mission counts and earns its points; later scans change nothing. */
export async function claimMission(participationId: string, slug: string, token: string, earn: (pid: string, source: string, points: number, icon: string, th: string, en: string) => Promise<boolean>): Promise<ClaimOutcome> {
  let t: Token | null = null;
  try { t = verifyMissionQr(token); } catch { return { ok: false, error: 'qr' }; }
  if (!t || t.e !== slug) return { ok: false, error: 'qr' }; // not a QR of this event
  const m = await db.playMission.findUnique({ where: { id: t.m }, include: { event: true, results: true } });
  if (!m || m.event.slug !== slug) return { ok: false, error: 'qr' };
  if (!m.on) return { ok: false, error: 'off' };
  if (m.qrVersion !== t.v) return { ok: false, error: 'old' }; // printed before the team reset this mission's QR codes
  const r = m.results.find((x) => x.id === t!.r);
  if (!r) return { ok: false, error: 'old' };
  const prev = await db.missionClaim.findUnique({ where: { missionId_participationId: { missionId: m.id, participationId } } });
  if (prev) return { ok: true, already: true, missionId: m.id, resultId: prev.resultId, points: prev.points };
  try {
    await db.missionClaim.create({ data: { missionId: m.id, resultId: r.id, participationId, points: r.points } });
  } catch { // two scans at the same moment: the other one won
    const won = await db.missionClaim.findUnique({ where: { missionId_participationId: { missionId: m.id, participationId } } });
    if (won) return { ok: true, already: true, missionId: m.id, resultId: won.resultId, points: won.points };
    throw new Error('claim');
  }
  if (r.points > 0) await earn(participationId, `mission:${m.id}`, r.points, 'flag', `ภารกิจ ${m.nameTh} · ${r.labelTh}`, `Mission ${m.nameEn || m.nameTh} · ${r.labelEn || r.labelTh}`);
  return { ok: true, already: false, missionId: m.id, resultId: r.id, points: r.points };
}

/** Check and save the whole list (order = the order guests see). Results that guests already claimed cannot be removed. */
export async function saveMissions(eventId: string, raw: MissionInput[]): Promise<string> {
  if (!Array.isArray(raw)) return 'missions';
  if (raw.length > MAX_MISSIONS) return `At most ${MAX_MISSIONS} missions`;
  const s = (v: unknown, max: number) => String(v ?? '').trim().slice(0, max);
  const existing = await db.playMission.findMany({ where: { eventId }, include: { results: { include: { _count: { select: { claims: true } } } }, _count: { select: { claims: true } } } });
  const mine = new Map(existing.map((m) => [m.id, m]));
  const keepIds = new Set(raw.map((m) => m.id).filter((id) => mine.has(id)));
  for (const m of existing) if (!keepIds.has(m.id) && m._count.claims) return `${m.nameTh}: guests already have results — switch it off instead of removing it`;
  type CleanResult = { id: string; labelTh: string; labelEn: string; points: number };
  const clean: (Omit<MissionInput, 'results'> & { results: CleanResult[] })[] = [];
  for (const m of raw) {
    const name = s(m.nameTh, 60);
    if (!name) return 'Every mission needs a Thai name';
    if (String(m.nameTh).trim().length > 60 || String(m.nameEn ?? '').trim().length > 60) return `Name: 60 characters max (${name})`;
    if (String(m.howTh ?? '').trim().length > 300 || String(m.howEn ?? '').trim().length > 300) return `How to play: 300 characters max (${name})`;
    if (String(m.whereTh ?? '').trim().length > 80 || String(m.whereEn ?? '').trim().length > 80) return `Where: 80 characters max (${name})`;
    if (!allowedImageUrl(s(m.image, 200))) return `Picture (${name})`;
    if (m.id && !mine.has(m.id) && (await db.playMission.findUnique({ where: { id: m.id } }))) return 'mission'; // another event's mission
    if (!Array.isArray(m.results) || m.results.length < 1) return `${name}: add at least one result`;
    if (m.results.length > MAX_RESULTS) return `${name}: at most ${MAX_RESULTS} results`;
    const old = mine.get(m.id);
    const resIds = new Set(m.results.map((r) => r.id));
    for (const r of old?.results ?? []) if (!resIds.has(r.id) && r._count.claims) return `${name} · ${r.labelTh}: guests already have this result — it cannot be removed`;
    const results: CleanResult[] = [];
    for (const r of m.results) {
      const label = s(r.labelTh, 40);
      if (!label) return `${name}: every result needs a Thai name`;
      if (String(r.labelTh).trim().length > 40 || String(r.labelEn ?? '').trim().length > 40) return `${name}: result names 40 characters max`;
      if (!Number.isInteger(r.points) || r.points < 0 || r.points > 10_000) return `${name} · ${label}: points must be a whole number 0–10000`;
      if (r.id && !old?.results.some((x) => x.id === r.id) && (await db.missionResult.findUnique({ where: { id: r.id } }))) return 'result';
      results.push({ id: old?.results.some((x) => x.id === r.id) ? r.id : '', labelTh: label, labelEn: s(r.labelEn, 40), points: r.points });
    }
    clean.push({ id: mine.has(m.id) ? m.id : '', nameTh: name, nameEn: s(m.nameEn, 60), howTh: s(m.howTh, 300), howEn: s(m.howEn, 300), whereTh: s(m.whereTh, 80), whereEn: s(m.whereEn, 80), image: s(m.image, 200), on: m.on !== false, results });
  }
  await db.$transaction(async (tx) => {
    await tx.playMission.deleteMany({ where: { eventId, id: { notIn: clean.filter((m) => m.id).map((m) => m.id) } } });
    for (const [i, m] of clean.entries()) {
      const { id, results, ...data } = m;
      const mid = id ? (await tx.playMission.update({ where: { id }, data: { ...data, sortOrder: i } })).id : (await tx.playMission.create({ data: { ...data, eventId, sortOrder: i } })).id;
      await tx.missionResult.deleteMany({ where: { missionId: mid, id: { notIn: results.filter((r) => r.id).map((r) => r.id) } } });
      for (const [k, r] of results.entries()) {
        const d = { labelTh: r.labelTh, labelEn: r.labelEn, points: r.points, sortOrder: k };
        if (r.id) await tx.missionResult.update({ where: { id: r.id }, data: d });
        else await tx.missionResult.create({ data: { ...d, missionId: mid } });
      }
    }
  });
  return '';
}

/** Set up → Play missions: the list, numbers per result, and the QR link of every result (staff only — the links are the prints). */
export async function missionAdmin(slug: string, origin: string) {
  const event = await db.event.findUnique({ where: { slug } });
  if (!event) return null;
  const list = await db.playMission.findMany({ where: { eventId: event.id }, orderBy: { sortOrder: 'asc' }, include: { results: { orderBy: { sortOrder: 'asc' }, include: { _count: { select: { claims: true } } } }, _count: { select: { claims: true } } } });
  const given = await db.missionClaim.aggregate({ where: { mission: { eventId: event.id } }, _sum: { points: true } });
  const registered = await db.eventParticipation.count({ where: { eventId: event.id } });
  return {
    registered, pointsGiven: given._sum.points ?? 0,
    missions: list.map((m) => ({
      id: m.id, nameTh: m.nameTh, nameEn: m.nameEn, howTh: m.howTh, howEn: m.howEn, whereTh: m.whereTh, whereEn: m.whereEn, image: m.image, on: m.on,
      qrVersion: m.qrVersion, players: m._count.claims,
      results: m.results.map((r) => ({ id: r.id, labelTh: r.labelTh, labelEn: r.labelEn, points: r.points, claims: r._count.claims, url: claimUrl(origin, slug, signMissionQr({ e: slug, m: m.id, r: r.id, v: m.qrVersion })) })),
    })),
  };
}

/** Reports: players and results per mission. */
export async function missionReport(eventId: string) {
  const list = await db.playMission.findMany({ where: { eventId }, orderBy: { sortOrder: 'asc' }, include: { results: { orderBy: { sortOrder: 'asc' }, include: { _count: { select: { claims: true } } } }, _count: { select: { claims: true } } } });
  return list.map((m) => ({ id: m.id, name: m.nameEn || m.nameTh, on: m.on, players: m._count.claims, results: m.results.map((r) => ({ label: r.labelEn || r.labelTh, points: r.points, n: r._count.claims })) }));
}
