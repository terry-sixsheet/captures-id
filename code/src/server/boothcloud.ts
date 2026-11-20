/**
 * Captures Booth (cloud) — the booth company's own system (Krit, 20 Nov 2026; their API spec is still being agreed).
 *   1. Capture setup (J4): the event team types the Captures Booth event ID (Event.journey.boothEvent).
 *   2. We issue one session ID per booth round for each guest (BoothQr) — the QR carries event ID + customer ID + session ID.
 *   3. After the shoot we pull the result from the Captures Booth by session ID; it becomes a normal BoothSession (photos + points once).
 *   4. Then the guest gets a fresh session ID (a new QR) for the next round.
 *
 * BOOTH_CLOUD=mock — a pretend Captures Booth inside this app: POST /api/mock-booth-cloud/shoot with the QR text = "the booth took photos".
 * BOOTH_CLOUD=live — the real API: not written yet, waits for the spec (BOOTH_CLOUD_URL, BOOTH_CLOUD_KEY).
 * unset / off      — QR sessions are still issued, nothing is pulled.
 */
import type { BoothQr, Prisma } from '@prisma/client';
import { db } from './db';
import { token } from './session';
import { addMedia, done } from './booth';
import { cleanBoothEventId } from '../data/booth-events';
import { parseBoothQr, type BoothQrParts } from '../lib/booth-qr';

export type CloudMedia = { kind: 'photo' | 'gif' | 'video'; index: number; url: string };
export type CloudDone = { status: 'done'; kioskCode: string; frame: string; at: string; media: CloudMedia[] };
export type CloudResult = { status: 'waiting' } | CloudDone | { status: 'error'; error: string };

export type BoothCloudMode = 'mock' | 'live' | 'off';
export function boothCloudMode(): BoothCloudMode {
  const m = (process.env.BOOTH_CLOUD ?? '').trim().toLowerCase();
  return m === 'mock' ? 'mock' : m === 'live' ? 'live' : 'off';
}

const CHECK_EVERY_MS = 10_000; // a guest's page asks the Captures Booth at most this often per session
const STALE_MS = 7 * 24 * 3600 * 1000; // a session left from an old Captures Booth event ID is dropped after 7 days
export const newSessionId = () => `cs_${token(15)}`; // 20 random characters — cannot be guessed

/** Ask the Captures Booth what happened to one session. */
async function askCloud(q: BoothQr): Promise<CloudResult> {
  const mode = boothCloudMode();
  if (mode === 'mock') {
    const r = q.mockResult as CloudResult | null;
    return r && r.status === 'done' ? r : { status: 'waiting' };
  }
  if (mode === 'live') return { status: 'error', error: 'Captures Booth API not connected yet' }; // TODO: call the Captures Booth once the spec is agreed
  return { status: 'waiting' };
}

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

/** Capture setup: where this event stands with the Captures Booth. */
export async function boothCloudStatus(slug: string) {
  const event = await db.event.findUnique({ where: { slug }, select: { id: true, journey: true } });
  if (!event) return null;
  const [open, doneN, last] = await Promise.all([
    db.boothQr.count({ where: { eventId: event.id, status: 'open' } }),
    db.boothQr.count({ where: { eventId: event.id, status: 'done' } }),
    db.boothQr.findFirst({ where: { eventId: event.id, checkedAt: { not: null } }, orderBy: { checkedAt: 'desc' }, select: { checkedAt: true } }),
  ]);
  return { mode: boothCloudMode(), boothEventId: cleanBoothEventId(((event.journey ?? {}) as { boothEvent?: string }).boothEvent), open, done: doneN, lastChecked: last?.checkedAt?.toISOString() ?? null };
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

const MOCK_KIOSK = 'SX-MOCK';
/**
 * BOOTH_CLOUD=mock: the pretend Captures Booth read this QR and finished a shoot (3 photos + 1 GIF). The result waits there until we pull it,
 * like the real one. Checks the QR the way the booth would: a known session, the same event ID and customer.
 */
export async function mockShoot(qrText: string): Promise<{ ok: true; sessionId: string } | { ok: false; error: string }> {
  if (boothCloudMode() !== 'mock') return { ok: false, error: 'mock off' };
  const q = parseBoothQr(qrText);
  if (!q) return { ok: false, error: 'not a Captures Booth QR' };
  const s = await db.boothQr.findUnique({ where: { sessionId: q.sessionId } });
  if (!s || s.cloudEventId !== q.boothEventId || s.participationId !== q.customerId) return { ok: false, error: 'unknown session' };
  if (s.status !== 'open') return { ok: false, error: 'session already used' };
  const result: CloudDone = { status: 'done', kioskCode: MOCK_KIOSK, frame: q.frame, at: new Date().toISOString(),
    media: [{ kind: 'photo', index: 1, url: '' }, { kind: 'photo', index: 2, url: '' }, { kind: 'photo', index: 3, url: '' }, { kind: 'gif', index: 1, url: '' }] };
  await db.boothQr.update({ where: { id: s.id }, data: { mockResult: result as unknown as Prisma.InputJsonValue, checkedAt: null } }); // checkedAt cleared: the next pull asks right away
  return { ok: true, sessionId: s.sessionId };
}
