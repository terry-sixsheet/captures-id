/**
 * Home page journeys (27 Oct 2026, Krit): the customer journey stage by stage — what the guest sees ↔ what the admin sets up, when the stage
 * is done and what it earns — and the admin journey in the order a team works. Screens are named by code; routes come from screens.ts.
 */
export type Stage = { code: string; name: string; nameTh: string; guest: string[]; admin: string[]; done: string; points?: string };

export const CUSTOMER_JOURNEY: Stage[] = [
  { code: '00', name: 'CAPTURES ID', nameTh: 'บัญชีเดียว เข้าได้ทุกงาน', guest: ['H1', 'H2', 'H4', 'H5'], admin: ['E6', 'E1'], done: 'Signed in, event joined' },
  { code: '01', name: 'Attract', nameTh: 'เห็นแคมเปญ', guest: ['P1', 'K1'], admin: ['J2', 'E6'], done: 'Landing opened' },
  { code: '02', name: 'Register', nameTh: 'ลงทะเบียน · Move Pass', guest: ['P2', 'P3'], admin: ['R1', 'R2', 'E4'], done: 'Move Pass issued' },
  { code: '03', name: 'Play', nameTh: 'เกมออฟไลน์ที่บูธ', guest: ['T5a', 'T5b', 'T5c'], admin: ['J3', 'B7'], done: 'Staff QR scanned', points: '+15' },
  { code: '04', name: 'Capture', nameTh: 'ตู้ CAPTURES · รูป · AI · Live Gallery', guest: ['P6', 'H10'], admin: ['J4', 'B5', 'B6', 'D2'], done: 'First photo ready', points: '+20 / session · max 3' },
  { code: '05', name: 'Game', nameTh: 'มินิเกม 4 ประเภท', guest: ['T6a', 'T6b', 'T6d', 'T6e', 'T6f', 'T6c', 'K4'], admin: ['J6'], done: 'One game played', points: '+5 / game · max 25' },
  { code: '06', name: 'Profile', nameTh: 'โปรไฟล์ · แต้ม · คูปอง', guest: ['P7', 'C1', 'C2', 'C3'], admin: ['W1', 'W2', 'W3'], done: 'Profile opened' },
  { code: '07', name: 'After the event', nameTh: 'หลังจบงาน', guest: ['H3', 'H9', 'H6', 'H7', 'H8'], admin: ['R3', 'R4', 'D1', 'D3'], done: 'Data deleted on the event’s date' },
];
/** Screens a guest can reach at any point. */
export const CUSTOMER_ANYTIME = ['P4', 'P5', 'P8', 'P9', 'H11'];

export type AdminStep = { n: number; title: string; sub: string; screens: string[] };
export const ADMIN_JOURNEY: AdminStep[] = [
  { n: 1, title: 'Event hub & users', sub: 'Every event: create, edit, delete · all users: guests and the team (CAPTURES staff only)', screens: ['E1', 'A1', 'A3'] },
  { n: 2, title: 'Create the event', sub: 'Event, its own look and direct link, settings, status', screens: ['E2', 'E6', 'E4'] },
  { n: 3, title: 'Event setup', sub: 'Landing page, what the form asks, the pass, consent versions, points & coupons', screens: ['J2', 'R1', 'R2', 'W1', 'W2'] },
  { n: 4, title: 'Play · offline', sub: 'Booth games and quiz, then the staff phone on the day', screens: ['J3', 'B7'] },
  { n: 5, title: 'Captures', sub: 'Frames, AI, Live Gallery · booth sessions, Live Gallery review, media', screens: ['J4', 'B5', 'B6', 'D2'] },
  { n: 6, title: 'Online game', sub: 'Which games are on', screens: ['J6'] },
  { n: 7, title: 'CRM', sub: 'Every profile, one guest’s 360, reports, export of everything', screens: ['R3', 'R4', 'D1', 'D3'] },
  { n: 8, title: 'On the day', sub: 'Live overview and the coupon code check', screens: ['E3', 'W3'] },
];
export const DOCS = ['Main', 'IA', 'J0', 'DS', 'Cover'];
