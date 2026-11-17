import type { CSSProperties } from 'react';
/**
 * Shared sample data (the same story as the designs: Best at Nike Move Bangkok, Sat 24 Oct 2026, Siam Square).
 * Shaped like docs/data-model.md so it can be swapped for an API later. Numbers are illustrative.
 * Screen-specific data lives next to the screen or in src/data/<area>.ts.
 */
export type EventInfo = {
  slug: string; name: string; brand: string; date: string; dateEn: string; place: string; placeEn: string;
  status: 'live' | 'ended' | 'open' | 'draft'; public: boolean; look: { bg: string; fg: string; accent: string; mark: 'nike' | 'word' | 'image'; word?: string; logo?: string; cover: string };
  passName?: string; shareVer?: string; mktVer?: string; retention?: string; // from Event settings (the database); the sample list below has none
};

/** An event's own colours as the guest kit's CSS variables (Event settings & theme: bg, fg, accent) — replaces the fixed .nike theme on event pages (13 Nov 2026). */
export const eventVars = (e: EventInfo): CSSProperties => {
  const { bg, fg, accent } = e.look;
  const mix = (pct: number) => `color-mix(in srgb, ${fg} ${pct}%, ${bg})`;
  return {
    '--bg': bg, '--surface': mix(9), '--surface-2': mix(9), '--field': mix(9), '--line': mix(20), '--line-2': mix(20),
    '--fg': fg, '--fg-2': mix(82), '--muted': mix(68), '--faint': mix(68), '--lime': accent, '--accent': mix(9), '--accent-text': accent,
    '--accent-line': accent, '--hl-bg': accent, '--hl-fg': bg, '--cta-bg': accent, '--cta-fg': bg, '--prog': accent, '--on-prog': bg,
    '--track': mix(20), '--mark': accent, '--media': mix(14), background: 'var(--bg)', color: 'var(--fg)',
  } as CSSProperties;
};
/** The event's pass name as set in Event settings (e.g. Move Pass); "Pass" when none is set. */
export const passNameOf = (e: EventInfo) => e.passName || 'Pass';
/** A config date (ISO) as the guest reads it: 24 ม.ค. 2570 / 24 Jan 2027. */
export const showDate = (iso: string | undefined, lang: 'th' | 'en') =>
  iso ? new Date(iso).toLocaleDateString(lang === 'th' ? 'th-TH' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '';

/** CSS background for an event's cover image, shaded top and bottom so the mark and name on it stay readable. */
export const coverBg = (e: EventInfo) =>
  `linear-gradient(180deg, rgba(0,0,0,0.38) 0%, rgba(0,0,0,0) 34%, rgba(0,0,0,0) 48%, rgba(0,0,0,0.62) 100%), url(${e.look.cover}) center / cover no-repeat, ${e.look.bg}`;

export const EVENTS: EventInfo[] = [
  { slug: 'nike-move-bkk', name: 'Nike Move Bangkok', brand: 'Nike Thailand', date: 'ส. 24 ต.ค. 2569', dateEn: 'Sat 24 Oct 2026', place: 'สยามสแควร์', placeEn: 'Siam Square',
    status: 'live', public: true, look: { bg: '#111111', fg: '#FFFFFF', accent: '#CEFF00', mark: 'nike', cover: '/covers/nike-move-bkk.svg' } },
  { slug: 'kinetic-night-run', name: 'Kinetic Night Run', brand: 'Kinetic Apparel', date: 'ส. 17 ต.ค. 2569', dateEn: 'Sat 17 Oct 2026', place: 'สวนเบญจกิติ', placeEn: 'Benjakitti Park',
    status: 'ended', public: true, look: { bg: '#1F2A44', fg: '#FFFFFF', accent: '#FF8A4C', mark: 'word', word: 'KINETIC', cover: '/covers/kinetic-night-run.svg' } },
  { slug: 'trailhead-2026', name: 'Trailhead Expo 2026', brand: 'Kinetic Apparel', date: 'ส. 14 พ.ย. 2569', dateEn: 'Sat 14 Nov 2026', place: 'ไบเทค บางนา', placeEn: 'BITEC Bang Na',
    status: 'open', public: true, look: { bg: '#2E3B2A', fg: '#F2EAD3', accent: '#E8D9B5', mark: 'word', word: 'TRAILHEAD', cover: '/covers/trailhead-2026.svg' } },
];
/** Events from the database, set by the client store when the state loads (lib/demo.tsx) — so new events made in the admin work on the guest side too. */
let DB_EVENTS: EventInfo[] = [];
export const setEventsCache = (list: EventInfo[]) => { DB_EVENTS = list; };
/** Every event: the database list when loaded, else the sample list. */
export const allEvents = (): EventInfo[] => (DB_EVENTS.length ? DB_EVENTS : EVENTS);
export const eventBySlug = (slug: string) => allEvents().find((e) => e.slug === slug) ?? EVENTS.find((e) => e.slug === slug) ?? EVENTS[0];

/** The 6 stages of the Nike journey (J1). */
export const STAGES = [
  { code: '01', key: 'attract', name: 'Attract', campaign: 'Enter the Nike world' },
  { code: '02', key: 'register', name: 'Register', campaign: 'Create your Move Pass' },
  { code: '03', key: 'play', name: 'Play', campaign: 'Find your move' },
  { code: '04', key: 'capture', name: 'Capture', campaign: 'Capture your move' },
  { code: '05', key: 'game', name: 'Game', campaign: 'Move & play' },
  { code: '06', key: 'profile', name: 'Profile', campaign: 'Your Nike profile' },
] as const;

/** 03 Play quiz — Best's answers (single choice, every answer points to a Move Type). */
export const QUIZ: { q: string; a: string; options: { th: string; type: 'Speed' | 'Power' | 'Energy' }[] }[] = [
  { q: 'เวลาออกกำลังกาย คุณชอบแบบไหน?', a: 'เร็ว และจับเวลาตัวเอง', options: [{ th: 'เร็ว และจับเวลาตัวเอง', type: 'Speed' }, { th: 'หนักๆ ยกเวท', type: 'Power' }, { th: 'สนุกกับเพื่อน', type: 'Energy' }] },
  { q: 'เพลงแบบไหนทำให้อยากขยับ?', a: 'Hip-hop จังหวะเร็ว', options: [{ th: 'Hip-hop จังหวะเร็ว', type: 'Speed' }, { th: 'Rock หนักๆ', type: 'Power' }, { th: 'Pop ร้องตามได้', type: 'Energy' }] },
  { q: 'รองเท้าคู่ต่อไปที่อยากลอง', a: 'Nike Pegasus', options: [{ th: 'Nike Pegasus', type: 'Speed' }, { th: 'Nike Metcon', type: 'Power' }, { th: 'Nike Air Max', type: 'Energy' }] },
  { q: 'เช้าวันเสาร์ คุณเลือก…', a: 'วิ่งให้เร็วที่สุดก่อนแดดออก', options: [{ th: 'วิ่งให้เร็วที่สุดก่อนแดดออก', type: 'Speed' }, { th: 'ยกเวท เพิ่มแรงระเบิด', type: 'Power' }, { th: 'เต้นหรือเตะบอลกับเพื่อน', type: 'Energy' }] },
];

/** Coupons for this event (W2 / C1). */
export const COUPONS = [
  { id: 'c20', th: 'ลด 20% Nike Store สยาม', en: '20% off at Nike Store Siam', whereTh: 'ใช้ที่ร้าน หรือ nike.com/th', whereEn: 'In store or on nike.com/th', cost: 80, left: 312, icon: 'bag', prefix: 'NMV20' },
  { id: 'tote', th: 'ถุงผ้า Nike Move', en: 'Nike Move tote bag', whereTh: 'รับที่ Register Booth', whereEn: 'Collect at the Register Booth', cost: 50, left: 120, icon: 'gift', prefix: 'NMV-TOTE' },
  { id: 'drink', th: 'Gatorade 1 ขวด', en: '1 bottle of Gatorade', whereTh: 'รับที่ Register Booth', whereEn: 'Collect at the Register Booth', cost: 30, left: 410, icon: 'star', prefix: 'NMV-GTRD' },
  { id: 'tee', th: 'เสื้อ Nike Run Club', en: 'Nike Run Club tee', whereTh: 'รับที่ Register Booth', whereEn: 'Collect at the Register Booth', cost: 150, left: 40, icon: 'tee', prefix: 'NMV-TEE' },
];

/** Points per event (W1): only these three earn points — nothing else does (Krit, 27 Oct). */
export const EARN_RULES = [
  { th: 'ถ่ายรูปที่ตู้ CAPTURES', en: 'Photos at the CAPTURES booth', points: '+20 / รอบ · สูงสุด 3 รอบ', pointsEn: '+20 / session · max 3' },
  { th: 'เล่นที่ Play Booth', en: 'Play at the Play Booth', points: '+15', pointsEn: '+15' },
  { th: 'เล่นเกม', en: 'Play a game', points: '+5 / เกม · สูงสุด 25', pointsEn: '+5 / game · max 25' },
];

/** 05 Game — 4 types. */
export const GAMES = [
  { key: 'tap', route: 'tap', icon: 'bolt', name: 'Tap challenge', typeTh: 'ความเร็ว', typeEn: 'Speed', result: '8,420' },
  { key: 'reaction', route: 'reaction', icon: 'clock', name: 'Reaction', typeTh: 'ความไว', typeEn: 'Reaction', result: '241 ms' },
  { key: 'memory', route: 'memory', icon: 'quiz', name: 'Memory', typeTh: 'ความจำ', typeEn: 'Memory', result: '—' },
  { key: 'spin', route: 'spin', icon: 'refresh', name: 'Spin wheel', typeTh: 'เล่นสนุก', typeEn: 'Just for fun', result: '—' },
];

export const BOOTHS = [
  { id: 'K1', name: 'K1 LED portal', stage: '01 Attract', status: 'Online' },
  { id: 'B-06', name: 'B-06 Play Booth', stage: '03 Play', status: 'Online' },
  { id: 'B-04', name: 'B-04 Captures booth', stage: '04 Capture', status: 'Online' },
  { id: 'K4', name: 'K4 Game Booth', stage: '05 Game', status: 'Online' },
  { id: 'B-07', name: 'B-07 Register kiosk', stage: 'Not assigned', status: 'Spare' },
];

/** Make a coupon code like NMV20-7K2M-Q9 (mock — the real one comes from the brand list or the server). */
