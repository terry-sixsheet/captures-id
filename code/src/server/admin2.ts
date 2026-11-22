/**
 * More organizer reads (28 Oct 2026, "lean and minimal" pass): journey switches (J1–J7), members (A1), media list (D2),
 * CSV exports (D3 / W3 / B6), the overview's activity feed, booths seen in sessions, and the setup checklist.
 */
import { answerText, formOf, profileAskOf, type Answers as FormAnswers } from '../data/form';
import { db } from './db';
import { promoReport } from './promotions';
import { toDay } from '@/data/promotions';
import { fmtPhone, hm } from './state';
import { consent, dayTime, enDate, eventBySlug, frameLabel, FULL, GAME_NAMES, given, maskPhone, rowOf, STAGE_NAMES, stagesOnFor, statusWord, type Full } from './admin';
import type { JourneyConfig } from '../lib/state';
import { stageIsOn } from '../lib/phase';
import { phase2On } from './phase';

export const journeyOf = (e: { journey: unknown }) => ((e.journey ?? {}) as JourneyConfig);

/** A1 — everyone with a CAPTURES ID (CAPTURES staff only). */
export async function membersList() {
  const members = await db.member.findMany({ include: { participations: { include: { event: true, consents: true } }, consents: true }, orderBy: { createdAt: 'desc' } });
  const weekAgo = Date.now() - 7 * 24 * 3600 * 1000;
  const deleted = await db.auditLog.count({ where: { action: 'member.delete', at: { gte: new Date(Date.now() - 30 * 24 * 3600 * 1000) } } });
  const rows = members.map((m) => ({
    id: m.id, nick: m.nickname, cid: m.memberCode, phone: maskPhone(m.phone), email: m.email, birthYear: m.birthYear, gender: m.gender, since: enDate(m.createdAt), isSeed: m.isSeed,
    events: m.participations.map((p) => {
      const c = (kind: string) => p.consents.find((x) => x.kind === kind);
      return { slug: p.event.slug, name: p.event.name, date: p.event.dateEn, status: statusWord(p.event.status), participationId: p.id, passNo: p.passNo,
        share: c('share_with_brand')?.given ?? false, marketing: c('brand_marketing')?.given ?? false, shareVersion: c('share_with_brand')?.version ?? '', mktVersion: c('brand_marketing')?.version ?? '' };
    }),
    privacy: (() => { const c = m.consents.find((x) => x.kind === 'captures_privacy'); return c ? { version: c.version, at: enDate(c.givenAt) } : null; })(),
  }));
  return { rows, stats: { total: rows.length, newThisWeek: members.filter((m) => m.createdAt.getTime() >= weekAgo).length, inTwo: rows.filter((r) => r.events.length >= 2).length, deletedThisMonth: deleted } };
}

/** A1 — the full phone number of one member, logged. */
export async function revealMemberPhone(memberId: string, actor: string) {
  const m = await db.member.findUnique({ where: { id: memberId } });
  if (!m) return null;
  await db.auditLog.create({ data: { actor, action: 'admin.phone.reveal', detail: { memberCode: m.memberCode, what: `Showed a member's full phone number (${m.memberCode})` } } });
  return fmtPhone(m.phone);
}

/** D2 — every media row of the event with who / where / Live Gallery state, newest first. */
export async function mediaOf(slug: string) {
  const event = await eventBySlug(slug);
  if (!event) return null;
  const media = await db.media.findMany({ where: { eventId: event.id }, include: { boothSession: true, participation: { include: { member: true, consents: true } } }, orderBy: { createdAt: 'desc' } });
  const items = media.map((m) => {
    const p = m.participation;
    const shared = p?.consents.find((c) => c.kind === 'share_with_brand')?.given;
    return {
      id: m.id, kind: m.kind, index: m.index, booth: m.boothSession?.boothCode ?? '—',
      frame: m.boothSession ? frameLabel(m.boothSession.frame) : '—', frameKey: m.boothSession?.frame ?? 'none', sessionId: m.boothSession?.sessionId ?? '—',
      guest: p ? (shared ? p.member.nickname : 'Guest') : m.boothSession?.heldPhone ? `Phone ${maskPhone(m.boothSession.heldPhone)} · not claimed` : '—', participationId: p?.id ?? null, passNo: p?.passNo ?? null,
      gallery: m.liveGallery === 'approved' ? 'On screen' : m.liveGallery === 'sent' ? 'Waiting' : m.liveGallery === 'hidden' ? 'Hidden' : '—',
      time: dayTime(m.createdAt), url: m.url,
    };
  });
  const n = (k: string) => items.filter((i) => i.kind === k).length;
  return { items, retentionUntil: event.retentionUntil ? enDate(event.retentionUntil) : null, counts: { total: items.length, photos: n('photo'), gifs: n('gif'), ai: n('ai'), videos: n('video') } };
}

// ------------------------------------------------------------------ D3 exports (CSV; consent-checked; the route logs each one)
export type ExportKind = 'guests' | 'activity' | 'media' | 'gallery' | 'redemptions' | 'consents' | 'promotions' | 'missions';
export type ExportOnly = 'all' | 'marketing' | 'display';
export const EXPORT_KINDS: { kind: ExportKind; title: string; sub: string }[] = [
  { kind: 'guests', title: 'Guests & profile', sub: 'One row per guest: pass, group, Move Type, stages done, points, consents' },
  { kind: 'activity', title: 'Stage activity', sub: 'One row per stage a guest finished, with the result' },
  { kind: 'media', title: 'Media list', sub: 'Photos, GIFs, AI image + video, with booth and frame' },
  { kind: 'gallery', title: 'Live Gallery list', sub: 'Approved photos for the projector (B6), newest first' },
  { kind: 'redemptions', title: 'Coupon redemptions', sub: 'Codes given and used, with the guest' },
  { kind: 'consents', title: 'Consent log', sub: 'Given / withdrawn, with versions' },
  { kind: 'missions', title: 'Play missions', sub: 'One row per guest result: mission, result, points, when' },
  { kind: 'promotions', title: 'Promotions', sub: 'One row per promotion: who sees it, dates, views, taps, unique guests (no guest data)' },
];
const csvCell = (v: unknown) => { const raw = v == null ? '' : String(v); const s = typeof v === 'string' && /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw; // guest text never runs as a spreadsheet formula
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
const toCsv = (head: string[], rows: unknown[][]) => '﻿' + [head, ...rows].map((r) => r.map(csvCell).join(',')).join('\r\n') + '\r\n';
const iso = (d: Date | null | undefined) => (d ? d.toISOString().replace('T', ' ').slice(0, 19) : '');

export async function exportCsv(slug: string, kind: ExportKind, only: ExportOnly) {
  const event = await eventBySlug(slug);
  if (!event) return null;
  const all = (await db.eventParticipation.findMany({ where: { eventId: event.id }, include: FULL, orderBy: { joinedAt: 'asc' } })) as Full[];
  // consent filter: a marketing export only reaches guests with brand_marketing; a display export only guests with display consent
  const ps = all.filter((p) => only === 'all' || (only === 'marketing' ? given(p, 'brand_marketing') : given(p, 'display')));
  const name = (p: Full) => (given(p, 'share_with_brand') ? p.member.nickname : 'Guest');
  let head: string[] = [];
  let rows: unknown[][] = [];
  if (kind === 'guests') {
    const form = formOf(event.journey as JourneyConfig);
    const askedAll = profileAskOf(event.journey as JourneyConfig); // the email column stays in the file, filled only when this event asks for email
    const asked = askedAll.filter((k) => k !== 'email'); // email is already a column; birth year and gender join it when this event asks for them
    head = ['pass_no', 'nickname', 'phone_masked', 'email', 'joined_at', 'source', 'group', 'zone', 'move_type', 'stages_done', 'points_earned', 'points_spent', 'share_with_brand', 'marketing', 'display', 'live_gallery', ...asked.map((k) => (k === 'birthYear' ? 'birth_year' : 'gender')), ...form.map((q) => q.en || q.th)]; // + one column per registration question (R1)
    const on = stagesOnFor(event);
    rows = ps.map((p) => { const r = rowOf(p, event.passName, on); return [p.passNo, r.nick, r.contact, r.shared && askedAll.includes('email') ? p.member.email : '', iso(p.joinedAt), p.source, r.group, r.zone, r.type, r.done, r.earned, r.spent, r.shared, r.marketing, given(p, 'display'), r.gallery, ...asked.map((k) => (r.shared ? (k === 'birthYear' ? p.member.birthYear : p.member.gender) : '')), ...form.map((q) => answerText(q, ((p.answers ?? {}) as FormAnswers)[q.id], true))]; });
  } else if (kind === 'activity') {
    head = ['pass_no', 'nickname', 'stage', 'type', 'result', 'at'];
    for (const p of ps) {
      for (const a of p.attempts) rows.push([p.passNo, name(p), `${a.stage} ${STAGE_NAMES[a.stage] ?? ''}`, a.type, JSON.stringify(a.result), iso(a.at)]);
      for (const s of p.sessions.filter((x) => x.status === 'done')) rows.push([p.passNo, name(p), '04 Capture', 'booth', JSON.stringify({ sessionId: s.sessionId, booth: s.boothCode, frame: s.frame, photos: s.media.filter((m) => m.kind === 'photo').length }), iso(s.doneAt)]);
    }
    rows.sort((a, b) => String(a[5]).localeCompare(String(b[5])));
  } else if (kind === 'media') {
    head = ['media_id', 'pass_no', 'nickname', 'kind', 'index', 'session_id', 'booth', 'frame', 'live_gallery', 'url', 'created_at'];
    for (const p of ps) for (const s of p.sessions) for (const m of s.media) rows.push([m.id, p.passNo, name(p), m.kind, m.index, s.sessionId, s.boothCode, frameLabel(s.frame), m.liveGallery, m.url, iso(m.createdAt)]);
  } else if (kind === 'gallery') {
    head = ['order', 'media_id', 'pass_no', 'nickname', 'photo', 'booth', 'frame', 'consent_version', 'sent_at'];
    const items: unknown[][] = [];
    for (const p of ps) {
      if (!given(p, 'display')) continue; // withdrawn consent never exports
      for (const s of p.sessions) for (const m of s.media) if (m.liveGallery === 'approved') items.push([0, m.id, p.passNo, name(p), m.index, s.boothCode, frameLabel(s.frame), consent(p, 'display')?.version ?? 'v1.0', iso(m.createdAt)]);
    }
    items.sort((a, b) => String(b[8]).localeCompare(String(a[8])));
    rows = items.map((r, i) => [i + 1, ...r.slice(1)]);
  } else if (kind === 'redemptions') {
    head = ['redeemed_at', 'pass_no', 'nickname', 'coupon', 'code', 'points', 'status', 'used_by', 'used_at'];
    for (const p of ps) for (const r of p.redemptions) rows.push([iso(r.at), p.passNo, name(p), r.coupon.en, r.code.code, r.pointsSpent, r.code.status, r.code.usedBy ?? '', iso(r.code.usedAt)]);
    // codes whose guest has since left the event or deleted their CAPTURES ID: the code stays (it may be in someone's hand), without the person
    const left = await db.couponCode.findMany({ where: { coupon: { eventId: event.id }, redemption: null, status: { not: 'free' } }, include: { coupon: true } });
    for (const c of left) rows.push([iso(c.issuedAt), '', '(guest removed)', c.coupon.en, c.code, '', c.status, c.usedBy ?? '', iso(c.usedAt)]);
    rows.sort((a, b) => String(b[0]).localeCompare(String(a[0])));
  } else if (kind === 'missions') {
    head = ['pass_no', 'nickname', 'mission', 'result', 'points', 'scanned_at'];
    const claims = await db.missionClaim.findMany({ where: { participationId: { in: ps.map((p) => p.id) } }, include: { mission: true, result: true }, orderBy: { at: 'asc' } });
    const byId = new Map(ps.map((p) => [p.id, p]));
    rows = claims.map((c) => { const p = byId.get(c.participationId)!; return [p.passNo, name(p), c.mission.nameEn || c.mission.nameTh, c.result.labelEn || c.result.labelTh, c.points, iso(c.at)]; });
  } else if (kind === 'promotions') {
    head = ['order', 'title', 'placement', 'status', 'start', 'end', 'who_sees_it', 'link', 'views', 'unique_viewers', 'taps', 'unique_tappers', 'tap_rate_pct'];
    const qs = formOf(event.journey as JourneyConfig);
    const list = await db.promotion.findMany({ where: { eventId: event.id }, orderBy: { sortOrder: 'asc' } });
    const stats = new Map((await promoReport(event.id)).map((x) => [x.id, x]));
    rows = list.map((p, i) => {
      const st = stats.get(p.id)!;
      const who = Object.entries((p.audience ?? {}) as Record<string, string[]>).map(([qid, keys]) => { const q = qs.find((x) => x.id === qid); return `${q?.en || q?.th || qid}: ${keys.map((k) => q?.options.find((o) => o.key === k)?.en ?? k).join(' / ')}`; }).join('; ') || 'Everyone with marketing consent';
      return [i + 1, p.titleTh, p.placement, st.status, toDay(p.startAt), toDay(p.endAt), who, p.url, st.views, st.viewers, st.taps, st.tappers, st.views ? Math.round((st.taps / st.views) * 1000) / 10 : 0];
    });
  } else if (kind === 'consents') {
    head = ['pass_no', 'nickname', 'consent', 'version', 'given', 'given_at', 'withdrawn_at'];
    for (const p of ps) for (const c of p.consents) rows.push([p.passNo, name(p), c.kind, c.version, c.given, iso(c.givenAt), iso(c.withdrawnAt)]);
  }
  const stamp = new Date().toISOString().slice(0, 10);
  return { filename: `${slug}-${kind}${only === 'all' ? '' : `-${only}`}-${stamp}.csv`, csv: toCsv(head, rows), rows: rows.length };
}

/** D3 / B6 aside — the last exports of this event, from the audit log. */
export async function exportLog(slug: string, kind?: ExportKind) {
  const logs = await db.auditLog.findMany({ where: { action: 'admin.export' }, orderBy: { at: 'desc' }, take: 120 });
  return logs.filter((l) => { const d = l.detail as { slug?: string; kind?: string }; return d.slug === slug && (!kind || d.kind === kind); }).slice(0, 10)
    .map((l) => { const d = l.detail as { what?: string; kind?: string; rows?: number }; return { time: dayTime(l.at), at: l.at.getTime(), what: String(d.what ?? ''), who: l.actor, kind: String(d.kind ?? ''), rows: Number(d.rows ?? 0) }; });
}

/** E3 — the latest things guests did (joins, stages, booth sessions, coupons), newest first. */
export async function recentActivity(slug: string, take = 8) {
  const event = await eventBySlug(slug);
  if (!event) return [];
  const ps = (await db.eventParticipation.findMany({ where: { eventId: event.id }, include: FULL, orderBy: { joinedAt: 'desc' }, take: 200 })) as Full[];
  const on = stagesOnFor(event);
  const items: { at: Date; what: string; stage: string }[] = [];
  for (const p of ps) {
    const n = given(p, 'share_with_brand') ? p.member.nickname : 'A guest';
    items.push({ at: p.joinedAt, what: `${n} got ${event.passName} ${p.passNo}`, stage: '02 Register' });
    for (const a of p.attempts) {
      if (!on.includes(a.stage) || ((a.type === 'ai' || a.type === 'gallery') && !phase2On())) continue; // only what guests can do now
      const r = a.result as { display?: string; type?: string };
      const what = a.stage === '03' ? `${n} · Play result · Move Type ${r.type ?? ''}` : a.type === 'ai' ? `${n} · AI image saved` : a.type === 'gallery' ? `${n} sent a photo to the Live Gallery`
        : a.stage === '05' ? `${n} played ${GAME_NAMES[a.type] ?? a.type}${r.display ? ` · ${r.display}` : ''}` : `${n} opened their profile`;
      items.push({ at: a.at, what, stage: `${a.stage} ${STAGE_NAMES[a.stage]}` });
    }
    for (const s of p.sessions) if (s.doneAt) items.push({ at: s.doneAt, what: `${n} · ${s.media.filter((m) => m.kind === 'photo').length} photos at ${s.boothCode}`, stage: '04 Capture' });
    for (const r of p.redemptions) items.push({ at: r.at, what: `${n} redeemed ${r.coupon.en}`, stage: 'Coupons' });
  }
  items.sort((a, b) => b.at.getTime() - a.at.getTime());
  return items.slice(0, take).map((i) => ({ time: dayTime(i.at), what: i.what, stage: i.stage }));
}

/** E3 / D1 — booth codes seen in this event's sessions (reported by the booth software), with counts. */
export async function boothsOf(slug: string) {
  const event = await eventBySlug(slug);
  if (!event) return [];
  const sessions = await db.boothSession.findMany({ where: { eventId: event.id }, orderBy: { startedAt: 'desc' } });
  const by: Record<string, { code: string; sessions: number; held: number; last: Date }> = {};
  for (const s of sessions) {
    const b = by[s.boothCode] ?? { code: s.boothCode, sessions: 0, held: 0, last: s.startedAt };
    b.sessions += 1;
    if (s.heldPhone && !s.participationId) b.held += 1;
    if (s.startedAt > b.last) b.last = s.startedAt;
    by[s.boothCode] = b;
  }
  return Object.values(by).sort((a, b) => a.code.localeCompare(b.code)).map((b) => ({ ...b, last: hm(b.last) }));
}

/** A3 — everyone who can sign in to the admin side, and the events they can be given. */
export async function teamList() {
  const [staff, events] = await Promise.all([db.staff.findMany({ orderBy: [{ role: 'asc' }, { name: 'asc' }] }), db.event.findMany({ select: { slug: true, name: true }, orderBy: { name: 'asc' } })]);
  return { rows: staff.map((s) => ({ id: s.id, email: s.email, name: s.name, role: s.role, events: s.events, since: enDate(s.createdAt) })), events };
}

/** E3 — setup checklist, counted from the database. */
export async function checklistOf(slug: string) {
  const e = await db.event.findUnique({ where: { slug }, include: { pointRules: true, coupons: true } });
  if (!e) return [];
  const look = (e.look ?? {}) as { cover?: string };
  const rules = e.pointRules.filter((r) => stageIsOn(e.journey as JourneyConfig, r.stage, phase2On())).length; // in the MVP only the Captures rule counts
  const couponsOn = e.coupons.filter((c) => c.on).length;
  return [
    { ok: !!look.cover, text: look.cover ? 'Event look & cover picture set' : 'No cover picture yet', href: '/settings' },
    { ok: e.isPublic && e.status !== 'draft', text: !e.isPublic ? 'Private — link or QR only' : e.status === 'draft' ? 'Listed on the CAPTURES ID events hub once published' : 'Listed on the CAPTURES ID events hub', href: '/settings' },
    { ok: rules > 0, text: rules ? `Points on · ${rules} earn rule${rules === 1 ? '' : 's'}` : 'Points off (no earn rules yet)', href: '/points' },
    { ok: couponsOn > 0, text: `${couponsOn} coupon${couponsOn === 1 ? '' : 's'} showing to guests`, href: '/points/coupons' },
    { ok: !!e.retentionUntil, text: e.retentionUntil ? `Event data deleted on ${enDate(e.retentionUntil)}` : 'No delete date for event data', href: '/settings' },
  ];
}
