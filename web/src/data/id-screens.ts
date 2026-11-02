/**
 * Data + small helpers for the CAPTURES ID platform pages (H2–H11, routes under /id).
 * Per-event extras that the shared sample (src/data/sample.ts) does not carry: brand short name, consent versions,
 * what each brand asked for. Numbers and versions are the ones in the design files (design/project/H*.dc.html).
 */

export type IdEventMeta = {
  /** brand name as guests see it in consent text */
  brand: string;
  /** short tile label when the event has no logo */
  tile: string;
  shareVer: string;
  mktVer: string;
  /** pass name + prefix for a new pass number */
  passName: string;
  passPrefix: string;
  /** has Live Gallery (part of 04 Capture) */
  liveGallery: boolean;
  /** where "จัดการ" goes from My CAPTURES ID */
  manageHref: string;
};

export const ID_EVENT_META: Record<string, IdEventMeta> = {
  'nike-move-bkk': { brand: 'Nike', tile: 'Nike', shareVer: 'v3.0', mktVer: 'v2.1', passName: 'Move Pass', passPrefix: 'NMV', liveGallery: true, manageHref: '/id/me/events/nike-move-bkk' },
  'kinetic-night-run': { brand: 'Kinetic Apparel', tile: 'Knt', shareVer: 'v2.0', mktVer: 'v1.2', passName: 'Pass', passPrefix: 'KNR', liveGallery: false, manageHref: '/id/past/kinetic-night-run' },
  'trailhead-2026': { brand: 'Kinetic Apparel', tile: 'Trl', shareVer: 'v2.0', mktVer: 'v1.2', passName: 'Pass', passPrefix: 'TRH', liveGallery: false, manageHref: '/id/me/events/trailhead-2026' },
};
export const idMeta = (slug: string) => ID_EVENT_META[slug] ?? ID_EVENT_META['nike-move-bkk'];

/** H5 — Trailhead Expo's 2 event questions. */
export const TRAIL_INTERESTS = [
  { th: 'เดินป่า', en: 'Hiking' }, { th: 'แคมป์ปิ้ง', en: 'Camping' }, { th: 'วิ่งเทรล', en: 'Trail running' }, { th: 'ปีนเขา', en: 'Climbing' },
];
export const TRAIL_TIMES = [
  { th: 'ยังไม่เคย', en: 'Never' }, { th: '1–3 ครั้ง', en: '1–3 times' }, { th: 'มากกว่า 3', en: 'More than 3' },
];

/** H9 — what Best did at Kinetic Night Run. */
export const PAST_PLAYS = [
  { k: 'Volt Portrait', vTh: '4 รูป · 18:41', vEn: '4 photos · 18:41' },
  { k: 'Finish Line Frame · AI', vTh: 'Neon Finish · 18:22', vEn: 'Neon Finish · 18:22' },
  { k: '5K Lap Stamps', vTh: 'ครบ 5 จุด · 19:02', vEn: 'All 5 stamps · 19:02' },
];
export const PAST_MEDIA = [
  { th: 'รูป 1', en: 'Photo 1' }, { th: 'รูป 2', en: 'Photo 2' }, { th: 'รูป 3', en: 'Photo 3' }, { th: 'รูป 4', en: 'Photo 4' },
  { th: 'GIF', en: 'GIF' }, { th: 'AI', en: 'AI' },
];

/** demo.extra keys used by these pages */
export const X_CLAIMED = 'idClaimDone';
export const X_GALLERY = 'idLiveGallery';
export const X_TRAIL_ANSWERS = 'idTrailheadAnswers';

export const GENDERS = ['หญิง', 'ชาย', 'ไม่ระบุ'] as const;

/** 081-234-4821 → 081-•••-4821 */
export function maskPhone(p: string) {
  const d = p.replace(/\D/g, '');
  return d.length === 10 ? `${d.slice(0, 3)}-•••-${d.slice(6)}` : p;
}
export const samePhone = (a: string, b: string) => a.replace(/\D/g, '') !== '' && a.replace(/\D/g, '') === b.replace(/\D/g, '');

const TH_MONTHS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
const EN_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** '24 ต.ค. 2569' → '24 Oct 2026' */
export function enDate(th: string) {
  const m = th.match(/^(\d{1,2}) (\S+) (\d{4})$/);
  if (!m) return th;
  const i = TH_MONTHS.indexOf(m[2]);
  return i < 0 ? th : `${m[1]} ${EN_MONTHS[i]} ${Number(m[3]) - 543}`;
}
/** today as '25 ต.ค. 2569' */
export function thaiToday() {
  const d = new Date();
  return `${d.getDate()} ${TH_MONTHS[d.getMonth()]} ${d.getFullYear() + 543}`;
}
export function nowHM() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}
/** Fill {{holes}} in a copy-deck string (the deck keeps the design's holes, e.g. 'ขั้น {{stepNo}} จาก 3'). */
export function fill(s: string, vars: Record<string, string | number>) {
  return s.replace(/\{\{(\w+)\}\}/g, (all, k: string) => (k in vars ? String(vars[k]) : all));
}
