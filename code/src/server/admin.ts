/**
 * What the organizer (admin) screens read from the database — participants (R3/R4), reports (D1/E3), booth sessions (B5),
 * Live Gallery review (B6), events + point rules (E1/E4/E6/W1). Served by GET /api/admin/<thing>?event=<slug>.
 * Rules: a brand sees a guest's common fields only while share_with_brand is given; staff see the nickname and a masked phone.
 * No team sign-in yet (A2 is a later step) — every reader is treated as the event team (docs/decisions.md, 28 Oct 2026).
 */
import { formOf, profileAskOf, type Answers as FormAnswers } from '../data/form';
import type { JourneyConfig } from '../lib/state';
import { stagesOnOf } from '../lib/phase';
import { phase2On } from './phase';
import { db } from './db';
import { fmtPhone, hm } from './state';
import { DISTANCES, FREQS } from '../data/event-screens';
import { frameName } from '../data/booth-events';
import { attractOf, quizOf } from '../data/stage-screens';

export const STAGE_NAMES: Record<string, string> = { '01': 'Attract', '02': 'Register', '03': 'Play', '04': 'Capture', '05': 'Game', '06': 'Profile' };
export const GAME_NAMES: Record<string, string> = { tap: 'Tap challenge', reaction: 'Reaction', memory: 'Memory', spin: 'Spin wheel' };
const STATUS_WORD: Record<string, string> = { draft: 'Draft', open: 'Published', live: 'Live', ended: 'Completed' };
export const statusWord = (s: string) => STATUS_WORD[s] ?? s;

/** 0812344821 → 081-•••-4821 (what staff see). */
export const maskPhone = (d: string) => (d.length >= 7 ? `${d.slice(0, 3)}-•••-${d.slice(-4)}` : d);
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const enDate = (d: Date) => `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
export const dayTime = (d: Date) => `${d.getDate()} ${MONTHS[d.getMonth()]} · ${hm(d)}`;
export const frameLabel = (key: string) => frameName(key);
const pct = (n: number, of: number) => (of ? Math.round((n / of) * 100) : 0);

export async function eventBySlug(slug: string) {
  return db.event.findUnique({ where: { slug } });
}

type Answers = { distance?: string; freq?: string; interests?: string[] };
type Prefs = Record<string, unknown>;

/** The full participation record the admin screens are built from. */
export const FULL = {
  member: true, consents: true, attempts: { orderBy: { at: 'asc' as const } }, points: { orderBy: { at: 'asc' as const } },
  redemptions: { include: { coupon: true, code: true } }, sessions: { orderBy: { startedAt: 'asc' as const }, include: { media: true } },
  media: true,
};
export type Full = NonNullable<Awaited<ReturnType<typeof loadOne>>>;
async function loadOne(id: string) { return db.eventParticipation.findUnique({ where: { id }, include: FULL }); }

/** Stage done-when rules: 01–02 = joined, 03/05/06 = an attempt, 04 = a finished booth session. */
function stagesDone(p: Full) {
  const has = (stage: string) => p.attempts.some((a) => a.stage === stage);
  return { '01': true, '02': true, '03': has('03'), '04': p.sessions.some((s) => s.status === 'done'), '05': has('05'), '06': has('06') } as Record<string, boolean>;
}
const doneCount = (p: Full, on: string[]) => on.filter((c) => stagesDone(p)[c]).length;
/** The stages that are on for this event (MVP / phase 2 and the event's own switches) — what "finished all stages" counts. */
export const stagesOnFor = (e: { journey: unknown }) => stagesOnOf(e.journey as JourneyConfig, phase2On());
export const consent = (p: Full, kind: string) => p.consents.find((c) => c.kind === kind);
export const given = (p: Full, kind: string) => consent(p, kind)?.given ?? false;

/** 'On screen' | 'Waiting' | 'Hidden' | 'Withdrawn' | '—' */
function galleryState(p: Full) {
  const states = [...p.media, ...p.sessions.flatMap((s) => s.media)].map((m) => m.liveGallery);
  if (states.includes('approved')) return 'On screen';
  if (states.includes('sent')) return 'Waiting';
  if (states.includes('hidden')) return 'Hidden';
  if (p.attempts.some((a) => a.type === 'gallery') && !given(p, 'display')) return 'Withdrawn';
  return '—';
}

/** The newest thing the guest did, as "14:38 · played Tap challenge". */
function lastActivity(p: Full, passName: string) {
  const items: [Date, string][] = [[p.joinedAt, `got ${passName}`]];
  for (const a of p.attempts) {
    const r = a.result as { display?: string };
    const what = a.stage === '03' ? 'Play result saved' : a.type === 'ai' ? 'AI image saved' : a.type === 'gallery' ? 'sent a photo to the Live Gallery'
      : a.stage === '05' ? `played ${GAME_NAMES[a.type] ?? a.type}${r.display ? ` · ${r.display}` : ''}` : a.stage === '06' ? 'opened their profile' : a.stage;
    items.push([a.at, what]);
  }
  for (const s of p.sessions) if (s.doneAt) items.push([s.doneAt, `Captures booth ${s.boothCode} · photos ready`]);
  for (const r of p.redemptions) items.push([r.at, `redeemed ${r.coupon.en}`]);
  items.sort((a, b) => b[0].getTime() - a[0].getTime());
  return `${hm(items[0][0])} · ${items[0][1]}`;
}

export function rowOf(p: Full, passName: string, on: string[]) {
  const shared = given(p, 'share_with_brand');
  const ans = (p.answers ?? {}) as Answers;
  const dist = DISTANCES.find((d) => d.key === ans.distance);
  const play = p.attempts.find((a) => a.stage === '03');
  const earned = p.points.reduce((s, e) => s + e.points, 0);
  const spent = p.redemptions.reduce((s, r) => s + r.pointsSpent, 0);
  return {
    id: p.id, shared,
    nick: shared ? p.member.nickname : 'Guest', // common fields only while the guest shares them with the brand
    contact: shared ? maskPhone(p.member.phone) : '—',
    passNo: p.passNo, joinedAt: dayTime(p.joinedAt), source: p.source,
    group: dist?.name ?? '—', zone: dist?.zone ?? '—',
    type: play ? String((play.result as { type?: string }).type ?? '—') : '—',
    done: doneCount(p, on), gallery: galleryState(p), marketing: given(p, 'brand_marketing'),
    last: lastActivity(p, passName), points: earned - spent, earned, spent,
  };
}
export type ParticipantRow = ReturnType<typeof rowOf>;

/** R3 — every participation of the event + the counts for the saved views. */
export async function participantsOf(slug: string) {
  const event = await eventBySlug(slug);
  if (!event) return null;
  const list = (await db.eventParticipation.findMany({ where: { eventId: event.id }, include: FULL, orderBy: { joinedAt: 'desc' } })) as Full[];
  const on = stagesOnFor(event);
  const rows = list.map((p) => rowOf(p, event.passName, on));
  const waiting = list.filter((p) => galleryState(p) === 'Waiting').length;
  return {
    rows,
    stages: on.length,
    stats: { total: rows.length, finishedAll: rows.filter((r) => r.done === on.length).length, stuck: rows.filter((r) => r.done === 2).length, waitingGallery: waiting, marketing: rows.filter((r) => r.marketing).length },
    passName: event.passName,
  };
}

/** R4 — everything one guest did at this event (only common fields they share). */
export async function participantDetail(slug: string, id: string) {
  const event = await eventBySlug(slug);
  if (!event) return null;
  let p = await loadOne(id);
  if (!p) { // the design links to /participants/best — a nickname, pass number or CAPTURES ID code also opens the record
    const alt = await db.eventParticipation.findFirst({ where: { eventId: event.id, OR: [{ member: { nickname: { equals: id, mode: 'insensitive' } } }, { member: { memberCode: { equals: id, mode: 'insensitive' } } }, { passNo: { equals: id.startsWith('#') ? id : `#${id}`, mode: 'insensitive' } }] }, orderBy: { joinedAt: 'asc' } });
    p = alt ? await loadOne(alt.id) : null;
  }
  if (!p || p.eventId !== event.id) return null;
  const on = stagesOnFor(event);
  const asked = profileAskOf(event.journey as JourneyConfig);
  const row = rowOf(p, event.passName, on);
  const shared = row.shared;
  const ans = (p.answers ?? {}) as Answers;
  const prefs = (p.prefs ?? {}) as Prefs;
  const dist = DISTANCES.find((d) => d.key === ans.distance);
  const freq = FREQS.find((f) => f.key === ans.freq);
  const other = await db.eventParticipation.count({ where: { memberId: p.memberId, NOT: { eventId: event.id } } });
  const platform = await db.platformConsent.findFirst({ where: { memberId: p.memberId, kind: 'captures_privacy' }, orderBy: { givenAt: 'desc' } });
  const quizAnswers = (prefs.quizAnswers as Record<number, string>) ?? {};
  const at = (stage: string) => p.attempts.find((a) => a.stage === stage);

  // Journey timeline — one line per stage done, from the records
  const timeline: [string, string, string, string][] = [
    ['01', 'Attract', hm(p.joinedAt), p.source === 'link' ? 'Opened the event from the direct link / QR' : p.source === 'claim' ? 'Came in by claiming booth photos (H10)' : p.source === 'booth' ? 'Registered at a booth' : 'Found the event on the CAPTURES ID events hub'],
    ['02', 'Register', hm(p.joinedAt), `${event.passName} ${p.passNo}${dist ? ` · ${dist.name} · zone ${dist.zone}` : ''}`],
  ];
  const play = at('03');
  if (play) { const r = play.result as { game?: string; score?: number; answered?: number; type?: string }; timeline.push(['03', 'Play', hm(play.at), `${r.game === 'movement' ? 'Movement tracking' : 'Touch Reaction'} ${r.score ?? '—'} · quiz ${r.answered ?? 0}/4 · Move Type ${r.type ?? '—'}`]); }
  const done = p.sessions.filter((s) => s.status === 'done');
  if (done.length) { const s = done[0]; timeline.push(['04', 'Capture', hm(s.doneAt ?? s.startedAt), `${done.length} session${done.length === 1 ? '' : 's'} · ${s.media.filter((m) => m.kind === 'photo').length} photos · ${frameLabel(s.frame)} frame · ${s.boothCode}`]); }
  const ai = done.flatMap((s) => s.media.filter((m) => m.kind === 'ai').map((m) => ({ m, s })))[0]; // AI and Live Gallery are part of 04 Capture
  if (ai) timeline.push(['04', 'AI', hm(ai.m.createdAt), `AI image${ai.s.media.some((m) => m.kind === 'video') ? ' + video' : ''} · ${ai.s.boothCode}`]);
  const lg = p.attempts.find((a) => a.type === 'gallery');
  if (lg) timeline.push(['04', 'Live Gallery', hm(lg.at), `Sent photo ${(lg.result as { photo?: number }).photo ?? '—'} · display consent ${consent(p, 'display')?.version ?? 'v1.0'} · ${row.gallery.toLowerCase()}`]);
  const games = p.attempts.filter((a) => a.stage === '05');
  if (games.length) timeline.push(['05', 'Game', hm(games[games.length - 1].at), games.map((g) => `${GAME_NAMES[g.type] ?? g.type} ${(g.result as { display?: string }).display ?? ''}`).join(' · ')]);
  const prof = at('06');
  if (prof) timeline.push(['06', 'Profile', hm(prof.at), 'Opened the Profile page · registration details + quest results']);

  const media = [...p.sessions.flatMap((s) => s.media.map((m) => ({ ...m, boothCode: s.boothCode, frame: s.frame }))), ...p.media.filter((m) => !m.boothSessionId).map((m) => ({ ...m, boothCode: '', frame: '' }))]
    .map((m) => ({ id: m.id, kind: m.kind, index: m.index, gallery: m.liveGallery, frame: m.frame ? frameLabel(m.frame) : '', booth: m.boothCode }));

  return {
    ...row, stages: on.length,
    memberCode: shared ? p.member.memberCode : '—',
    // Standard profile: nickname + phone for every event; email, birth year and gender only when THIS event asks for them (R1) — and only while the guest shares.
    profileAsk: asked,
    email: shared && asked.includes('email') ? p.member.email : '', birthYear: shared && asked.includes('birthYear') ? p.member.birthYear : '',
    gender: shared && asked.includes('gender') ? p.member.gender : '', otherEvents: other,
    platformConsent: platform ? { version: platform.version, at: enDate(platform.givenAt) } : null,
    consents: ['share_with_brand', 'brand_marketing', 'display'].map((kind) => {
      const c = consent(p, kind);
      return { kind, version: c?.version ?? (kind === 'share_with_brand' ? event.shareVersion : kind === 'brand_marketing' ? event.mktVersion : 'v1.0'), given: c?.given ?? false, at: c ? hm(c.given ? c.givenAt : c.withdrawnAt ?? c.givenAt) : null };
    }),
    answers: { distance: dist?.label ?? '—', freq: freq?.longEn ?? '—', interests: ans.interests ?? [] },
    // R4: every question of this event's form with the guest's answer (raw values too, so staff can correct them)
    form: formOf(event.journey as JourneyConfig, slug),
    raw: (p.answers ?? {}) as FormAnswers,
    line: prefs.line === true,
    timeline,
    quiz: quizOf(event.journey as JourneyConfig).map((q, i) => ({ q: q.q, a: quizAnswers[i] ?? '—' })),
    media, retentionUntil: event.retentionUntil ? enDate(event.retentionUntil) : null,
    pointEntries: p.points.map((e) => ({ at: hm(e.at), what: e.whatEn, points: e.points })),
    redemptions: p.redemptions.map((r) => ({ at: hm(r.at), coupon: r.coupon.en, code: r.code.code, used: r.code.status === 'used', cost: r.pointsSpent })),
  };
}

/** D1 / E3 / W1 — counts for the event, straight from the tables. */
export async function reportsOf(slug: string) {
  const event = await eventBySlug(slug);
  if (!event) return null;
  const list = await db.eventParticipation.findMany({ where: { eventId: event.id }, include: FULL });
  const ps = list as Full[];
  const registered = ps.length;
  const perStage: Record<string, number> = {};
  for (const code of Object.keys(STAGE_NAMES)) perStage[code] = ps.filter((p) => stagesDone(p)[code]).length;
  const on = stagesOnFor(event);
  const finishedAll = ps.filter((p) => doneCount(p, on) === on.length).length;

  const sessions = await db.boothSession.findMany({ where: { eventId: event.id }, include: { media: true } });
  const allMedia = await db.media.findMany({ where: { eventId: event.id } });
  const count = (kind: string) => allMedia.filter((m) => m.kind === kind).length;
  const lg = { sent: allMedia.filter((m) => m.liveGallery === 'sent').length, approved: allMedia.filter((m) => m.liveGallery === 'approved').length, hidden: allMedia.filter((m) => m.liveGallery === 'hidden').length,
    withdrawn: ps.filter((p) => galleryState(p) === 'Withdrawn').length };

  const points = ps.flatMap((p) => p.points);
  const pointsGiven = points.reduce((s, e) => s + e.points, 0);
  const fromBooth = points.filter((e) => e.source.startsWith('booth:') || e.source.startsWith('claim:')).reduce((s, e) => s + e.points, 0);
  const guestsWithPoints = ps.filter((p) => p.points.length > 0).length;
  const spent = ps.flatMap((p) => p.redemptions).reduce((s, r) => s + r.pointsSpent, 0);
  const codes = await db.couponCode.findMany({ where: { coupon: { eventId: event.id } } });

  // 02 Register: runner groups · 03 Play: Move Types + top quiz answer per question
  const groups = DISTANCES.map((d) => { const n = ps.filter((p) => ((p.answers ?? {}) as Answers).distance === d.key).length; return { name: d.name, n, pct: pct(n, registered) }; });
  const plays = ps.map((p) => p.attempts.find((a) => a.stage === '03')).filter(Boolean) as Full['attempts'];
  const moveTypes = ['Speed', 'Power', 'Energy'].map((t) => ({ type: t, pct: pct(plays.filter((a) => (a.result as { type?: string }).type === t).length, plays.length) }));
  const QUIZ = quizOf(event.journey as JourneyConfig);   // this event's quiz (J3)
  const quizDone = ps.filter((p) => Object.keys((((p.prefs ?? {}) as Prefs).quizAnswers as object) ?? {}).length === QUIZ.length).length;
  const quizTop = QUIZ.map((q, i) => {
    const tally: Record<string, number> = {};
    let n = 0;
    for (const p of ps) { const a = (((p.prefs ?? {}) as Prefs).quizAnswers as Record<number, string> | undefined)?.[i]; if (a) { tally[a] = (tally[a] ?? 0) + 1; n += 1; } }
    const top = Object.entries(tally).sort((a, b) => b[1] - a[1])[0];
    return { q: q.q, a: top?.[0] ?? '—', pct: top ? pct(top[1], n) : 0 };
  });
  // registrations per hour (by joinedAt)
  const hours: Record<string, number> = {};
  for (const p of ps) { const k = `${String(p.joinedAt.getHours()).padStart(2, '0')}:00`; hours[k] = (hours[k] ?? 0) + 1; }
  const perHour = Object.entries(hours).sort(([a], [b]) => (a < b ? -1 : 1)).map(([h, n]) => ({ h, n }));
  // 05 Game · 06 Profile · consents
  const gamePlays = ps.flatMap((p) => p.attempts.filter((a) => a.stage === '05'));
  const bestTap = Math.max(0, ...gamePlays.filter((a) => a.type === 'tap').map((a) => Number((a.result as { value?: number }).value ?? 0)));
  const interests: Record<string, number> = {};
  for (const p of ps) for (const i of ((p.answers ?? {}) as Answers).interests ?? []) interests[i] = (interests[i] ?? 0) + 1;
  const topInterest = Object.entries(interests).sort((a, b) => b[1] - a[1])[0];
  const sources: Record<string, number> = {};
  for (const p of ps) sources[p.source] = (sources[p.source] ?? 0) + 1;

  return {
    registered, finishedAll, perStage, quizDone,
    sessions: { total: sessions.length, done: sessions.filter((s) => s.status === 'done').length, held: sessions.filter((s) => s.heldPhone && !s.participationId).length, open: sessions.filter((s) => s.status !== 'done' && s.status !== 'expired').length },
    media: { total: allMedia.length, photos: count('photo'), gifs: count('gif'), ai: count('ai'), videos: count('video') },
    liveGallery: lg,
    points: { given: pointsGiven, fromBooth, guests: guestsWithPoints, spent, average: guestsWithPoints ? Math.round(pointsGiven / guestsWithPoints) : 0 },
    coupons: { issued: codes.length, used: codes.filter((c) => c.status === 'used').length },
    groups, moveTypes, quizTop, perHour,
    // R1: how guests answered each choice question of the form
    answers: formOf(event.journey as JourneyConfig, slug).filter((q) => q.type !== 'text').map((q) => ({
      id: q.id, q: q.en || q.th,
      rows: q.options.map((o) => { const n = ps.filter((p) => { const v = ((p.answers ?? {}) as FormAnswers)[q.id]; return Array.isArray(v) ? v.includes(o.key) : v === o.key; }).length; return { label: o.en || o.th, n, pct: pct(n, registered) }; }),
    })),
    games: { plays: gamePlays.length, players: ps.filter((p) => p.attempts.some((a) => a.stage === '05')).length, bestTap },
    profileOpened: perStage['06'], marketingPct: pct(ps.filter((p) => given(p, 'brand_marketing')).length, registered),
    topInterest: topInterest ? { name: topInterest[0], pct: pct(topInterest[1], registered) } : null,
    lineFollows: ps.filter((p) => ((p.prefs ?? {}) as Prefs).line === true).length,
    sources,
  };
}
export type Reports = NonNullable<Awaited<ReturnType<typeof reportsOf>>>;

/** B5 — booth sessions (04 Capture), newest first. */
export async function sessionsOf(slug: string) {
  const event = await eventBySlug(slug);
  if (!event) return null;
  const sessions = await db.boothSession.findMany({ where: { eventId: event.id }, include: { media: true, participation: { include: { member: true, consents: true } } }, orderBy: { startedAt: 'desc' } });
  const guestOf = (p: { member: { nickname: string }; consents: { kind: string; given: boolean }[] } | null, held: string | null) =>
    p ? (p.consents.find((c) => c.kind === 'share_with_brand')?.given ? p.member.nickname : 'Guest') : held ? `Phone ${maskPhone(held)}` : '—';
  const rows = sessions.map((s) => {
    const photos = s.media.filter((m) => m.kind === 'photo').length;
    const gif = s.media.some((m) => m.kind === 'gif');
    const ai = s.media.some((m) => m.kind === 'ai');
    const status = s.status === 'done' ? (s.heldPhone && !s.participationId ? 'Waiting · claim by phone' : 'Ready') : s.status === 'expired' ? 'Expired' : 'Processing';
    return { id: s.sessionId, guest: guestOf(s.participation, s.heldPhone), booth: s.boothCode, frame: frameLabel(s.frame), ai,
      assets: photos || gif || ai ? `${photos} photo${photos === 1 ? '' : 's'}${gif ? ' · GIF' : ''}${ai ? ' · AI' : ''}` : 'no media yet', status, time: hm(s.doneAt ?? s.startedAt), at: (s.doneAt ?? s.startedAt).getTime() };
  });
  rows.sort((a, b) => b.at - a.at);
  return {
    rows,
    stats: { total: rows.length, ai: rows.filter((r) => r.ai).length, processing: rows.filter((r) => r.status === 'Processing').length, waitingClaim: rows.filter((r) => r.status.startsWith('Waiting')).length },
  };
}

/** B6 — photos sent to the Live Gallery (sent / approved / hidden), plus withdrawn ones, newest first. */
export async function galleryOf(slug: string) {
  const event = await eventBySlug(slug);
  if (!event) return null;
  const media = await db.media.findMany({
    where: { eventId: event.id, liveGallery: { in: ['sent', 'approved', 'hidden'] } },
    include: { boothSession: true, participation: { include: { member: true, consents: true } } }, orderBy: { createdAt: 'desc' },
  });
  const logs = await db.auditLog.findMany({ where: { action: 'admin.gallery.set' }, orderBy: { at: 'desc' } });
  const noteFor = (id: string) => { const l = logs.find((x) => (x.detail as { mediaId?: string }).mediaId === id); return l ? `Hidden by ${l.actor} · ${hm(l.at)}` : undefined; };
  const items = media.map((m) => {
    const p = m.participation;
    const name = p ? (p.consents.find((c) => c.kind === 'share_with_brand')?.given ? p.member.nickname : 'Guest') : '—';
    const kind = m.kind === 'ai' ? 'ai' : m.boothSession ? 'booth' : 'upload';
    return {
      id: m.id, name, time: hm(m.createdAt), kind, source: kind === 'booth' ? `${m.boothSession!.boothCode} Captures booth` : kind === 'ai' ? 'AI photo from the booth' : 'Upload from phone',
      band: m.boothSession ? frameLabel(m.boothSession.frame) : undefined, photo: m.index,
      state: m.liveGallery === 'sent' ? 'waiting' : m.liveGallery, consentVersion: p?.consents.find((c) => c.kind === 'display')?.version ?? 'v1.0',
      hiddenNote: m.liveGallery === 'hidden' ? noteFor(m.id) : undefined, at: m.createdAt.getTime(),
    };
  });
  // withdrawn: the guest sent a photo and later turned display consent off — the photo left the list at once
  const withdrawn = await db.eventParticipation.findMany({ where: { eventId: event.id, attempts: { some: { type: 'gallery' } }, consents: { some: { kind: 'display', given: false } } }, include: { member: true, consents: true, attempts: { where: { type: 'gallery' } } } });
  for (const p of withdrawn) {
    const c = p.consents.find((x) => x.kind === 'display')!;
    const shared = p.consents.find((x) => x.kind === 'share_with_brand')?.given;
    items.push({ id: `withdrawn-${p.id}`, name: shared ? p.member.nickname : 'Guest', time: hm(c.withdrawnAt ?? c.givenAt), kind: 'booth', source: 'Captures booth', band: undefined, photo: (p.attempts[0]?.result as { photo?: number })?.photo ?? 0,
      state: 'withdrawn', consentVersion: c.version, hiddenNote: `Guest withdrew consent ${hm(c.withdrawnAt ?? c.givenAt)} · removed from the list, can’t be restored`, at: (c.withdrawnAt ?? c.givenAt).getTime() });
  }
  items.sort((a, b) => b.at - a.at);
  // the last projector list export (D3 kind "gallery"), and how many approve / hide / restore happened after it
  const exp = (await db.auditLog.findMany({ where: { action: 'admin.export' }, orderBy: { at: 'desc' }, take: 60 })).find((l) => { const d = l.detail as { slug?: string; kind?: string }; return d.slug === slug && d.kind === 'gallery'; });
  const since = exp ? logs.filter((l) => l.at > exp.at && (l.detail as { slug?: string }).slug === slug).length + (await db.auditLog.count({ where: { action: 'admin.gallery.approveAll', at: { gt: exp.at } } })) : 0;
  const lastExport = exp ? { time: hm(exp.at), by: exp.actor, rows: Number((exp.detail as { rows?: number }).rows ?? 0), changesSince: since } : null;
  return { items, approved: items.filter((i) => i.state === 'approved').length, lastExport };
}

/** E1 — every event with its live counts; E4/E6/W1 — one event with point rules and its change log. */
export async function eventsList() {
  const events = await db.event.findMany({ include: { org: true, _count: { select: { participations: true } } }, orderBy: { dateEn: 'asc' } });
  const out = [];
  for (const e of events) {
    const ps = (await db.eventParticipation.findMany({ where: { eventId: e.id }, include: FULL })) as Full[];
    out.push({ slug: e.slug, name: e.name, brand: e.brand, org: e.org.name, status: e.status, statusWord: statusWord(e.status), dateEn: e.dateEn, dateTh: e.dateTh, placeEn: e.placeEn, placeTh: e.placeTh,
      isPublic: e.isPublic, registered: ps.length, finishedAll: ps.filter((p) => doneCount(p, stagesOnFor(e)) === stagesOnFor(e).length).length, retentionUntil: e.retentionUntil ? enDate(e.retentionUntil) : null, look: e.look });
  }
  return out;
}

export async function eventDetail(slug: string) {
  const e = await db.event.findUnique({ where: { slug }, include: { org: true, pointRules: { orderBy: { stage: 'asc' } }, _count: { select: { participations: true } } } });
  if (!e) return null;
  const logs = await db.auditLog.findMany({ where: { action: { startsWith: 'admin.' } }, orderBy: { at: 'desc' }, take: 60 });
  const log = logs.filter((l) => (l.detail as { slug?: string }).slug === slug).slice(0, 12).map((l) => ({ time: dayTime(l.at), what: String((l.detail as { what?: string }).what ?? l.action), who: l.actor }));
  const sources: Record<string, number> = {};
  for (const p of await db.eventParticipation.findMany({ where: { eventId: e.id }, select: { source: true } })) sources[p.source] = (sources[p.source] ?? 0) + 1;
  return {
    slug: e.slug, name: e.name, brand: e.brand, org: e.org.name, status: e.status, statusWord: statusWord(e.status), isPublic: e.isPublic,
    dateTh: e.dateTh, dateEn: e.dateEn, placeTh: e.placeTh, placeEn: e.placeEn, look: e.look as Record<string, string>,
    passName: e.passName, passPrefix: e.passPrefix, shareVersion: e.shareVersion, mktVersion: e.mktVersion, liveGallery: e.liveGallery,
    retentionUntil: e.retentionUntil ? e.retentionUntil.toISOString().slice(0, 10) : null, retentionText: e.retentionUntil ? enDate(e.retentionUntil) : null,
    registered: e._count.participations,
    pointRules: e.pointRules.map((r) => ({ stage: r.stage, points: r.points, limitKind: r.limitKind, cap: r.cap })),
    journey: (e.journey ?? {}) as { stagesOff?: string[]; frames?: string[]; games?: string[]; playGames?: string[] },
    // what this event uses right now (saved, or the designed default): the Play quiz (J3) and the landing headline (J2)
    quiz: quizOf(e.journey as JourneyConfig), attract: attractOf(e.journey as JourneyConfig),
    log, sources,
  };
}
export type EventDetail = NonNullable<Awaited<ReturnType<typeof eventDetail>>>;

/** 081-234-4821 for the "Show full number (logged)" button on R4. */
export async function revealPhone(slug: string, participationId: string, actor: string) {
  const p = await db.eventParticipation.findUnique({ where: { id: participationId }, include: { member: true, event: true, consents: true } });
  if (!p || p.event.slug !== slug) return null;
  if (!p.consents.find((c) => c.kind === 'share_with_brand')?.given) return null;
  await db.auditLog.create({ data: { actor, action: 'admin.phone.reveal', detail: { slug, participationId, what: `Showed a guest's full phone number (${p.passNo})` } } });
  return fmtPhone(p.member.phone);
}
