'use client';
/** J5 — 05 AI: the custom AI page (phone only) — on/off for this event and which photo sources guests can use (saved to Event.journey); no provider yet. Design: design/project/J5-AISetup.dc.html */
import { useEffect, useState } from 'react';
import { sx } from '@/lib/sx';
import { useDemo } from '@/lib/demo';
import { AdminShell, Btn, Note, Section, Stats, TitleBlock, Toggle, ToggleRow } from '@/components/admin/ui';
import { AI_SOURCES } from '@/data/stage-screens';
import { useAe } from '@/data/admin-journey';
import { useSlug } from '@/app/admin/events/_kit';
import { SoftBtn } from '../_kit';
import type { Reports } from '@/server/admin';

const n = (x: number) => x.toLocaleString('en-US');

export default function AISetup() {
  const a = useAe();
  const slug = useSlug();
  const { demo, act } = useDemo();
  const j = demo.journey[slug] ?? {};
  const stageOn = !(j.stagesOff ?? []).includes('05');
  const [msg, setMsg] = useState('');
  const [r, setR] = useState<Reports | null>(null);
  useEffect(() => { fetch(`/api/admin/reports?event=${slug}`).then((x) => x.json()).then((x) => { if (x.ok) setR(x); }).catch(() => {}); }, [slug]);
  const sourceOn = (k: string) => !j.aiSources || j.aiSources.includes(k);
  const toggleSource = async (k: string, v: boolean) => {
    const cur = AI_SOURCES.map((s) => s.key as string).filter(sourceOn);
    const res = await act({ type: 'admin.journey.save', slug, journey: { ...j, aiSources: v ? [...cur, k] : cur.filter((x) => x !== k) } });
    setMsg(res.ok ? 'Saved — guests see it right away' : `Could not save: ${res.error}`);
  };
  const toggleStage = async (v: boolean) => { const res = await act({ type: 'admin.journey.save', slug, journey: { ...j, stagesOff: v ? (j.stagesOff ?? []).filter((c) => c !== '05') : [...(j.stagesOff ?? []), '05'] } }); setMsg(res.ok ? (v ? '05 AI on' : '05 AI off — hidden from guests from now on') : `Could not save: ${res.error}`); };

  return (
    <AdminShell crumbs={[['Journey', a('/journey')], 'AI']} current="Journey" stage="05"
      right={<><Btn href={`/e/${slug}/ai`} icon="eye">Preview as guest</Btn>{msg && <span style={{ fontSize: 13, color: msg.startsWith('Could') ? '#9B3B2F' : '#2F6B4F', alignSelf: 'center' }}>{msg}</span>}</>}
      aside={<Stats title="AI so far" sub={r ? `${n(r.registered)} registered` : '…'} rows={r ? [['Stage done (AI image saved)', n(r.perStage['05'])]] : [['Stage done', '…']]} />}>
      <TitleBlock title="05 AI — custom AI page"
        sub="A full custom page made for each event by the CAPTURES team: guests upload a photo and the AI makes the result. Phone only — no AI booth at this event (Nike, 25 Oct)."
        right={<span style={sx('display: inline-flex; align-items: center; gap: 8px; font-size: 13px')}>Stage on <Toggle on={stageOn} onChange={toggleStage} label="05 AI on" /></span>} />
      <Section title="Where the guest's photo can come from" num={1} sub="Switch off a source and guests no longer see it. At least one stays on.">
        {AI_SOURCES.map((src) => (
          <ToggleRow key={src.key} label={src.en} sub={src.subEn} on={sourceOn(src.key)} onChange={(v) => toggleSource(src.key, v)} />
        ))}
      </Section>
      <Note>Result: an AI image + 6-second video, kept in the guest's Profile. Done when one AI image is saved; AI earns no points. The AI provider and this event's style (“City Runner”) are still open — until then guests see the sample result.</Note>
    </AdminShell>
  );
}
