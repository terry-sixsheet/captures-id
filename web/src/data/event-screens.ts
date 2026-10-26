/**
 * Data + small helpers for the guest event screens P1–P9 (Nike Move Bangkok sample).
 * Registration answers, the chosen photo frame and similar per-event choices arrive in demo.extra under
 * `reg:<slug>`, `frame:<slug>`, `capAward:<slug>`, `line:<slug>` (built by src/server/state.ts).
 */
import type { DemoState } from '@/lib/demo';
import { EARN_RULES } from '@/data/sample';

export type Distance = { key: string; name: string; sub: string; subEn: string; bar: number; label: string; group: string; zone: string };
/** 02 Register step 4 — single choice (R1 question type "choice"). */
export const DISTANCES: Distance[] = [
  { key: 'full', name: 'Marathon', sub: '42K', subEn: '42K', bar: 100, label: 'Marathon 42K', group: 'Full', zone: 'A' },
  { key: 'half', name: 'Half', sub: '21K · วิ่งประจำ', subEn: '21K · regular runner', bar: 50, label: 'Half 21K', group: 'Half', zone: 'B' },
  { key: '10k', name: '10K', sub: 'วิ่งสบายๆ', subEn: 'easy pace', bar: 24, label: '10K', group: '10K', zone: 'C' },
  { key: 'fun', name: 'Fun run', sub: '5K · เพิ่งเริ่ม', subEn: '5K · just starting', bar: 12, label: 'Fun run 5K', group: 'Fun', zone: 'D' },
];

/** How often — single choice. `long` is the wording shown on the profile. */
export const FREQS = [
  { key: '1-2', th: '1–2 ครั้ง/สัปดาห์', en: '1–2 times/week', long: '1–2 ครั้ง/สัปดาห์', longEn: '1–2 times/week' },
  { key: '3-4', th: '3–4 ครั้ง', en: '3–4 times', long: '3–4 ครั้ง/สัปดาห์', longEn: '3–4 times/week' },
  { key: '5+', th: '5+ ครั้ง', en: '5+ times', long: '5+ ครั้ง/สัปดาห์', longEn: '5+ times/week' },
];

/** Step 5 — multiple choice. */
export const INTERESTS = ['Running', 'Sneakers', 'Football', 'Training', 'Nike events'];

export type RegAnswers = { distance: string; freq: string; interests: string[] };
export const REG_DEFAULT: RegAnswers = { distance: 'half', freq: '3-4', interests: ['Running', 'Sneakers', 'Nike events'] }; // the seed story (Best)
export const REG_EMPTY: RegAnswers = { distance: '', freq: '', interests: [] };

export function regOf(demo: DemoState, slug: string): RegAnswers {
  const r = demo.extra[`reg:${slug}`] as RegAnswers | undefined;
  return r ?? REG_EMPTY;
}
export const distanceOf = (key: string) => DISTANCES.find((d) => d.key === key) ?? DISTANCES[1];
export const freqOf = (key: string) => FREQS.find((f) => f.key === key) ?? FREQS[1];

/** 04 Capture — frames on the Captures booth tab. */
export type Frame = { key: string; label: string; labelEn: string };
export const FRAMES: Frame[] = [
  { key: 'half', label: 'Half 21K', labelEn: 'Half 21K' },
  { key: 'speed', label: 'Speed', labelEn: 'Speed' },
  { key: 'move', label: 'Nike Move', labelEn: 'Nike Move' },
  { key: 'none', label: 'ไม่มีกรอบ', labelEn: 'No frame' },
];
export const frameOf = (demo: DemoState, slug: string) => FRAMES.find((f) => f.key === demo.extra[`frame:${slug}`]) ?? FRAMES[0];

/** Mask a phone like 081-•••-4821. */
export function maskPhone(phone: string) {
  const d = phone.replace(/\D/g, '');
  if (d.length < 7) return phone;
  return `${d.slice(0, 3)}-•••-${d.slice(-4)}`;
}

export const nowHM = () => {
  const n = new Date();
  return `${String(n.getHours()).padStart(2, '0')}:${String(n.getMinutes()).padStart(2, '0')}`;
};

/** J1–J7 switches for this event (Event.journey): which stages, frames, games and booth games are on. */
export function journeyOf(demo: DemoState, slug: string) {
  return demo.journey[slug] ?? {};
}
export const stageOn = (demo: DemoState, slug: string, code: string) => !(journeyOf(demo, slug).stagesOff ?? []).includes(code);
/** The frames guests can pick on P6 (J4). */
export function framesOf(demo: DemoState, slug: string): Frame[] {
  const keys = journeyOf(demo, slug).frames;
  const list = keys ? FRAMES.filter((f) => keys.includes(f.key)) : FRAMES;
  return list.length ? list : FRAMES;
}
/** The games on the T6a list (J6). */
export const gamesOn = (demo: DemoState, slug: string) => journeyOf(demo, slug).games ?? null;
/** The booth games on the T5a list (J3). */
export const playGamesOn = (demo: DemoState, slug: string) => journeyOf(demo, slug).playGames ?? null;

/** W1 earn rules as the guest reads them on C1 / P6 (from `demo.pointRules[slug]`; the sample wording when the event has none). */
export function earnRulesOf(demo: DemoState, slug: string) {
  const rules = demo.pointRules[slug] ?? [];
  if (!rules.length) return [] as typeof EARN_RULES; // points are off for this event (no earn rules yet)
  const r = (stage: string) => rules.find((x) => x.stage === stage);
  const out: typeof EARN_RULES = [];
  const cap = r('04'); if (cap) out.push({ th: 'ถ่ายรูปที่ตู้ CAPTURES', en: 'Photos at the CAPTURES booth', points: `+${cap.points} / รอบ${cap.cap ? ` · สูงสุด ${cap.cap} รอบ` : ''}`, pointsEn: `+${cap.points} / session${cap.cap ? ` · max ${cap.cap}` : ''}` });
  const play = r('03'); if (play) out.push({ th: 'เล่นที่ Play Booth', en: 'Play at the Play Booth', points: `+${play.points}`, pointsEn: `+${play.points}` });
  const game = r('07'); if (game) out.push({ th: 'เล่นเกม', en: 'Play a game', points: `+${game.points} / เกม${game.cap ? ` · สูงสุด ${game.cap}` : ''}`, pointsEn: `+${game.points} / game${game.cap ? ` · max ${game.cap}` : ''}` });
  return out;
}
/** 04 Capture rule for P6: points per session and the session cap (sample 20 / 3 until W1 is set). */
export function captureRuleOf(demo: DemoState, slug: string) {
  const r = (demo.pointRules[slug] ?? []).find((x) => x.stage === '04');
  return { points: r?.points ?? 20, max: r?.cap ?? 3 };
}

/** Booth sessions that earned points (capped per event — W1 rule). */
export const boothSessions = (demo: DemoState) => demo.history.filter((h) => h.what.startsWith('ตู้ CAPTURES')).length;

/** Which of the 8 stages are done, from the demo store. */
export function stagesDone(demo: DemoState, slug: string) {
  const joined = !!demo.joined[slug];
  return {
    attract: joined,
    register: joined,
    play: joined && demo.playDone,
    capture: joined && (boothSessions(demo) > 0 || demo.captureStep === 5),
    ai: joined && demo.aiDone,
    gallery: joined && (demo.liveGallery.sent || demo.liveGallery.onScreen),
    game: joined && Object.keys(demo.games).length > 0,
    profile: joined && !!demo.extra[`profileDone:${slug}`],
  };
}
export type StageKey = keyof ReturnType<typeof stagesDone>;

/** Move Type from the 03 Play quiz answers (majority); Speed is the sample result. */
export function moveTypeOf(demo: DemoState, quiz: { options: { th: string; type: string }[] }[]) {
  const count: Record<string, number> = {};
  Object.entries(demo.quizAnswers).forEach(([i, a]) => {
    const opt = quiz[Number(i)]?.options.find((o) => o.th === a);
    if (opt) count[opt.type] = (count[opt.type] ?? 0) + 1;
  });
  const best = Object.entries(count).sort((a, b) => b[1] - a[1])[0];
  return best ? { type: best[0], pct: Math.round((best[1] / Math.max(1, Object.keys(demo.quizAnswers).length)) * 100) } : { type: 'Speed', pct: 75 };
}

/** P4 — the curvy track: one row per stop (01–02 share the Register stop). */
export const TRACK = [
  { stage: 'register' as StageKey, code: '01–02', name: 'Register', icon: 'check', sub: 'เสร็จแล้ว 14:02', subEn: 'done 14:02', path: '/pass' },
  { stage: 'play' as StageKey, code: '03', name: 'Find your move', icon: 'game', sub: 'เลือกเกมที่บูธ · สแกน QR ดูผล', subEn: 'pick a booth game · scan the QR for your result', path: '/play' },
  { stage: 'capture' as StageKey, code: '04', name: 'Capture your move', icon: 'spark', sub: 'QR → ตู้สแกน → ถ่าย → โหลดรูป', subEn: 'QR → booth scans → shoot → download', path: '/captures' },
  { stage: 'ai' as StageKey, code: '05', name: 'Create your Nike world', icon: 'ai', sub: 'อัปโหลดรูป · AI ทำให้', subEn: 'upload a photo · AI does the rest', path: '/ai' },
  { stage: 'gallery' as StageKey, code: '06', name: 'Live Gallery', icon: 'screen', sub: 'เลือกรูปในแท็บ Captures booth', subEn: 'pick a photo in the Captures booth tab', path: '/captures' },
  { stage: 'game' as StageKey, code: '07', name: 'Move & play', icon: 'game', sub: 'เกมบนมือถือ · เล่นได้ไม่จำกัด', subEn: 'phone games · play as much as you like', path: '/games' },
  { stage: 'profile' as StageKey, code: '08', name: 'Your Nike profile', icon: 'users', sub: 'ข้อมูลของฉัน + ผลทุก Quest', subEn: 'my details + every quest result', path: '/profile' },
];
/** Hero card text for the next stop on P4. */
export const NEXT_INFO: Record<string, { th: string; en: string }> = {
  register: { th: 'ลงทะเบียน · ไม่ถึง 1 นาที', en: 'Register · under 1 minute' },
  play: { th: 'Play Booth · Quiz 4 ข้อ', en: 'Play Booth · 4-question quiz' },
  capture: { th: 'Captures booth B-04', en: 'Captures booth B-04' },
  ai: { th: 'บนมือถือ · อัปโหลดรูป 1 รูป', en: 'On your phone · upload 1 photo' },
  gallery: { th: 'เลือกรูปในแท็บ Captures booth', en: 'Pick a photo in the Captures booth tab' },
  game: { th: 'เกมบนมือถือ 4 แบบ', en: '4 phone games' },
  profile: { th: 'ข้อมูลของฉัน + ผลทุก Quest', en: 'My details + every quest result' },
};
