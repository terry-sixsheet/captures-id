'use client';
/** A1 — Users · Guests: everyone with a CAPTURES ID, from the database (GET /api/admin/members). CAPTURES staff only. Design: design/project/A1-Members.dc.html */
import { useEffect, useState } from 'react';
import { sx } from '@/lib/sx';
import { useDemo } from '@/lib/demo';
import { AdminShell, ae, Btn, Chip, Icon, Note, Section, Setting, TitleBlock } from '@/components/admin/ui';
import { HeadRow, Status } from '@/app/admin/events/_kit';
import { USER_TABS } from './tabs';
import { DeleteGuest } from '@/components/admin/DeleteGuest';

const COLS = '1fr 1.2fr 1fr 2.2fr 40px 1fr';
type Ev = { slug: string; name: string; date: string; status: string; participationId: string; passNo: string; share: boolean; marketing: boolean; shareVersion: string; mktVersion: string };
type Member = { id: string; nick: string; cid: string; phone: string; email: string; birthYear: string; gender: string; since: string; isSeed: boolean; events: Ev[]; privacy: { version: string; at: string } | null };
const n = (x: number) => x.toLocaleString('en-US');

export default function Members() {
  const { act } = useDemo();
  const [rows, setRows] = useState<Member[] | null>(null);
  const [stats, setStats] = useState({ total: 0, newThisWeek: 0, inTwo: 0, deletedThisMonth: 0 });
  const [q, setQ] = useState('');
  const [sel, setSel] = useState<string | null>(null);
  const [phone, setPhone] = useState<string | null>(null);
  useEffect(() => { fetch('/api/admin/members').then((r) => r.json()).then((r) => { if (r.ok) { setRows(r.rows); setStats(r.stats); } else setRows([]); }).catch(() => setRows([])); }, []);
  const norm = (s: string) => s.toLowerCase().replace(/[\s-]/g, '');
  const needle = norm(q);
  const list = (rows ?? []).filter((m) => !needle || [m.nick, m.cid, m.phone].some((v) => norm(v).includes(needle)));
  const m = (rows ?? []).find((x) => x.id === sel) ?? list[0] ?? null;
  const reveal = async () => { if (!m) return; if (phone) { setPhone(null); return; } const r = await act({ type: 'admin.member.reveal', id: m.id }); if (r.ok && r.phone) setPhone(r.phone); };

  const aside = m ? (
    <>
      <Section title={m.nick} sub={`${m.cid} · since ${m.since}`}>
        {([['Nickname', m.nick], ['Phone', phone ?? m.phone], ['Email', m.email || 'Not given'], ['Birth year', m.birthYear || 'Not given'], ['Gender', ({ 'หญิง': 'Female', 'ชาย': 'Male', 'ไม่ระบุ': 'Prefer not to say' } as Record<string, string>)[m.gender] ?? (m.gender || 'Not given')]] as const).map(([k, v]) => (
          <Setting key={k} label={k}><span style={{ fontSize: 13, fontVariantNumeric: 'tabular-nums' }}>{v}</span></Setting>
        ))}
        <Btn icon="eye" onClick={reveal}>{phone ? 'Hide number' : 'Show full phone (logged)'}</Btn>
      </Section>
      <Section title="Events joined" sub="Event data stays inside each event">
        {m.events.length === 0 && <Note>No event yet.</Note>}
        {m.events.map((e) => (
          <Setting key={e.slug} label={e.name} sub={`${e.date} · ${e.passNo} · share ${e.share ? `${e.shareVersion} ✓` : '✗'} · marketing ${e.marketing ? `${e.mktVersion} ✓` : '✗'}`}>
            <Btn href={ae(`/participants/${e.participationId}`, e.slug)}>Open 360</Btn>
          </Setting>
        ))}
      </Section>
      <Section title="Platform consent">
        <Setting label="CAPTURES ID privacy" sub={m.privacy ? `${m.privacy.version} · accepted ${m.privacy.at}` : 'Not recorded'}><Chip kind={m.privacy ? 'ok' : 'muted'}>{m.privacy ? 'Given' : '—'}</Chip></Setting>
        <Note icon="lock">Deleting a CAPTURES ID removes the common profile and leaves every event. The member can do it in H8; CAPTURES staff can do it below.</Note>
      </Section>
      <DeleteGuest key={m.id} kind="id" id={m.id} code={m.cid} after={() => { setRows((rs) => (rs ?? []).filter((x) => x.id !== m.id)); setSel(null); setPhone(null); }} />
    </>
  ) : undefined;

  return (
    <AdminShell nav="org" rail="Users" staffOnly crumbs={['Users']} subtabs={USER_TABS} currentTab="/admin/members" aside={aside}>
      <TitleBlock title="Users — guests"
        sub="Everyone with a CAPTURES ID, across all events. The common profile lives here; each event keeps its own answers, results and consents. Only CAPTURES staff see this page — brand teams see their own event’s profiles."
        right={<Chip kind="ink">CAPTURES staff only</Chip>} />
      <div style={sx('display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px')}>
        {([['Guests', n(stats.total), 'all time'], ['New this week', n(stats.newThisWeek), 'signed up in 7 days'], ['In 2+ events', n(stats.inTwo), stats.total ? `${Math.round((100 * stats.inTwo) / stats.total)}% come back` : ''], ['Deleted this month', n(stats.deletedThisMonth), 'by the member (H8)']] as [string, string, string][]).map(([l, v, s]) => (
          <div key={l} style={sx('background: #FFFFFF; border-radius: 20px; padding: 14px 16px; display: flex; flex-direction: column; gap: 4px')}>
            <span style={{ fontSize: 12, color: '#5A5654' }}>{l}</span>
            <b style={sx('font-variant-numeric: tabular-nums; font-size: 22px; font-weight: 600')}>{rows ? v : '…'}</b>
            <span style={{ fontSize: 12, color: '#5A5654' }}>{s}</span>
          </div>
        ))}
      </div>
      <Section title="All guests" sub="Search by nickname, phone or CAPTURES ID. Showing a full phone number is logged." num={1}>
        <label style={sx('display: flex; flex-direction: column; gap: 4px; max-width: 360px')}>
          <span style={{ fontSize: 12, color: '#5A5654' }}>Search</span>
          <span style={sx('height: 42px; padding: 0 12px; border: 1px solid #E4E1DA; border-radius: 14px; background: #F5F4EF; display: flex; align-items: center; gap: 8px; color: #5A5654')}>
            <Icon name="eye" size={14} />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nickname, phone or CAP-…" aria-label="Search guests"
              style={sx('flex: 1; min-width: 0; height: 40px; border: 0; background: transparent; font-size: 13px; color: #231F20; outline: none')} />
          </span>
        </label>
        <div style={{ overflowX: 'auto' }}>
          <div style={{ minWidth: 640 }}>
            <HeadRow cols={COLS} labels={['Guest', 'CAPTURES ID', 'Phone', 'Events', '#', 'Since']} style={{ paddingTop: 6, paddingBottom: 6 }} />
            {list.map((r) => {
              const on = r.id === m?.id;
              return (
                <button key={r.id} type="button" onClick={() => { setSel(r.id); setPhone(null); }} aria-pressed={on}
                  style={{ display: 'grid', gridTemplateColumns: COLS, gap: 10, alignItems: 'center', width: '100%', textAlign: 'left', padding: '9px 6px', border: 0, font: 'inherit', color: '#231F20', borderTop: '1px solid #E4E1DA', background: on ? '#F7FBE6' : 'transparent', cursor: 'pointer', minHeight: 44, borderRadius: 0 }}>
                  <b style={{ fontSize: 14, fontWeight: 600 }}>{r.nick}{r.isSeed && <span style={{ fontSize: 11, color: '#77726F', fontWeight: 400 }}> · sample</span>}</b>
                  <span style={sx('font-variant-numeric: tabular-nums; font-size: 12px')}>{r.cid}</span>
                  <span style={sx('font-variant-numeric: tabular-nums; font-size: 12px')}>{r.phone}</span>
                  <span style={{ fontSize: 13, color: '#5A5654' }}>{r.events.map((e) => e.name).join(' · ') || '—'}</span>
                  <span style={sx('font-variant-numeric: tabular-nums; font-size: 13px')}>{r.events.length}</span>
                  <span style={{ fontSize: 12 }}>{r.since}</span>
                </button>
              );
            })}
            {rows === null && <Note>Loading…</Note>}
            {rows !== null && list.length === 0 && <Note>No guest matches.</Note>}
          </div>
        </div>
        <span style={{ display: 'none' }}><Status text="Active" /></span>
      </Section>
    </AdminShell>
  );
}
