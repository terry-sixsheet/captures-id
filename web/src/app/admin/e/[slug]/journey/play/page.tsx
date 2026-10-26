'use client';
/** J3 — 03 Play: which offline booth games guests can pick (saved to Event.journey), the quiz as it is, how the Move Type is worked out, the staff QR. Design: design/project/J3-PlaySetup.dc.html */
import { useEffect, useState } from 'react';
import { sx } from '@/lib/sx';
import { useDemo } from '@/lib/demo';
import { AdminShell, Btn, Chip, INK, LINE, MUTED, PhonePreview, Section, Setting, SoftCard, Stats, TitleBlock, Toggle } from '@/components/admin/ui';
import { QUIZ } from '@/data/sample';
import { PLAY_GAMES } from '@/data/stage-screens';
import { useAe } from '@/data/admin-journey';
import { useSlug } from '@/app/admin/events/_kit';
import { SoftBtn } from '../_kit';
import type { Reports } from '@/server/admin';

const STAFF = 'Krit C.'; // until team sign-in (A2) is on the database
const n = (x: number) => x.toLocaleString('en-US');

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

  const save = async (patch: Partial<typeof j>) => { const res = await act({ type: 'admin.journey.save', slug, journey: { ...j, ...patch }, by: STAFF }); setMsg(res.ok ? 'Saved — guests see it right away' : `Could not save: ${res.error}`); };
  const toggleGame = (k: string, v: boolean) => { const cur = PLAY_GAMES.map((g) => g.key as string).filter(on); save({ playGames: v ? [...cur, k] : cur.filter((x) => x !== k) }); };
  const toggleStage = (v: boolean) => save({ stagesOff: v ? (j.stagesOff ?? []).filter((c) => c !== '03') : [...(j.stagesOff ?? []), '03'] });

  return (
    <AdminShell crumbs={[['Journey', a('/journey')], 'Play']} current="Journey" stage="03"
      right={<><Btn href={`/e/${slug}/play`} icon="eye">Preview as guest</Btn>{msg && <span style={{ fontSize: 13, color: msg.startsWith('Could') ? '#9B3B2F' : '#2F6B4F', alignSelf: 'center' }}>{msg}</span>}</>}
      aside={<>
        <PhonePreview label="Guest preview (T5a)" href={`/e/${slug}/play`}>
          <span style={{ fontSize: 11, color: '#5A5654' }}>03 · Play</span>
          <b style={sx('font-size: 18px; font-weight: 500')}>เลือกเกมที่จะเล่นที่บูธ</b>
          {PLAY_GAMES.filter((g) => on(g.key)).map((g) => <SoftCard key={g.key} style={{ border: '1px solid #E4E1DA' }}><b style={{ fontSize: 12, fontWeight: 600 }}>{g.name}</b><span style={{ fontSize: 10, color: '#5A5654' }}>{g.th}</span></SoftCard>)}
          <SoftBtn>เล่นที่บูธเสร็จแล้ว · ไปต่อ</SoftBtn>
        </PhonePreview>
        <Stats title="Play so far" sub={r ? `${n(r.registered)} registered` : '…'} rows={r ? [['Stage done (staff QR scanned)', n(r.perStage['03'])], ['Quiz finished', n(r.quizDone)], ...r.moveTypes.map((m) => [m.type, `${m.pct}%`, m.pct] as const)] : [['Stage done', '…']]} />
      </>}>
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
      <Section title="Quiz on the phone" sub="4 single-choice questions after the booth game; every answer points to a Move Type — there is no right answer. The questions are fixed for Phase 1." num={2}>
        {QUIZ.map((q, i) => (
          <div key={q.q} style={{ borderTop: `1px solid ${LINE}`, padding: '10px 0', display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={sx('display: flex; align-items: center; gap: 10px')}><span style={sx(`width: 24px; height: 24px; border-radius: 8px; background: ${INK}; color: #FFFFFF; display: inline-flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600; flex: none`)}>{i + 1}</span><b style={{ fontSize: 14, fontWeight: 600 }}>{q.q}</b></span>
            <div style={sx('display: flex; flex-wrap: wrap; gap: 6px; padding-left: 34px')}>{q.options.map((o) => <Chip key={o.th}>{o.th} → {o.type}</Chip>)}</div>
          </div>
        ))}
      </Section>
      <Section title="Move Type — how the result is worked out" sub="Passed to Capture (frame suggestion) and the Profile page." num={3}>
        <Setting label="Rule" sub="The most-picked type wins; percentages = share of the 4 answers"><Chip>Most picked</Chip></Setting>
        <Setting label="If two types tie, or no quiz" sub="The booth score decides: Touch Reaction 30+ hits → Speed, otherwise Power"><Chip>Booth score</Chip></Setting>
        <Setting label="Staff QR" sub="A signed link with the game and score · works once · 2 minutes · a higher score replaces an earlier result"><Chip kind="ink">One scan</Chip></Setting>
        <Setting label="Points" sub="Set in Points & coupons (W1); given once, when the QR is scanned"><Btn href={a('/points')}>Point rules</Btn></Setting>
      </Section>
    </AdminShell>
  );
}
