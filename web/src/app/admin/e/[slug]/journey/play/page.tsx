'use client';
/** J3 — 03 Play: offline booth games, quiz, Move Type, result QR. Design: design/project/J3-PlaySetup.dc.html */
import { useState } from 'react';
import { sx } from '@/lib/sx';
import { AdminShell, Btn, Chip, Field, Icon, INK, LINE, MUTED, MUTED2, PhonePreview, Section, Select, Setting, SoftCard, Stats, TitleBlock, Toggle, ToggleRow, VOLT } from '@/components/admin/ui';
import { QUIZ } from '@/data/sample';
import { useAe } from '@/data/admin-journey';
import { SaveBar, SoftBtn } from '../_kit';

type MT = 'Speed' | 'Power' | 'Energy';
const MTS: MT[] = ['Speed', 'Power', 'Energy'];
const Q4: [string, string, string][] = [['a', 'A', QUIZ[3].options[0].th], ['b', 'B', 'ยกเวท เพิ่มแรงระเบิด'], ['c', 'C', 'เต้นหรือเตะบอลกับเพื่อน'], ['d', 'D', 'เดินเล่น ถ่ายรูปสตรีท']];
const MAPS: MT[][] = [['Speed', 'Power', 'Energy'], ['Energy', 'Speed', 'Power'], ['Speed', 'Energy']];

export default function PlaySetup() {
  const a = useAe();
  const [on, setOn] = useState<Record<string, boolean>>({ g_touch: true, g_move: true, quiz: true, fb: true });
  const [mt, setMt] = useState<Record<string, MT>>({ a: 'Speed', b: 'Power', c: 'Energy', d: 'Energy' });
  const [open, setOpen] = useState(4);
  const tg = (k: string) => (v: boolean) => setOn({ ...on, [k]: v });

  const game = (k: string, name: string, line: string, score: string, range: string) => (
    <div style={{ padding: '10px 0', borderTop: `1px solid ${LINE}`, display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'flex-end', opacity: on[k] ? 1 : 0.45 }}>
      <Toggle on={on[k]} onChange={tg(k)} label={name} />
      <b style={{ fontSize: 14, fontWeight: 600, width: 150, alignSelf: 'center' }}>{name}</b>
      <Field label="Line guests see" value={line} /><Field label="Score" value={score} /><Field label="Typical range" value={range} />
    </div>
  );

  return (
    <AdminShell crumbs={[['Journey', a('/journey')], 'Play']} current="Journey" stage="03" right={<SaveBar preview="/e/nike-move-bkk/play" />}
      aside={<>
        <PhonePreview label="Guest preview (T5b)" href="/e/nike-move-bkk/play/quiz">
          <div style={sx('display: flex; justify-content: space-between; font-size: 11px; color: #5A5654')}><span>Quiz · ข้อ 4 จาก 4</span><span>เล่นที่บูธแล้ว</span></div>
          <div style={sx('display: flex; gap: 3px')}>{[0, 1, 2, 3].map((i) => <span key={i} style={{ flex: 1, height: 4, borderRadius: 9, background: i < 3 ? '#231F20' : '#DEFF4C' }} />)}</div>
          <b style={sx('font-size: 20px; font-weight: 500')}>{QUIZ[3].q}</b>
          {Q4.map(([k, L, t]) => <SoftCard key={k} style={{ padding: '9px 12px', border: '1px solid #E4E1DA' }}><span style={{ fontSize: 13 }}>{L} · {t}</span></SoftCard>)}
          <SoftBtn>ส่งคำตอบ · ไปสแกน QR ทีมงาน</SoftBtn>
        </PhonePreview>
        <Stats title="Play today" rows={[['Stage done (staff QR scanned)', '1,902'], ['Quiz finished', '96%', 96], ['Average Touch Reaction', '27 hits'], ['Speed', '41%', 41], ['Power', '33%', 33], ['Energy', '26%', 26]]} />
      </>}>
      <TitleBlock title="03 Play — offline booth games, quiz, result QR"
        sub="The game itself is offline at the Play Booth. Guests pick it from a fixed list on their phone (T5a), play with staff, answer the quiz (optional), then scan the staff’s result QR (B7) to see their result. Not for prizes: the result is a Move Type."
        right={<Chip kind="ink">Fixed list</Chip>} />
      <Section title="Booth games — a fixed list guests pick from" sub="Each game you turn on is one row in the list on the guest’s phone. Nothing runs online: staff type the score into the staff phone (B7)." num={1}>
        <div style={sx('display: flex; flex-wrap: wrap; gap: 10px')}><Select label="Booth" value="B-06 Play Booth · staff phone B7" /><Select label="Staff on shift" value="Beam S., Fah J." options={['Beam S., Fah J.', 'Beam S.', 'Fah J.']} /></div>
        {game('g_touch', 'Touch Reaction', 'แตะไฟที่ติดให้ทันใน 30 วินาที', 'hits in 30 seconds', '10 – 45')}
        {game('g_move', 'Movement tracking', 'ขยับตามท่าบนจอ 20 วินาที', 'moves in 20 seconds', '20 – 80')}
        <Setting label="Score type" sub="A whole number typed by staff; higher is better"><Chip kind="ink">Number</Chip></Setting>
      </Section>
      <Section title="Quiz on the phone (optional)" sub="Up to 6 questions, set by you. Guests answer after the booth game, before they scan the result QR." num={2}>
        <ToggleRow label="Ask the quiz after the game" sub="Off = guests go straight to scanning the staff QR; Move Type then comes from the booth score" on={on.quiz} onChange={tg('quiz')} />
        <Setting label="Question type" sub="One answer per question; every answer points to a Move Type — there is no right answer"><Chip kind="ink">Single choice</Chip></Setting>
        <div style={{ opacity: on.quiz ? 1 : 0.45, display: 'flex', flexDirection: 'column' }}>
          {QUIZ.map((q, i) => {
            const n = i + 1, isOpen = open === n;
            return (
              <div key={n} style={{ borderTop: `1px solid ${LINE}`, padding: '10px 0', display: 'flex', flexDirection: 'column', gap: 10 }}>
                <button type="button" onClick={() => setOpen(isOpen ? 0 : n)} aria-expanded={isOpen}
                  style={sx('display: flex; align-items: center; gap: 10px; background: none; border: 0; padding: 0; text-align: left; cursor: pointer; min-height: 32px; width: 100%')}>
                  <span style={sx(`width: 24px; height: 24px; border-radius: 8px; background: ${INK}; color: #FFFFFF; display: inline-flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600; flex: none`)}>{n}</span>
                  <b style={sx('font-size: 14px; font-weight: 600; flex: 1; min-width: 0')}>{q.q}</b>
                  {!isOpen && <span style={sx('display: flex; gap: 4px')}>{(MAPS[i] ?? []).map((m) => <Chip key={m}>{m}</Chip>)}</span>}
                  <span style={{ color: MUTED2, transform: isOpen ? 'rotate(90deg)' : undefined, display: 'inline-flex' }}><Icon name="chev" size={16} /></span>
                </button>
                {isOpen && (
                  <div style={sx('display: flex; flex-direction: column; gap: 6px; padding-left: 34px')}>
                    {(n === 4 ? Q4 : q.options.map((o, j) => [String(j), 'ABC'[j], o.th] as [string, string, string])).map(([k, L, t]) => {
                      const key = n === 4 ? k : `${n}${k}`;
                      const cur: MT = mt[key] ?? (n === 4 ? 'Energy' : q.options[Number(k)].type);
                      return (
                        <div key={key} style={sx('display: flex; align-items: center; gap: 10px; flex-wrap: wrap')}>
                          <span style={{ fontSize: 12, color: MUTED, width: 14, fontVariantNumeric: 'tabular-nums' }}>{L}</span>
                          <span style={sx('flex: 1; min-width: 160px; height: 34px; padding: 0 10px; border: 1px solid #E4E1DA; border-radius: 12px; display: flex; align-items: center; font-size: 13px')}>{t}</span>
                          <span style={{ fontSize: 12, color: MUTED }}>counts as</span>
                          <button type="button" onClick={() => setMt({ ...mt, [key]: MTS[(MTS.indexOf(cur) + 1) % 3] })} aria-label={`Answer ${L} counts as ${cur}. Click to change`}
                            style={{ height: 32, minWidth: 80, padding: '0 10px', borderRadius: 999, border: 0, fontSize: 12, fontWeight: 600, cursor: 'pointer', background: cur === 'Speed' ? VOLT : INK, color: cur === 'Speed' ? INK : '#FFFFFF' }}>{cur}</button>
                        </div>
                      );
                    })}
                    <span style={{ fontSize: 12, color: MUTED }}>Click a type to change it. There is no right answer — every option points to a Move Type.</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <div style={sx('display: flex; gap: 8px; flex-wrap: wrap')}><Btn icon="plus">Add question</Btn><span style={sx('font-size: 12px; color: #5A5654; align-self: center')}>Single choice, 2–4 answers · Thai first, English optional</span></div>
      </Section>
      <Section title="Move Type — how the result is worked out" sub="Passed to Capture (frame) and the Profile page." num={3}>
        <Setting label="Rule" sub="The most-picked type wins"><Chip>Most picked</Chip></Setting>
        <Setting label="If two types tie" sub="Booth score decides: Touch Reaction 30+ hits → Speed, otherwise Power"><Chip>Booth score</Chip></Setting>
        <Setting label="Percentages guests see" sub="Share of the 4 answers — each answer is 25% (e.g. 3 Speed + 1 Energy = Speed 75%)"><Chip>Share of answers</Chip></Setting>
        <Setting label="Quiz turned off" sub="Touch Reaction 30+ hits → Speed, otherwise Power; shown as 100%"><Chip>Booth score only</Chip></Setting>
        {[['Speed', 'Fast. Focused. Always moving forward.'], ['Power', 'Strong. Steady. Built to push.'], ['Energy', 'Bright. Social. Moves with the crowd.']].map(([t, l]) => (
          <div key={t} style={sx('display: flex; gap: 10px; align-items: flex-end; padding-top: 6px')}><span style={{ paddingBottom: 8 }}><Chip kind="ink">{t}</Chip></span><Field label="Line guests see" value={l} /></div>
        ))}
      </Section>
      <Section title="Result QR → the guest sees the result" sub="The QR on the staff phone (B7) carries the score only; the guest’s scan links it to them." num={4}>
        <Setting label="After the scan" sub="Result page (T5c): booth score, Move Type %, quiz answers · also kept in Profile"><Chip kind="ink">Result page</Chip></Setting>
        <Setting label="QR works for" sub="Then it expires and staff show a new one"><Chip kind="ink">2 minutes</Chip></Setting>
        <Setting label="Scans per QR" sub="A photo of the QR can’t be reused"><Chip kind="ink">1 scan</Chip></Setting>
        <Setting label="Playing again" sub="One Play result per guest"><Chip kind="ink">Keep the higher score</Chip></Setting>
        <ToggleRow label="Fallback: staff scan the Move Pass" sub="For guests whose camera won’t open" on={on.fb} onChange={tg('fb')} />
        <Btn href={a('/booths/play-staff')} icon="ext">Open the staff phone (B7)</Btn>
      </Section>
    </AdminShell>
  );
}
