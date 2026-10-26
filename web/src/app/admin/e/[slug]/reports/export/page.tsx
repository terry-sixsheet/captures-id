'use client';
/** D3 — Reports: export center (purpose, consent and role checks, audit log). Design: design/project/D3-ExportCenter.dc.html */
import { useState } from 'react';
import { useParams } from 'next/navigation';
import { AdminShell, ae, Btn, Chip, Note, Section, Setting, TitleBlock, Toggle } from '@/components/admin/ui';
import { EXPORT_FIELDS, EXPORT_KINDS, REPORT_TABS } from '@/data/admin-results';
import { sx } from '@/lib/sx';

const PURPOSES = ['Event report for Nike (no contact details)', 'Marketing list for Nike', 'Projector slideshow (Live Gallery)', 'Audit / privacy request'];
const AUDIENCES = ['Share with Nike v3.0 (all)', 'Marketing consent v2.1', 'Live Gallery display consent v1.0'];
const ROWS: Record<string, string> = { 'Share with Nike v3.0 (all)': '2,418 rows', 'Marketing consent v2.1': '1,624 rows', 'Live Gallery display consent v1.0': '479 photos' };
const SELECT = 'height: 42px; padding: 0 12px; border: 1px solid #E4E1DA; border-radius: 14px; background: #F5F4EF; font-size: 13px; min-width: 0; width: 100%';

export default function ExportCenter() {
  const { slug } = useParams<{ slug: string }>();
  const [kind, setKind] = useState(EXPORT_KINDS[0][0]);
  const [on, setOn] = useState<Record<string, boolean>>(Object.fromEntries(EXPORT_FIELDS.map(([k, , v]) => [k, v])));
  const [purpose, setPurpose] = useState(PURPOSES[0]);
  const [aud, setAud] = useState(AUDIENCES[0]);
  const [recent, setRecent] = useState<[string, string, string][]>([
    ['Guests & profile', 'Ploy A. · event report · 2,301 rows', '14:05'], ['Live Gallery list', 'Fah J. · projector · 479 photos', '14:30'],
    ['Coupon redemptions', 'Ploy A. · stock check', '13:40'], ['Consent log', 'Krit C. · audit', '12:10'],
  ]);
  const nOn = Object.values(on).filter(Boolean).length;
  const contactBlocked = on.f_contact && purpose === PURPOSES[0];

  const doExport = (fmt: string) => {
    const t = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    setRecent((r) => [[kind, `Krit C. · ${purpose.split(' (')[0].toLowerCase()} · ${ROWS[aud]} · ${fmt}`, t], ...r]);
  };

  return (
    <AdminShell crumbs={[['Reports', ae('/reports', slug)], 'Export center']} current="Reports" subtabs={REPORT_TABS(slug)} currentTab={ae('/reports/export', slug)}
      aside={<>
        <Section title="Recent exports" sub="Audit log">
          {recent.map(([a, b, c], i) => <Setting key={i} label={a} sub={b}><Chip kind="muted">{c}</Chip></Setting>)}
          <Btn href="/admin/settings/team">Open audit log</Btn>
        </Section>
        <Section title="Rules"><Note icon="lock">Exports never include photos of guests who withdrew display consent. Marketing exports include only marketing-consent guests. Files expire after 7 days.</Note></Section>
      </>}>
      <TitleBlock title="Export center" sub="Every export has a purpose, checks consent and the role’s access, and is written to the audit log." />
      <Section title="What to export" num={1}>
        <div role="radiogroup" aria-label="What to export" style={sx('display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 10px')}>
          {EXPORT_KINDS.map(([t, s]) => (
            <button key={t} type="button" role="radio" aria-checked={kind === t} onClick={() => setKind(t)}
              style={{ textAlign: 'left', background: '#FFFFFF', border: kind === t ? '2px solid #231F20' : '1px solid #E4E1DA', borderRadius: 16, padding: kind === t ? 11 : 12, display: 'flex', flexDirection: 'column', gap: 4, cursor: 'pointer', color: '#231F20' }}>
              <b style={{ fontSize: 14, fontWeight: 600 }}>{t}</b><span style={{ fontSize: 12, color: '#5A5654', lineHeight: '16px' }}>{s}</span>
            </button>
          ))}
        </div>
      </Section>
      <Section title="Fields" sub="Contact details need the Event Admin role; they stay masked for everyone else." num={2}>
        <div style={sx('display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 0 24px')}>
          {EXPORT_FIELDS.map(([k, l]) => (
            <div key={k} style={sx('display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 8px 0; border-top: 1px solid #E4E1DA')}>
              <span style={{ fontSize: 14, fontWeight: 600 }}>{l}</span>
              <Toggle on={on[k]} onChange={(v) => setOn((o) => ({ ...o, [k]: v }))} label={l} />
            </div>
          ))}
        </div>
        <span style={{ fontSize: 13 }}><b>{nOn}</b> of {EXPORT_FIELDS.length} fields</span>
      </Section>
      <Section title="Purpose & consent" num={3}>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: '1 1 240px' }}>
            <span style={{ fontSize: 12, color: '#5A5654' }}>Purpose</span>
            <select value={purpose} onChange={(e) => setPurpose(e.target.value)} style={sx(SELECT)}>{PURPOSES.map((o) => <option key={o}>{o}</option>)}</select>
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: '1 1 240px' }}>
            <span style={{ fontSize: 12, color: '#5A5654' }}>Only guests who gave</span>
            <select value={aud} onChange={(e) => setAud(e.target.value)} style={sx(SELECT)}>{AUDIENCES.map((o) => <option key={o}>{o}</option>)}</select>
          </label>
        </div>
        <Note>For marketing, pick “Marketing consent v2.1” — guests who withdrew are left out automatically. Withdrawn Live Gallery photos never export.</Note>
        {contactBlocked && <Note icon="warn">This purpose has no contact details — turn off “Phone / email” or pick another purpose.</Note>}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Btn kind="primary" icon="up" onClick={() => !contactBlocked && doExport('CSV')} style={contactBlocked ? { opacity: 0.4, cursor: 'not-allowed' } : undefined}>Export CSV</Btn>
          <Btn onClick={() => !contactBlocked && doExport('Excel')} style={contactBlocked ? { opacity: 0.4, cursor: 'not-allowed' } : undefined}>Export to Excel</Btn>
        </div>
      </Section>
    </AdminShell>
  );
}
