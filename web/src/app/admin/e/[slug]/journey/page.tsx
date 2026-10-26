'use client';
/** J1 — Journey: the 8 stages, on/off (saved to Event.journey — the guest's Quest map follows), today's counts, links to each setup. Design: design/project/J1-Journey.dc.html */
import { useCallback, useEffect, useState } from 'react';
import { sx } from '@/lib/sx';
import { useDemo } from '@/lib/demo';
import { AdminShell, Btn, G3, INK, MUTED, Note, PhonePreview, Section, TitleBlock, Toggle } from '@/components/admin/ui';
import { J_STAGES, useAe } from '@/data/admin-journey';
import { useSlug } from '@/app/admin/events/_kit';
import { Always, Kpis, StageCode } from './_kit';
import type { Reports } from '@/server/admin';

const STAFF = 'Krit C.'; // until team sign-in (A2) is on the database
const COLS = '34px minmax(0, 1fr) 112px 150px 56px';
const n = (x: number) => x.toLocaleString('en-US');

export default function JourneyPage() {
  const a = useAe();
  const slug = useSlug();
  const { demo, act } = useDemo();
  const off = demo.journey[slug]?.stagesOff ?? [];
  const isOn = (c: string) => !off.includes(c);
  const [r, setR] = useState<Reports | null>(null);
  const [msg, setMsg] = useState('');
  const load = useCallback(() => fetch(`/api/admin/reports?event=${slug}`).then((x) => x.json()).then((x) => { if (x.ok) setR(x); }).catch(() => {}), [slug]);
  useEffect(() => { load(); }, [load]);
  const stagesOn = J_STAGES.filter((s) => isOn(s.code)).length;
  const reg = r?.registered ?? 0;

  const toggle = async (code: string, on: boolean) => {
    const next = on ? off.filter((c) => c !== code) : [...off, code];
    const res = await act({ type: 'admin.journey.save', slug, journey: { ...demo.journey[slug], stagesOff: next }, by: STAFF });
    setMsg(res.ok ? `${code} ${on ? 'on' : 'off'} — guests see it ${on ? 'again' : 'no more'} from now` : `Could not save: ${res.error}`);
  };

  return (
    <AdminShell crumbs={['Journey']} current="Journey"
      aside={<>
        <PhonePreview label="Guest Quest map" href={`/e/${slug}/quests`}>
          <div style={sx('display: flex; justify-content: space-between; align-items: baseline')}><b style={sx('font-size: 18px; font-weight: 500')}>Your journey</b><span style={{ fontSize: 11, color: '#5A5654' }}>{stagesOn} stages</span></div>
          {J_STAGES.filter((s) => isOn(s.code)).map((s) => {
            const fixed = s.code === '01' || s.code === '02';
            return (
              <div key={s.code} style={sx('display: flex; align-items: center; gap: 10px; background: #FFFFFF; border-radius: 14px; padding: 8px 10px')}>
                <span style={{ width: 26, height: 26, borderRadius: 999, background: fixed ? '#231F20' : '#E7EDED', color: fixed ? '#FFFFFF' : '#231F20', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 600, flex: 'none' }}>{s.code}</span>
                <span style={sx('display: flex; flex-direction: column; line-height: 1.25')}><b style={sx('font-size: 13px; font-weight: 600')}>{s.name}</b><span style={{ fontSize: 11, color: '#5A5654' }}>{s.stage}</span></span>
              </div>
            );
          })}
        </PhonePreview>
        <Section title="Points, not prizes">
          <Note>A stage is simply done or not. If points are on for this event (W1), only Captures booth photos, Play and Game add points, which guests spend on coupons.</Note>
        </Section>
      </>}>
      <TitleBlock title="Journey"
        sub="The stages guests walk through, in this order. One pass joins them. Each stage has its own setup; turn a stage off and it disappears from the guest’s Quest map and Profile summary from now on."
        right={<><Btn href={`/e/${slug}/quests`} icon="eye">Preview as guest</Btn>{msg && <span style={{ fontSize: 13, color: msg.startsWith('Could') ? '#9B3B2F' : '#2F6B4F', alignSelf: 'center' }}>{msg}</span>}</>} />
      <Kpis items={[['Stages on', `${stagesOn} of 8`, '01, 02, 04 Capture and 08 Profile are always on'], ['Registered', r ? n(reg) : '…', 'passes issued'], ['Finished all stages', r ? n(r.finishedAll) : '…', `${reg ? Math.round((100 * (r?.finishedAll ?? 0)) / reg) : 0}% of registered`]]} />
      <div style={{ overflowX: 'auto' }}>
        <div style={{ minWidth: 680, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'grid', gridTemplateColumns: COLS, gap: 12, padding: '0 15px', fontSize: 11, fontWeight: 600, color: MUTED }}>
            <span /><span>Name guests see · stage · done when</span><span>Done</span><span>Setup</span><span style={{ textAlign: 'right' }}>On</span>
          </div>
          <div role="table" aria-label="Stages" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {J_STAGES.map((s) => {
              const v = isOn(s.code);
              const done = r?.perStage[s.code] ?? 0;
              const pct = reg ? Math.round((Math.min(done, reg) / reg) * 100) : 0;
              const d = { opacity: v ? 1 : 0.45 };
              return (
                <div key={s.code} role="row" style={{ background: '#FFFFFF', borderRadius: 20, padding: '10px 14px', display: 'grid', gridTemplateColumns: COLS, gap: 12, alignItems: 'center' }}>
                  <StageCode code={s.code} dim={!v} />
                  <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2, ...d }}>
                    <b style={{ fontSize: 15, fontWeight: 600 }}>{s.name}</b>
                    <span style={{ fontSize: 12, color: MUTED, lineHeight: '16px' }}><b style={{ color: INK }}>{s.stage}</b> · {s.does}</span>
                    <span style={{ fontSize: 12, color: MUTED }}>Done when: <b style={{ color: INK }}>{s.doneWhen}</b></span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4, ...d }}>
                    <span style={{ fontSize: 12, color: MUTED }}><b style={{ fontSize: 13, color: INK, fontVariantNumeric: 'tabular-nums' }}>{r ? n(done) : '…'}</b> guests</span>
                    <span style={{ height: 6, background: G3, display: 'flex', borderRadius: 999 }}><span style={{ width: `${pct}%`, background: s.code === '01' ? '#77726F' : INK, borderRadius: 999 }} /></span>
                  </div>
                  <Btn href={a(s.setup)} icon="gear" style={{ width: '100%', padding: '0 10px', fontSize: 13 }}>{s.setupLabel}</Btn>
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    {s.canOff ? <Toggle on={v} onChange={(on) => toggle(s.code, on)} label={`${s.code} ${s.stage} on`} /> : <Always />}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <Note>Guests can do 03–08 in any order on the day; the Quest map only suggests this one. Turning a stage off hides it for guests from now on — anything already collected stays in their profile and in reports. Every change is logged.</Note>
    </AdminShell>
  );
}
