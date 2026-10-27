'use client';
/** J3 — 03 Play: which offline booth games guests can pick and the quiz questions (both saved to Event.journey; the guest phone follows), the staff QR. Design: design/project/J3-PlaySetup.dc.html */
import { useEffect, useState } from 'react';
import { sx } from '@/lib/sx';
import { useDemo } from '@/lib/demo';
import { AdminShell, Btn, Chip, INK, LINE, MUTED, Note, Section, Setting, SoftCard, Stats, TitleBlock, Toggle } from '@/components/admin/ui';
import { MOVE_TYPES, PLAY_GAMES, quizOf } from '@/data/stage-screens';
import type { QuizQuestion } from '@/lib/state';
import { useAe } from '@/data/admin-journey';
import { useSlug } from '@/app/admin/events/_kit';
import { SoftBtn } from '../_kit';
import type { Reports } from '@/server/admin';

const n = (x: number) => x.toLocaleString('en-US');
const INPUT = 'height: 38px; border: 1px solid #E4E1DA; border-radius: 10px; background: #FFFFFF; padding: 0 10px; font: inherit; font-size: 14px; min-width: 0; width: 100%; box-sizing: border-box';
const LINKBTN = 'background: none; border: 0; padding: 0 4px; font: inherit; font-size: 13px; color: #5A5654; cursor: pointer; min-height: 32px';

/** The quiz guests answer after the booth game: 1–6 questions, 2–4 answers each, every answer points to a Move Type (no right answer). */
function QuizEditor({ slug }: { slug: string }) {
  const { demo, act } = useDemo();
  const savedJson = JSON.stringify(quizOf(demo.journey[slug]));
  const [quiz, setQuiz] = useState<QuizQuestion[]>(JSON.parse(savedJson));
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  useEffect(() => { setQuiz(JSON.parse(savedJson)); }, [savedJson]);
  const dirty = JSON.stringify(quiz) !== savedJson;
  const setQ = (i: number, q: QuizQuestion) => { setQuiz(quiz.map((x, j) => (j === i ? q : x))); setMsg(null); };
  const save = async () => { const r = await act({ type: 'admin.quiz.save', slug, quiz }); setMsg(r.ok ? { ok: true, text: 'Saved — guests get these questions now.' } : { ok: false, text: r.error ?? 'Could not save' }); };
  return (
    <Section title="Quiz on the phone" num={2} sub="After the booth game. Every answer points to a Move Type — there is no right answer. Guests who already answered keep their result.">
      {quiz.map((q, i) => (
        <div key={i} data-testid="quiz-question" style={sx('border: 1px solid #E4E1DA; border-radius: 16px; padding: 12px; display: flex; flex-direction: column; gap: 8px')}>
          <div style={sx('display: flex; gap: 8px; align-items: center')}>
            <span style={sx(`width: 24px; height: 24px; border-radius: 8px; background: ${INK}; color: #FFFFFF; display: inline-flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600; flex: none`)}>{i + 1}</span>
            <input aria-label={`Quiz question ${i + 1}`} placeholder="Question (Thai)" value={q.q} onChange={(e) => setQ(i, { ...q, q: e.target.value })} style={sx(INPUT)} />
            <button type="button" aria-label={`Remove quiz question ${i + 1}`} disabled={quiz.length <= 1} onClick={() => { setQuiz(quiz.filter((_, j) => j !== i)); setMsg(null); }} style={sx(`${LINKBTN}; color: #A3341F`)}>Remove</button>
          </div>
          {q.options.map((o, k) => (
            <div key={k} style={sx('display: flex; gap: 6px; align-items: center; padding-left: 32px')}>
              <input aria-label={`Question ${i + 1} answer ${k + 1}`} placeholder="Answer (Thai)" value={o.th} onChange={(e) => setQ(i, { ...q, options: q.options.map((x, j) => (j === k ? { ...x, th: e.target.value } : x)) })} style={sx(INPUT)} />
              <select aria-label={`Question ${i + 1} answer ${k + 1} Move Type`} value={o.type} onChange={(e) => setQ(i, { ...q, options: q.options.map((x, j) => (j === k ? { ...x, type: e.target.value as QuizQuestion['options'][number]['type'] } : x)) })} style={sx(`${INPUT}; width: 120px; flex: none`)}>
                {MOVE_TYPES.map((m) => <option key={m} value={m}>→ {m}</option>)}
              </select>
              <button type="button" aria-label={`Remove answer ${k + 1} of question ${i + 1}`} disabled={q.options.length <= 2} onClick={() => setQ(i, { ...q, options: q.options.filter((_, j) => j !== k) })} style={sx(LINKBTN)}>✕</button>
            </div>
          ))}
          {q.options.length < 4 && <button type="button" onClick={() => setQ(i, { ...q, options: [...q.options, { th: '', type: 'Speed' }] })} style={sx(`${LINKBTN}; align-self: flex-start; margin-left: 32px; color: #231F20; text-decoration: underline`)}>+ Add answer</button>}
        </div>
      ))}
      <div style={sx('display: flex; flex-wrap: wrap; gap: 8px; align-items: center')}>
        {quiz.length < 6 && <Btn icon="plus" onClick={() => { setQuiz([...quiz, { q: '', options: [{ th: '', type: 'Speed' }, { th: '', type: 'Power' }, { th: '', type: 'Energy' }] }]); setMsg(null); }}>Add a question</Btn>}
        <span style={{ flex: 1 }} />
        {dirty && <Btn onClick={() => { setQuiz(JSON.parse(savedJson)); setMsg(null); }}>Undo changes</Btn>}
        <span style={{ opacity: dirty ? 1 : 0.45, pointerEvents: dirty ? 'auto' : 'none' }}><Btn kind="primary" icon="check" onClick={save}>Save quiz</Btn></span>
      </div>
      {msg && <span role="status" style={{ fontSize: 13, color: msg.ok ? '#2F6B4F' : '#A3341F' }}>{msg.text}</span>}
    </Section>
  );
}

export default function PlaySetup() {
  const a = useAe();
  const slug = useSlug();
  const { demo, act } = useDemo();
  const j = demo.journey[slug] ?? {};
  const on = (k: string) => !j.playGames || j.playGames.includes(k);
  const stageOn = !(j.stagesOff ?? []).includes('03');
  const [msg, setMsg] = useState('');
  const [r, setR] = useState<Reports | null>(null);
  useEffect(() => { fetch(`/api/admin/reports?event=${slug}`).then((x) => x.json()).then((x) => { if (x.ok) setR(x); }).catch(() => {}); }, [slug]);

  const save = async (patch: Partial<typeof j>) => { const res = await act({ type: 'admin.journey.save', slug, journey: { ...j, ...patch } }); setMsg(res.ok ? 'Saved — guests see it right away' : `Could not save: ${res.error}`); };
  const toggleGame = (k: string, v: boolean) => { const cur = PLAY_GAMES.map((g) => g.key as string).filter(on); save({ playGames: v ? [...cur, k] : cur.filter((x) => x !== k) }); };
  const toggleStage = (v: boolean) => save({ stagesOff: v ? (j.stagesOff ?? []).filter((c) => c !== '03') : [...(j.stagesOff ?? []), '03'] });

  return (
    <AdminShell crumbs={[['Journey', a('/journey')], 'Play']} current="Journey" stage="03"
      right={<><Btn href={`/e/${slug}/play`} icon="eye">Preview as guest</Btn>{msg && <span style={{ fontSize: 13, color: msg.startsWith('Could') ? '#9B3B2F' : '#2F6B4F', alignSelf: 'center' }}>{msg}</span>}</>}
      aside={<Stats title="Play so far" sub={r ? `${n(r.registered)} registered` : '…'} rows={r ? [['Stage done (staff QR scanned)', n(r.perStage['03'])], ['Quiz finished', n(r.quizDone)], ...r.moveTypes.map((m) => [m.type, `${m.pct}%`, m.pct] as const)] : [['Stage done', '…']]} />}>
      <TitleBlock title="03 Play — booth games, quiz, staff QR"
        sub="The game itself is offline at the Play Booth. Guests pick it from a fixed list on their phone (T5a), play with staff, answer the quiz, then scan the staff’s result QR (B7) to see their Move Type. Not for prizes."
        right={<span style={sx('display: inline-flex; align-items: center; gap: 8px; font-size: 13px')}>Stage on <Toggle on={stageOn} onChange={toggleStage} label="03 Play on" /></span>} />
      <Section title="Booth games — the list guests pick from" sub="Each game you turn on is one row on the guest’s phone. Staff type the score into the staff phone (B7)." num={1}>
        {PLAY_GAMES.map((g) => (
          <div key={g.key} style={{ padding: '10px 0', borderTop: `1px solid ${LINE}`, display: 'flex', gap: 12, alignItems: 'center', opacity: on(g.key) ? 1 : 0.45 }}>
            <Toggle on={on(g.key)} onChange={(v) => toggleGame(g.key, v)} label={g.name} />
            <span style={sx('flex: 1; display: flex; flex-direction: column; gap: 2px')}><b style={{ fontSize: 14, fontWeight: 600 }}>{g.name}</b><span style={{ fontSize: 12, color: MUTED }}>{g.th} · staff count {g.unitEn}</span></span>
            <Chip kind="ink">{g.unitEn}</Chip>
          </div>
        ))}
        <Btn href={a('/booths/play-staff')} icon="ext">Open the staff phone (B7)</Btn>
      </Section>
      <QuizEditor slug={slug} />
      <Note>Move Type = the most-picked answer type; a tie (or no quiz) goes to the booth score — Touch Reaction 30+ hits → Speed, otherwise Power. The staff QR works once, for 2 minutes. Points: <a href={a('/points')} style={{ color: INK }}>point rules</a>.</Note>
    </AdminShell>
  );
}
