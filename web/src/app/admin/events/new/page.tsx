'use client';
/** E2 — Create event: six-step wizard with Next / Back. Design: design/project/E2-CreateEventWizard.dc.html */
import { useState, type ReactNode } from 'react';
import { sx } from '@/lib/sx';
import { AdminShell, Btn, Chip, Field, Icon, Note, Section, Select, Setting, TitleBlock, Toggle } from '@/components/admin/ui';
import { StageNum, Status } from '../_kit';

const WIZ = ['Basics', 'Brand & landing', 'Journey', 'Registration', 'Booths', 'Review & publish'];
const STAGES: [string, string, string, string | null][] = [
  ['01', 'Attract', 'Landing page + LED portal', null], ['02', 'Register', 'Move Pass by SMS', null], ['03', 'Play', 'Booth game + quiz', 's03'],
  ['04', 'Capture', 'Captures booth + frames', 's04'], ['05', 'AI', 'AI worlds', 's05'], ['06', 'Live Gallery', 'Event screen', 's06'],
  ['07', 'Game', 'Phone games', 's07'], ['08', 'Profile', 'Details + results + offers', 's08'],
];

const H2 = ({ children }: { children: ReactNode }) => <h2 style={sx('margin: 0; font-size: 20px; font-weight: 500')}>{children}</h2>;
const Row = ({ children }: { children: ReactNode }) => <div style={sx('display: flex; flex-wrap: wrap; gap: 10px')}>{children}</div>;

export default function CreateEvent() {
  const [step, setStep] = useState(1);
  const [on, setOn] = useState<Record<string, boolean>>({ s03: true, s04: true, s05: true, s06: false, s07: false, s08: true });
  const [published, setPublished] = useState(false);
  const nOn = Object.values(on).filter(Boolean).length;

  return (
    <AdminShell nav="org" rail="Events" crumbs={[['Events', '/admin/events'], 'Create event']}
      aside={<>
        <Section title="This event" sub={published ? 'Published' : 'Draft'}>
          <Setting label="Nike Pop-up — Chiang Mai" sub="Sat 28 Nov 2026 · Nimman" />
          <Setting label="Saved" sub="Automatically, every change" />
        </Section>
        <Section title="After publishing">
          <Note>Guests can register from the short link and get their Move Pass straight away. Booths start working on the day, at the start time.</Note>
        </Section>
      </>}>
      <TitleBlock title="Create event" sub="Six short steps. Everything can be changed later; nothing goes live until you publish." />
      <div style={sx('display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-start')}>
        <nav aria-label="Wizard steps" style={sx('flex: 0 0 220px; background: #FFFFFF; border-radius: 20px; padding: 10px; display: flex; flex-direction: column; gap: 4px')}>
          {WIZ.map((t, i) => {
            const cur = step === i + 1;
            return (
              <button key={t} type="button" onClick={() => setStep(i + 1)} aria-current={cur ? 'step' : undefined}
                style={{ height: 44, padding: '0 10px', display: 'flex', alignItems: 'center', gap: 8, border: 0, borderRadius: 12, textAlign: 'left', fontSize: 14, fontWeight: cur ? 600 : 500, cursor: 'pointer', background: cur ? '#231F20' : 'transparent', color: cur ? '#FFFFFF' : '#231F20' }}>
                <span style={{ fontVariantNumeric: 'tabular-nums', fontSize: 12, width: 18 }}>{i + 1}</span>{t}
              </button>
            );
          })}
        </nav>
        <section style={sx('flex: 1 1 420px; min-width: 0; background: #FFFFFF; border-radius: 24px; padding: 20px; display: flex; flex-direction: column; gap: 14px')}>
          {step === 1 && <>
            <H2>Basics</H2>
            <Row><Field label="Event name" value="Nike Pop-up — Chiang Mai" /><Field label="Capacity" value="1,500" /></Row>
            <Row><Field label="Date" value="Sat 28 Nov 2026" /><Field label="Time" value="11:00 – 20:00" /><Field label="Venue" value="Nimman, Chiang Mai" /></Row>
          </>}
          {step === 2 && <>
            <H2>Brand & landing</H2>
            <Row><Field label="Campaign line" value="Unlock your move" /><Select label="Brand layer" value="Nike (black / white / Volt)" options={['Nike (black / white / Volt)', 'CAPTURES soft UI only']} /></Row>
            <Row><Select label="Language" value="Thai first · English optional" options={['Thai first · English optional', 'Thai and English', 'Thai only']} /><Field label="Short link" value="nike.mv/cnx" mono /></Row>
            <Note>Landing copy and the LED portal are finished later in Journey → 01 Attract (J2).</Note>
          </>}
          {step === 3 && <>
            <H2>Journey</H2>
            <span style={{ fontSize: 13, color: '#5A5654' }}>Template: Nike Move — 8 stages. Turn off what this event doesn’t need.</span>
            {STAGES.map(([c, n, s, k]) => (
              <div key={c} style={sx('padding: 9px 0; border-top: 1px solid #E4E1DA; display: flex; align-items: center; gap: 12px')}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 0, opacity: k && !on[k] ? 0.45 : 1 }}>
                  <StageNum code={c} />
                  <span style={sx('flex: 1; display: flex; flex-direction: column')}><b style={{ fontSize: 14, fontWeight: 600 }}>{n}</b><span style={{ fontSize: 12, color: '#5A5654' }}>{s}</span></span>
                </span>
                {k ? <Toggle on={on[k]} onChange={(v) => setOn({ ...on, [k]: v })} label={`${c} ${n}`} />
                  : <span style={sx('font-size: 12px; color: #5A5654; display: inline-flex; gap: 4px; align-items: center')}><Icon name="lock" size={13} />Always</span>}
              </div>
            ))}
            <span style={{ fontSize: 13 }}><b style={{ fontWeight: 600 }}>{nOn} + 2</b> stages on</span>
          </>}
          {step === 4 && <>
            <H2>Registration</H2>
            {[['Form', 'Nickname · phone first · distance → runner group', 'Copy from Nike Move Bangkok'], ['Pass', '#CNX-····· by SMS', 'Signed QR'],
              ['Consents', 'CAPTURES ID v1.0 · share with Nike v3.0 · marketing v2.1 · Live Gallery v1.0', 'From S2'], ['Same phone again', 'Resend the existing pass', 'No duplicates']].map(([a, b, c]) => (
              <Setting key={a} label={a} sub={b}><Chip kind="ink">{c}</Chip></Setting>
            ))}
          </>}
          {step === 5 && <>
            <H2>Booths</H2>
            {[['B-04 Captures booth', '04 Capture', 'Online'], ['B-02 Spare kiosk', 'Not used', 'Spare'], ['B-03 Roamer', 'Spare — needs a check before 28 Nov', 'Offline']].map(([a, b, c]) => (
              <Setting key={a} label={a} sub={b}><Status text={c} /></Setting>
            ))}
            <Note>Booths can be paired and assigned later in Booths & Media.</Note>
          </>}
          {step === 6 && <>
            <H2>Review & publish</H2>
            {([['Basics', 'Sat 28 Nov · Nimman · 1,500', 'Done', 'ok'], ['Brand & landing', 'Nike layer · TH', 'Done', 'ok'], ['Journey', `${nOn + 2} stages chosen`, 'Done', 'ok'],
              ['Registration', 'Copied form · 3 consents', 'Done', 'ok'], ['Booths', '2 of 3 ready', 'Check', 'warn']] as const).map(([a, b, c, k]) => (
              <Setting key={a} label={a} sub={b}><Chip kind={k}>{c}</Chip></Setting>
            ))}
            {published
              ? <div style={sx('display: flex; flex-wrap: wrap; gap: 10px; align-items: center')}><Chip kind="ok">Published — registration is open</Chip><Btn href="/admin/events">Back to events</Btn></div>
              : <div><Btn kind="primary" icon="check" onClick={() => setPublished(true)}>Publish — open registration</Btn></div>}
          </>}
          <div style={sx('display: flex; justify-content: space-between; padding-top: 8px; border-top: 1px solid #E4E1DA')}>
            <Btn onClick={() => setStep(Math.max(1, step - 1))} style={step === 1 ? { opacity: 0.45 } : undefined}>Back</Btn>
            <Btn kind="primary" icon="arrow" onClick={() => setStep(Math.min(6, step + 1))} style={step === 6 ? { opacity: 0.45 } : undefined}>Next</Btn>
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
