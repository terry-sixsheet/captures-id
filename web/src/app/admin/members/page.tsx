'use client';
/** A1 — Members: everyone with a CAPTURES ID (CAPTURES staff only). Design: design/project/A1-Members.dc.html */
import { useState } from 'react';
import { sx } from '@/lib/sx';
import { AdminShell, ae, Btn, Chip, Icon, Note, Section, Select, Setting, TitleBlock } from '@/components/admin/ui';
import { MEMBER_EVENTS, MEMBERS } from '@/data/admin-events';
import { HeadRow, Status } from '@/app/admin/events/_kit';

const COLS = '1fr 1.2fr 1fr 2.2fr 40px 1fr';

export default function Members() {
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(MEMBERS[0].cid);
  const norm = (s: string) => s.toLowerCase().replace(/[\s-]/g, '');
  const needle = norm(q);
  const rows = MEMBERS.filter((m) => !needle || [m.nick, m.cid, m.phone].some((v) => norm(v).includes(needle)));
  const m = MEMBERS.find((x) => x.cid === sel) ?? MEMBERS[0];

  const aside = (
    <>
      <Section title={m.nick} sub={`${m.cid} · since ${m.since}`}>
        {([['Nickname', m.nick], ['Phone', `${m.phone} · verified`], ['Email', m.email ?? 'Not given'], ['Birth year', m.birth ?? 'Not given'], ['Gender', m.gender ?? 'Not given']] as const).map(([k, v]) => (
          <Setting key={k} label={k}><span style={{ fontSize: 13 }}>{v}</span></Setting>
        ))}
        <Btn icon="eye">Show full phone (logged)</Btn>
      </Section>
      <Section title="Events joined" sub="Event data stays inside each event">
        {m.events.map((e) => {
          const info = MEMBER_EVENTS[e];
          return (
            <Setting key={e} label={e} sub={`${info?.date ?? ''} · ${info?.consent ?? ''}`}>
              {e === 'Nike Move Bangkok' ? <Btn href={ae(`/participants/${m.nick.toLowerCase()}`)}>Open R4</Btn> : <Status text={info?.status ?? 'Completed'} />}
            </Setting>
          );
        })}
      </Section>
      <Section title="Platform consent & requests">
        <Setting label="CAPTURES ID privacy" sub={`v1.0 · accepted ${m.since}`}><Chip kind="ok">Given</Chip></Setting>
        <Setting label="Copy / delete requests" sub="None" />
        <Note icon="lock">Deleting a CAPTURES ID removes the common profile and leaves every event; each event deletes its own data on its own date.</Note>
      </Section>
    </>
  );

  return (
    <AdminShell nav="org" rail="Members" crumbs={['Members']} aside={aside}>
      <TitleBlock title="Members — CAPTURES ID"
        sub="Everyone with a CAPTURES ID, across all events. The common profile lives here; each event keeps its own answers, results and consents. Only CAPTURES staff see this page — brand teams see their own event’s participants (R3)."
        right={<Chip kind="ink">CAPTURES staff only</Chip>} />
      <div style={sx('display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px')}>
        {[['Members', '12,840', 'all time'], ['New this week', '2,106', 'mostly Nike Move'], ['In 2+ events', '1,930', '15% come back'], ['Deleted this month', '14', 'by the member']].map(([l, v, s]) => (
          <div key={l} style={sx('background: #FFFFFF; border-radius: 20px; padding: 14px 16px; display: flex; flex-direction: column; gap: 4px')}>
            <span style={{ fontSize: 12, color: '#5A5654' }}>{l}</span>
            <b style={sx('font-variant-numeric: tabular-nums; font-size: 22px; font-weight: 600')}>{v}</b>
            <span style={{ fontSize: 12, color: '#5A5654' }}>{s}</span>
          </div>
        ))}
      </div>
      <Section title="All members" sub="Search by nickname, phone or CAPTURES ID. Opening a member is logged." num={1}>
        <div style={sx('display: flex; flex-wrap: wrap; gap: 10px')}>
          <label style={sx('display: flex; flex-direction: column; gap: 4px; flex: 1 1 200px; min-width: 0')}>
            <span style={{ fontSize: 12, color: '#5A5654' }}>Search</span>
            <span style={sx('height: 42px; padding: 0 12px; border: 1px solid #E4E1DA; border-radius: 14px; background: #F5F4EF; display: flex; align-items: center; gap: 8px; color: #5A5654')}>
              <Icon name="eye" size={14} />
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nickname, phone or CAP-…"
                style={sx('flex: 1; min-width: 0; height: 40px; border: 0; background: transparent; font-size: 13px; color: #231F20; outline: none')} />
            </span>
          </label>
          <Select label="Event" value="All events" options={['All events', 'Nike Move Bangkok', 'Kinetic Night Run', 'Trailhead Expo 2026']} />
          <Select label="Joined" value="Any time" options={['Any time', 'This week', 'This month']} />
        </div>
        <div style={{ overflowX: 'auto' }}>
          <div style={{ minWidth: 640 }}>
            <HeadRow cols={COLS} labels={['Member', 'CAPTURES ID', 'Phone', 'Events', '#', 'Since']} style={{ paddingTop: 6, paddingBottom: 6 }} />
            {rows.map((r) => {
              const on = r.cid === m.cid;
              return (
                <button key={r.cid} type="button" onClick={() => setSel(r.cid)} aria-pressed={on}
                  style={{ display: 'grid', gridTemplateColumns: COLS, gap: 10, alignItems: 'center', width: '100%', textAlign: 'left', padding: '9px 6px', border: 0, font: 'inherit', color: '#231F20', borderTop: '1px solid #E4E1DA', background: on ? '#F7FBE6' : 'transparent', cursor: 'pointer', minHeight: 44, borderRadius: 0 }}>
                  <b style={{ fontSize: 14, fontWeight: 600 }}>{r.nick}</b>
                  <span style={sx('font-variant-numeric: tabular-nums; font-size: 12px')}>{r.cid}</span>
                  <span style={sx('font-variant-numeric: tabular-nums; font-size: 12px')}>{r.phone}</span>
                  <span style={{ fontSize: 13, color: '#5A5654' }}>{r.events.join(' · ')}</span>
                  <span style={sx('font-variant-numeric: tabular-nums; font-size: 13px')}>{r.events.length}</span>
                  <span style={{ fontSize: 13, color: '#5A5654' }}>{r.since}</span>
                </button>
              );
            })}
            {rows.length === 0 && <div style={sx('padding: 14px 0; border-top: 1px solid #E4E1DA; font-size: 13px; color: #5A5654')}>No member matches “{q}”.</div>}
          </div>
        </div>
      </Section>
      <Section title="Who sees what" num={2}>
        <Setting label="CAPTURES staff" sub="Common profile + list of events joined (not the answers inside an event)"><Chip kind="ink">A1</Chip></Setting>
        <Setting label="Brand team (e.g. Nike)" sub="Their own participants only: common fields chosen in R1 + their event’s data"><Chip kind="ink">R3 · R4</Chip></Setting>
        <Setting label="The member" sub="Everything about themselves, in My CAPTURES ID"><Chip kind="ink">H3</Chip></Setting>
      </Section>
    </AdminShell>
  );
}
