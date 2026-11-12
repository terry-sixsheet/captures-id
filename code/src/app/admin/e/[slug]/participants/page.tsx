'use client';
/** R3 — Participants of this event, from the database (GET /api/admin/participants): group filter chips + search filter the table; rows open Participant 360 (R4). Design: design/project/R3-Participants.dc.html */
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { sx } from '@/lib/sx';
import { useDemo } from '@/lib/demo';
import { AdminShell, ae, Btn, Chip, Icon, Note, Section, Setting, TitleBlock } from '@/components/admin/ui';
import { Bar, HeadRow, Status, useSlug } from '@/app/admin/events/_kit';

const GROUP_FILTERS: [string, string][] = [['all', 'All groups'], ['Marathon', 'Marathon'], ['Half', 'Half'], ['Fun run', 'Fun run']];

export type Row = { id: string; nick: string; contact: string; passNo: string; joinedAt: string; source: string; group: string; zone: string; type: string; done: number; gallery: string; marketing: boolean; last: string; points: number };
type Stats = { total: number; finishedAll: number; stuck: number; waitingGallery: number; marketing: number };
const n = (x: number) => x.toLocaleString('en-US');

export default function Participants() {
  const slug = useSlug();
  const [grp, setGrp] = useState('all');
  const [view, setView] = useState<'' | 'all' | 'stuck' | 'waiting' | 'marketing'>('');
  const [q, setQ] = useState('');
  const [all, setAll] = useState<Row[] | null>(null);
  const [stats, setStats] = useState<Stats>({ total: 0, finishedAll: 0, stuck: 0, waitingGallery: 0, marketing: 0 });
  const [passName, setPassName] = useState('Move Pass');
  const [stages, setStages] = useState(6);
  const p2 = useDemo().demo.phase2;
  const COLS = p2 ? 'minmax(0, 1fr) 100px 78px 66px 104px 84px minmax(0, 1.3fr)' : 'minmax(0, 1fr) 100px 66px 84px minmax(0, 1.3fr)';

  useEffect(() => {
    fetch(`/api/admin/participants?event=${slug}`).then((r) => r.json()).then((r) => { if (r.ok) { setAll(r.rows); setStats(r.stats); setPassName(r.passName); setStages(r.stages); } else setAll([]); }).catch(() => setAll([]));
  }, [slug]);

  const needle = q.trim().toLowerCase();
  const byView = (p: Row) => view === '' || (view === 'all' ? p.done === stages : view === 'stuck' ? p.done === 2 : view === 'waiting' ? p.gallery === 'Waiting' : p.marketing);
  const rows = (all ?? []).filter((p) => (grp === 'all' || p.group === grp) && byView(p)
    && (!needle || p.nick.toLowerCase().includes(needle) || p.contact.includes(needle) || p.passNo.toLowerCase().includes(needle) || p.passNo.toLowerCase().replace('#', '').includes(needle.replace('#', ''))));

  return (
    <AdminShell crumbs={['Profiles']}
      aside={<>
        <Section title="Saved views" sub="Click one to filter the list">
          {([['all', 'Finished all stages', `Stages done = ${stages}`, stats.finishedAll], ['stuck', 'Stuck after Register', 'Only 01–02 done', stats.stuck], ...(p2 ? [['waiting', 'Waiting for Live Gallery review', 'Sent, not approved', stats.waitingGallery] as const] : []), ['marketing', 'Marketing opt-in', 'Said yes to brand marketing', stats.marketing]] as const).map(([k, a, b, c]) => (
            <button key={k} type="button" onClick={() => setView(view === k ? '' : k)} aria-pressed={view === k} style={{ all: 'unset', cursor: 'pointer', display: 'block', borderRadius: 12, background: view === k ? '#F2F8D9' : 'transparent', margin: '0 -8px', padding: '0 8px' }}>
              <Setting label={a} sub={b}><Chip kind={view === k ? 'ink' : 'muted'}>{n(c)}</Chip></Setting>
            </button>
          ))}
        </Section>
      </>}>
      <TitleBlock title="Profiles"
        sub={<><b style={{ color: '#231F20', fontWeight: 600 }}>{n(stats.total)}</b> with a {passName} · {n(stats.finishedAll)} finished all stages · contact details masked unless your role allows them</>}
        right={<Btn href={ae('/reports/export', slug)} icon="download">Export</Btn>} />
      <div style={sx('display: flex; flex-wrap: wrap; gap: 8px; align-items: center')}>
        <label style={sx('height: 36px; width: 240px; padding: 0 12px; border: 1px solid #E4E1DA; border-radius: 999px; background: #FFFFFF; display: inline-flex; align-items: center; gap: 8px; font-size: 13px; color: #5A5654')}>
          <Icon name="eye" size={14} />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nickname, phone or #NMV-" aria-label="Search participants"
            style={sx('flex: 1; min-width: 0; border: 0; background: transparent; font-size: 13px; color: #231F20; outline: none')} />
        </label>
        {GROUP_FILTERS.map(([k, l]) => {
          const on = grp === k;
          return (
            <button key={k} type="button" onClick={() => setGrp(k)} aria-pressed={on}
              style={{ height: 36, padding: '0 14px', borderRadius: 999, background: on ? '#231F20' : '#FFFFFF', color: on ? '#FFFFFF' : '#231F20', border: `1px solid ${on ? '#231F20' : '#E4E1DA'}`, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>{l}</button>
          );
        })}
      </div>
      <div style={sx('background: #FFFFFF; border-radius: 20px; overflow-x: auto')}>
        <div style={{ minWidth: 760 }}>
          <HeadRow cols={COLS} labels={p2 ? ['Guest', 'Group · zone', 'Move Type', 'Stages', 'Live Gallery', 'Marketing', 'Last activity'] : ['Guest', 'Group · zone', 'Stages', 'Marketing', 'Last activity']} style={{ padding: '12px 14px 6px', gap: 12 }} />
          {rows.map((p) => (
            <div key={p.id} role="row" style={{ display: 'grid', gridTemplateColumns: COLS, gap: 12, alignItems: 'center', padding: '10px 14px', borderTop: '1px solid #E4E1DA', fontSize: 13 }}>
              <Link href={ae(`/participants/${p.id}`, slug)} style={sx('display: flex; flex-direction: column; text-decoration: none; color: #231F20; min-width: 0')}>
                <b style={{ fontSize: 14, fontWeight: 600 }}>{p.nick}</b><span style={{ fontSize: 12, color: '#5A5654' }}>{p.contact} · {p.passNo}</span>
              </Link>
              <span>{p.group !== '—' ? <Chip>{p.group} · {p.zone}</Chip> : <span style={{ color: '#77726F' }}>—</span>}</span>
              {p2 && <span><Chip kind={p.type !== '—' ? 'ink' : 'muted'}>{p.type}</Chip></span>}
              <span style={sx('display: flex; flex-direction: column; gap: 4px')}>
                <span style={sx('font-variant-numeric: tabular-nums; font-size: 12px')}>{p.done}/{stages}</span>
                <Bar pct={(p.done / stages) * 100} h={5} />
              </span>
              {p2 && <span>{p.gallery !== '—' ? <Status text={p.gallery} /> : <span style={{ color: '#77726F' }}>—</span>}</span>}
              <span>{p.marketing ? <Chip kind="ok">Yes</Chip> : <Chip kind="muted">No</Chip>}</span>
              <span style={{ fontSize: 12, color: '#5A5654' }}>{p.last}</span>
            </div>
          ))}
          {all === null && <div style={sx('padding: 14px; border-top: 1px solid #E4E1DA; font-size: 13px; color: #5A5654')}>Loading participants…</div>}
          {all !== null && rows.length === 0 && <div style={sx('padding: 14px; border-top: 1px solid #E4E1DA; font-size: 13px; color: #5A5654')}>{all.length ? 'No guest matches this filter.' : 'No one has joined this event yet.'}</div>}
        </div>
      </div>
      <Note>Showing {rows.length} of {n(stats.total)}. Contact details are masked; a full number is shown only on the guest’s 360 and logged.</Note>
    </AdminShell>
  );
}
