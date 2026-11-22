/**
 * Every action the app can ask for (lib/actions.ts), run against the database. Rules from docs/product.md and
 * docs/data-model.md live here: points only on success and once per source, consents per event, nothing crosses events.
 */
import { randomInt } from 'crypto';
import { cleanBoothEventId } from '../data/booth-events';
import { pullEvent } from './boothcloud';
import { actionKind, actionsOf, validActionUrl } from '../data/actions';
import { allowedImageUrl } from './storage';
import { cleanPromos, recordHits, savePromos } from './promotions';
import { claimMission, saveMissions } from './missions';
import { devShortcut, isMock, newCode, sendCode, sendInvite } from './messaging';

/** What is wrong with an event look, or '' (colours #RRGGBB, a known mark, a short word, pictures only from our own store). */
function lookProblem(l: Record<string, unknown>): string {
  for (const k of ['bg', 'fg', 'accent']) if (typeof l[k] !== 'string' || !/^#[0-9A-Fa-f]{6}$/.test(l[k] as string)) return `colour ${k}`;
  if (!['nike', 'word', 'image'].includes(String(l.mark))) return 'mark';
  if (l.word !== undefined && (typeof l.word !== 'string' || l.word.length > 24)) return 'word mark (24 characters max)';
  if (l.cover !== undefined && !allowedImageUrl(l.cover)) return 'cover picture';
  if (l.logo !== undefined && !allowedImageUrl(l.logo)) return 'logo picture';
  if (l.mark === 'image' && !l.logo) return 'upload a logo first';
  return '';
}
import type { Prisma } from '@prisma/client';
import type { Action, ActionResult, CouponInput } from '@/lib/actions';
import { moveType, playGameOf, quizOf, type PlayResult } from '@/data/stage-screens';
import { db } from './db';
import { clearTicket, currentMemberId, setTicket, signIn, signOut, ticketPhone, token } from './session';
import { hm } from './state';
import { seedBest } from './seed-data';
import { LOOKS } from '@/data/admin-events';
import { cleanAnswers, formOf, formProblem, missingAnswers, missingProfile, PROFILE_FIELDS, profileAskOf, validBirthYear, validEmail, type Answers } from '@/data/form';
import type { JourneyConfig } from '@/lib/state';
import { staffFor, staffSignIn, staffSignOut } from './staff';
import { revealPhone } from './admin';
import { revealMemberPhone } from './admin2';
import { verifyPlayQr } from './playqr';
import { phase2On } from './phase';
import { extraIsOn, stageIsOn } from '@/lib/phase';

// Sign-in codes, guests (SMS) and team (email) alike (13 Nov 2026): a code lives 10 minutes; asking again within a minute gives back the
// same code (nothing new is sent); at most CODE_SENDS_PER_HOUR new codes per phone / email per hour; 5 wrong tries kill a code.
const CODE_TTL_MS = 10 * 60 * 1000;
const RESEND_S = 60;
const MAX_TRIES = 5;
const sendsPerHour = () => Math.max(1, Number(process.env.CODE_SENDS_PER_HOUR) || 5);
const resendIn = (createdAt: Date) => Math.max(0, RESEND_S - Math.floor((Date.now() - createdAt.getTime()) / 1000));
const ago = (ms: number) => new Date(Date.now() - ms);
const digits = (s: string) => s.replace(/\D/g, '');
const fail = (error: string): ActionResult => ({ ok: false, error });
const ok = (extra: Partial<ActionResult> = {}): ActionResult => ({ ok: true, ...extra });
const GAME_NAMES: Record<string, string> = { tap: 'Tap challenge', reaction: 'Reaction', memory: 'Memory', spin: 'Spin wheel' };
const SESSION_TH = ['ถ่ายรอบแรก', 'ถ่ายรอบที่ 2', 'ถ่ายรอบที่ 3'];
const SESSION_EN = ['1st session', '2nd session', '3rd session'];

/** A coupon code: 6 random characters (11 Nov 2026), crypto-random, without look-alikes (no 0, O, 1, I). Unique across all events. */
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const couponCode = () => Array.from({ length: 6 }, () => CODE_CHARS[randomInt(CODE_CHARS.length)]).join('');
/** What staff type at the code check: case, spaces and dashes don't matter. */
const normCode = (s: string) => s.replace(/[\s-]/g, '').toUpperCase();

export const newMemberCode = () => `CAP-${token(3).toUpperCase().replace(/[^A-Z0-9]/g, 'X').slice(0, 4)}-${token(3).toUpperCase().replace(/[^A-Z0-9]/g, 'X').slice(0, 4)}`;

async function participation(memberId: string, slug: string) {
  return db.eventParticipation.findFirst({ where: { memberId, event: { slug } }, include: { event: true, consents: true } });
}
async function setPrefs(id: string, patch: Record<string, unknown>) {
  const p = await db.eventParticipation.findUnique({ where: { id } });
  const prefs = { ...((p?.prefs as Record<string, unknown>) ?? {}), ...patch };
  await db.eventParticipation.update({ where: { id }, data: { prefs: prefs as Prisma.InputJsonValue } });
}
async function setConsent(participationId: string, kind: string, given: boolean, version: string) {
  await db.eventConsent.upsert({
    where: { participationId_kind: { participationId, kind } },
    create: { participationId, kind, version, given, withdrawnAt: given ? null : new Date() },
    update: { given, version, withdrawnAt: given ? null : new Date(), givenAt: given ? new Date() : undefined },
  });
}
/** Add points once per source (the ledger is unique on it). Returns true when something was added. */
export async function earn(participationId: string, source: string, points: number, icon: string, what: string, whatEn: string) {
  const exists = await db.pointEntry.findUnique({ where: { participationId_source: { participationId, source } } });
  if (exists) return false;
  await db.pointEntry.create({ data: { participationId, source, points, icon, what, whatEn } });
  return true;
}
/** Points for one finished booth session, within the per-event cap (W1: max 3 sessions). */
export async function earnBooth(participationId: string, sessionId: string, boothCode: string, claimed = false) {
  const rule = await db.pointRule.findFirst({ where: { stage: '04', event: { participations: { some: { id: participationId } } } } });
  if (!rule) return false;
  const n = await db.pointEntry.count({ where: { participationId, OR: [{ source: { startsWith: 'booth:' } }, { source: { startsWith: 'claim:' } }] } });
  if (rule.cap && n >= rule.cap) return false;
  const th = claimed ? 'รับรูปด้วยเบอร์มือถือ' : SESSION_TH[Math.min(n, 2)];
  const en = claimed ? 'claimed with your phone number' : SESSION_EN[Math.min(n, 2)];
  return earn(participationId, `${claimed ? 'claim' : 'booth'}:${sessionId}`, rule.points, 'spark', `ตู้ CAPTURES · ${boothCode} · ${th}`, `CAPTURES booth · ${boothCode} · ${en}`);
}
async function join(memberId: string, slug: string, answers: Record<string, unknown>, share: boolean, marketing: boolean, source: string, keepIfJoined = false) {
  const event = await db.event.findUnique({ where: { slug } });
  if (!event) throw new Error('no such event');
  const prev = await db.eventParticipation.findUnique({ where: { memberId_eventId: { memberId, eventId: event.id } } });
  if (prev && keepIfJoined) return prev;
  const clean = boundedAnswers(answers);
  if (!clean) throw new Error('Registration answers are too long');
  answers = clean; // e.g. claiming booth photos: the guest's answers and consents stay as they chose them
  const p = prev
    ? await db.eventParticipation.update({ where: { id: prev.id }, data: { answers: answers as Prisma.InputJsonValue } }) // the same pass is kept (never a second one)
    : await db.eventParticipation.create({ data: { memberId, eventId: event.id, passNo: `#${event.passPrefix}-${String(randomInt(1000, 99999)).padStart(5, '0')}`, passToken: token(16), answers: answers as Prisma.InputJsonValue, source } });
  await setConsent(p.id, 'share_with_brand', share, event.shareVersion);
  await setConsent(p.id, 'brand_marketing', marketing, event.mktVersion);
  return p;
}
/** Move held booth sessions for a phone number into a participation; points once per session. Returns what moved. */
async function attachHeld(phone: string, participationId: string, eventId: string) {
  const held = await db.boothSession.findMany({ where: { heldPhone: phone, participationId: null, eventId, status: 'done', OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }] }, include: { _count: { select: { media: true } } } });
  let files = 0, points = 0;
  for (const s of held) {
    await db.boothSession.update({ where: { id: s.id }, data: { participationId, heldPhone: null, claimedAt: new Date(), expiresAt: null } });
    await db.media.updateMany({ where: { boothSessionId: s.id }, data: { participationId } });
    files += s._count.media;
    if (await earnBooth(participationId, s.sessionId, s.boothCode, true))
      points += (await db.pointEntry.findUnique({ where: { participationId_source: { participationId, source: `claim:${s.sessionId}` } } }))?.points ?? 0;
  }
  return { sessions: held.length, files, points };
}
/** H10: the events that hold booth photos for this number (typed at the booth, not claimed yet, not expired). */
async function heldEvents(phone: string) {
  const rows = await db.boothSession.findMany({ where: { heldPhone: phone, participationId: null, status: 'done', OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }] }, include: { event: true } });
  const by = new Map<string, { id: string; slug: string; name: string; brand: string }>();
  for (const r of rows) by.set(r.eventId, { id: r.eventId, slug: r.event.slug, name: r.event.name, brand: r.event.brand });
  return [...by.values()];
}
/** H10: claim everything held for this number into the member's CAPTURES ID — one participation per event, joined if needed. */
async function claimAll(memberId: string, phone: string, share: boolean, marketing: boolean) {
  const out: NonNullable<ActionResult['claimed']> = [];
  for (const e of await heldEvents(phone)) {
    const p = await join(memberId, e.slug, {}, share, marketing, 'claim', true); // an existing registration is kept as it is
    const got = await attachHeld(phone, p.id, e.id);
    out.push({ slug: e.slug, name: e.name, ...got });
  }
  return out;
}

/**
 * A guest leaves (or is removed / deleted): their coupon codes that were never used go back into stock (QA, 21 Nov 2026).
 * Used codes stay — the coupon was handed over — without the person.
 */
const releaseUnusedCodes = (where: Prisma.EventParticipationWhereInput) => db.couponCode.deleteMany({ where: { status: 'issued', participation: where } });

/** A private event's secret link key: 8 characters, no look-alikes (0/O, 1/I/L). */
const newLinkKey = () => Array.from({ length: 8 }, () => '23456789ABCDEFGHJKMNPQRSTUVWXYZ'[randomInt(31)]).join('');

/** Input limits for what a guest stores (security review, 15 Nov 2026). */
const GENDER_OK = ['หญิง', 'ชาย', 'ไม่ระบุ'];
const NICK_MAX = 40;
const PREF_KEYS = new Set(['frame', 'playGame', 'line', 'lgPhoto']); // the preferences the guest pages set
const smallValue = (v: unknown) => v == null || typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v)) || (typeof v === 'string' && v.length <= 60);
/** Registration answers: at most 40 short answers (text ≤ 300, lists ≤ 20 items) — never a big blob. */
function boundedAnswers(raw: unknown): Record<string, unknown> | null {
  if (raw == null) return {};
  if (typeof raw !== 'object' || Array.isArray(raw)) return null;
  const out: Record<string, unknown> = {};
  const entries = Object.entries(raw as Record<string, unknown>);
  if (entries.length > 40) return null;
  for (const [k, v] of entries) {
    if (k.length > 60) return null;
    const ok = v == null || typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v)) || (typeof v === 'string' && v.length <= 300)
      || (Array.isArray(v) && v.length <= 20 && v.every((x) => typeof x === 'string' && x.length <= 120));
    if (!ok) return null;
    out[k] = v;
  }
  return out;
}

/** The event a coupon code belongs to (W3 staff check is scoped to the staff member's events). */
async function couponEventSlug(code: string) {
  const cc = await db.couponCode.findUnique({ where: { code: normCode(code) }, include: { coupon: { include: { event: true } } } });
  return cc?.coupon.event.slug ?? '';
}
/** Admin actions that only CAPTURES staff may run (not an event team). */
const CAPTURES_ONLY = new Set(['admin.event.create', 'admin.event.purge', 'admin.event.delete', 'admin.member.reveal', 'admin.member.delete', 'admin.staff.save', 'admin.staff.remove']);

export async function run(a: Action): Promise<ActionResult> {
  const memberId = await currentMemberId();
  // admin side: a signed-in staff member allowed on this event; their name goes in the audit log
  let actor = '', actorId = '';
  if (a.type.startsWith('admin.') || a.type === 'code.used') {
    const slug = 'slug' in a ? a.slug : a.type === 'code.used' ? await couponEventSlug(a.code) : null;
    const blank = slug !== null && (typeof slug !== 'string' || !slug.trim()); // a blank event never skips the event check
    const r = await staffFor(blank ? null : slug, CAPTURES_ONLY.has(a.type));
    if ('error' in r) return fail(r.error);
    if (blank) return fail(a.type === 'code.used' ? 'not found' : 'event');
    actor = r.staff.name; actorId = r.staff.id;
  }
  const need = () => { if (!memberId) throw new Error('sign in first'); return memberId; };

  switch (a.type) {
    case 'auth.request': {
      const phone = digits(a.phone);
      if (phone.length < 9) return fail('phone');
      const purpose = a.purpose ?? 'sign_in';
      if (purpose === 'change_phone' && await db.member.findUnique({ where: { phone } })) return fail('taken'); // QA 20 Nov: say so before an SMS goes out
      await db.otpCode.deleteMany({ where: { expiresAt: { lt: ago(24 * 3600 * 1000) } } }); // old codes are kept one day, then dropped
      const fresh = await db.otpCode.findFirst({ where: { phone, purpose, usedAt: null, tries: { lt: MAX_TRIES }, createdAt: { gt: ago(RESEND_S * 1000) } }, orderBy: { createdAt: 'desc' } });
      if (fresh) return ok({ ...(isMock() ? { devCode: fresh.code } : {}), resendIn: resendIn(fresh.createdAt) }); // asked again too soon: the same code, no new SMS
      if (await db.otpCode.count({ where: { phone, createdAt: { gt: ago(3600 * 1000) } } }) >= sendsPerHour()) return fail('too_many');
      const code = newCode();
      await db.otpCode.create({ data: { phone, code, purpose, expiresAt: new Date(Date.now() + CODE_TTL_MS) } });
      const sent = await sendCode('sms', phone, code, purpose); // server/messaging.ts — mock: nothing leaves the computer
      if (!sent.ok) return fail('sms');
      return ok({ ...(isMock() ? { devCode: code } : {}), resendIn: RESEND_S }); // the code is shown on screen only in mock mode
    }
    case 'auth.verify': {
      const phone = digits(a.phone);
      const purpose = a.purpose ?? 'sign_in';
      let otp = await db.otpCode.findFirst({ where: { phone, purpose, usedAt: null, expiresAt: { gt: new Date() } }, orderBy: { createdAt: 'desc' } });
      // dev: the fixed code works even without a request first; a real SMS sender will require the request
      if (!otp && devShortcut(a.code)) otp = await db.otpCode.create({ data: { phone, code: a.code, purpose, expiresAt: new Date(Date.now() + CODE_TTL_MS) } }); // mock mode only
      if (!otp) return fail('code');
      const counted = await db.otpCode.updateMany({ where: { id: otp.id, tries: { lt: MAX_TRIES } }, data: { tries: { increment: 1 } } }); // atomic: parallel guesses each use up a try
      if (counted.count === 0) return fail('locked'); // too many wrong tries: ask for a new code
      if (otp.code !== a.code) return fail(otp.tries + 1 >= MAX_TRIES ? 'locked' : 'code');
      await db.otpCode.update({ where: { id: otp.id }, data: { usedAt: new Date() } });
      await setTicket(otp.id);
      const member = await db.member.findUnique({ where: { phone } });
      if (purpose === 'sign_in' && member) await signIn(member.id);
      return ok({ exists: !!member });
    }
    case 'auth.signOut': await signOut(); return ok();

    case 'member.create': {
      const phone = await ticketPhone('sign_in');
      if (!phone) return fail('verify your phone first');
      if (await db.member.findUnique({ where: { phone } })) return fail('exists');
      if (!a.nickname.trim() || a.nickname.trim().length > NICK_MAX) return fail('nickname');
      if (a.email?.trim() && !validEmail(a.email)) return fail('email');
      if (a.birthYear?.trim() && !validBirthYear(a.birthYear)) return fail('birth year');
      if (a.gender && !GENDER_OK.includes(a.gender)) return fail('gender');
      const m = await db.member.create({ data: { phone, nickname: a.nickname.trim(), email: a.email?.trim() ?? '', birthYear: a.birthYear?.trim() ?? '', gender: a.gender ?? 'ไม่ระบุ', memberCode: newMemberCode(), consents: { create: { kind: 'captures_privacy', version: 'v1.0' } } } });
      await clearTicket();
      await signIn(m.id);
      return ok();
    }
    case 'member.update': {
      const id = need();
      if (a.email?.trim() && !validEmail(a.email)) return fail('email');
      if (a.birthYear?.trim() && !validBirthYear(a.birthYear)) return fail('birth year');
      if ((a.nickname?.trim().length ?? 0) > NICK_MAX) return fail('nickname');
      if (a.gender && !GENDER_OK.includes(a.gender)) return fail('gender');
      await db.member.update({ where: { id }, data: { nickname: a.nickname?.trim() || undefined, email: a.email?.trim(), birthYear: a.birthYear?.trim(), gender: a.gender } });
      return ok();
    }
    case 'member.phone': {
      const id = need();
      const phone = await ticketPhone('change_phone');
      if (!phone) return fail('verify the new number first');
      const taken = await db.member.findUnique({ where: { phone } });
      if (taken && taken.id !== id) return fail('that number already has a CAPTURES ID');
      await db.member.update({ where: { id }, data: { phone } });
      await db.auditLog.create({ data: { actor: id, action: 'member.phone' } });
      await clearTicket();
      return ok();
    }
    case 'member.delete': {
      const id = need();
      const phone = await ticketPhone('delete');
      const m = await db.member.findUnique({ where: { id } });
      if (!m || phone !== m.phone) return fail('verify your phone first');
      await db.auditLog.create({ data: { actor: id, action: 'member.delete', detail: { memberCode: m.memberCode } } }); // the consent record stays, without personal data
      await releaseUnusedCodes({ memberId: id });
      await db.member.delete({ where: { id } });
      await signOut();
      return ok();
    }

    case 'event.join': {
      const id = need();
      if (!a.share) return fail('share_with_brand is required to join');
      const evj = await db.event.findUnique({ where: { slug: a.slug } });
      if (!evj) return fail('event');
      if (!evj.isPublic && evj.linkKey && a.key !== evj.linkKey && !(await participation(id, a.slug))) return fail('event'); // a private event: only with its secret link
      if (evj.status !== 'open' && evj.status !== 'live' && !(await participation(id, a.slug))) return fail('This event is not open for registration');
      const form = formOf(evj.journey as JourneyConfig);
      const given = cleanAnswers(form, (a.answers ?? {}) as Answers);
      const prevP = await participation(id, a.slug);
      if (!prevP && missingAnswers(form, given).length) return fail('answer the required questions');
      if (!prevP) {
        // R1: the standard profile fields this event asks for — filled on the CAPTURES ID itself, once, for every event
        const me = await db.member.findUnique({ where: { id } });
        const lacks = missingProfile(profileAskOf(evj.journey as JourneyConfig), me ?? {});
        if (lacks.length) return fail(`this event needs your ${lacks.map((k) => PROFILE_FIELDS.find((f) => f.key === k)!.en.toLowerCase()).join(' and ')}`);
      }
      const keep = prevP && !Object.keys(given).length ? ((prevP as unknown as { answers: Answers }).answers ?? {}) : given; // joining again without answers keeps the earlier ones
      await join(id, a.slug, form.length ? keep : (a.answers ?? {}), a.share, a.marketing, a.source ?? 'hub');
      return ok();
    }
    case 'event.leave': {
      const p = await participation(need(), a.slug);
      if (p) { await releaseUnusedCodes({ id: p.id }); await db.eventParticipation.delete({ where: { id: p.id } }); }
      return ok();
    }
    case 'consent.set': {
      if (a.kind !== 'brand_marketing' && a.kind !== 'display') return fail('consent'); // share_with_brand is set at registration only
      const p = await participation(need(), a.slug);
      if (!p) return fail('not joined');
      await setConsent(p.id, a.kind, a.on, a.kind === 'brand_marketing' ? p.event.mktVersion : 'v1.0');
      if (a.kind === 'display' && !a.on) await db.media.updateMany({ where: { participationId: p.id }, data: { liveGallery: 'none' } }); // off the screen at once
      await db.auditLog.create({ data: { actor: p.memberId, action: 'consent.set', detail: { slug: a.slug, kind: a.kind, on: a.on } } });
      return ok();
    }
    case 'action.tap': { // the guest opened an action link — the first tap is kept (for the reports); no points
      const p = await participation(need(), a.slug);
      if (!p) return fail('not joined');
      const ids = actionsOf(p.event.journey as JourneyConfig).map((x) => x.id);
      if (!ids.includes(a.id)) return fail('action');
      const prev = (((p as unknown as { prefs: Record<string, unknown> }).prefs ?? {}).actions ?? {}) as Record<string, string>;
      if (!prev[a.id]) await setPrefs(p.id, { actions: { ...prev, [a.id]: new Date().toISOString() } });
      return ok();
    }
    case 'mission.claim': { // a printed result QR (Play missions): the first claim per mission counts and earns its points
      const p = await participation(need(), a.slug);
      if (!p) return fail('not joined');
      const r = await claimMission(p.id, a.slug, String(a.token ?? '').slice(0, 400), earn);
      if (!r.ok) return fail(r.error);
      if (!r.already) await db.auditLog.create({ data: { actor: p.memberId, action: 'mission.claim', detail: { slug: a.slug, missionId: r.missionId, resultId: r.resultId, points: r.points } } });
      return ok({ already: r.already, mission: { missionId: r.missionId, resultId: r.resultId, points: r.points } });
    }
    case 'promo.seen':
    case 'promo.tap': { // counted only for promotions this guest is shown right now (consent + audience checked again here)
      const p = await participation(need(), a.slug);
      if (!p) return fail('not joined');
      const marketing = p.consents.find((c) => c.kind === 'brand_marketing')?.given ?? false;
      const ids = a.type === 'promo.tap' ? [String(a.id)] : (Array.isArray(a.ids) ? a.ids.map(String).slice(0, 5) : []);
      const n = await recordHits(p.id, p.eventId, (p.answers ?? {}) as Answers, marketing, ids, a.type === 'promo.tap' ? 'tap' : 'view');
      return a.type === 'promo.tap' && n === 0 ? fail('promotion') : ok();
    }
    case 'pref.set': {
      if (!PREF_KEYS.has(a.key) || !smallValue(a.value)) return fail('pref');
      const p = await participation(need(), a.slug);
      if (!p) return fail('not joined');
      await setPrefs(p.id, { [a.key]: a.value });
      return ok();
    }

    case 'quiz.answer': {
      const p = await participation(need(), a.slug);
      if (!p) return fail('not joined');
      const q = { ...(((p as unknown as { prefs: Record<string, unknown> }).prefs?.quizAnswers as Record<number, string>) ?? {}) };
      if (a.answer === null) delete q[a.idx]; else q[a.idx] = a.answer;
      await setPrefs(p.id, { quizAnswers: q });
      return ok();
    }
    case 'play.scan': {
      const p = await participation(need(), a.slug);
      if (!p) return fail('not joined');
      if (!stageIsOn(p.event.journey as JourneyConfig, '03', phase2On())) return fail('Play is not on for this event');
      const qr = verifyPlayQr(a.token ?? '');
      if (!qr || qr.e !== a.slug) return fail('qr'); // not a staff QR of this event, or older than 2 minutes
      if (await db.questAttempt.findFirst({ where: { stage: '03', result: { path: ['nonce'], equals: qr.n } } })) return fail('used'); // each QR works once
      const prefs = (p as unknown as { prefs: Record<string, unknown> }).prefs ?? {};
      const g = playGameOf(qr.g);
      const prev = await db.questAttempt.findFirst({ where: { participationId: p.id, stage: '03' } });
      const prevScore = Number((prev?.result as { score?: number } | undefined)?.score ?? -1);
      if (prev && qr.s < prevScore) return ok({ already: true }); // one Play result per guest — a lower score never replaces it
      const m = moveType((prefs.quizAnswers as Record<number, string>) ?? {}, qr.s, quizOf(p.event.journey as JourneyConfig));
      const now = hm(new Date());
      const result: PlayResult & { nonce: string } = { type: m.type, pct: m.pct, game: g.key, score: qr.s, answered: m.answered, playedAt: now, quizAt: now, scannedAt: now, nonce: qr.n };
      await setPrefs(p.id, { playGame: g.key });
      if (prev) await db.questAttempt.update({ where: { id: prev.id }, data: { result } });
      else await db.questAttempt.create({ data: { participationId: p.id, stage: '03', type: 'play', result } });
      const rule = await db.pointRule.findUnique({ where: { eventId_stage: { eventId: p.eventId, stage: '03' } } });
      if (rule) await earn(p.id, 'play', rule.points, 'bolt', '03 Play · ผลจากบูธ', '03 Play · booth result');
      return ok();
    }
    case 'gallery.pick': {
      const p = await participation(need(), a.slug);
      if (!p) return fail('not joined');
      await setPrefs(p.id, { lgPhoto: a.photo });
      return ok();
    }
    case 'gallery.send': {
      const p = await participation(need(), a.slug);
      if (!p) return fail('not joined');
      const prefs = (p as unknown as { prefs: Record<string, unknown> }).prefs ?? {};
      if (!extraIsOn(p.event.journey as JourneyConfig, 'gallery', phase2On())) return fail('Live Gallery is off for this event');
      const photo = Number(prefs.lgPhoto ?? 0);
      if (!photo || !p.consents.find((c) => c.kind === 'display')?.given) return fail('pick a photo and tick the consent');
      const latest = await db.boothSession.findFirst({ where: { participationId: p.id, status: 'done' }, orderBy: { doneAt: 'desc' } });
      const m = latest ? await db.media.findFirst({ where: { boothSessionId: latest.id, kind: 'photo', index: photo } }) : null;
      if (m) await db.media.update({ where: { id: m.id }, data: { liveGallery: 'sent' } });
      else await db.media.create({ data: { eventId: p.eventId, participationId: p.id, kind: 'photo', index: photo, liveGallery: 'sent' } });
      if (!(await db.questAttempt.findFirst({ where: { participationId: p.id, stage: '04', type: 'gallery' } })))
        await db.questAttempt.create({ data: { participationId: p.id, stage: '04', type: 'gallery', result: { photo } } });
      return ok();
    }
    case 'game.result': {
      const ge = await db.event.findUnique({ where: { slug: a.slug } });
      if (!ge || !stageIsOn(ge.journey as JourneyConfig, '05', phase2On())) return fail('Games are not on for this event');
      const p = memberId ? await participation(memberId, a.slug) : null;
      if (!p) return ok(); // not signed in / not joined: play for fun, nothing is kept and no points
      const at = await db.questAttempt.create({ data: { participationId: p.id, stage: '05', type: a.key, result: { display: a.display, value: a.value, booth: !!a.booth } } });
      if (a.key !== 'spin') {
        const rule = await db.pointRule.findUnique({ where: { eventId_stage: { eventId: p.eventId, stage: '05' } } });
        if (rule) {
          const got = await db.pointEntry.aggregate({ _sum: { points: true }, where: { participationId: p.id, source: { startsWith: 'game:' } } });
          if ((got._sum.points ?? 0) < (rule.cap ?? Infinity)) {
            const name = GAME_NAMES[a.key] + (a.booth ? ' · Game Booth' : '');
            await earn(p.id, `game:${at.id}`, rule.points, 'game', `05 Game · ${name}`, `05 Game · ${name}`);
          }
        }
      }
      return ok();
    }
    case 'profile.open': {
      const p = await participation(need(), a.slug);
      if (p && !(await db.questAttempt.findFirst({ where: { participationId: p.id, stage: '06' } })))
        await db.questAttempt.create({ data: { participationId: p.id, stage: '06', type: 'profile' } });
      return ok();
    }

    case 'coupon.redeem': {
      const p = await participation(need(), a.slug);
      if (!p) return fail('not joined');
      const redeem = () => db.$transaction(async (tx) => {
        const c = await tx.coupon.findUnique({ where: { id: a.couponId }, include: { _count: { select: { codes: true } } } });
        if (!c || c.eventId !== p.eventId || !c.on) return fail('coupon');
        if (c.stock - c.issuedBase - c._count.codes <= 0) return fail('gone');
        const mine = await tx.redemption.count({ where: { participationId: p.id, couponId: c.id } });
        if (mine >= c.perPerson) return fail('limit');
        const earned = await tx.pointEntry.aggregate({ _sum: { points: true }, where: { participationId: p.id } });
        const spent = await tx.redemption.aggregate({ _sum: { pointsSpent: true }, where: { participationId: p.id } });
        if ((earned._sum.points ?? 0) - (spent._sum.pointsSpent ?? 0) < c.cost) return fail('points');
        let code = couponCode();
        while (await tx.couponCode.findUnique({ where: { code } })) code = couponCode();
        const cc = await tx.couponCode.create({ data: { couponId: c.id, code, participationId: p.id } });
        await tx.redemption.create({ data: { participationId: p.id, couponId: c.id, codeId: cc.id, pointsSpent: c.cost } });
        return ok({ code });
      }, { isolationLevel: 'Serializable' }); // two taps at once: one wins, the other is retried and sees the new balance
      for (let i = 0; ; i++) {
        try { return await redeem(); } catch (e) {
          if (i < 3 && (e as { code?: string }).code === 'P2034') continue; // serialization conflict → try again
          throw e;
        }
      }
    }
    case 'staff.request': {
      const email = a.email.trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return fail('email');
      await db.staffCode.deleteMany({ where: { expiresAt: { lt: ago(24 * 3600 * 1000) } } });
      const fresh = await db.staffCode.findFirst({ where: { email, usedAt: null, tries: { lt: MAX_TRIES }, createdAt: { gt: ago(RESEND_S * 1000) } }, orderBy: { createdAt: 'desc' } });
      if (fresh) return ok({ ...(isMock() ? { devCode: fresh.code } : {}), resendIn: resendIn(fresh.createdAt) });
      if (await db.staffCode.count({ where: { email, createdAt: { gt: ago(3600 * 1000) } } }) >= sendsPerHour()) return fail('too_many');
      const code = newCode();
      await db.staffCode.create({ data: { email, code, expiresAt: new Date(Date.now() + CODE_TTL_MS) } });
      if (await db.staff.findUnique({ where: { email } })) await sendCode('email', email, code, 'staff'); // only team emails get mail; the answer is the same for any email
      return ok({ ...(isMock() ? { devCode: code } : {}), resendIn: RESEND_S });
    }
    case 'staff.verify': {
      const email = a.email.trim().toLowerCase();
      const c = await db.staffCode.findFirst({ where: { email, usedAt: null, expiresAt: { gt: new Date() } }, orderBy: { createdAt: 'desc' } });
      if (!c) return fail('code');
      const counted = await db.staffCode.updateMany({ where: { id: c.id, tries: { lt: MAX_TRIES } }, data: { tries: { increment: 1 } } });
      if (counted.count === 0) return fail('locked');
      if (c.code !== a.code) return fail(c.tries + 1 >= MAX_TRIES ? 'locked' : 'code');
      await db.staffCode.update({ where: { id: c.id }, data: { usedAt: new Date() } });
      const s = await db.staff.findUnique({ where: { email } });
      if (!s) return fail('not on the team'); // only people CAPTURES added can sign in
      await staffSignIn(s.id);
      await db.auditLog.create({ data: { actor: s.name, action: 'staff.signin', detail: { email } } });
      return ok();
    }
    case 'staff.signOut': await staffSignOut(); return ok();

    case 'code.used': {
      const cc = await db.couponCode.findUnique({ where: { code: normCode(a.code) } });
      if (!cc) return fail('not found');
      if (cc.status === 'used') return fail('used');
      const marked = await db.couponCode.updateMany({ where: { id: cc.id, status: { not: 'used' } }, data: { status: 'used', usedAt: new Date(), usedBy: actor } });
      if (marked.count === 0) return fail('used'); // someone marked it at the same moment
      await db.auditLog.create({ data: { actor, action: 'code.used', detail: { code: cc.code } } });
      return ok();
    }
    case 'admin.coupons.save': {
      const event = await db.event.findUnique({ where: { slug: a.slug }, include: { coupons: true } });
      if (!event) return fail('event');
      const mine = new Set(event.coupons.map((c) => c.id));
      for (const c of a.coupons) {
        if (!mine.has(c.id) && (await db.coupon.findUnique({ where: { id: c.id } }))) return fail('coupon'); // an id of another event's coupon
        const whole = (n: unknown, min: number) => Number.isInteger(n) && (n as number) >= min && (n as number) <= 1_000_000;
        if (!whole(c.cost, 1) || !whole(c.stock, 0) || !whole(c.perPerson, 1)) return fail('Points, stock and per-guest limit must be whole numbers');
        if (!String(c.th ?? '').trim() || String(c.th).length > 80 || String(c.en ?? '').length > 80) return fail('Coupon name (80 characters max)');
      }
      const keep = new Set(a.coupons.map((c) => c.id));
      const gone = event.coupons.filter((c) => !keep.has(c.id));
      for (const c of gone) {
        const issued = await db.couponCode.count({ where: { couponId: c.id } });
        if (issued) await db.coupon.update({ where: { id: c.id }, data: { on: false } }); // codes are out: keep it, switched off, so redemptions and spent points stay
        else await db.coupon.delete({ where: { id: c.id } });
      }
      await Promise.all(a.coupons.map((c: CouponInput, i) => db.coupon.upsert({
        where: { id: c.id },
        create: { id: c.id, eventId: event.id, th: c.th, en: c.en, whereTh: c.whereTh, whereEn: c.whereEn, cost: c.cost, stock: c.stock, perPerson: c.perPerson, on: c.on, icon: c.icon ?? 'gift', prefix: c.prefix ?? 'CPN-', sortOrder: i },
        update: { th: c.th, en: c.en, whereTh: c.whereTh, whereEn: c.whereEn, cost: c.cost, stock: c.stock, perPerson: c.perPerson, on: c.on, sortOrder: i },
      })));
      return ok();
    }

    // ---------------------------------------------------------------- organizer screens (no team sign-in yet: `by` = staff name for the log)
    case 'admin.gallery.set': {
      const m = await db.media.findUnique({ where: { id: a.mediaId }, include: { event: true } });
      if (!m || m.event.slug !== a.slug) return fail('media');
      if (m.liveGallery === 'none') return fail('not sent'); // only photos the guest sent with display consent reach the review
      if (a.state === 'approved' && m.participationId) {
        const display = await db.eventConsent.findUnique({ where: { participationId_kind: { participationId: m.participationId, kind: 'display' } } });
        if (!display?.given) return fail('consent withdrawn'); // the guest took it back — it can't go back on the list
      }
      await db.media.update({ where: { id: m.id }, data: { liveGallery: a.state } });
      await db.auditLog.create({ data: { actor, action: 'admin.gallery.set', detail: { slug: a.slug, mediaId: m.id, state: a.state, what: `Live Gallery: photo ${a.state === 'approved' ? 'approved for the list' : 'hidden from the list'}` } } });
      return ok();
    }
    case 'admin.gallery.approveAll': {
      const event = await db.event.findUnique({ where: { slug: a.slug } });
      if (!event) return fail('event');
      const r = await db.media.updateMany({ where: { eventId: event.id, liveGallery: 'sent' }, data: { liveGallery: 'approved' } });
      if (r.count) await db.auditLog.create({ data: { actor, action: 'admin.gallery.approveAll', detail: { slug: a.slug, count: r.count, what: `Live Gallery: approved ${r.count} waiting photo${r.count === 1 ? '' : 's'}` } } });
      return ok();
    }
    case 'admin.pointRules.save': {
      const event = await db.event.findUnique({ where: { slug: a.slug } });
      if (!event) return fail('event');
      for (const r of a.rules) {
        if (!['03', '04', '05'].includes(r.stage)) return fail('stage'); // only Captures photos, Play and Game earn points (27 Oct 2026)
        const points = Math.max(0, Math.floor(Number(r.points) || 0));
        const cap = r.cap == null || r.cap === 0 ? null : Math.max(1, Math.floor(Number(r.cap)));
        await db.pointRule.upsert({ where: { eventId_stage: { eventId: event.id, stage: r.stage } }, create: { eventId: event.id, stage: r.stage, points, limitKind: r.limitKind, cap }, update: { points, limitKind: r.limitKind, cap } });
      }
      await db.auditLog.create({ data: { actor, action: 'admin.pointRules.save', detail: { slug: a.slug, rules: a.rules as unknown as Prisma.InputJsonValue, what: `Point rules: ${a.rules.map((r) => `${r.stage} → ${r.points}${r.cap ? ` (max ${r.cap})` : ''}`).join(', ')}` } } });
      return ok();
    }
    case 'admin.event.save': {
      const event = await db.event.findUnique({ where: { slug: a.slug } });
      if (!event) return fail('event');
      const p = a.patch;
      if (p.name !== undefined && !p.name.trim()) return fail('Event name cannot be empty');
      if (p.status && !['draft', 'open', 'live', 'ended'].includes(p.status)) return fail('status');
      if (p.retentionUntil && (!/^\d{4}-\d{2}-\d{2}$/.test(p.retentionUntil) || Number.isNaN(new Date(p.retentionUntil).getTime()))) return fail('Delete date: use YYYY-MM-DD, e.g. 2027-01-24');
      if (p.look) { const bad = lookProblem({ ...(event.look as object), ...p.look }); if (bad) return fail(bad); }
      const data: Prisma.EventUpdateInput = {
        name: p.name?.trim(), dateTh: p.dateTh, dateEn: p.dateEn, placeTh: p.placeTh, placeEn: p.placeEn, status: p.status, isPublic: p.isPublic,
        passName: p.passName?.trim() || undefined, passPrefix: p.passPrefix?.trim().toUpperCase() || undefined, shareVersion: p.shareVersion?.trim() || undefined, mktVersion: p.mktVersion?.trim() || undefined,
        liveGallery: p.liveGallery, look: p.look ? ({ ...(event.look as object), ...p.look } as Prisma.InputJsonValue) : undefined,
        retentionUntil: p.retentionUntil === undefined ? undefined : p.retentionUntil ? new Date(p.retentionUntil) : null,
      };
      if (p.isPublic === false && !event.linkKey) data.linkKey = newLinkKey(); // made private: it gets its secret link
      await db.event.update({ where: { id: event.id }, data });
      const changed = Object.keys(p).filter((k) => (p as Record<string, unknown>)[k] !== undefined);
      const what = p.status ? `Status → ${({ draft: 'Draft', open: 'Published', live: 'Live', ended: 'Completed' } as Record<string, string>)[p.status]}` : `Event settings: ${changed.join(', ')}`;
      await db.auditLog.create({ data: { actor, action: 'admin.event.save', detail: { slug: a.slug, patch: p as Prisma.InputJsonValue, what } } });
      return ok();
    }
    case 'admin.event.newLinkKey': {
      const event = await db.event.findUnique({ where: { slug: a.slug } });
      if (!event) return fail('event');
      await db.event.update({ where: { id: event.id }, data: { linkKey: newLinkKey() } });
      await db.auditLog.create({ data: { actor, action: 'admin.event.newLinkKey', detail: { slug: a.slug, what: 'New secret link — the old one stops working' } } });
      return ok();
    }
    case 'admin.participant.reveal': {
      const phone = await revealPhone(a.slug, a.id, actor);
      return phone ? ok({ phone }) : fail('not shared');
    }
    case 'admin.participant.remove': { // staff take a guest out of this event: pass, answers, photos, points and coupons of this event go; the CAPTURES ID stays
      const event = await db.event.findUnique({ where: { slug: a.slug } });
      const p = event && await db.eventParticipation.findFirst({ where: { id: a.id, eventId: event.id }, include: { member: true } });
      if (!p) return fail('guest');
      if (a.confirm.trim().replace(/^#/, '').toUpperCase() !== p.passNo.replace(/^#/, '').toUpperCase()) return fail('Type the pass number to confirm');
      await releaseUnusedCodes({ id: p.id });
      await db.eventParticipation.delete({ where: { id: p.id } });
      await db.auditLog.create({ data: { actor, action: 'admin.participant.remove', detail: { slug: a.slug, passNo: p.passNo, memberCode: p.member.memberCode, what: `Removed ${p.passNo} from the event` } } });
      return ok();
    }
    case 'admin.member.delete': { // CAPTURES staff delete a whole CAPTURES ID: the common profile and every event of it go (as when the guest deletes it)
      const m = await db.member.findUnique({ where: { id: a.id } });
      if (!m) return fail('member');
      if (a.confirm.trim().toUpperCase() !== m.memberCode.toUpperCase()) return fail('Type the CAPTURES ID code to confirm');
      await db.auditLog.create({ data: { actor, action: 'admin.member.delete', detail: { memberCode: m.memberCode, what: `Deleted CAPTURES ID ${m.memberCode}` } } }); // no personal data in the log
      await releaseUnusedCodes({ memberId: m.id });
      await db.member.delete({ where: { id: m.id } });
      return ok();
    }
    case 'admin.member.reveal': {
      const phone = await revealMemberPhone(a.id, actor);
      return phone ? ok({ phone }) : fail('member');
    }
    case 'admin.staff.save': {
      const s = a.staff;
      const email = s.email.trim().toLowerCase(), name = s.name.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail('Enter a work email');
      if (!name) return fail('Enter a name');
      if (s.role !== 'captures' && s.role !== 'event') return fail('role');
      if (s.id === actorId && s.role !== 'captures') return fail('You cannot take away your own CAPTURES access');
      const events = s.role === 'captures' ? [] : (await db.event.findMany({ where: { slug: { in: s.events } }, select: { slug: true } })).map((e) => e.slug);
      if (s.role === 'event' && !events.length) return fail('Pick at least one event');
      const same = await db.staff.findUnique({ where: { email } });
      if (same && same.id !== s.id) return fail('This email is already on the team');
      if (s.id && !(await db.staff.findUnique({ where: { id: s.id } }))) return fail('staff');
      const data = { email, name, role: s.role, events };
      if (s.id) await db.staff.update({ where: { id: s.id }, data }); else {
        await db.staff.create({ data });
        const where = s.role === 'captures' ? 'CAPTURES staff' : (await db.event.findMany({ where: { slug: { in: events } }, select: { name: true } })).map((e) => e.name).join(', ');
        await sendInvite(email, name, actor, where, `${process.env.APP_ORIGIN ?? 'http://localhost:3000'}/admin/sign-in`); // mock: written to the outbox only
      }
      await db.auditLog.create({ data: { actor, action: 'admin.staff.save', detail: { email, role: s.role, events, what: `${s.id ? 'Changed' : 'Added'} team account ${email}` } } });
      return ok();
    }
    case 'admin.staff.remove': {
      if (a.id === actorId) return fail('You cannot remove yourself');
      const s = await db.staff.findUnique({ where: { id: a.id } });
      if (!s) return fail('staff');
      await db.staff.delete({ where: { id: s.id } }); // their sign-in goes with it
      await db.auditLog.create({ data: { actor, action: 'admin.staff.remove', detail: { email: s.email, what: `Removed team account ${s.email}` } } });
      return ok();
    }
    case 'admin.journey.save': {
      const event = await db.event.findUnique({ where: { slug: a.slug } });
      if (!event) return fail('event');
      const j = a.journey;
      const kept0 = (event.journey ?? {}) as { stagesOff?: string[]; captureOff?: string[] };
      const stagesOff = (j.stagesOff ?? kept0.stagesOff ?? []).filter((s) => ['03', '05'].includes(s)); // not sent = unchanged; 01, 02, 04 Capture and 06 Profile are always on
      const captureOff = (j.captureOff ?? kept0.captureOff ?? []).filter((s) => ['ai', 'gallery'].includes(s)); // the two extras of 04 Capture
      const clean = (xs: string[] | undefined) => (xs ? Array.from(new Set(xs.map(String))) : undefined);
      const kept = { ...((event.journey ?? {}) as Record<string, unknown>) }; // other settings stored with the journey (e.g. the R1 form) stay
      const journey: Record<string, unknown> & { frames?: string[]; games?: string[]; playGames?: string[] } = { ...kept, stagesOff, captureOff };
      for (const k of ['frames', 'games', 'playGames'] as const) {
        if (j[k] === null) delete journey[k]; // back to "all on"
        else if (j[k]) journey[k] = clean(j[k] as string[]);
      }
      if (j.boothEvent !== undefined) { // J4: the Captures Booth event ID the event team typed (20 Nov 2026); a new ID brings its own frames (all on)
        const id = j.boothEvent === null || j.boothEvent === '' ? null : cleanBoothEventId(j.boothEvent);
        if (j.boothEvent !== null && j.boothEvent !== '' && !id) return fail('booth event ID: letters, digits and . _ : - only, up to 200 characters');
        if (!id) { delete journey.boothEvent; delete journey.frames; }
        else if (id !== journey.boothEvent) { journey.boothEvent = id; delete journey.frames; }
      }
      if (journey.frames && journey.frames.length === 0) return fail('at least one frame');
      if (journey.playGames && journey.playGames.length === 0) return fail('at least one booth game');
      if (journey.games && journey.games.length === 0) return fail('at least one game');
      await db.event.update({ where: { id: event.id }, data: { journey: JSON.parse(JSON.stringify(journey)) as Prisma.InputJsonValue } });
      const what = `Journey: ${stagesOff.length ? `stages off ${stagesOff.join(', ')}` : 'all stages on'}${captureOff.length ? ` · Capture without ${captureOff.join(', ')}` : ''}${journey.frames ? ` · frames ${journey.frames.join(', ')}` : ''}${journey.games ? ` · games ${journey.games.join(', ')}` : ''}${journey.playGames ? ` · booth games ${journey.playGames.join(', ')}` : ''}${j.boothEvent !== undefined ? ` · Captures Booth event ID ${journey.boothEvent ?? '(none)'}` : ''}`;
      await db.auditLog.create({ data: { actor, action: 'admin.journey.save', detail: { slug: a.slug, journey: journey as Prisma.InputJsonValue, what } } });
      return ok();
    }
    case 'admin.boothCloud.pull': {
      const pulled = await pullEvent(a.slug);
      if (pulled === null) return fail('event');
      return ok({ pulled });
    }
    case 'admin.form.save': {
      const event = await db.event.findUnique({ where: { slug: a.slug } });
      if (!event) return fail('event');
      const form = (a.form ?? []).map((q) => ({
        id: String(q.id).trim(), th: String(q.th ?? '').trim(), en: String(q.en ?? '').trim(), type: q.type, required: !!q.required,
        options: q.type === 'text' ? [] : (q.options ?? []).map((o) => ({ key: String(o.key).trim(), th: String(o.th ?? '').trim(), en: String(o.en ?? '').trim() })),
        ...(q.helpTh ? { helpTh: String(q.helpTh).trim() } : {}), ...(q.helpEn ? { helpEn: String(q.helpEn).trim() } : {}),
      }));
      const problem = formProblem(form);
      if (problem) return fail(problem);
      const journey = { ...((event.journey ?? {}) as Record<string, unknown>), form };
      await db.event.update({ where: { id: event.id }, data: { journey: journey as Prisma.InputJsonValue } });
      await db.auditLog.create({ data: { actor, action: 'admin.form.save', detail: { slug: a.slug, what: `Registration form: ${form.length} question${form.length === 1 ? '' : 's'} (${form.map((q) => q.en || q.th).join(' · ')})` } } });
      return ok();
    }
    case 'admin.profileAsk.save': {
      const event = await db.event.findUnique({ where: { slug: a.slug } });
      if (!event) return fail('event');
      const fields = PROFILE_FIELDS.map((f) => f.key).filter((k) => (a.fields ?? []).includes(k)); // only the three optional standard fields, in their own order
      const journey = { ...((event.journey ?? {}) as Record<string, unknown>), profileAsk: fields };
      await db.event.update({ where: { id: event.id }, data: { journey: journey as Prisma.InputJsonValue } });
      await db.auditLog.create({ data: { actor, action: 'admin.profileAsk.save', detail: { slug: a.slug, what: `Registration asks for: nickname, phone${fields.length ? ', ' + fields.join(', ') : ''}` } } });
      return ok();
    }
    case 'admin.actions.save': { // Set up → Guest actions: simple links (follow, like, add LINE OA) — saved in the event's config
      const event = await db.event.findUnique({ where: { slug: a.slug } });
      if (!event) return fail('event');
      const list = (a.actions ?? []).map((x, i) => ({ id: String(x.id || `a${i + 1}`).slice(0, 24), kind: actionKind(String(x.kind)).kind, th: String(x.th ?? '').trim().slice(0, 80), en: String(x.en ?? '').trim().slice(0, 80), url: String(x.url ?? '').trim(), on: x.on !== false }));
      if (list.length > 8) return fail('At most 8 actions');
      for (const x of list) {
        if (!x.th && !x.en) return fail('Every action needs a label');
        if (!validActionUrl(x.url)) return fail(`Link must start with https:// (${x.th || x.en})`);
      }
      if (new Set(list.map((x) => x.id)).size !== list.length) return fail('duplicate action');
      const journey = { ...((event.journey ?? {}) as Record<string, unknown>), actions: list };
      await db.event.update({ where: { id: event.id }, data: { journey: journey as Prisma.InputJsonValue } });
      await db.auditLog.create({ data: { actor, action: 'admin.actions.save', detail: { slug: a.slug, what: `Guest actions: ${list.filter((x) => x.on).map((x) => x.en || x.th).join(', ') || 'none'}` } } });
      return ok();
    }
    case 'admin.missions.save': { // Set up → Play missions
      const event = await db.event.findUnique({ where: { slug: a.slug } });
      if (!event) return fail('event');
      const bad = await saveMissions(event.id, a.missions);
      if (bad) return fail(bad);
      await db.auditLog.create({ data: { actor, action: 'admin.missions.save', detail: { slug: a.slug, what: `Play missions: ${(a.missions ?? []).map((m) => `${m.nameTh}${m.on === false ? ' (off)' : ''}`).join(', ') || 'none'}` } } });
      return ok();
    }
    case 'admin.missions.resetQr': { // the printed QR codes of this mission stop working; print the new ones
      const m = await db.playMission.findUnique({ where: { id: String(a.id) }, include: { event: true } });
      if (!m || m.event.slug !== a.slug) return fail('mission');
      await db.playMission.update({ where: { id: m.id }, data: { qrVersion: { increment: 1 } } });
      await db.auditLog.create({ data: { actor, action: 'admin.missions.resetQr', detail: { slug: a.slug, what: `New QR codes for ${m.nameTh} — older prints no longer work` } } });
      return ok();
    }
    case 'admin.promos.save': { // Set up → Promotions: the whole list (order = priority); no approval step in this first version
      const event = await db.event.findUnique({ where: { slug: a.slug } });
      if (!event) return fail('event');
      const c = cleanPromos(a.promos, event.journey as JourneyConfig);
      if ('error' in c) return fail(c.error);
      const bad = await savePromos(event.id, c.rows);
      if (bad) return fail(bad);
      await db.auditLog.create({ data: { actor, action: 'admin.promos.save', detail: { slug: a.slug, what: `Promotions: ${c.rows.map((r) => `${r.titleTh} (${r.status})`).join(', ') || 'none'}` } } });
      return ok();
    }
    case 'admin.quiz.save': {
      const event = await db.event.findUnique({ where: { slug: a.slug } });
      if (!event) return fail('event');
      const quiz = (a.quiz ?? []).map((q) => ({ q: String(q.q ?? '').trim(), options: (q.options ?? []).map((o) => ({ th: String(o.th ?? '').trim(), type: o.type })) }));
      if (quiz.length < 1 || quiz.length > 6) return fail('1 to 6 questions');
      for (const q of quiz) {
        if (!q.q) return fail('every question needs text');
        if (q.options.length < 2 || q.options.length > 4) return fail(`“${q.q}” needs 2 to 4 answers`);
        if (q.options.some((o) => !o.th) || new Set(q.options.map((o) => o.th)).size !== q.options.length) return fail(`“${q.q}” has an empty or repeated answer`);
        if (q.options.some((o) => !['Speed', 'Power', 'Energy'].includes(o.type))) return fail('every answer points to Speed, Power or Energy');
      }
      await db.event.update({ where: { id: event.id }, data: { journey: { ...((event.journey ?? {}) as Record<string, unknown>), quiz } as Prisma.InputJsonValue } });
      await db.auditLog.create({ data: { actor, action: 'admin.quiz.save', detail: { slug: a.slug, what: `Play quiz: ${quiz.length} question${quiz.length === 1 ? '' : 's'}` } } });
      return ok();
    }
    case 'admin.attract.save': {
      const event = await db.event.findUnique({ where: { slug: a.slug } });
      if (!event) return fail('event');
      const t = { title: String(a.attract?.title ?? '').trim().slice(0, 60), highlight: String(a.attract?.highlight ?? '').trim().slice(0, 30), sub: String(a.attract?.sub ?? '').trim().slice(0, 120), subEn: String(a.attract?.subEn ?? '').trim().slice(0, 120) };
      if (!t.title) return fail('the headline is empty');
      if (t.highlight && !t.title.includes(t.highlight)) return fail('the highlighted word must be in the headline');
      await db.event.update({ where: { id: event.id }, data: { journey: { ...((event.journey ?? {}) as Record<string, unknown>), attract: t } as Prisma.InputJsonValue } });
      await db.auditLog.create({ data: { actor, action: 'admin.attract.save', detail: { slug: a.slug, what: `Landing headline: “${t.title}”` } } });
      return ok();
    }
    case 'admin.participant.answers': {
      const event = await db.event.findUnique({ where: { slug: a.slug } });
      const p = event ? await db.eventParticipation.findFirst({ where: { id: a.id, eventId: event.id } }) : null;
      if (!event || !p) return fail('participant');
      const form = formOf(event.journey as JourneyConfig);
      // the form's questions take what staff sent (an empty one is cleared); answers to questions no longer on the form stay
      const old = Object.entries((p.answers ?? {}) as Answers).filter(([k]) => !form.some((q) => q.id === k));
      const answers = { ...Object.fromEntries(old), ...cleanAnswers(form, a.answers ?? {}) };
      const missing = missingAnswers(form, answers);
      if (missing.length) return fail(`required: ${missing.join(', ')}`);
      await db.eventParticipation.update({ where: { id: p.id }, data: { answers: answers as Prisma.InputJsonValue } });
      await db.auditLog.create({ data: { actor, action: 'admin.participant.answers', detail: { slug: a.slug, participationId: p.id, what: `Corrected a guest's registration answers (${p.passNo})` } } });
      return ok();
    }
    case 'admin.event.delete': {
      const event = await db.event.findUnique({ where: { slug: a.slug }, include: { _count: { select: { participations: true } } } });
      if (!event) return fail('event');
      if (event._count.participations > 0) return fail('guests have joined — delete their data first');
      await db.event.delete({ where: { id: event.id } }); // its rules, coupons and sessions go with it; the audit log stays
      for (const s of await db.staff.findMany({ where: { events: { has: a.slug } } })) await db.staff.update({ where: { id: s.id }, data: { events: s.events.filter((x) => x !== a.slug) } });
      await db.auditLog.create({ data: { actor, action: 'admin.event.delete', detail: { slug: a.slug, what: `Deleted the event “${event.name}”` } } });
      return ok();
    }
    case 'admin.event.create': {
      const e = a.event;
      if (!e.name?.trim() || !e.brand?.trim()) return fail('name');
      e.look = { ...LOOKS[0].look, word: (e.brand || 'EVENT').toUpperCase().slice(0, 12), ...(e.look ?? {}) } as typeof e.look; // a missing part of the look takes the first preset
      { const bad = lookProblem(e.look as unknown as Record<string, unknown>); if (bad) return fail(bad); }
      const base = (e.slug?.trim() || e.name).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || `event-${Date.now().toString(36)}`;
      let slug = base;
      for (let i = 2; await db.event.findUnique({ where: { slug } }); i++) slug = `${base}-${i}`;
      const orgName = e.brand.trim();
      const org = (await db.organization.findFirst({ where: { name: orgName } })) ?? (await db.organization.create({ data: { name: orgName, brand: orgName } }));
      const prefix = (e.passPrefix?.trim().toUpperCase().replace(/[^A-Z0-9]/g, '') || e.name.replace(/[^A-Za-z0-9]/g, '').slice(0, 3).toUpperCase() || 'EVT').slice(0, 5);
      await db.event.create({ data: {
        slug, orgId: org.id, name: e.name.trim(), brand: orgName, dateTh: e.dateTh?.trim() || e.dateEn?.trim() || '', dateEn: e.dateEn?.trim() || '', placeTh: e.placeTh?.trim() || e.placeEn?.trim() || '', placeEn: e.placeEn?.trim() || '',
        status: e.status === 'open' ? 'open' : 'draft', isPublic: true, look: e.look as Prisma.InputJsonValue, passName: e.passName?.trim() || 'Pass', passPrefix: prefix,
      } });
      await db.auditLog.create({ data: { actor, action: 'admin.event.create', detail: { slug, what: `Event created (${e.status === 'open' ? 'published' : 'draft'})` } } });
      return ok({ slug });
    }
    case 'admin.event.purge': {
      const event = await db.event.findUnique({ where: { slug: a.slug } });
      if (!event) return fail('event');
      if (a.confirm.trim() !== event.name) return fail('confirm'); // the organizer types the event name
      const n = await db.eventParticipation.count({ where: { eventId: event.id } });
      await db.couponCode.deleteMany({ where: { coupon: { eventId: event.id } } });
      await db.eventParticipation.deleteMany({ where: { eventId: event.id } }); // consents, attempts, points, redemptions, sessions and media go with it
      await db.boothSession.deleteMany({ where: { eventId: event.id } }); // sessions held for a typed phone number
      await db.media.deleteMany({ where: { eventId: event.id } });
      await db.auditLog.create({ data: { actor, action: 'admin.event.purge', detail: { slug: a.slug, removed: n, what: `Deleted all event data: ${n} guest record${n === 1 ? '' : 's'}, their photos, points and codes` } } });
      return ok({ removed: n });
    }

    // H10 (made real 21 Nov 2026): the number typed at the booth → SMS code → every event holding photos for it, any event
    case 'claim.verify': {
      const phone = digits(a.phone);
      const r = await run({ type: 'auth.verify', phone, code: a.code, purpose: 'claim' });
      if (!r.ok) return r;
      const member = await db.member.findUnique({ where: { phone } });
      const waiting = await heldEvents(phone);
      if (!member) return ok({ exists: false, waiting: waiting.map((e) => ({ slug: e.slug, name: e.name, brand: e.brand })) }); // next: a short sign-up (claim.create)
      const claimed = await claimAll(member.id, phone, false, false); // a new registration shares nothing until the guest says so
      await signIn(member.id);
      return ok({ exists: true, claimed, already: claimed.length === 0 });
    }
    case 'claim.create': {
      const phone = await ticketPhone('claim');
      if (!phone) return fail('verify your phone first');
      let member = await db.member.findUnique({ where: { phone } });
      if (!member && (!a.nickname.trim() || a.nickname.trim().length > NICK_MAX)) return fail('nickname');
      if (!member) member = await db.member.create({ data: { phone, nickname: a.nickname.trim(), memberCode: newMemberCode(), consents: { create: { kind: 'captures_privacy', version: 'v1.0' } } } });
      const claimed = await claimAll(member.id, phone, a.share, a.marketing);
      await clearTicket();
      await signIn(member.id);
      return ok({ exists: true, claimed, already: claimed.length === 0 });
    }

    case 'reset': { // demo tools: wipes test guests / re-seeds Best — only where DEMO_TOOLS=on (local testing), never on a real server
      if (process.env.DEMO_TOOLS !== 'on') return fail('demo tools are off');
      await signOut();
      if (a.mode === 'best') {
        const best = await seedBest(db);
        await signIn(best.id);
      } else {
        await releaseUnusedCodes({ member: { isSeed: false } });
        await db.member.deleteMany({ where: { isSeed: false } }); // guests created while trying the app
      }
      return ok();
    }
    default:
      return fail(`unknown action ${String((a as { type?: string }).type)}`);
  }
}
