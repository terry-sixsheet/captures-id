/**
 * Sample data — the same story as the designs: Best at Nike Move Bangkok (Sat 24 Oct 2026), plus Kinetic Night Run and
 * Trailhead Expo. `seedAll` fills an empty database; `seedBest` rebuilds Best alone (the home page's "Reset demo").
 */
import type { PrismaClient } from '@prisma/client';
import { randomBytes } from 'crypto';
import { COUPONS, EVENTS, QUIZ } from '../data/sample';
import { REG_DEFAULT } from '../data/event-screens';
import { SAMPLE_FORMS } from '../data/form';
import { SAMPLE_BOOTH_LINKS } from '../data/booth-events';
import { SAMPLE_ACTIONS } from '../data/actions';
import { SAMPLE_PROMOS } from '../data/promotions';
import { SAMPLE_MISSIONS } from '../data/missions';
import { ID_EVENT_META } from '../data/id-screens';
import { COUPON_EXTRA, LEADERBOARDS, moveType } from '../data/stage-screens';

/** Sample J2 headlines (config, not code): Nike's campaign line and Trailhead's. */
const ATTRACT: Record<string, { title: string; highlight: string; sub: string; subEn: string }> = {
  'nike-move-bkk': { title: 'Unlock your move', highlight: 'move', sub: 'บัตรเดียว เล่นได้ทุกบูธ — ไม่ต้องกรอกซ้ำ', subEn: 'One pass for every booth — no forms twice' },
  'trailhead-2026': { title: 'Into the wild', highlight: 'wild', sub: 'งานเดินป่าและแคมป์ปิ้ง', subEn: 'The hiking and camping expo' },
};

/** Phase 2 on (web/.env PHASE2=on)? In the MVP, Best has no Play, Game, AI or Live Gallery records (src/lib/phase.ts). */
const phase2 = () => process.env.PHASE2 === 'on';

const tok = (n = 16) => randomBytes(n).toString('base64url');
const day = (y: number, m: number, d: number, h = 12, mi = 0) => new Date(y, m - 1, d, h, mi);
const STOCK: Record<string, number> = { c20: 500, tote: 400, drink: 800, tee: 100 };
const STATUS: Record<string, string> = { 'nike-move-bkk': 'live', 'kinetic-night-run': 'ended', 'trailhead-2026': 'open' };
export const BEST_PHONE = '0812344821';
const DEMO_HELD_SESSION = 'nmv-b04-held-1';

export async function seedAll(db: PrismaClient) {
  const nike = await db.organization.upsert({ where: { id: 'org-nike' }, create: { id: 'org-nike', name: 'Nike Thailand', brand: 'Nike' }, update: {} });
  const kin = await db.organization.upsert({ where: { id: 'org-kinetic' }, create: { id: 'org-kinetic', name: 'Kinetic Apparel', brand: 'Kinetic Apparel' }, update: {} });
  for (const e of EVENTS) {
    const meta = ID_EVENT_META[e.slug];
    await db.event.upsert({
      where: { slug: e.slug },
      create: {
        slug: e.slug, orgId: e.slug === 'nike-move-bkk' ? nike.id : kin.id, name: e.name, brand: e.brand, dateTh: e.date, dateEn: e.dateEn, placeTh: e.place, placeEn: e.placeEn,
        status: STATUS[e.slug] ?? e.status, isPublic: e.public, look: e.look, passName: meta.passName, passPrefix: meta.passPrefix,
        shareVersion: meta.shareVer, mktVersion: meta.mktVer, liveGallery: meta.liveGallery, retentionUntil: e.slug === 'nike-move-bkk' ? day(2027, 1, 24) : null,
        // sample config, set as each event team would: the landing headline (J2) and the registration questions (R1)
        journey: { ...(ATTRACT[e.slug] ? { attract: ATTRACT[e.slug] } : {}), ...(SAMPLE_FORMS[e.slug] ? { form: SAMPLE_FORMS[e.slug] } : {}), ...(SAMPLE_BOOTH_LINKS[e.slug] ? { boothEvent: SAMPLE_BOOTH_LINKS[e.slug] } : {}), ...(SAMPLE_ACTIONS[e.slug] ? { actions: SAMPLE_ACTIONS[e.slug] } : {}) } as object,
      },
      update: { look: e.look, status: STATUS[e.slug] ?? e.status },
    });
  }
  const ev = await db.event.findUniqueOrThrow({ where: { slug: 'nike-move-bkk' } });
  // W1 — only Captures photos, Play and Game earn points (27 Oct 2026)
  for (const [stage, points, limitKind, cap] of [['04', 20, 'per_session', 3], ['03', 15, 'once', null], ['05', 5, 'per_game', 25]] as const) {
    await db.pointRule.upsert({ where: { eventId_stage: { eventId: ev.id, stage } }, create: { eventId: ev.id, stage, points, limitKind, cap }, update: { points, limitKind, cap } });
  }
  // W2 — the sample coupons; "left" numbers come from issuedBase (codes given out before this database)
  for (const [i, c] of COUPONS.entries()) {
    await db.coupon.upsert({
      where: { id: c.id },
      create: { id: c.id, eventId: ev.id, th: c.th, en: c.en, whereTh: c.whereTh, whereEn: c.whereEn, cost: c.cost, stock: STOCK[c.id], issuedBase: STOCK[c.id] - c.left, perPerson: COUPON_EXTRA[c.id]?.perPerson ?? 1, icon: c.icon, prefix: c.prefix, sortOrder: i },
      update: {},
    });
  }
  // other guests on the leaderboards (nickname + initial as their nickname)
  const names = new Set([...LEADERBOARDS.tap, ...LEADERBOARDS.reaction, ...LEADERBOARDS.memory].map((r) => r.name));
  let n = 1;
  for (const name of names) {
    const phone = `0890000${String(n++).padStart(3, '0')}`;
    const m = await db.member.upsert({ where: { phone }, create: { phone, nickname: name, memberCode: `CAP-SEED-${String(n).padStart(4, '0')}`, isSeed: true }, update: { nickname: name } });
    const p = await db.eventParticipation.upsert({
      where: { memberId_eventId: { memberId: m.id, eventId: ev.id } },
      create: { memberId: m.id, eventId: ev.id, passNo: `#NMV-0${String(1000 + n)}`, passToken: tok(), joinedAt: day(2026, 10, 24, 11, n), consents: { create: [{ kind: 'share_with_brand', version: 'v3.0' }] } },
      update: {},
    });
    await db.questAttempt.deleteMany({ where: { participationId: p.id, stage: '05' } });
    const tap = LEADERBOARDS.tap.find((r) => r.name === name)?.score;
    const re = LEADERBOARDS.reaction.find((r) => r.name === name)?.score;
    const me = LEADERBOARDS.memory.find((r) => r.name === name)?.score;
    if (tap) await db.questAttempt.create({ data: { participationId: p.id, stage: '05', type: 'tap', result: { display: tap.toLocaleString('en-US'), value: tap }, at: day(2026, 10, 24, 14, 20) } });
    if (re) await db.questAttempt.create({ data: { participationId: p.id, stage: '05', type: 'reaction', result: { display: `${re} ms`, value: re }, at: day(2026, 10, 24, 14, 22) } });
    if (me) await db.questAttempt.create({ data: { participationId: p.id, stage: '05', type: 'memory', result: { display: `0:${String(me).padStart(2, '0')}`, value: me }, at: day(2026, 10, 24, 14, 25) } });
  }
  // Promotions — the Nike samples, written once (an event team's later edits are kept when the seed runs again)
  for (const [slug, list] of Object.entries(SAMPLE_PROMOS)) {
    const e = await db.event.findUnique({ where: { slug } });
    if (!e || (await db.promotion.count({ where: { eventId: e.id } }))) continue;
    for (const [i, x] of list.entries()) {
      await db.promotion.create({ data: { eventId: e.id, titleTh: x.titleTh, titleEn: x.titleEn, lineTh: x.lineTh, lineEn: x.lineEn, labelTh: x.labelTh, labelEn: x.labelEn, image: x.image, url: x.url, placement: x.placement, audience: x.audience, status: x.status, sortOrder: i } });
    }
  }
  // Play missions — the Nike samples, written once (later edits by the event team are kept)
  for (const [slug, list] of Object.entries(SAMPLE_MISSIONS)) {
    const e = await db.event.findUnique({ where: { slug } });
    if (!e || (await db.playMission.count({ where: { eventId: e.id } }))) continue;
    for (const [i, x] of list.entries()) {
      await db.playMission.create({ data: { eventId: e.id, nameTh: x.nameTh, nameEn: x.nameEn, howTh: x.howTh, howEn: x.howEn, whereTh: x.whereTh, whereEn: x.whereEn, image: x.image, on: x.on, sortOrder: i,
        results: { create: x.results.map((r, k) => ({ labelTh: r.labelTh, labelEn: r.labelEn, points: r.points, sortOrder: k })) } } });
    }
  }
  // team (A2): who can sign in to /admin — CAPTURES staff see every event, an event team only theirs (sample accounts)
  for (const t of STAFF) await db.staff.upsert({ where: { email: t.email }, create: t, update: { name: t.name, role: t.role, events: t.events } });
  return seedBest(db);
}

export const STAFF = [
  { email: 'krit@captures.co', name: 'Krit C.', role: 'captures', events: [] as string[] },
  { email: 'fah.j@nike.example', name: 'Fah J.', role: 'event', events: ['nike-move-bkk'] },
];

/** Best: joined Nike Move Bangkok and Kinetic Night Run, 70 points (2 booth sessions, Play, 3 games), photos, one held booth session to claim (H10). */
export async function seedBest(db: PrismaClient) {
  await db.couponCode.deleteMany({ where: { status: 'issued', participation: { member: { phone: BEST_PHONE } } } }); // her unused codes go back into stock
  await db.member.deleteMany({ where: { phone: BEST_PHONE } });
  await db.boothSession.deleteMany({ where: { sessionId: DEMO_HELD_SESSION } });
  const ev = await db.event.findUniqueOrThrow({ where: { slug: 'nike-move-bkk' } });
  const kinetic = await db.event.findUniqueOrThrow({ where: { slug: 'kinetic-night-run' } });

  const best = await db.member.create({
    data: {
      phone: BEST_PHONE, nickname: 'Best', email: 'best.k@example.com', birthYear: '2541', gender: 'ไม่ระบุ', memberCode: 'CAP-7K2M-Q9X4', isSeed: true, createdAt: day(2026, 10, 17),
      consents: { create: { kind: 'captures_privacy', version: 'v1.0', givenAt: day(2026, 10, 17) } },
    },
  });
  const quizAnswers = Object.fromEntries(QUIZ.map((q, i) => [i, q.a]));
  const p = await db.eventParticipation.create({
    data: {
      memberId: best.id, eventId: ev.id, passNo: '#NMV-03842', passToken: tok(), joinedAt: day(2026, 10, 24, 14, 2), source: 'link',
      answers: REG_DEFAULT, prefs: { frame: 'half', playGame: 'touch', quizAnswers, lgPhoto: 3 },
      consents: { create: [{ kind: 'share_with_brand', version: 'v3.0' }, { kind: 'brand_marketing', version: 'v2.1' }, { kind: 'display', version: 'v1.0' }] },
    },
  });
  // 03 Play
  const mt = moveType(quizAnswers, 32);
  const t = '14:09';
  if (phase2()) await db.questAttempt.create({ data: { participationId: p.id, stage: '03', type: 'play', at: day(2026, 10, 24, 14, 9), result: { type: mt.type, pct: mt.pct, game: 'touch', score: 32, answered: mt.answered, playedAt: t, quizAt: t, scannedAt: t } } });
  if (phase2()) await db.pointEntry.create({ data: { participationId: p.id, source: 'play', points: 15, icon: 'bolt', what: '03 Play · ผลจากบูธ', whatEn: '03 Play · booth result', at: day(2026, 10, 24, 14, 9) } });
  // 04 Capture — two booth sessions at B-04: the first one made an AI image + video, its photo 3 is on the Live Gallery screen
  for (const [i, [sid, h, mi]] of ([['nmv-b04-0001', 14, 15], ['nmv-b04-0002', 14, 50]] as const).entries()) {
    const s = await db.boothSession.create({ data: { sessionId: sid, boothCode: 'B-04', eventId: ev.id, participationId: p.id, status: 'done', frame: 'half', startedAt: day(2026, 10, 24, h, mi - 3), doneAt: day(2026, 10, 24, h, mi) } });
    for (const k of [1, 2, 3, 4]) await db.media.create({ data: { eventId: ev.id, participationId: p.id, boothSessionId: s.id, kind: 'photo', index: k, liveGallery: i === 0 && k === 3 ? 'approved' : 'none', createdAt: day(2026, 10, 24, h, mi) } });
    await db.media.create({ data: { eventId: ev.id, participationId: p.id, boothSessionId: s.id, kind: 'gif', index: 1, createdAt: day(2026, 10, 24, h, mi) } });
    if (i === 0 && phase2()) for (const kind of ['ai', 'video']) await db.media.create({ data: { eventId: ev.id, participationId: p.id, boothSessionId: s.id, kind, index: 1, createdAt: day(2026, 10, 24, h, mi) } });
    await db.pointEntry.create({ data: { participationId: p.id, source: `booth:${sid}`, points: 20, icon: 'spark', what: `ตู้ CAPTURES · B-04 · ${i === 0 ? 'ถ่ายรอบแรก' : 'ถ่ายรอบที่ 2'}`, whatEn: `CAPTURES booth · B-04 · ${i === 0 ? '1st' : '2nd'} session`, at: day(2026, 10, 24, h, mi) } });
  }
  // Live Gallery (part of 04 Capture), 06 Profile
  if (phase2()) await db.questAttempt.create({ data: { participationId: p.id, stage: '04', type: 'gallery', at: day(2026, 10, 24, 14, 30), result: { photo: 3 } } });
  await db.questAttempt.create({ data: { participationId: p.id, stage: '06', type: 'profile', at: day(2026, 10, 24, 14, 36) } });
  // 05 Game — 3 plays with points (15 of the 25 cap): tap 8,420 (best), tap 7,950, reaction 241 ms
  if (phase2()) for (const [type, display, value, h, mi] of [['tap', '8,420', 8420, 14, 20], ['tap', '7,950', 7950, 14, 31], ['reaction', '241 ms', 241, 14, 34]] as const) {
    const at = await db.questAttempt.create({ data: { participationId: p.id, stage: '05', type, at: day(2026, 10, 24, h, mi), result: { display, value } } });
    const name = type === 'tap' ? 'Tap challenge' : 'Reaction';
    await db.pointEntry.create({ data: { participationId: p.id, source: `game:${at.id}`, points: 5, icon: 'game', what: `05 Game · ${name}`, whatEn: `05 Game · ${name}`, at: day(2026, 10, 24, h, mi) } });
  }
  // Kinetic Night Run (ended): shared, no marketing
  await db.eventParticipation.create({
    data: { memberId: best.id, eventId: kinetic.id, passNo: '#KNR-01177', passToken: tok(), joinedAt: day(2026, 10, 17, 18, 0), source: 'hub', answers: {},
      consents: { create: [{ kind: 'share_with_brand', version: 'v2.0' }, { kind: 'brand_marketing', version: 'v1.2', given: false, withdrawnAt: day(2026, 10, 17) }] } },
  });
  // H10 — a booth session where Best's number was typed at the booth, waiting to be claimed
  const held = await db.boothSession.create({ data: { sessionId: DEMO_HELD_SESSION, boothCode: 'B-04', eventId: ev.id, heldPhone: BEST_PHONE, status: 'done', frame: 'speed', doneAt: new Date(), expiresAt: new Date(Date.now() + 7 * 24 * 3600 * 1000) } });
  for (const k of [1, 2, 3, 4]) await db.media.create({ data: { eventId: ev.id, boothSessionId: held.id, kind: 'photo', index: k } });
  await db.media.create({ data: { eventId: ev.id, boothSessionId: held.id, kind: 'gif', index: 1 } });
  return best;
}
