'use client';
/** D3 — Reports: export center — six CSV exports from the database (GET /api/admin/export), consent-checked and written to the audit log. Design: design/project/D3-ExportCenter.dc.html */
import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { AdminShell, ae, Btn, Chip, Note, Section, Setting, TitleBlock } from '@/components/admin/ui';
import { REPORT_TABS } from '@/data/admin-results';
import { sx } from '@/lib/sx';

const STAFF = 'Krit C.'; // until team sign-in (A2) is on the database
type Kind = { kind: string; title: string; sub: string };
type LogRow = { time: string; what: string; who: string; kind: string };
const ONLY: [string, string, string][] = [['all', 'Everyone', 'Every guest with a pass'], ['marketing', 'Marketing consent only', 'Guests who said yes to brand marketing'], ['display', 'Live Gallery consent only', 'Guests who allowed their photo on screen']];
const SELECT = 'height: 42px; padding: 0 12px; border: 1px solid #E4E1DA; border-radius: 14px; background: #F5F4EF; font-size: 13px; min-width: 0; width: 100%';

export default function ExportCenter() {
  const { slug } = useParams<{ slug: string }>();
  const [kinds, setKinds] = useState<Kind[]>([]);
  const [log, setLog] = useState<LogRow[]>([]);
  const [kind, setKind] = useState('guests');
  const [only, setOnly] = useState('all');
  const [last, setLast] = useState('');
  const load = useCallback(async () => { const r = await fetch(`/api/admin/export?event=${slug}&log=1`).then((x) => x.json()).catch(() => null); if (r?.ok) { setKinds(r.kinds); setLog(r.log); } }, [slug]);
  useEffect(() => { load(); }, [load]);

  const url = `/api/admin/export?event=${slug}&kind=${kind}&only=${only}&by=${encodeURIComponent(STAFF)}`;
  const doExport = () => { window.location.href = url; setLast(`${kinds.find((k) => k.kind === kind)?.title ?? kind} · downloading…`); setTimeout(load, 1200); };

  return (
    <AdminShell crumbs={[['Reports', ae('/reports', slug)], 'Export center']} current="Reports" subtabs={REPORT_TABS(slug)} currentTab={ae('/reports/export', slug)}
      aside={<>
        <Section title="Recent exports" sub="From the audit log">
          {log.length === 0 && <Note>No export yet.</Note>}
          {log.map((l, i) => <Setting key={i} label={l.what} sub={l.time}><Chip kind="muted">{l.who}</Chip></Setting>)}
        </Section>
        <Section title="Rules"><Note icon="lock">Exports never include photos of guests who withdrew display consent. Marketing exports include only marketing-consent guests. Contact details are masked; nicknames show only for guests who share with the brand.</Note></Section>
      </>}>
      <TitleBlock title="Export center" sub="Every export is a CSV from the database, checks consent, and is written to the audit log." />
      <Section title="What to export" num={1}>
        <div role="radiogroup" aria-label="What to export" style={sx('display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 10px')}>
          {kinds.map((k) => (
            <button key={k.kind} type="button" role="radio" aria-checked={kind === k.kind} onClick={() => setKind(k.kind)}
              style={{ textAlign: 'left', background: '#FFFFFF', border: kind === k.kind ? '2px solid #231F20' : '1px solid #E4E1DA', borderRadius: 16, padding: kind === k.kind ? 11 : 12, display: 'flex', flexDirection: 'column', gap: 4, cursor: 'pointer', color: '#231F20' }}>
              <b style={{ fontSize: 14, fontWeight: 600 }}>{k.title}</b><span style={{ fontSize: 12, color: '#5A5654', lineHeight: '16px' }}>{k.sub}</span>
            </button>
          ))}
        </div>
      </Section>
      <Section title="Who to include" num={2}>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4, maxWidth: 420 }}>
          <span style={{ fontSize: 12, color: '#5A5654' }}>Only guests who gave</span>
          <select value={only} onChange={(e) => setOnly(e.target.value)} style={sx(SELECT)}>{ONLY.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        </label>
        <Note>{ONLY.find(([v]) => v === only)?.[2]}. Pick “Marketing consent only” for anything the brand will message guests about.</Note>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <Btn kind="primary" icon="download" onClick={doExport}>Export CSV</Btn>
          {last && <span style={{ fontSize: 13, color: '#2F6B4F' }}>{last}</span>}
        </div>
      </Section>
    </AdminShell>
  );
}
