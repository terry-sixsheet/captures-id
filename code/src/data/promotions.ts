/**
 * Promotions (Krit, 17 Nov 2026) — a brand's offers shown to guests under "สำหรับคุณ" in the event's Profile tab.
 * Rules (shared by the server, the admin editor and its preview):
 *  - only guests who gave brand_marketing consent see any; withdrawing it hides them at once;
 *  - audience = registration answers (the event's own choice questions): every question with options picked must match; nothing picked = everyone;
 *  - each guest sees at most 1 featured + 2 cards; when more match, the higher one in the list wins;
 *  - status draft | live | paused; a live one before its start is "scheduled", after its end "ended" (both hidden from guests);
 *  - the link opens outside CAPTURES ID with campaign tags added; views and taps are counted per promotion (and per guest for "unique").
 * Per event only, no points. First version: no approval step (the event team publishes); approval and a daily brand email can come later.
 */
import type { Answers, FormQuestion } from './form';

export type PromoPlacement = 'featured' | 'card';
export type PromoStatus = 'draft' | 'live' | 'paused';
export type PromoAudience = Record<string, string[]>;

/** What the admin editor saves (admin.promos.save). Dates are YYYY-MM-DD (Bangkok), '' = no limit. */
export type PromoInput = {
  id: string; titleTh: string; titleEn: string; lineTh: string; lineEn: string; labelTh: string; labelEn: string;
  image: string; url: string; placement: PromoPlacement; audience: PromoAudience; status: PromoStatus; start: string; end: string;
};

/** What a guest is given — only the promotions picked for them, the link already tagged. */
export type GuestPromo = { id: string; placement: PromoPlacement; title: string; titleEn: string; line: string; lineEn: string; label: string; labelEn: string; image: string; url: string };

export const MAX_PROMOS = 20;
export const PER_GUEST = { featured: 1, card: 2 } as const;

/** Questions a promotion can target: the event's single / multiple choice questions (text answers cannot be matched). */
export const targetable = (form: FormQuestion[]) => form.filter((q) => q.type !== 'text' && q.options.length > 0);

/** Does a guest's registration fit the audience? Each question with picks must share at least one answer; no picks = everyone. */
export function matches(audience: PromoAudience | null | undefined, answers: Answers | null | undefined): boolean {
  for (const [qid, keys] of Object.entries(audience ?? {})) {
    if (!keys?.length) continue;
    const v = (answers ?? {})[qid];
    const given = Array.isArray(v) ? v : v ? [String(v)] : [];
    if (!given.some((k) => keys.includes(k))) return false;
  }
  return true;
}

/** Bangkok date (YYYY-MM-DD) → the moment it starts / ends there. */
export const dayStart = (d: string) => (d ? new Date(`${d}T00:00:00+07:00`) : null);
export const dayEnd = (d: string) => (d ? new Date(`${d}T23:59:59.999+07:00`) : null);
export const toDay = (d: Date | null | undefined) => (d ? new Date(d.getTime() + 7 * 3600_000).toISOString().slice(0, 10) : '');

export type PromoShownStatus = 'draft' | 'live' | 'paused' | 'scheduled' | 'ended';
/** The status people see: live before its start date = scheduled, after its end = ended. */
export function shownStatus(p: { status: string; startAt?: Date | string | null; endAt?: Date | string | null }, now = new Date()): PromoShownStatus {
  if (p.status !== 'live') return p.status === 'paused' ? 'paused' : 'draft';
  if (p.startAt && new Date(p.startAt) > now) return 'scheduled';
  if (p.endAt && new Date(p.endAt) < now) return 'ended';
  return 'live';
}
export const STATUS_WORD: Record<PromoShownStatus, string> = { draft: 'Draft', live: 'Live', paused: 'Paused', scheduled: 'Scheduled', ended: 'Ended' };

/** The promotions one guest sees, in list order: 1 featured + 2 cards at most. `list` must already be in priority order. */
export function pickFor<T extends { placement: string; audience: unknown; status: string; startAt?: Date | string | null; endAt?: Date | string | null }>(list: T[], answers: Answers, now = new Date()): T[] {
  const left: Record<string, number> = { ...PER_GUEST };
  const out: T[] = [];
  for (const p of list) {
    if (shownStatus(p, now) !== 'live' || !matches(p.audience as PromoAudience, answers)) continue;
    const slot = p.placement === 'featured' ? 'featured' : 'card';
    if (left[slot] > 0) { left[slot]--; out.push(p); }
  }
  return out.sort((a, b) => (a.placement === 'featured' ? 0 : 1) - (b.placement === 'featured' ? 0 : 1)); // the featured one first
}

/** The brand's link with campaign tags (kept if the brand already set them). */
export function taggedUrl(url: string, slug: string, id: string) {
  try {
    const u = new URL(url);
    if (!u.searchParams.has('utm_source')) u.searchParams.set('utm_source', 'captures-id');
    if (!u.searchParams.has('utm_medium')) u.searchParams.set('utm_medium', 'promotion');
    if (!u.searchParams.has('utm_campaign')) u.searchParams.set('utm_campaign', slug);
    if (!u.searchParams.has('utm_content')) u.searchParams.set('utm_content', id);
    return u.toString();
  } catch { return url; }
}

/** A link a promotion may open: https only. */
export const validPromoUrl = (u: string) => /^https:\/\/[^\s"'<>]+\.[^\s"'<>]+$/i.test(u.trim());

/** Sample promotions for Nike Move Bangkok (written once by the seed, as the event team would in Set up → Promotions). */
export const SAMPLE_PROMOS: Record<string, Omit<PromoInput, 'id'>[]> = {
  'nike-move-bkk': [
    { titleTh: 'Nike Pegasus 41', titleEn: 'Nike Pegasus 41', lineTh: 'ลองวิ่งได้ที่ Nike Store สยาม', lineEn: 'Try them on at Nike Store Siam', labelTh: 'แนะนำสำหรับสายวิ่ง', labelEn: 'Picked for runners',
      image: '', url: 'https://www.nike.com/th/w/pegasus-running-shoes', placement: 'featured', audience: { interests: ['Running'] }, status: 'live', start: '', end: '' },
    { titleTh: 'Nike Run Club', titleEn: 'Nike Run Club', lineTh: 'วิ่งกลุ่มทุกพฤหัส 19:00 · สวนเบญจกิติ', lineEn: 'Group run every Thursday 19:00 · Benjakitti Park', labelTh: 'ชวนวิ่ง', labelEn: 'Run with us',
      image: '', url: 'https://www.nike.com/th/nrc-app', placement: 'card', audience: {}, status: 'live', start: '', end: '' },
    { titleTh: 'Nike Store สยาม · ลด 15%', titleEn: 'Nike Store Siam · 15% off', lineTh: 'ทุกคนในงาน ถึง 30 พ.ย.', lineEn: 'For everyone at the event, until 30 Nov', labelTh: 'ส่วนลด', labelEn: 'Discount',
      image: '', url: 'https://www.nike.com/th/retail', placement: 'card', audience: {}, status: 'live', start: '', end: '' },
    { titleTh: 'Nike Vomero 18', titleEn: 'Nike Vomero 18', lineTh: 'นุ่มสำหรับระยะไกล', lineEn: 'Soft for the long miles', labelTh: 'สำหรับฮาล์ฟและมาราธอน', labelEn: 'For half and full marathon',
      image: '', url: 'https://www.nike.com/th/w/vomero-shoes', placement: 'card', audience: { distance: ['half', 'full'] }, status: 'paused', start: '', end: '' },
    { titleTh: 'Air Max Day', titleEn: 'Air Max Day', lineTh: 'ร่างข้อความ', lineEn: 'Draft', labelTh: '', labelEn: '',
      image: '', url: 'https://www.nike.com/th/air-max', placement: 'card', audience: { interests: ['Sneakers'] }, status: 'draft', start: '', end: '' },
  ],
};
