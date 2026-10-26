/**
 * Every action the app can ask for (lib/actions.ts), run against the database. Rules from docs/product.md and
 * docs/data-model.md live here: points only on success and once per source, consents per event, nothing crosses events.
 */
import { randomInt } from 'crypto';
import type { Prisma } from '@prisma/client';
import type { Action, ActionResult, CouponInput } from '@/lib/actions';
import { moveType, playGameOf, type PlayResult } from '@/data/stage-screens';
import { makeCode } from '@/data/sample';
import { db } from './db';
import { clearTicket, currentMemberId, setTicket, signIn, signOut, ticketPhone, token } from './session';
import { MAIN_EVENT, hm } from './state';
import { seedBest } from './seed-data';

const DEV_CODE = process.env.DEV_OTP_CODE ?? '123456';
const digits = (s: string) => s.replace(/\D/g, '');
const fail = (error: string): ActionResult => ({ ok: false, error });
const ok = (extra: Partial<ActionResult> = {}): ActionResult => ({ ok: true, ...extra });
const GAME_NAMES: Record<string, string> = { tap: 'Tap challenge', reaction: 'Reaction', memory: 'Memory', spin: 'Spin wheel' };
const SESSION_TH = ['ถ่ายรอบแรก', 'ถ่ายรอบที่ 2', 'ถ่ายรอบที่ 3'];
const SESSION_EN = ['1st session', '2nd session', '3rd session'];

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
async function join(memberId: string, slug: string, answers: Record<string, unknown>, share: boolean, marketing: boolean, source: string) {
  const event = await db.event.findUnique({ where: { slug } });
  if (!event) throw new Error('no such event');
  const prev = await db.eventParticipation.findUnique({ where: { memberId_eventId: { memberId, eventId: event.id } } });
  const p = prev
    ? await db.eventParticipation.update({ where: { id: prev.id }, data: { answers: answers as Prisma.InputJsonValue } }) // the same pass is kept (never a second one)
    : await db.eventParticipation.create({ data: { memberId, eventId: event.id, passNo: `#${event.passPrefix}-${String(randomInt(1000, 99999)).padStart(5, '0')}`, passToken: token(16), answers: answers as Prisma.InputJsonValue, source } });
  await setConsent(p.id, 'share_with_brand', share, event.shareVersion);
  await setConsent(p.id, 'brand_marketing', marketing, event.mktVersion);
  return p;
}
/** Move held booth sessions for a phone number into a participation; points once per session. */
async function attachHeld(phone: string, participationId: string, eventId: string) {
  const held = await db.boothSession.findMany({ where: { heldPhone: phone, participationId: null, eventId, status: 'done' } });
  for (const s of held) {
    await db.boothSession.update({ where: { id: s.id }, data: { participationId, heldPhone: null, claimedAt: new Date(), expiresAt: null } });
    await db.media.updateMany({ where: { boothSessionId: s.id }, data: { participationId } });
    await earnBooth(participationId, s.sessionId, s.boothCode, true);
  }
  return held.length;
}

export async function run(a: Action): Promise<ActionResult> {
  const memberId = await currentMemberId();
  const need = () => { if (!memberId) throw new Error('sign in first'); return memberId; };

  switch (a.type) {
    case 'auth.request': {
      const phone = digits(a.phone);
      if (phone.length < 9) return fail('phone');
      await db.otpCode.create({ data: { phone, code: DEV_CODE, purpose: a.purpose ?? 'sign_in', expiresAt: new Date(Date.now() + 10 * 60 * 1000) } });
      return ok({ devCode: DEV_CODE }); // no SMS is sent yet — the code is shown on screen in dev
    }
    case 'auth.verify': {
      const phone = digits(a.phone);
      const purpose = a.purpose ?? 'sign_in';
      let otp = await db.otpCode.findFirst({ where: { phone, purpose, usedAt: null, expiresAt: { gt: new Date() } }, orderBy: { createdAt: 'desc' } });
      // dev: the fixed code works even without a request first; a real SMS sender will require the request
      if (!otp && a.code === DEV_CODE) otp = await db.otpCode.create({ data: { phone, code: DEV_CODE, purpose, expiresAt: new Date(Date.now() + 10 * 60 * 1000) } });
      if (!otp || otp.code !== a.code) return fail('code');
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
      if (!a.nickname.trim()) return fail('nickname');
      const m = await db.member.create({ data: { phone, nickname: a.nickname.trim(), email: a.email?.trim() ?? '', birthYear: a.birthYear?.trim() ?? '', gender: a.gender ?? 'ไม่ระบุ', memberCode: newMemberCode(), consents: { create: { kind: 'captures_privacy', version: 'v1.0' } } } });
      await clearTicket();
      await signIn(m.id);
      return ok();
    }
    case 'member.update': {
      const id = need();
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
      await db.member.delete({ where: { id } });
      await signOut();
      return ok();
    }

    case 'event.join': {
      const id = need();
      if (!a.share) return fail('share_with_brand is required to join');
      await join(id, a.slug, a.answers ?? {}, a.share, a.marketing, a.source ?? 'hub');
      return ok();
    }
    case 'event.leave': {
      const p = await participation(need(), a.slug);
      if (p) await db.eventParticipation.delete({ where: { id: p.id } });
      return ok();
    }
    case 'consent.set': {
      const p = await participation(need(), a.slug);
      if (!p) return fail('not joined');
      await setConsent(p.id, a.kind, a.on, a.kind === 'brand_marketing' ? p.event.mktVersion : 'v1.0');
      if (a.kind === 'display' && !a.on) await db.media.updateMany({ where: { participationId: p.id }, data: { liveGallery: 'none' } }); // off the screen at once
      await db.auditLog.create({ data: { actor: p.memberId, action: 'consent.set', detail: { slug: a.slug, kind: a.kind, on: a.on } } });
      return ok();
    }
    case 'pref.set': {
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
      const prefs = (p as unknown as { prefs: Record<string, unknown> }).prefs ?? {};
      const g = playGameOf(prefs.playGame);
      const m = moveType((prefs.quizAnswers as Record<number, string>) ?? {}, g.score);
      const now = hm(new Date());
      const result: PlayResult = { type: m.type, pct: m.pct, game: g.key, score: g.score, answered: m.answered, playedAt: now, quizAt: now, scannedAt: now };
      const prev = await db.questAttempt.findFirst({ where: { participationId: p.id, stage: '03' } });
      if (prev) await db.questAttempt.update({ where: { id: prev.id }, data: { result } });
      else await db.questAttempt.create({ data: { participationId: p.id, stage: '03', type: 'play', result } });
      const rule = await db.pointRule.findUnique({ where: { eventId_stage: { eventId: p.eventId, stage: '03' } } });
      if (rule) await earn(p.id, 'play', rule.points, 'bolt', '03 Play · ผลจากบูธ', '03 Play · booth result');
      return ok();
    }
    case 'ai.done': {
      const p = await participation(need(), a.slug);
      if (!p) return fail('not joined');
      if (!(await db.questAttempt.findFirst({ where: { participationId: p.id, stage: '05' } })))
        await db.questAttempt.create({ data: { participationId: p.id, stage: '05', type: 'ai', result: { world: 'City Runner' } } });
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
      const photo = Number(prefs.lgPhoto ?? 0);
      if (!photo || !p.consents.find((c) => c.kind === 'display')?.given) return fail('pick a photo and tick the consent');
      const latest = await db.boothSession.findFirst({ where: { participationId: p.id, status: 'done' }, orderBy: { doneAt: 'desc' } });
      const m = latest ? await db.media.findFirst({ where: { boothSessionId: latest.id, kind: 'photo', index: photo } }) : null;
      if (m) await db.media.update({ where: { id: m.id }, data: { liveGallery: 'sent' } });
      else await db.media.create({ data: { eventId: p.eventId, participationId: p.id, kind: 'photo', index: photo, liveGallery: 'sent' } });
      if (!(await db.questAttempt.findFirst({ where: { participationId: p.id, stage: '06' } })))
        await db.questAttempt.create({ data: { participationId: p.id, stage: '06', type: 'gallery', result: { photo } } });
      return ok();
    }
    case 'game.result': {
      const p = memberId ? await participation(memberId, a.slug) : null;
      if (!p) return ok(); // not signed in / not joined: play for fun, nothing is kept and no points
      const at = await db.questAttempt.create({ data: { participationId: p.id, stage: '07', type: a.key, result: { display: a.display, value: a.value, booth: !!a.booth } } });
      if (a.key !== 'spin') {
        const rule = await db.pointRule.findUnique({ where: { eventId_stage: { eventId: p.eventId, stage: '07' } } });
        if (rule) {
          const got = await db.pointEntry.aggregate({ _sum: { points: true }, where: { participationId: p.id, source: { startsWith: 'game:' } } });
          if ((got._sum.points ?? 0) < (rule.cap ?? Infinity)) {
            const name = GAME_NAMES[a.key] + (a.booth ? ' · Game Booth' : '');
            await earn(p.id, `game:${at.id}`, rule.points, 'game', `07 Game · ${name}`, `07 Game · ${name}`);
          }
        }
      }
      return ok();
    }
    case 'profile.open': {
      const p = await participation(need(), a.slug);
      if (p && !(await db.questAttempt.findFirst({ where: { participationId: p.id, stage: '08' } })))
        await db.questAttempt.create({ data: { participationId: p.id, stage: '08', type: 'profile' } });
      return ok();
    }

    case 'coupon.redeem': {
      const p = await participation(need(), a.slug);
      if (!p) return fail('not joined');
      return db.$transaction(async (tx) => {
        const c = await tx.coupon.findUnique({ where: { id: a.couponId }, include: { _count: { select: { codes: true } } } });
        if (!c || c.eventId !== p.eventId || !c.on) return fail('coupon');
        if (c.stock - c.issuedBase - c._count.codes <= 0) return fail('gone');
        const mine = await tx.redemption.count({ where: { participationId: p.id, couponId: c.id } });
        if (mine >= c.perPerson) return fail('limit');
        const earned = await tx.pointEntry.aggregate({ _sum: { points: true }, where: { participationId: p.id } });
        const spent = await tx.redemption.aggregate({ _sum: { pointsSpent: true }, where: { participationId: p.id } });
        if ((earned._sum.points ?? 0) - (spent._sum.pointsSpent ?? 0) < c.cost) return fail('points');
        let code = makeCode(c.prefix);
        while (await tx.couponCode.findUnique({ where: { code } })) code = makeCode(c.prefix);
        const cc = await tx.couponCode.create({ data: { couponId: c.id, code, participationId: p.id } });
        await tx.redemption.create({ data: { participationId: p.id, couponId: c.id, codeId: cc.id, pointsSpent: c.cost } });
        return ok({ code });
      });
    }
    case 'code.used': {
      const cc = await db.couponCode.findUnique({ where: { code: a.code.trim().toUpperCase() } });
      if (!cc) return fail('not found');
      if (cc.status === 'used') return fail('used');
      await db.couponCode.update({ where: { id: cc.id }, data: { status: 'used', usedAt: new Date(), usedBy: a.by ?? 'staff' } });
      await db.auditLog.create({ data: { actor: a.by ?? 'staff', action: 'code.used', detail: { code: cc.code } } });
      return ok();
    }
    case 'admin.coupons.save': {
      const event = await db.event.findUnique({ where: { slug: a.slug }, include: { coupons: true } });
      if (!event) return fail('event');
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

    case 'claim.verify': {
      const phone = digits(a.phone);
      const r = await run({ type: 'auth.verify', phone, code: a.code, purpose: 'claim' });
      if (!r.ok) return r;
      const event = await db.event.findUnique({ where: { slug: MAIN_EVENT } });
      const member = await db.member.findUnique({ where: { phone } });
      if (!member || !event) return ok({ exists: false });
      const p = await join(member.id, MAIN_EVENT, {}, true, false, 'claim');
      const n = await attachHeld(phone, p.id, event.id);
      await signIn(member.id);
      return ok({ exists: true, already: n === 0 });
    }
    case 'claim.create': {
      const phone = await ticketPhone('claim');
      if (!phone) return fail('verify your phone first');
      const event = await db.event.findUnique({ where: { slug: MAIN_EVENT } });
      if (!event) return fail('event');
      let member = await db.member.findUnique({ where: { phone } });
      if (!member && !a.nickname.trim()) return fail('nickname');
      if (!member) member = await db.member.create({ data: { phone, nickname: a.nickname.trim(), memberCode: newMemberCode(), consents: { create: { kind: 'captures_privacy', version: 'v1.0' } } } });
      const p = await join(member.id, MAIN_EVENT, {}, a.share, a.marketing, 'claim');
      const n = await attachHeld(phone, p.id, event.id);
      await clearTicket();
      await signIn(member.id);
      return ok({ exists: true, already: n === 0 });
    }

    case 'reset': {
      await signOut();
      if (a.mode === 'best') {
        const best = await seedBest(db);
        await signIn(best.id);
      } else {
        await db.member.deleteMany({ where: { isSeed: false } }); // guests created while trying the app
      }
      return ok();
    }
    default:
      return fail(`unknown action ${String((a as { type?: string }).type)}`);
  }
}
