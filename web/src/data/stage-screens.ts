/**
 * Data + small helpers for the stage screens (03 Play T5, 05 AI T2, 07 Game T6), points & coupons (C1–C3) and booth screens (K1, K4).
 * Sample copy comes from the design files in design/project. Pure functions only; the server (src/server) does the writing.
 */
import type { AttractText, JourneyConfig, QuizQuestion } from '@/lib/state';
import { QUIZ } from '@/data/sample';
import type { DemoState } from '@/lib/demo';

/** 03 Play — the fixed list of offline booth games (J3). Score = what staff record on B7. */
export const PLAY_GAMES = [
  { key: 'touch', name: 'Touch Reaction', th: 'แตะไฟที่ติดให้ทันใน 30 วินาที · นับเป็นครั้ง', en: 'Tap the lights as they glow, 30 seconds · Counts hits', score: 32, unitTh: 'ครั้ง', unitEn: 'taps' },
  { key: 'movement', name: 'Movement tracking', th: 'ขยับตามท่าบนจอ 20 วินาที · นับเป็นท่า', en: 'Follow the moves on screen, 20 seconds · Counts moves', score: 18, unitTh: 'ท่า', unitEn: 'moves' },
] as const;
export type PlayGameKey = (typeof PLAY_GAMES)[number]['key'];
export const playGameOf = (key: unknown) => PLAY_GAMES.find((g) => g.key === key) ?? PLAY_GAMES[0];

/** English for the quiz in sample.ts (questions 1–3 are not in the copy deck; question 4 is, these match it). */
export const QUIZ_EN: Record<string, string> = {
  'เวลาออกกำลังกาย คุณชอบแบบไหน?': 'How do you like to work out?',
  'เร็ว และจับเวลาตัวเอง': 'Fast, and I time myself',
  'หนักๆ ยกเวท': 'Heavy — lifting weights',
  'สนุกกับเพื่อน': 'Having fun with friends',
  'เพลงแบบไหนทำให้อยากขยับ?': 'What music makes you want to move?',
  'Hip-hop จังหวะเร็ว': 'Fast hip-hop',
  'Rock หนักๆ': 'Heavy rock',
  'Pop ร้องตามได้': 'Pop I can sing along to',
  'รองเท้าคู่ต่อไปที่อยากลอง': 'The next pair of shoes you want to try',
};

export type MoveType = 'Speed' | 'Power' | 'Energy';
export const MOVE_TYPES: MoveType[] = ['Speed', 'Energy', 'Power'];
export const MOVE_LINES: Record<MoveType, string> = {
  Speed: 'Fast. Focused. Always moving forward.',
  Power: 'Strong. Steady. Built to push harder.',
  Energy: 'Loud. Social. Better together.',
};

/**
 * Move Type (decisions.md 22 Oct): % = share of the quiz answers (25% each of 4); the most-picked type wins;
 * a tie (or no quiz) goes to the booth score — Touch Reaction 30+ hits → Speed, otherwise Power (J3).
 */
/** 03 Play — the quiz this event asks (J3 edits it; the designed four questions until saved). */
export const quizOf = (j?: JourneyConfig | null): QuizQuestion[] => j?.quiz ?? QUIZ.map(({ q, options }) => ({ q, options }));
/** 01 Attract — the landing headline (J2 edits it). */
export const attractOf = (j?: JourneyConfig | null): AttractText => ({ title: 'Unlock your move', highlight: 'move', sub: 'บัตรเดียว เล่นได้ทุกบูธ — ไม่ต้องกรอกซ้ำ', subEn: 'One pass for every booth — no forms twice', ...(j?.attract ?? {}) });

export function moveType(answers: Record<number, string>, boothScore: number, quiz: QuizQuestion[] = QUIZ) {
  const count: Record<MoveType, number> = { Speed: 0, Power: 0, Energy: 0 };
  let n = 0;
  quiz.forEach((q, i) => {
    const opt = q.options.find((o) => o.th === answers[i]);
    if (opt) { count[opt.type] += 1; n += 1; }
  });
  const booth: MoveType = boothScore >= 30 ? 'Speed' : 'Power';
  if (n === 0) return { type: booth, pct: { Speed: 0, Power: 0, Energy: 0, [booth]: 100 } as Record<MoveType, number>, answered: 0 };
  const max = Math.max(...Object.values(count));
  const top = MOVE_TYPES.filter((m) => count[m] === max);
  const type = top.length === 1 ? top[0] : top.includes(booth) ? booth : top[0];
  const pct = { Speed: 0, Power: 0, Energy: 0 } as Record<MoveType, number>;
  MOVE_TYPES.forEach((m) => { pct[m] = Math.round((count[m] / n) * 100); });
  return { type, pct, answered: n };
}

export type PlayResult = { type: MoveType; pct: Record<MoveType, number>; game: PlayGameKey; score: number; answered: number; playedAt: string; quizAt: string; scannedAt: string };

/** 05 AI — photo sources on T2a. */
export const AI_SOURCES = [
  { key: 'camera', icon: 'camera', th: 'ถ่ายรูปตอนนี้', en: 'Take a photo now', subTh: 'ใช้กล้องมือถือ', subEn: 'Use your phone camera' },
  { key: 'album', icon: 'moments', th: 'เลือกจากอัลบั้ม', en: 'Choose from your album', subTh: 'รูปเดียว · ไม่เกิน 10 MB', subEn: 'One photo · up to 10 MB' },
  { key: 'booth', icon: 'spark', th: 'ใช้รูปจาก Captures booth', en: 'Use a Captures booth photo', subTh: 'รูป 3 · กรอบ Half 21K', subEn: 'Photo 3 · Half 21K frame' },
] as const;

/** 07 Game — one-line rules per game (T6a) and the sample results shown before the guest plays. */
export const GAME_INFO: Record<string, { th: string; en: string; playsTh: string; playsEn: string; defaultAt?: string; defaultPlays?: number }> = {
  tap: { th: 'แตะให้เร็วที่สุดใน 10 วินาที', en: 'Tap as fast as you can in 10 seconds', playsTh: 'เล่น', playsEn: 'Played', defaultAt: '14:31', defaultPlays: 3 },
  reaction: { th: 'แตะทันทีที่จอเปลี่ยนสี · 3 รอบ', en: 'Tap the moment the screen changes colour · 3 rounds', playsTh: 'ดีที่สุดจาก 3 รอบ', playsEn: 'Best of 3 rounds', defaultAt: '14:34', defaultPlays: 1 },
  memory: { th: 'จับคู่รองเท้า 6 คู่ให้ไวที่สุด', en: 'Match 6 pairs of shoes as fast as you can', playsTh: 'เล่น', playsEn: 'Played' },
  spin: { th: 'หมุนวงล้อ · ไม่นับคะแนน', en: 'Spin the wheel · No score', playsTh: 'เล่น', playsEn: 'Played' },
};
export type GameMeta = Record<string, { plays: number; at: string; last?: string }>;
export const gameMeta = (d: DemoState): GameMeta => (d.extra.gameMeta ?? {}) as GameMeta;

/** Sample guests for the leaderboards — seeded into the database (src/server/seed-data.ts); the app reads leaderboards from the state. */
export const LEADERBOARDS: Record<'tap' | 'reaction' | 'memory', { name: string; score: number }[]> = {
  tap: [], // filled from LEADERBOARD below
  reaction: [{ name: 'Ice T.', score: 198 }, { name: 'Pond K.', score: 204 }, { name: 'Mew S.', score: 211 }, { name: 'Tor N.', score: 219 }, { name: 'Fah R.', score: 226 },
    { name: 'Nat P.', score: 233 }, { name: 'Bank W.', score: 245 }, { name: 'Mint J.', score: 252 }, { name: 'Ploy C.', score: 268 }],
  memory: [{ name: 'Mew S.', score: 21 }, { name: 'Ploy C.', score: 24 }, { name: 'Nat P.', score: 26 }, { name: 'Pond K.', score: 29 }, { name: 'Fah R.', score: 31 },
    { name: 'Ice T.', score: 34 }, { name: 'Tor N.', score: 38 }, { name: 'Bank W.', score: 41 }, { name: 'Mint J.', score: 45 }],
};
export const LEADERBOARD = [
  { name: 'Pond K.', score: 9120 }, { name: 'Mew S.', score: 8980 }, { name: 'Nat P.', score: 8770 }, { name: 'Ice T.', score: 8690 },
  { name: 'Fah R.', score: 8610 }, { name: 'Bank W.', score: 8540 }, { name: 'Ploy C.', score: 8310 }, { name: 'Tor N.', score: 8220 },
  { name: 'Mint J.', score: 8090 },
];
LEADERBOARDS.tap = LEADERBOARD;

/** Spin wheel slices, clockwise from the top (T6f). */
export const SPIN_SLICES = [
  { label: 'Speed', fill: '#111111', text: '#DEFF4C' }, { label: 'Power', fill: '#DEFF4C', text: '#111111' }, { label: 'Energy', fill: '#FFFFFF', text: '#111111' },
  { label: 'Flow', fill: '#111111', text: '#DEFF4C' }, { label: 'Speed', fill: '#DEFF4C', text: '#111111' }, { label: 'Power', fill: '#FFFFFF', text: '#111111' },
];

/** Memory cards: 6 shoe models (T6e). */
export const SHOES = ['Pegasus', 'Vomero', 'Metcon', 'Air Max', 'Dunk', 'Air Force 1'];

/** Coupon details for C2 / C3 beyond what W2 stores (sample wording per coupon id). */
export const COUPON_EXTRA: Record<string, { descTh: string; descEn: string; limitTh: string; limitEn: string; perPerson: number }> = {
  c20: { descTh: 'ใช้ที่ร้าน Nike Store สยาม หรือใส่โค้ดตอนสั่งบน nike.com/th', descEn: 'Use it at Nike Store Siam, or enter the code when you order on nike.com/th', limitTh: '1 โค้ดต่อคน · สินค้าราคาเต็ม', limitEn: '1 code per person · Full-price items', perPerson: 1 },
  tote: { descTh: 'แสดงโค้ดให้ทีมงานที่ Register Booth เพื่อรับถุงผ้า', descEn: 'Show the code to staff at the Register Booth to collect your tote', limitTh: '1 โค้ดต่อคน · ของมีจำนวนจำกัด', limitEn: '1 code per person · While stocks last', perPerson: 1 },
  drink: { descTh: 'แสดงโค้ดให้ทีมงานที่ Play Booth เพื่อรับเครื่องดื่ม', descEn: 'Show the code to staff at the Play Booth to collect your drink', limitTh: 'แลกได้หลายครั้ง · ของมีจำนวนจำกัด', limitEn: 'Redeem more than once · While stocks last', perPerson: 99 },
  tee: { descTh: 'แสดงโค้ดให้ทีมงานที่ Register Booth เพื่อรับเสื้อ เลือกไซซ์ได้ที่บูธ', descEn: 'Show the code to staff at the Register Booth to collect your tee — pick your size there', limitTh: '1 โค้ดต่อคน · ของมีจำนวนจำกัด', limitEn: '1 code per person · While stocks last', perPerson: 1 },
};
export const COUPON_VALID_TH = '30 พ.ย. 2569';
export const COUPON_VALID_EN = '30 Nov 2026';

/** Current time as HH:MM (24 h). */
export function clock(withSeconds = false) {
  const n = new Date();
  const p = (x: number) => String(x).padStart(2, '0');
  return `${p(n.getHours())}:${p(n.getMinutes())}${withSeconds ? `:${p(n.getSeconds())}` : ''}`;
}
