'use client';
/** J5 — 05 AI: the custom AI page (phone only) — on/off for this event, what guests do, no provider yet. Design: design/project/J5-AISetup.dc.html */
import { useEffect, useState } from 'react';
import { sx } from '@/lib/sx';
import { useDemo } from '@/lib/demo';
import { AdminShell, Btn, Chip, Icon, Note, PhonePreview, Section, Setting, Stats, TitleBlock, Toggle } from '@/components/admin/ui';
import { AI_SOURCES } from '@/data/stage-screens';
import { useAe } from '@/data/admin-journey';
import { useSlug } from '@/app/admin/events/_kit';
import { SoftBtn } from '../_kit';
import type { Reports } from '@/server/admin';

const STAFF = 'Krit C.'; // until team sign-in (A2) is on the database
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
  const toggleStage = async (v: boolean) => { const res = await act({ type: 'admin.journey.save', slug, journey: { ...j, stagesOff: v ? (j.stagesOff ?? []).filter((c) => c !== '05') : [...(j.stagesOff ?? []), '05'] }, by: STAFF }); setMsg(res.ok ? (v ? '05 AI on' : '05 AI off — hidden from guests from now on') : `Could not save: ${res.error}`); };

  return (
    <AdminShell crumbs={[['Journey', a('/journey')], 'AI']} current="Journey" stage="05"
      right={<><Btn href={`/e/${slug}/ai`} icon="eye">Preview as guest</Btn>{msg && <span style={{ fontSize: 13, color: msg.startsWith('Could') ? '#9B3B2F' : '#2F6B4F', alignSelf: 'center' }}>{msg}</span>}</>}
      aside={<>
        <PhonePreview label="Guest preview (T2a)" href={`/e/${slug}/ai`}>
          <span style={{ fontSize: 11, color: '#5A5654' }}>05 AI · custom page</span>
          <b style={sx('font-size: 18px; font-weight: 500')}>Create your Nike world</b>
          <div style={sx('height: 96px; border-radius: 14px; background: #1F2A44; color: #FFFFFF; display: flex; flex-direction: column; justify-content: flex-end; padding: 10px')}>
            <b style={{ fontSize: 13 }}>City Runner</b><span style={{ fontSize: 10, color: '#D4D4D4' }}>ธีมของงานนี้</span>
          </div>
          {AI_SOURCES.map((i) => <div key={i.key} style={sx('display: flex; align-items: center; gap: 8px; background: #FFFFFF; border-radius: 14px; padding: 8px 10px; font-size: 12px')}><Icon name={i.icon} size={14} />{i.th}</div>)}
          <SoftBtn>สร้างรูป AI</SoftBtn>
        </PhonePreview>
        <Stats title="AI so far" sub={r ? `${n(r.registered)} registered` : '…'} rows={r ? [['Stage done (AI image saved)', n(r.perStage['05'])]] : [['Stage done', '…']]} />
      </>}>
      <TitleBlock title="05 AI — custom AI page"
        sub="A full custom page made for each event by the CAPTURES team: guests upload a photo and the AI makes the result. Phone only — no AI booth at this event (Nike, 25 Oct)."
        right={<span style={sx('display: inline-flex; align-items: center; gap: 8px; font-size: 13px')}>Stage on <Toggle on={stageOn} onChange={toggleStage} label="05 AI on" /></span>} />
      <Section title="What guests do" num={1}>
        <Setting label="Photo in" sub="Take a photo now · pick from the album · use a Captures booth photo"><Chip kind="ink">One photo per run</Chip></Setting>
        <Setting label="Result out" sub="AI image + 6-second vertical video · download · kept in Profile"><Chip kind="ink">Image + video</Chip></Setting>
        <Setting label="Counts as done" sub="When one AI image is saved. A failed run never uses anything up."><Chip kind="ink">AI image saved</Chip></Setting>
        <Setting label="Points" sub="AI earns no points (27 Oct 2026)"><Chip kind="muted">None</Chip></Setting>
      </Section>
      <Section title="AI provider" num={2}>
        <Setting label="Provider" sub="Not chosen yet — an open decision (provider, time-out, data terms). Until then the page shows the sample result."><Chip kind="warn">Open decision</Chip></Setting>
        <Note>The AI style for this event (“City Runner”) is made to order by CAPTURES. Changes go through the CAPTURES team.</Note>
      </Section>
    </AdminShell>
  );
}
