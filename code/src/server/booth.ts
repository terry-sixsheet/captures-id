/**
 * The CAPTURES booth API (Phase 1) — what the booth software calls. Three steps:
 *   identify (pass QR token, or a typed phone number) → media (one call per file, idempotent) → done (points once per session).
 * Booth callbacks never block the guest: anything can be re-sent and the result is the same.
 */
import type { Prisma } from '@prisma/client';
import { db } from './db';
import type { JourneyConfig } from '../lib/state';
import { earnBooth } from './actions';
import { phase2On } from './phase';
import { extraIsOn } from '../lib/phase';

export type IdentifyIn = { boothCode: string; event: string; sessionId: string; token?: string; phone?: string; frame?: string };

export async function identify(input: IdentifyIn) {
  const event = await db.event.findUnique({ where: { slug: input.event } });
  if (!event) return { ok: false as const, error: 'unknown event' };
  const ai = extraIsOn(event.journey as JourneyConfig, 'ai', phase2On()); // J4: does this event's booth make AI photos (never in the MVP)
  const existing = await db.boothSession.findUnique({ where: { sessionId: input.sessionId }, include: { participation: { include: { member: true } } } });
  if (existing) return { ok: true as const, sessionId: existing.sessionId, nickname: existing.participation?.member.nickname ?? null, frame: existing.frame, held: !existing.participationId, ai };

  if (input.token) {
    const p = await db.eventParticipation.findUnique({ where: { passToken: input.token }, include: { member: true } });
    if (!p || p.eventId !== event.id) return { ok: false as const, error: 'pass not valid for this event' };
    const prefs = (p.prefs ?? {}) as { frame?: string };
    const frame = input.frame ?? prefs.frame ?? 'none';
    await db.boothSession.create({ data: { sessionId: input.sessionId, boothCode: input.boothCode, eventId: event.id, participationId: p.id, frame } });
    if (input.frame && input.frame !== prefs.frame) // the booth used another frame: the app shows the one really used
      await db.eventParticipation.update({ where: { id: p.id }, data: { prefs: { ...(p.prefs as object), frame } as Prisma.InputJsonValue } });
    return { ok: true as const, sessionId: input.sessionId, nickname: p.member.nickname, frame, held: false, ai };
  }
  const phone = (input.phone ?? '').replace(/\D/g, '');
  if (phone.length < 9) return { ok: false as const, error: 'token or phone needed' };
  // held for that number — nobody sees it until the owner claims it with an SMS code (H10); dropped after 7 days
  await db.boothSession.create({ data: { sessionId: input.sessionId, boothCode: input.boothCode, eventId: event.id, heldPhone: phone, frame: input.frame ?? 'none', expiresAt: new Date(Date.now() + 7 * 24 * 3600 * 1000) } });
  return { ok: true as const, sessionId: input.sessionId, nickname: null, frame: input.frame ?? 'none', held: true, ai };
}

export async function addMedia(sessionId: string, kind: string, index: number, rawUrl = '') {
  const url = /^https:\/\/[^\s"'<>]+$/i.test(rawUrl) || /^\/api\/files\/[a-z0-9-]+\/[a-z0-9.-]+$/.test(rawUrl) ? rawUrl : ''; // a file link from the booth: https or our own store only (no javascript: etc.)
  if (!['photo', 'gif', 'ai', 'video'].includes(kind) || !Number.isInteger(index) || index < 1 || index > 20) return { ok: false as const, error: 'kind or index' };
  const s = await db.boothSession.findUnique({ where: { sessionId } });
  if (!s) return { ok: false as const, error: 'unknown session' };
  const m = await db.media.upsert({
    where: { boothSessionId_kind_index: { boothSessionId: s.id, kind, index } },
    create: { boothSessionId: s.id, eventId: s.eventId, participationId: s.participationId, kind, index, url },
    update: { url },
  });
  if (s.status === 'started') await db.boothSession.update({ where: { id: s.id }, data: { status: 'shooting' } });
  return { ok: true as const, mediaId: m.id };
}

export async function done(sessionId: string) {
  const s = await db.boothSession.findUnique({ where: { sessionId }, include: { media: true } });
  if (!s) return { ok: false as const, error: 'unknown session' };
  if (s.status !== 'done') await db.boothSession.update({ where: { id: s.id }, data: { status: 'done', doneAt: new Date() } });
  let points = 0;
  if (s.participationId) {
    const added = await earnBooth(s.participationId, s.sessionId, s.boothCode); // once per session ID, max 3 sessions
    if (added) points = (await db.pointEntry.findUnique({ where: { participationId_source: { participationId: s.participationId, source: `booth:${s.sessionId}` } } }))?.points ?? 0; // the event's own rule (W1), not a fixed 20
  }
  return { ok: true as const, sessionId, media: s.media.length, points, held: !s.participationId };
}
