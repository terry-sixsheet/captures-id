'use client';
/** R3 — Participants of this event, from the database (GET /api/admin/participants): group filter chips + search filter the table; rows open Participant 360 (R4). Design: design/project/R3-Participants.dc.html */
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { sx } from '@/lib/sx';
import { AdminShell, ae, Btn, Chip, Icon, Note, Section, Setting, TitleBlock } from '@/components/admin/ui';
import { regTabs } from '@/data/admin-events';
import { Bar, HeadRow, Status, useSlug } from '@/app/admin/events/_kit';

const COLS = 'minmax(0, 1fr) 100px 78px 66px 104px 84px minmax(0, 1.3fr)';
const GROUP_FILTERS: [string, string][] = [['all', 'All groups'], ['Marathon', 'Marathon'], ['Half', 'Half'], ['Fun run', 'Fun run']];

export type Row = { id: string; nick: string; contact: string; passNo: string; joinedAt: string; source: string; group: string; zone: string; type: string; done: number; gallery: string; marketing: boolean; last: string; points: number };
type Stats = { total: number; finishedAll: number; stuck: number; waitingGallery: number; marketing: number };
const n = (x: number) => x.toLocaleString('en-US');

export default function Participants() {
  const slug = useSlug();
  const [grp, setGrp] = useState('all');
  const [q, setQ] = useState('');
  const [all, setAll] = useState<Row[] | null>(null);
  const [stats, setStats] = useState<Stats>({ total: 0, finishedAll: 0, stuck: 0, waitingGallery: 0, marketing: 0 });
  const [passName, setPassName] = useState('Move Pass');

  useEffect(() => {
    fetch(`/api/admin/participants?event=${slug}`).then((r) => r.json()).then((r) => { if (r.ok) { setAll(r.rows); setStats(r.stats); setPassName(r.passName); } else setAll([]); }).catch(() => setAll([]));
  }, [slug]);

  const needle = q.trim().toLowerCase();
  const rows = (all ?? []).filter((p) => (grp === 'all' || p.group === grp)
    && (!needle || p.nick.toLowerCase().includes(needle) || p.contact.includes(needle) || p.passNo.toLowerCase().includes(needle) || p.passNo.toLowerCase().replace('#', '').includes(needle.replace('#', ''))));

  return (
    <AdminShell crumbs={[['Registration', ae('/registration', slug)], 'Participants']} current="Participants" subtabs={regTabs()} currentTab={ae('/participants')}
      aside={<>
        <Section title="Saved views">
          {([['Finished all stages', 'Stages done = 8', stats.finishedAll], ['Stuck after Register', 'Only 01–02 done', stats.stuck], ['Waiting for Live Gallery review', 'Sent, not approved', stats.waitingGallery], ['Marketing opt-in', 'For news by SMS / LINE', stats.marketing]] as const).map(([a, b, c]) => (
            <Setting key={a} label={a} sub={b}><Chip kind="muted">{n(c)}</Chip></Setting>
          ))}
        </Section>
        <Section title="Pass actions" sub="Pick guests in the list first">
          <Setting label="Resend pass" sub="Same pass again by SMS (or email)" />
          <Setting label="Re-issue pass" sub="New QR + link; the old one stops working" />
          <Setting label="Mark as same person" sub="Merge duplicates under one Member ID" />
        </Section>
      </>}>
      <TitleBlock title="Participants"
        sub={<><b style={{ color: '#231F20', fontWeight: 600 }}>{n(stats.total)}</b> with a {passName} · {n(stats.finishedAll)} finished all stages · contact details masked unless your role allows them</>}
        right={<><Btn icon="chat">Resend pass (SMS)</Btn><Btn href={ae('/reports/export', slug)} icon="up">Export</Btn></>} />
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
        {['Move Type', 'Stages done', 'Live Gallery', 'Marketing'].map((k) => (
          <span key={k} style={sx('height: 36px; padding: 0 12px; background: #FFFFFF; border: 1px solid #E4E1DA; border-radius: 999px; display: inline-flex; align-items: center; gap: 6px; font-size: 13px')}>
            <span style={{ color: '#5A5654' }}>{k}</span><b style={{ fontWeight: 600 }}>Any</b>
          </span>
        ))}
      </div>
      <div style={sx('background: #FFFFFF; border-radius: 20px; overflow-x: auto')}>
        <div style={{ minWidth: 760 }}>
          <HeadRow cols={COLS} labels={['Guest', 'Group · zone', 'Move Type', 'Stages', 'Live Gallery', 'Marketing', 'Last activity']} style={{ padding: '12px 14px 6px', gap: 12 }} />
          {rows.map((p) => (
            <div key={p.id} role="row" style={{ display: 'grid', gridTemplateColumns: COLS, gap: 12, alignItems: 'center', padding: '10px 14px', borderTop: '1px solid #E4E1DA', fontSize: 13 }}>
              <Link href={ae(`/participants/${p.id}`, slug)} style={sx('display: flex; flex-direction: column; text-decoration: none; color: #231F20; min-width: 0')}>
                <b style={{ fontSize: 14, fontWeight: 600 }}>{p.nick}</b><span style={{ fontSize: 12, color: '#5A5654' }}>{p.contact} · {p.passNo}</span>
              </Link>
              <span>{p.group !== '—' ? <Chip>{p.group} · {p.zone}</Chip> : <span style={{ color: '#77726F' }}>—</span>}</span>
              <span><Chip kind={p.type !== '—' ? 'ink' : 'muted'}>{p.type}</Chip></span>
              <span style={sx('display: flex; flex-direction: column; gap: 4px')}>
                <span style={sx('font-variant-numeric: tabular-nums; font-size: 12px')}>{p.done}/8</span>
                <Bar pct={(p.done / 8) * 100} h={5} />
              </span>
              <span>{p.gallery !== '—' ? <Status text={p.gallery} /> : <span style={{ color: '#77726F' }}>—</span>}</span>
              <span>{p.marketing ? <Chip kind="ok">Yes</Chip> : <Chip kind="muted">No</Chip>}</span>
              <span style={{ fontSize: 12, color: '#5A5654' }}>{p.last}</span>
            </div>
          ))}
          {all === null && <div style={sx('padding: 14px; border-top: 1px solid #E4E1DA; font-size: 13px; color: #5A5654')}>Loading participants…</div>}
          {all !== null && rows.length === 0 && <div style={sx('padding: 14px; border-top: 1px solid #E4E1DA; font-size: 13px; color: #5A5654')}>{all.length ? 'No guest matches this filter.' : 'No one has joined this event yet.'}</div>}
        </div>
      </div>
      <Note>Showing {rows.length} of {n(stats.total)}. Marking two records as the same person merges their Event Participations under one Member ID (logged).</Note>
    </AdminShell>
  );
}
