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
  { code: '04', name: 'Capture', nameTh: 'ถ่ายรูปที่ตู้ CAPTURES', guest: ['P6', 'H10'], admin: ['J4', 'B5', 'D2'], done: 'First photo ready', points: '+20 / session · max 3' },
  { code: '05', name: 'AI', nameTh: 'รูป AI บนมือถือ', guest: ['T2a', 'T2b', 'T2c'], admin: ['J5'], done: 'AI image saved' },
  { code: '06', name: 'Live Gallery', nameTh: 'ส่งรูปขึ้นจอ', guest: ['P6'], admin: ['B6'], done: 'Photo sent with consent' },
  { code: '07', name: 'Game', nameTh: 'มินิเกม 4 ประเภท', guest: ['T6a', 'T6b', 'T6d', 'T6e', 'T6f', 'T6c', 'K4'], admin: ['J6'], done: 'One game played', points: '+5 / game · max 25' },
  { code: '08', name: 'Profile', nameTh: 'โปรไฟล์ · แต้ม · คูปอง', guest: ['P7', 'C1', 'C2', 'C3'], admin: ['J7', 'W1', 'W2', 'W3'], done: 'Profile opened' },
  { code: '09', name: 'After the event', nameTh: 'หลังจบงาน', guest: ['H3', 'H9', 'H6', 'H7', 'H8'], admin: ['R3', 'R4', 'D1', 'D3'], done: 'Data deleted on the event’s date' },
];
/** Screens a guest can reach at any point. */
export const CUSTOMER_ANYTIME = ['P4', 'P5', 'P8', 'P9', 'H11'];

export type AdminStep = { n: number; title: string; sub: string; screens: string[] };
export const ADMIN_JOURNEY: AdminStep[] = [
  { n: 1, title: 'Events & members', sub: 'Every event · members across all events (CAPTURES staff only) · team sign-in comes later', screens: ['E1', 'A1'] },
  { n: 2, title: 'Create the event', sub: 'Event, its own look and direct link, settings, status', screens: ['E2', 'E6', 'E4'] },
  { n: 3, title: 'Registration', sub: 'What the form asks, the pass, consent versions', screens: ['R1', 'R2'] },
  { n: 4, title: 'Journey & stages', sub: 'Turn the 8 stages on/off, then set up each one', screens: ['J1', 'J2', 'J3', 'J4', 'J5', 'J6', 'J7'] },
  { n: 7, title: 'Points & coupons', sub: 'Points from Captures, Play and Game · a simple coupon list per event', screens: ['W1', 'W2'] },
  { n: 5, title: 'On the day', sub: 'Live overview, booth sessions, Live Gallery review, Play staff phone, code check', screens: ['E3', 'B5', 'B6', 'B7', 'W3'] },
  { n: 6, title: 'People & results', sub: 'Participants, one guest’s 360, dashboard, media, export', screens: ['R3', 'R4', 'D1', 'D2', 'D3'] },
];
export const DOCS = ['Main', 'IA', 'J0', 'DS', 'Cover'];
