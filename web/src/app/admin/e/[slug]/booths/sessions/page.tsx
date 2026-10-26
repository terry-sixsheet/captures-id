'use client';
/** B5 — Capture sessions: one session per guest per booth visit (04 Capture + 05 AI). Design: design/project/B5-CaptureSessions.dc.html */
import { useState } from 'react';
import { sx } from '@/lib/sx';
import { AdminShell, BORDER, Btn, Chip, MUTED, Note, Section, Setting, Table, TitleBlock } from '@/components/admin/ui';
import { boothTabs, SESSIONS, useAe } from '@/data/admin-journey';
import { Kpis, Status } from '../../journey/_kit';

const FILTERS: Record<string, string[]> = { Stage: ['04 + 05', '04', '05'], Booth: ['All', 'B-04', 'Phone'], Status: ['All', 'Ready', 'Processing', 'Retried'], Guest: ['Any'] };

export default function CaptureSessions() {
  const a = useAe();
  const [f, setF] = useState<Record<string, string>>({ Stage: '04 + 05', Booth: 'All', Status: 'All', Guest: 'Any' });
  const [status, setStatus] = useState<Record<string, string>>(Object.fromEntries(SESSIONS.map((s) => [s[0], s[6]])));
  const [retried, setRetried] = useState(false);
  const next = (k: string) => { const o = FILTERS[k]; setF({ ...f, [k]: o[(o.indexOf(f[k]) + 1) % o.length] }); };
  const rows = SESSIONS.filter((s) => (f.Stage === '04 + 05' || s[2] === f.Stage) && (f.Booth === 'All' || s[3] === f.Booth) && (f.Status === 'All' || status[s[0]].startsWith(f.Status)));
  const retry = () => {
    const n = { ...status };
    for (const k of Object.keys(n)) if (n[k].startsWith('Retried') || n[k].startsWith('Processing')) n[k] = 'Ready';
    setStatus(n); setRetried(true);
  };

  return (
    <AdminShell crumbs={[['Booths & Media', a('/booths')], 'Capture sessions']} current="Booths & Media" subtabs={boothTabs(a)} currentTab={a('/booths/sessions')}
      aside={<>
        <Section title="AI queue (phones)" sub="Live">
          <Setting label="Waiting" sub="Guests see the wait on their phone"><Chip kind="warn">{retried ? '0' : '3'}</Chip></Setting>
          <Setting label="Average" sub="Image + 6 s video"><Chip kind="ink">7.8 s</Chip></Setting>
          <Setting label="Time-out" sub="Then one automatic retry"><Chip kind="ink">10 s</Chip></Setting>
          <Btn icon={retried ? 'check' : 'bolt'} onClick={retry}>{retried ? 'Retried · all ready' : 'Retry selected'}</Btn>
        </Section>
        <Section title="If a booth goes offline">
          <Note>Photos stay on the booth and upload when it is back. The guest’s phone shows “กำลังส่งรูป” until then. See B4 for every state.</Note>
          <Btn href={a('/booths/states')}>Console states (B4)</Btn>
        </Section>
      </>}>
      <TitleBlock title="Capture sessions" sub="One session per guest per booth visit. Calls from booths carry the session ID, so a repeat never makes a second session." />
      <Kpis big={26} items={[['Sessions today', '2,864', '04 Capture 1,650 · 05 AI 1,214'], ['Processing now', retried ? '0' : '7', 'avg 7.8 s for AI'], ['Retried', '23', 'AI time-outs, all saved'], ['Failed', '0', 'nothing waiting for staff']]} />
      <div style={sx('display: flex; flex-wrap: wrap; gap: 8px')}>
        {Object.keys(FILTERS).map((k) => (
          <button key={k} type="button" onClick={() => next(k)} aria-label={`${k}: ${f[k]} (click to change)`}
            style={sx(`height: 40px; padding: 0 14px; background: #FFFFFF; border: 1px solid ${BORDER}; border-radius: 999px; display: inline-flex; align-items: center; gap: 8px; font-size: 13px; cursor: pointer`)}>
            <span style={{ color: MUTED }}>{k}</span><b style={{ fontWeight: 600 }}>{f[k]}</b>
          </button>
        ))}
      </div>
      <section style={sx('background: #FFFFFF; border-radius: 24px; padding: 16px 18px')}>
        <Table cols="minmax(0, 1.5fr) 56px 56px 56px minmax(0, 1fr) minmax(0, 1fr) 140px 50px" head={['Session', 'Guest', 'Stage', 'Booth', 'Frame / world', 'Assets', 'Status', 'Time']}
          rows={rows.map(([id, g, st, b, fr, as, , t]) => [
            <span key="i" style={{ fontSize: 12, fontVariantNumeric: 'tabular-nums' }}>{id}</span>, <b key="g" style={{ fontWeight: 600 }}>{g}</b>, <Chip key="s" kind="ink">{st}</Chip>, b, fr,
            <span key="a" style={{ color: MUTED }}>{as}</span>, <Status key="st" text={status[id]} />, <span key="t" style={{ fontSize: 12, fontVariantNumeric: 'tabular-nums' }}>{t}</span>,
          ])} />
        {rows.length === 0 && <p style={{ fontSize: 13, color: MUTED, margin: '10px 0 0' }}>No sessions match these filters.</p>}
      </section>
    </AdminShell>
  );
}
