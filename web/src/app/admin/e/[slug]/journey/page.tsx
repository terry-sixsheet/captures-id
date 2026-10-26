'use client';
/** J1 — Journey: the 8 stages, on/off, order, links to each setup. Design: design/project/J1-Journey.dc.html */
import { useState } from 'react';
import { sx } from '@/lib/sx';
import { AdminShell, Btn, Chip, G3, Icon, INK, MUTED, MUTED2, Note, PhonePreview, Section, Setting, TitleBlock, Toggle } from '@/components/admin/ui';
import { J_STAGES, REG, useAe } from '@/data/admin-journey';
import { Always, Grip, Kpis, StageCode } from './_kit';

const COLS = '16px 34px minmax(0, 1fr) 112px 150px 56px';

export default function JourneyPage() {
  const a = useAe();
  const [on, setOn] = useState<Record<string, boolean>>({ '03': true, '04': true, '05': true, '06': true, '07': true, '08': true });
  const [saved, setSaved] = useState(false);
  const isOn = (c: string) => on[c] ?? true;
  const stagesOn = J_STAGES.filter((s) => isOn(s.code)).length;

  return (
    <AdminShell crumbs={['Journey']} current="Journey"
      aside={<>
        <PhonePreview label="Guest Quest map" href="/e/nike-move-bkk/quests">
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
          <Note>A stage is simply done or not. If points are on for this event (W1), only Captures booth photos, Play and Game add points, which guests spend on coupons. Promotions live in the Profile page and only reach guests with marketing consent.</Note>
        </Section>
        <Section title="Booths on this journey">
          {([['K1 LED portal', 'Entrance · 01 Attract', 'Online', 'ok'], ['B-06 Play Booth', 'Staff phone B7 · 03 Play', 'Online', 'ok'], ['B-04 Captures booth', 'Frames + print · 04 Capture', 'Online', 'ok'],
            ['AI page (phones)', '05 AI', 'Busy · 3 in queue', 'warn'], ['K4 Game Booth', 'B-05 · 07 Game', 'Online', 'ok']] as const).map(([n, s, c, k]) => (
            <Setting key={n} label={n} sub={s}><Chip kind={k}>{c}</Chip></Setting>
          ))}
          <Btn href={a('/booths')} icon="booth">Assign booths</Btn>
        </Section>
      </>}>
      <TitleBlock title="Journey"
        sub="The stages guests walk through, in this order. One Move Pass joins them. Each stage has its own setup; turn a stage off and it disappears from the guest’s Quest map and Profile summary."
        right={<><Btn href="/e/nike-move-bkk/quests" icon="eye">Preview as guest</Btn><Btn kind="primary" icon="check" onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 1800); }}>{saved ? 'Order saved' : 'Save order'}</Btn></>} />
      <Kpis items={[['Stages on', `${stagesOn} of 8`, '01 Attract and 02 Register are always on'], ['Registered', '2,418', 'Move Passes issued'], ['Finished all stages', '486', '20% of registered'], ['Live now', '14:52', 'Siam Square · 11:00–21:00']]} />
      <div style={{ overflowX: 'auto' }}>
        <div style={{ minWidth: 680, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'grid', gridTemplateColumns: COLS, gap: 12, padding: '0 15px', fontSize: 11, fontWeight: 600, color: MUTED }}>
            <span /><span /><span>Name guests see · stage · done when</span><span>Today</span><span>Setup</span><span style={{ textAlign: 'right' }}>On</span>
          </div>
          <div role="table" aria-label="Stages" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {J_STAGES.map((s) => {
              const v = isOn(s.code);
              const pct = s.code === '01' ? 100 : Math.round((s.n / REG) * 100);
              const d = { opacity: v ? 1 : 0.45 };
              return (
                <div key={s.code} role="row" style={{ background: '#FFFFFF', borderRadius: 20, padding: '10px 14px', display: 'grid', gridTemplateColumns: COLS, gap: 12, alignItems: 'center' }}>
                  <span aria-label="Drag to reorder" style={{ color: MUTED2, cursor: 'grab' }}><Grip /></span>
                  <StageCode code={s.code} dim={!v} />
                  <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2, ...d }}>
                    <span style={sx('display: flex; align-items: center; gap: 6px')}><b style={{ fontSize: 15, fontWeight: 600 }}>{s.name}</b><span style={{ color: MUTED2 }}><Icon name="pencil" size={12} /></span></span>
                    <span style={{ fontSize: 12, color: MUTED, lineHeight: '16px' }}><b style={{ color: INK }}>{s.stage}</b> · {s.does}</span>
                    <span style={{ fontSize: 12, color: MUTED }}>Done when: <b style={{ color: INK }}>{s.doneWhen}</b></span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4, ...d }}>
                    <span style={{ fontSize: 12, color: MUTED }}><b style={{ fontSize: 13, color: INK, fontVariantNumeric: 'tabular-nums' }}>{s.n.toLocaleString('en-US')}</b> {s.code === '01' ? 'opens' : 'done'}</span>
                    <span style={{ height: 6, background: G3, display: 'flex', borderRadius: 999 }}><span style={{ width: `${pct}%`, background: s.code === '01' ? MUTED2 : INK, borderRadius: 999 }} /></span>
                  </div>
                  <Btn href={a(s.setup)} icon="gear" style={{ width: '100%', padding: '0 10px', fontSize: 13 }}>{s.setupLabel}</Btn>
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    {s.canOff ? <Toggle on={v} onChange={(n) => setOn({ ...on, [s.code]: n })} label={`${s.code} ${s.stage} on`} /> : <Always />}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <Note>Drag to change the order guests see. Guests can do 03–08 in any order on the day; the Quest map only suggests this one. Turning a stage off hides it for guests from now on — anything already collected stays in their profile and in reports. Changes during a live event are logged.</Note>
    </AdminShell>
  );
}
