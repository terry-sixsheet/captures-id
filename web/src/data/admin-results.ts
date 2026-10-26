import { ae } from '@/components/admin/ui';

/** Reports area (D1–D3) — sample numbers for Nike Move Bangkok, from design/tools/admin2.py. Illustrative only. */
export const REPORT_TABS = (slug?: string): [string, string][] => [
  ['Dashboard', ae('/reports', slug)], ['Media gallery', ae('/reports/media', slug)], ['Export center', ae('/reports/export', slug)],
];

export const REG = 2418;

/** code, stage, guests who finished it (01 = landing opens). */
export const FUNNEL: [string, string, number][] = [
  ['01', 'Attract', 6980], ['02', 'Register', 2418], ['03', 'Play', 1902], ['04', 'Capture', 1650],
  ['05', 'AI', 1214], ['06', 'Live Gallery', 612], ['07', 'Game', 1388], ['08', 'Profile', 1104],
];
export const GROUPS: [string, number, number][] = [['Marathon', 290, 12], ['Half', 919, 38], ['Fun run', 1209, 50]];
export const MOVE_TYPES: [string, number][] = [['Speed', 41], ['Power', 33], ['Energy', 26]];
export const PER_HOUR: [string, number][] = [['Pre-reg', 402], ['11:00', 488], ['12:00', 610], ['13:00', 720], ['14:00', 198]];
/** 03 Play quiz: question, top answer, share. */
export const QUIZ_TOP: [string, string, number][] = [
  ['เวลาออกกำลังกาย คุณชอบแบบไหน?', 'เร็ว และจับเวลาตัวเอง', 46], ['เพลงแบบไหนทำให้อยากขยับ?', 'Hip-hop จังหวะเร็ว', 38],
  ['รองเท้าคู่ต่อไปที่อยากลอง', 'Nike Pegasus', 52], ['เช้าวันเสาร์ คุณเลือก…', 'วิ่งให้เร็วที่สุดก่อนแดดออก', 41],
];

/** D2 media tiles: type, background, frame band [bg, fg, text], AI. */
export type Tile = { id: string; type: 'Photo' | 'GIF' | 'AI' | 'Video' | 'Upload'; bg: string; band?: [string, string, string]; ai?: boolean; stage: string; frame: string; guest: string; gallery: string };
const HALF: [string, string, string] = ['#DEFF4C', '#111111', 'HALF 21K'];
export const TILES: Tile[] = [
  { id: 'MA-20261024-03842-3', type: 'Photo', bg: '#F2F8D9', band: HALF, stage: '04 Capture', frame: 'Half 21K', guest: 'Best', gallery: 'On screen' },
  { id: 'MA-20261024-03842-1', type: 'Photo', bg: '#F2F8D9', band: HALF, stage: '04 Capture', frame: 'Half 21K', guest: 'Best', gallery: '—' },
  { id: 'MA-20261024-03842-G', type: 'GIF', bg: '#3D3D44', band: HALF, stage: '04 Capture', frame: 'Half 21K', guest: 'Best', gallery: '—' },
  { id: 'AI-20261024-03842', type: 'AI', bg: '#1F2A44', ai: true, stage: '05 AI', frame: 'City Runner', guest: 'Best', gallery: '—' },
  { id: 'AV-20261024-03842', type: 'Video', bg: '#1F2A44', ai: true, stage: '05 AI', frame: 'City Runner', guest: 'Best', gallery: '—' },
  { id: 'MA-20261024-04811-2', type: 'Photo', bg: '#F2F8D9', band: ['#111111', '#DEFF4C', 'SPEED'], stage: '04 Capture', frame: 'Speed', guest: 'Ton', gallery: 'On screen' },
  { id: 'UP-20261024-01172', type: 'Upload', bg: '#3D3D44', stage: '05 AI', frame: 'Own photo', guest: 'Nat', gallery: '—' },
  { id: 'MA-20261024-01172-1', type: 'Photo', bg: '#F2F8D9', band: ['#FFFFFF', '#111111', 'NIKE MOVE'], stage: '04 Capture', frame: 'Nike Move', guest: 'Nat', gallery: 'Waiting' },
  { id: 'AI-20261024-05530', type: 'AI', bg: '#2E3B2A', ai: true, stage: '05 AI', frame: 'Trail Forest', guest: 'Pond', gallery: '—' },
  { id: 'MA-20261024-07765-4', type: 'Photo', bg: '#F2F8D9', band: ['#E7EDED', '#111111', 'FUN RUN'], stage: '04 Capture', frame: 'Fun run', guest: 'Bow', gallery: 'Hidden' },
  { id: 'MA-20261024-05530-G', type: 'GIF', bg: '#3D3D44', band: ['#111111', '#DEFF4C', 'MARATHON 42K'], stage: '04 Capture', frame: 'Marathon 42K', guest: 'Pond', gallery: '—' },
  { id: 'MA-20261024-09930-1', type: 'Photo', bg: '#F2F8D9', band: HALF, stage: '04 Capture', frame: 'Half 21K', guest: 'Ton', gallery: 'On screen' },
];

/** D3 export fields: key, label, on by default. */
export const EXPORT_FIELDS: [string, string, boolean][] = [
  ['f_nick', 'Nickname', true], ['f_contact', 'Phone / email', false], ['f_member', 'Member ID', true], ['f_group', 'Runner group + start zone', true],
  ['f_type', 'Move Type', true], ['f_quiz', 'Quiz answers (4)', true], ['f_stages', 'Stages done + times', true], ['f_game', 'Best game scores', false],
  ['f_int', 'Interests (02 Register) + LINE follow', true], ['f_cons', 'Consents (3, with versions)', true], ['f_gallery', 'Live Gallery status', false],
];
export const EXPORT_KINDS: [string, string][] = [
  ['Guests & profile', 'One row per guest: group, Move Type, quiz, interests, consents'], ['Stage activity', 'One row per stage a guest finished, with the result'],
  ['Media list', 'Photos, GIFs, AI image + video, with frame / world'], ['Live Gallery list', 'Approved photos for the projector (B6)'],
  ['Coupon redemptions', 'Codes given and used per coupon — never per person'], ['Consent log', 'Given / withdrawn, with versions'],
];
