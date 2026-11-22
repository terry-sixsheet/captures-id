/**
 * 02 Register — each event's own questions (R1 edits them; the guest form P2, quick join H5, Profile P7, R4 and exports read them).
 * Stored in Event.journey.form. An event that never saved a form uses its default below (the designed Nike / Trailhead questions).
 * Answers are kept per participation as { [question id]: option key | option keys[] | text }.
 * A question with id `distance` also sets the runner group and start zone (DISTANCES) — the Nike sample.
 */
import type { JourneyConfig, ProfileField } from '@/lib/state';
import { DISTANCES, FREQS, INTERESTS } from './event-screens';
import { TRAIL_INTERESTS, TRAIL_TIMES } from './id-screens';

export type QuestionType = 'single' | 'multi' | 'text';
export type FormOption = { key: string; th: string; en: string };
export type FormQuestion = { id: string; th: string; en: string; type: QuestionType; required: boolean; options: FormOption[]; helpTh?: string; helpEn?: string };
export type Answers = Record<string, string | string[]>;

export const QUESTION_TYPES: { type: QuestionType; label: string }[] = [
  { type: 'single', label: 'Single choice' }, { type: 'multi', label: 'Multiple choice' }, { type: 'text', label: 'Short text' },
];

/** Thai labels for the Nike interests (the key and English stay as they were, so saved answers still match). */
const INTEREST_TH: Record<string, string> = { Running: 'วิ่ง', Sneakers: 'รองเท้า', Football: 'ฟุตบอล', Training: 'เทรนนิ่ง', 'Nike events': 'อีเวนต์ Nike' };

/** Sample registration questions for the seeded events — written into each event's config by the seed (R1), never read by the pages. */
export const SAMPLE_FORMS: Record<string, FormQuestion[]> = {
  'nike-move-bkk': [
    { id: 'distance', th: 'คุณวิ่งระยะไหน?', en: 'What’s your distance?', type: 'single', required: true, helpTh: 'เราจะจัดกลุ่มนักวิ่งให้คุณ — เปลี่ยนได้ทีหลัง', helpEn: 'We put you in a runner group — you can change it later',
      options: DISTANCES.map((d) => ({ key: d.key, th: d.label, en: d.label })) },
    { id: 'freq', th: 'วิ่งบ่อยแค่ไหน?', en: 'How often do you run?', type: 'single', required: true, options: FREQS.map((f) => ({ key: f.key, th: f.th, en: f.en })) },
    { id: 'interests', th: 'อยากเห็นอะไรจาก Nike?', en: 'What do you want to see?', type: 'multi', required: false, helpTh: 'เลือกได้หลายข้อ — ช่วยให้ Nike รู้ว่าคุณสนใจอะไร', helpEn: 'Pick as many as you like — it helps Nike know what you’re into',
      options: INTERESTS.map((i) => ({ key: i, th: INTEREST_TH[i] ?? i, en: i })) },
  ],
  'trailhead-2026': [
    { id: 'interests', th: 'สนใจกิจกรรมไหน · เลือกได้หลายข้อ', en: 'What interests you · pick any', type: 'multi', required: true, options: TRAIL_INTERESTS.map((o) => ({ key: o.th, th: o.th, en: o.en })) },
    { id: 'times', th: 'เคยเดินป่ากี่ครั้ง · เลือก 1 ข้อ', en: 'How often have you hiked · pick one', type: 'single', required: false, options: TRAIL_TIMES.map((o) => ({ key: o.th, th: o.th, en: o.en })) },
  ],
};

/** The questions this event asks — its saved config (R1) only (13 Nov 2026: no code defaults). `slug` is kept for old calls. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function formOf(journey: JourneyConfig | undefined | null): FormQuestion[] {
  return journey?.form ?? [];
}

const answered = (v: string | string[] | undefined) => (Array.isArray(v) ? v.length > 0 : !!v && String(v).trim() !== '');

/** Required questions without an answer (empty = the answers can be saved). */
export function missingAnswers(form: FormQuestion[], a: Answers): string[] {
  return form.filter((q) => q.required && !answered(a[q.id])).map((q) => q.id);
}

/** An answer in words, in the guest's language ('—' when not answered). */
export function answerText(q: FormQuestion, v: string | string[] | undefined, en = false): string {
  if (!answered(v)) return '—';
  if (q.type === 'text') return String(v);
  const keys = Array.isArray(v) ? v : [String(v)];
  return keys.map((k) => { const o = q.options.find((x) => x.key === k); return o ? (en ? o.en || o.th : o.th) : k; }).join(' · ');
}

/** Keep only answers that fit the form (known questions, known options, trimmed text). */
export function cleanAnswers(form: FormQuestion[], a: Answers): Answers {
  const out: Answers = {};
  for (const q of form) {
    const v = a[q.id];
    if (v === undefined) continue;
    if (q.type === 'text') { const s = String(v).trim().slice(0, 200); if (s) out[q.id] = s; continue; }
    const keys = (Array.isArray(v) ? v : [String(v)]).filter((k) => q.options.some((o) => o.key === k));
    if (!keys.length) continue;
    out[q.id] = q.type === 'single' ? keys[0] : Array.from(new Set(keys));
  }
  return out;
}

/** Check a form an organizer wants to save; returns an error in plain words, or '' when it is fine. */
export function formProblem(form: FormQuestion[]): string {
  if (form.length > 12) return 'At most 12 questions';
  const ids = new Set<string>();
  for (const q of form) {
    if (!q.id || ids.has(q.id)) return 'Each question needs its own id';
    ids.add(q.id);
    if (!q.th.trim()) return 'Every question needs a Thai question';
    if (!QUESTION_TYPES.some((t) => t.type === q.type)) return 'Unknown question type';
    if (q.type !== 'text') {
      if (q.options.length < 2) return `“${q.th}” needs at least 2 options`;
      const keys = new Set(q.options.map((o) => o.key));
      if (keys.size !== q.options.length || q.options.some((o) => !o.key || !o.th.trim())) return `“${q.th}” has an empty or repeated option`;
    }
  }
  return '';
}

// ---------------------------------------------------------------- standard profile fields an event asks for (11 Nov 2026)
/**
 * Every event gets the guest's nickname and phone (the two fields a CAPTURES ID always has). An event can also ask for the
 * optional standard fields — email, birth year, gender — in Registration (R1): Event.journey.profileAsk. A guest whose
 * CAPTURES ID already has the field is not asked again; the answer is saved to the common profile, not to the event.
 * Email and birth year must be filled to join; gender is asked, and "prefer not to say" is an answer.
 */
export const PROFILE_FIELDS: { key: ProfileField; th: string; en: string; rule: string }[] = [
  { key: 'email', th: 'อีเมล', en: 'Email', rule: 'Must be filled to join' },
  { key: 'birthYear', th: 'ปีเกิด', en: 'Birth year', rule: 'Must be filled to join' },
  { key: 'gender', th: 'เพศ', en: 'Gender', rule: 'Asked — “prefer not to say” is an answer' },
];
export const profileAskOf = (j: JourneyConfig | undefined): ProfileField[] =>
  PROFILE_FIELDS.map((f) => f.key).filter((k) => (j?.profileAsk ?? []).includes(k));
export const validEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim());
/** A 4-digit year, Thai (พ.ศ.) or Western: 1900–2600. */
export const validBirthYear = (s: string) => /^\d{4}$/.test(s.trim()) && Number(s) >= 1900 && Number(s) <= 2600;
/** The asked fields this profile still lacks — what the guest form shows, and what the server refuses a join without. */
export function missingProfile(ask: ProfileField[], m: { email?: string; birthYear?: string }): ProfileField[] {
  return ask.filter((k) => (k === 'email' ? !validEmail(m.email ?? '') : k === 'birthYear' ? !validBirthYear(m.birthYear ?? '') : false));
}

