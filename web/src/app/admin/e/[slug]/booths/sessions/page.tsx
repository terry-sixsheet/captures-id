'use client';
/** B5 — Capture sessions from the database (GET /api/admin/sessions): one booth session per guest per visit (04 Capture) plus AI results (05). Design: design/project/B5-CaptureSessions.dc.html */
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { sx } from '@/lib/sx';
import { AdminShell, BORDER, Btn, Chip, MUTED, Note, Section, Setting, Table, TitleBlock } from '@/components/admin/ui';
import { boothTabs, useAe } from '@/data/admin-journey';
import { Kpis, Status } from '../../journey/_kit';

type Row = { id: string; guest: string; stage: string; booth: string; frame: string; assets: string; status: string; time: string };
type Stats = { total: number; capture: number; ai: number; processing: number; waitingClaim: number };
const FILTERS: Record<string, string[]> = { Stage: ['04 + 05', '04', '05'], Booth: ['All', 'B-04', 'Phone'], Status: ['All', 'Ready', 'Processing', 'Waiting'], Guest: ['Any'] };
const n = (x: number) => x.toLocaleString('en-US');

export default function CaptureSessions() {
  const a = useAe();
  const { slug } = useParams<{ slug: string }>();
  const [f, setF] = useState<Record<string, string>>({ Stage: '04 + 05', Booth: 'All', Status: 'All', Guest: 'Any' });
  const [all, setAll] = useState<Row[] | null>(null);
  const [stats, setStats] = useState<Stats>({ total: 0, capture: 0, ai: 0, processing: 0, waitingClaim: 0 });
  useEffect(() => { fetch(`/api/admin/sessions?event=${slug}`).then((r) => r.json()).then((r) => { if (r.ok) { setAll(r.rows); setStats(r.stats); } else setAll([]); }).catch(() => setAll([])); }, [slug]);

  const next = (k: string) => { const o = FILTERS[k]; setF({ ...f, [k]: o[(o.indexOf(f[k]) + 1) % o.length] }); };
  const rows = (all ?? []).filter((s) => (f.Stage === '04 + 05' || s.stage === f.Stage) && (f.Booth === 'All' || s.booth === f.Booth) && (f.Status === 'All' || s.status.startsWith(f.Status)));

  return (
    <AdminShell crumbs={[['Booths & Media', a('/booths')], 'Capture sessions']} current="Booths & Media" subtabs={boothTabs(a)} currentTab={a('/booths/sessions')}
      aside={<>
        <Section title="Waiting to be claimed" sub="Phone number typed at the booth (H10)">
          <Setting label="Held sessions" sub="Photos + points arrive when the owner claims with an SMS code; dropped after 7 days"><Chip kind={stats.waitingClaim ? 'warn' : 'muted'}>{n(stats.waitingClaim)}</Chip></Setting>
          <Setting label="AI results" sub="Made on the guest’s phone (05) — no booth"><Chip kind="ink">{n(stats.ai)}</Chip></Setting>
        </Section>
        <Section title="If a booth goes offline">
          <Note>Photos stay on the booth and upload when it is back. The guest’s phone shows “กำลังส่งรูป” until then. See B4 for every state.</Note>
          <Btn href={a('/booths/states')}>Console states (B4)</Btn>
        </Section>
      </>}>
      <TitleBlock title="Capture sessions" sub="One session per guest per booth visit. Calls from booths carry the session ID, so a repeat never makes a second session." />
      <Kpis big={26} items={[['Sessions', all ? n(stats.total) : '…', `04 Capture ${n(stats.capture)} · 05 AI ${n(stats.ai)}`], ['Processing now', all ? n(stats.processing) : '…', 'started, no photos yet'], ['Waiting · claim by phone', all ? n(stats.waitingClaim) : '…', 'typed number at the booth'], ['Failed', '0', 'nothing waiting for staff']]} />
      <div style={sx('display: flex; flex-wrap: wrap; gap: 8px')}>
        {Object.keys(FILTERS).map((k) => (
          <button key={k} type="button" onClick={() => next(k)} aria-label={`${k}: ${f[k]} (click to change)`}
            style={sx(`height: 40px; padding: 0 14px; background: #FFFFFF; border: 1px solid ${BORDER}; border-radius: 999px; display: inline-flex; align-items: center; gap: 8px; font-size: 13px; cursor: pointer`)}>
            <span style={{ color: MUTED }}>{k}</span><b style={{ fontWeight: 600 }}>{f[k]}</b>
          </button>
        ))}
      </div>
      <section style={sx('background: #FFFFFF; border-radius: 24px; padding: 16px 18px')}>
        <Table cols="minmax(0, 1.5fr) 110px 56px 56px minmax(0, 1fr) minmax(0, 1fr) 150px 50px" head={['Session', 'Guest', 'Stage', 'Booth', 'Frame / world', 'Assets', 'Status', 'Time']}
          rows={rows.map((s) => [
            <span key="i" style={{ fontSize: 12, fontVariantNumeric: 'tabular-nums' }}>{s.id}</span>, <b key="g" style={{ fontWeight: 600 }}>{s.guest}</b>, <Chip key="s" kind="ink">{s.stage}</Chip>, s.booth, s.frame,
            <span key="a" style={{ color: MUTED }}>{s.assets}</span>, <Status key="st" text={s.status} />, <span key="t" style={{ fontSize: 12, fontVariantNumeric: 'tabular-nums' }}>{s.time}</span>,
          ])} />
        {all === null && <p style={{ fontSize: 13, color: MUTED, margin: '10px 0 0' }}>Loading sessions…</p>}
        {all !== null && rows.length === 0 && <p style={{ fontSize: 13, color: MUTED, margin: '10px 0 0' }}>{all.length ? 'No sessions match these filters.' : 'No booth sessions yet.'}</p>}
      </section>
    </AdminShell>
  );
}
