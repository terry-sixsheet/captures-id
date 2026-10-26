'use client';
/** S3 — Settings: integrations & API (SMS, LINE, booths, AI, projector export, email, webhooks, keys). Design: design/project/S3-Integrations.dc.html */
import { useState, type ReactNode } from 'react';
import { AdminShell, ae, Btn, Chip, Field, Icon, Section, Setting, TitleBlock, Toggle } from '@/components/admin/ui';
import { sx } from '@/lib/sx';

type Kind = 'ok' | 'warn' | 'muted' | 'blue';
function Integration({ icon, name, sub, status, kind, children, action }: { icon: string; name: string; sub: string; status: string; kind: Kind; children: ReactNode; action: ReactNode }) {
  return (
    <section style={sx('background: #FFFFFF; border-radius: 24px; padding: 18px 18px; display: flex; flex-direction: column; gap: 10px')}>
      <div style={sx('display: flex; gap: 10px; align-items: center')}>
        <span style={sx('width: 36px; height: 36px; border-radius: 10px; background: #231F20; color: #DEFF4C; display: flex; align-items: center; justify-content: center; flex: none')}><Icon name={icon} size={18} /></span>
        <span style={sx('flex: 1; min-width: 0; display: flex; flex-direction: column')}><b style={{ fontSize: 15, fontWeight: 600 }}>{name}</b><span style={{ fontSize: 12, color: '#5A5654' }}>{sub}</span></span>
        <Chip kind={kind}>{status}</Chip>
      </div>
      <div style={sx('display: flex; flex-direction: column; gap: 4px; font-size: 13px; color: #5A5654; line-height: 18px')}>{children}</div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{action}</div>
    </section>
  );
}

const HOOKS: [string, string, boolean][] = [
  ['member.registered', 'A guest got a Move Pass', true], ['stage.done', 'A guest finished a stage (01–08), with the result', true],
  ['consent.changed', 'Marketing or display consent given / withdrawn', true], ['gallery.approved', 'A Live Gallery photo was approved or hidden', false],
];

export default function Integrations() {
  const [line, setLine] = useState(false);
  const [smsTest, setSmsTest] = useState(false);
  const [hooks, setHooks] = useState<Record<string, boolean>>(Object.fromEntries(HOOKS.map(([k, , on]) => [k, on])));
  const [keys, setKeys] = useState<[string, string, string][]>([['Booth connector', 'Used by booths and staff phones', '••••4F7Q'], ['Reporting (read-only)', 'Agency dashboard', '••••9K2D']]);
  const [saved, setSaved] = useState(false);

  return (
    <AdminShell nav="settings" current="Integrations & API" crumbs={[['Settings', '/admin/settings/team'], 'Integrations & API']}
      right={<Btn kind="primary" icon="check" onClick={() => setSaved(true)}>{saved ? 'Saved' : 'Save'}</Btn>}
      aside={<>
        <Section title="API keys">
          {keys.map(([n, s, c]) => <Setting key={c} label={n} sub={s}><Chip kind="muted">{c}</Chip></Setting>)}
          <Btn icon="plus" onClick={() => setKeys((k) => [...k, ['New key', 'Created just now · shown once', `••••${Math.random().toString(36).slice(2, 6).toUpperCase()}`]])}>Create a key</Btn>
        </Section>
        <Section title="Recent errors" sub="Last 24 hours">
          <Setting label="14:21" sub="AI page time-out → retried, saved"><Chip kind="ok">Recovered</Chip></Setting>
          <Setting label="13:58" sub="SMS to 08•-•••-1290 not delivered"><Chip kind="warn">Resent</Chip></Setting>
          <Setting label="12:40" sub="Staff QR scanned twice · same session"><Chip kind="muted">Ignored</Chip></Setting>
        </Section>
      </>}>
      <TitleBlock title="Integrations & API" sub="The services the journey depends on. Booth and staff-QR calls are safe to retry: each one carries a session ID, so a repeat never double-counts." />
      <div style={sx('display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 14px')}>
        <Integration icon="chat" name="SMS gateway" sub="Move Pass, duplicates, recovery codes" status="Connected" kind="ok"
          action={<><Btn>Settings</Btn><Btn onClick={() => setSmsTest(true)}>{smsTest ? 'Test SMS sent' : 'Send a test SMS'}</Btn></>}>
          <span>Sender name “Nike” approved · ฿0.90 per SMS</span><span>Today 2,486 sent · 99.2% delivered</span>
          {smsTest && <span style={{ color: '#2F6B4F' }}>Test sent to 081-•••-4821 (your phone).</span>}
        </Integration>
        <Integration icon="users" name="LINE Official Account" sub="LINE follow on the Profile page · marketing by LINE" status={line ? 'Connected' : 'Not connected'} kind={line ? 'ok' : 'warn'}
          action={line ? <Btn onClick={() => setLine(false)}>Disconnect</Btn> : <Btn kind="primary" onClick={() => setLine(true)}>Connect LINE OA</Btn>}>
          {line ? <><span>@nikethailand · follow switch now shows in 08 Profile (J7).</span><span>Marketing by LINE only for guests with marketing consent v2.1.</span></>
            : <><span>Needed for the follow switch in 08 Profile (J7).</span><span>Connect with the brand’s LINE OA admin login.</span></>}
        </Integration>
        <Integration icon="booth" name="Captures booths" sub="Booth connector · heartbeat every 30 s" status="5 online · 1 busy" kind="ok" action={<Btn href="/admin/booths">Open booth registry</Btn>}>
          <span>K1 LED · B-06 Play (staff phone) · B-04 Captures · K4 Game · AI on phones</span><span>Offline after 90 s without a heartbeat; sessions sync when back.</span>
        </Integration>
        <Integration icon="ai" name="AI provider" sub="05 AI worlds, image + 6 s video" status="Not chosen" kind="muted" action={<Btn href={ae('/journey/ai')}>See AI setup</Btn>}>
          <span>Open decision: provider, time-out and data terms.</span><span>Until then the AI stage runs on sample output.</span>
        </Integration>
        <Integration icon="screen" name="Live Gallery → projector" sub="The slideshow runs outside CAPTURES ID" status="File export" kind="blue" action={<Btn href={ae('/booths/live-gallery')}>Open Live Gallery</Btn>}>
          <span>ZIP of approved photos + order.csv; removed.csv lists withdrawn ones.</span><span>Last export 14:30 · 81 photos.</span>
        </Integration>
        <Integration icon="mail" name="Email" sub="Only for guests who chose email" status="Connected" kind="ok" action={<Btn>Settings</Btn>}>
          <span>From “Nike Move Bangkok” · 146 passes sent today.</span>
        </Integration>
      </div>
      <Section title="Webhooks" sub="Send events to your own systems. No reward or points events exist any more.">
        {HOOKS.map(([e, d]) => (
          <Setting key={e} label={<span style={{ fontVariantNumeric: 'tabular-nums', fontSize: 13 }}>{e}</span>} sub={d}>
            <span style={{ fontSize: 12, color: '#5A5654', width: 24 }}>{hooks[e] ? 'On' : 'Off'}</span>
            <Toggle on={hooks[e]} onChange={(v) => setHooks((h) => ({ ...h, [e]: v }))} label={`Webhook ${e}`} />
          </Setting>
        ))}
        <div style={{ display: 'flex', gap: 10, paddingTop: 6 }}><Field label="Endpoint" value="https://crm.nike-th.example/hooks/captures" mono /></div>
      </Section>
    </AdminShell>
  );
}
