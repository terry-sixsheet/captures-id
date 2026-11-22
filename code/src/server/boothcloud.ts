/**
 * Captures Booth (cloud) — the booth company's own system (Krit, 20 Nov 2026; their API spec is still being agreed).
 *   1. Capture setup (J4): the event team types the Captures Booth event ID (Event.journey.boothEvent).
 *   2. We issue one session ID per booth round for each guest (BoothQr) — the QR carries event ID + customer ID + session ID.
 *   3. After the shoot we pull the result from the Captures Booth by session ID; it becomes a normal BoothSession (photos + points once).
 *   4. Then the guest gets a fresh session ID (a new QR) for the next round.
 *
 * BOOTH_CLOUD=mock — a pretend Captures Booth inside this app (data: data/booth-events.ts; "the booth took photos" =
 *                    POST /api/mock-booth-cloud/shoot with the QR text, or the Demo button on the Captures booth tab).
 * BOOTH_CLOUD=live — over HTTP to BOOTH_CLOUD_URL with BOOTH_CLOUD_KEY, using the draft partner API we proposed:
 *                      GET {url}/v1/events/{id}                       → { id, name, frames: [{ key, label }], kiosks: [{ code, online }] }
 *                      GET {url}/v1/sessions/{sessionId}?event={id}   → { status: waiting | done, kioskCode, frame, at, media: [{ kind, index, url }] }
 *                    The same app serves a copy of that API at /api/mock-booth-cloud (DEMO_TOOLS=on), so "live" can be tried locally:
 *                    BOOTH_CLOUD_URL=http://localhost:3100/api/mock-booth-cloud. Paths change once the real spec is agreed.
 * unset / off      — QR sessions are still issued, nothing is pulled.
 */
import type { BoothQr, Prisma } from '@prisma/client';
import { db } from './db';
import { token } from './session';
import { addMedia, done } from './booth';
import { BOOTH_EVENTS, cleanBoothEventId } from '../data/booth-events';
import { parseBoothQr, type BoothQrParts } from '../lib/booth-qr';

export type CloudMedia = { kind: 'photo' | 'gif' | 'video'; index: number; url: string };
export type CloudDone = { status: 'done'; kioskCode: string; frame: string; at: string; media: CloudMedia[] };
export type CloudResult = { status: 'waiting' } | CloudDone | { status: 'error'; error: string };
export type CloudEvent = { id: string; name: string; frames: { key: string; label: string }[]; kiosks: { code: string; online: boolean }[] };

export type BoothCloudMode = 'mock' | 'live' | 'off';
export function boothCloudMode(): BoothCloudMode {
  const m = (process.env.BOOTH_CLOUD ?? '').trim().toLowerCase();
  return m === 'mock' ? 'mock' : m === 'live' ? 'live' : 'off';
}
/** The pretend Captures Booth API routes answer only in local testing. */
export const mockApiOn = () => boothCloudMode() === 'mock' || process.env.DEMO_TOOLS === 'on';

const CHECK_EVERY_MS = 10_000; // a guest's page asks the Captures Booth at most this often per session
const STALE_MS = 7 * 24 * 3600 * 1000; // a session left from an old Captures Booth event ID is dropped after 7 days
const MAX_FILES = 20;
export const newSessionId = () => `cs_${token(15)}`; // 20 random characters — cannot be guessed

// ------------------------------------------------------------------ the pretend Captures Booth (also behind /api/mock-booth-cloud)

/** Mock: one Captures Booth event with its frames and kiosks (the first kiosk of each event is "online"). */
export function mockEvent(id: string): CloudEvent | null {
  const e = BOOTH_EVENTS.find((b) => b.id === id);
  if (!e) return null;
  return { id: e.id, name: e.name, frames: e.frames.map((f) => ({ key: f.key, label: f.labelEn })), kiosks: (e.kiosks ?? []).map((code, i) => ({ code, online: i === 0 })) };
}
/** Mock: what the pretend Captures Booth knows about one session. */
export async function mockSession(sessionId: string, eventId?: string): Promise<CloudResult | null> {
  const q = await db.boothQr.findUnique({ where: { sessionId } });
  if (!q || (eventId && q.cloudEventId !== eventId)) return null;
  const r = q.mockResult as CloudResult | null;
  return r && r.status === 'done' ? r : { status: 'waiting' };
}

// ------------------------------------------------------------------ the real one, over HTTP (draft paths)

async function http<T>(path: string): Promise<{ ok: true; data: T } | { ok: false; error: string; status?: number }> {
  const base = (process.env.BOOTH_CLOUD_URL ?? '').replace(/\/+$/, '');
  if (!/^https?:\/\//.test(base)) return { ok: false, error: 'BOOTH_CLOUD_URL is not set' };
  try {
    const r = await fetch(base + path, { headers: { authorization: `Bearer ${process.env.BOOTH_CLOUD_KEY ?? ''}`, accept: 'application/json' }, cache: 'no-store', signal: AbortSignal.timeout(5000) });
    if (!r.ok) return { ok: false, error: `Captures Booth answered ${r.status}`, status: r.status };
    return { ok: true, data: (await r.json()) as T };
  } catch {
    return { ok: false, error: 'Captures Booth not reachable' };
  }
}

/** Keep only what we can use from an answer (kinds we know, sane numbers, at most 20 files). */
function cleanResult(x: unknown): CloudResult {
  const r = (x ?? {}) as Partial<CloudDone> & { status?: string };
  if (r.status !== 'done') return r.status === 'waiting' ? { status: 'waiting' } : { status: 'error', error: 'unexpected answer' };
  const media = (Array.isArray(r.media) ? r.media : []).filter((m): m is CloudMedia => !!m && ['photo', 'gif', 'video'].includes(m.kind) && Number.isInteger(m.index) && m.index >= 1 && m.index <= MAX_FILES)
    .slice(0, MAX_FILES).map((m) => ({ kind: m.kind, index: m.index, url: typeof m.url === 'string' ? m.url : '' }));
  return { status: 'done', kioskCode: String(r.kioskCode ?? ''), frame: String(r.frame ?? 'none'), at: String(r.at ?? ''), media };
}

/** Ask the Captures Booth what happened to one session. */
async function askCloud(q: BoothQr): Promise<CloudResult> {
  const mode = boothCloudMode();
  if (mode === 'mock') return (await mockSession(q.sessionId)) ?? { status: 'waiting' };
  if (mode === 'live') {
    const r = await http<unknown>(`/v1/sessions/${encodeURIComponent(q.sessionId)}?event=${encodeURIComponent(q.cloudEventId)}`);
    if (!r.ok) return r.status === 404 ? { status: 'waiting' } : { status: 'error', error: r.error }; // 404 = the booth has not seen it yet
    return cleanResult(r.data);
  }
  return { status: 'waiting' };
}

/** Capture setup: look up a Captures Booth event (name, frames, kiosks). null = not found there. */
export async function lookupBoothEvent(id: string): Promise<{ ok: true; event: CloudEvent | null } | { ok: false; error: string }> {
  const mode = boothCloudMode();
  if (mode === 'mock') return { ok: true, event: mockEvent(id) };
  if (mode === 'live') {
    const r = await http<CloudEvent>(`/v1/events/${encodeURIComponent(id)}`);
    if (!r.ok) return r.status === 404 ? { ok: true, event: null } : { ok: false, error: r.error };
    const e = r.data;
    return { ok: true, event: { id: String(e.id ?? id), name: String(e.name ?? ''), frames: Array.isArray(e.frames) ? e.frames.map((f) => ({ key: String(f.key), label: String(f.label) })) : [], kiosks: Array.isArray(e.kiosks) ? e.kiosks.map((k) => ({ code: String(k.code), online: !!k.online })) : [] } };
  }
  return { ok: false, error: 'BOOTH_CLOUD is off' };
}

// ------------------------------------------------------------------ pulling results

/** A finished result → a booth session with its files, the event's Captures points once (the same path as the booth API). Safe to repeat. */
async function ingest(q: BoothQr, r: CloudDone) {
  try {
    await db.boothSession.upsert({
      where: { sessionId: q.sessionId },
      create: { sessionId: q.sessionId, boothCode: (r.kioskCode || 'CAPTURES').slice(0, 40), eventId: q.eventId, participationId: q.participationId, frame: (r.frame || 'none').slice(0, 40) },
      update: {},
    });
  } catch (e) {
    if ((e as { code?: string }).code !== 'P2002') throw e; // two pulls at once: the other one made it
  }
  for (const m of r.media) await addMedia(q.sessionId, m.kind, m.index, m.url);
  await done(q.sessionId);
  await db.boothQr.update({ where: { id: q.id }, data: { status: 'done', doneAt: new Date(), checkedAt: new Date() } });
}

/** Pull one open session; true when its photos came in. `force` skips the 10-second limit (staff "Check now"). */
async function pull(q: BoothQr, force = false): Promise<boolean> {
  if (q.status !== 'open') return false;
  if (!force && q.checkedAt && Date.now() - q.checkedAt.getTime() < CHECK_EVERY_MS) return false;
  const r = await askCloud(q);
  if (r.status === 'done') { await ingest(q, r); return true; }
  await db.boothQr.update({ where: { id: q.id }, data: { checkedAt: new Date() } });
  return false;
}

/**
 * For a signed-in guest (the state builder calls this first): pull their open sessions, then make sure each event linked to the
 * Captures Booth has one open session for the next round. Returns the QR parts per participation.
 */
export async function syncGuest(memberId: string): Promise<Record<string, BoothQrParts>> {
  const ps = await db.eventParticipation.findMany({
    where: { memberId },
    select: { id: true, eventId: true, event: { select: { journey: true } }, boothQrs: { where: { status: 'open' }, orderBy: { issuedAt: 'desc' } } },
  });
  const out: Record<string, BoothQrParts> = {};
  for (const p of ps) {
    const linked = cleanBoothEventId(((p.event.journey ?? {}) as { boothEvent?: string }).boothEvent);
    let current: BoothQr | null = null;
    for (const q of p.boothQrs) {
      if (await pull(q)) continue; // photos came in — this round is finished
      if (q.cloudEventId === linked && !current) current = q;
      else if (q.cloudEventId !== linked && Date.now() - q.issuedAt.getTime() > STALE_MS) await db.boothQr.update({ where: { id: q.id }, data: { status: 'void' } });
      // an open session for an old ID stays a while: the guest may have shot before the ID changed
    }
    if (!linked) continue;
    if (!current) current = await db.boothQr.create({ data: { sessionId: newSessionId(), eventId: p.eventId, participationId: p.id, cloudEventId: linked } });
    out[p.id] = { boothEventId: linked, customerId: p.id, sessionId: current.sessionId };
  }
  return out;
}

/** Capture setup: where this event stands with the Captures Booth (and what the Captures Booth says about the linked event). */
export async function boothCloudStatus(slug: string) {
  const event = await db.event.findUnique({ where: { slug }, select: { id: true, journey: true } });
  if (!event) return null;
  const boothEventId = cleanBoothEventId(((event.journey ?? {}) as { boothEvent?: string }).boothEvent);
  const [open, doneN, last, look] = await Promise.all([
    db.boothQr.count({ where: { eventId: event.id, status: 'open' } }),
    db.boothQr.count({ where: { eventId: event.id, status: 'done' } }),
    db.boothQr.findFirst({ where: { eventId: event.id, checkedAt: { not: null } }, orderBy: { checkedAt: 'desc' }, select: { checkedAt: true } }),
    boothEventId ? lookupBoothEvent(boothEventId) : Promise.resolve(null),
  ]);
  return {
    mode: boothCloudMode(), boothEventId, open, done: doneN, lastChecked: last?.checkedAt?.toISOString() ?? null,
    cloudEvent: look?.ok ? look.event : null, // null + lookupError = could not ask; null alone = not found there
    lookupError: look && !look.ok ? look.error : null,
  };
}

/** Staff "Check the Captures Booth now": pull every open session of the event. */
export async function pullEvent(slug: string) {
  const event = await db.event.findUnique({ where: { slug }, select: { id: true } });
  if (!event) return null;
  const open = await db.boothQr.findMany({ where: { eventId: event.id, status: 'open' } });
  let pulled = 0;
  for (const q of open) if (await pull(q, true)) pulled += 1;
  return pulled;
}

/**
 * The pretend Captures Booth read this QR and finished a shoot (3 photos + 1 GIF) on the event's first kiosk. The result waits there
 * until we pull it, like the real one. Checks the QR the way the booth would: a known session, the same event ID and customer.
 */
export async function mockShoot(qrText: string): Promise<{ ok: true; sessionId: string } | { ok: false; error: string }> {
  if (!mockApiOn()) return { ok: false, error: 'mock off' };
  const q = parseBoothQr(qrText);
  if (!q) return { ok: false, error: 'not a Captures Booth QR' };
  const s = await db.boothQr.findUnique({ where: { sessionId: q.sessionId } });
  if (!s || s.cloudEventId !== q.boothEventId || s.participationId !== q.customerId) return { ok: false, error: 'unknown session' };
  if (s.status !== 'open') return { ok: false, error: 'session already used' };
  const kiosk = mockEvent(q.boothEventId)?.kiosks[0]?.code ?? 'SX-MOCK';
  const result: CloudDone = { status: 'done', kioskCode: kiosk, frame: q.frame, at: new Date().toISOString(),
    media: [{ kind: 'photo', index: 1, url: '' }, { kind: 'photo', index: 2, url: '' }, { kind: 'photo', index: 3, url: '' }, { kind: 'gif', index: 1, url: '' }] };
  await db.boothQr.update({ where: { id: s.id }, data: { mockResult: result as unknown as Prisma.InputJsonValue, checkedAt: null } }); // checkedAt cleared: the next pull asks right away
  return { ok: true, sessionId: s.sessionId };
}
