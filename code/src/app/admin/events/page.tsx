'use client';
/** E1 — Event hub: every event in the database with its live counts (GET /api/admin/events); create, edit and delete start here. Design: design/project/E1-EventsOverview.dc.html */
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { sx } from '@/lib/sx';
import { useDemo } from '@/lib/demo';
import { AdminShell, ae, Btn, Note, Table, TitleBlock, useStaff } from '@/components/admin/ui';
import { Status } from './_kit';

const FILTERS = ['All', 'Live', 'Published', 'Draft', 'Completed'];
type Ev = { slug: string; name: string; brand: string; org: string; status: string; statusWord: string; dateEn: string; placeEn: string; isPublic: boolean; registered: number; finishedAll: number; retentionUntil: string | null };
const n = (x: number) => x.toLocaleString('en-US');

export default function EventsOverview() {
  const [f, setF] = useState('All');
  const { act } = useDemo();
  const me = useStaff();
  const staff = me?.role === 'captures';
  const [events, setEvents] = useState<Ev[] | null>(null);
  const [err, setErr] = useState('');
  const load = useCallback(() => fetch('/api/admin/events').then((r) => r.json()).then((r) => setEvents(r.ok ? r.events : [])).catch(() => setEvents([])), []);
  useEffect(() => { load(); }, [load]);
  const remove = async (e: Ev) => {
    if (!window.confirm(`Delete “${e.name}”? This cannot be undone.`)) return;
    const r = await act({ type: 'admin.event.delete', slug: e.slug });
    setErr(r.ok ? '' : `Could not delete: ${r.error}`);
    if (r.ok) await load();
  };
  const all = events ?? [];
  const list = all.filter((e) => f === 'All' || e.statusWord === f);
  const hero = all.find((e) => e.status === 'live') ?? all[0];
  const orgs = [...new Set(all.map((e) => e.org))];

  return (
    <AdminShell nav="org" rail="Event hub" crumbs={['Event hub']}>
      <TitleBlock title="Event hub" sub={events ? `${orgs.join(' · ')} · ${all.length} event${all.length === 1 ? '' : 's'}` : 'Loading…'} right={staff ? <Btn kind="primary" icon="plus" href="/admin/events/new">Create event</Btn> : undefined} />

      {hero && (
        <Link href={ae('', hero.slug)} style={sx('background: #231F20; color: #FFFFFF; padding: 22px 24px; border-radius: 24px; display: flex; flex-wrap: wrap; gap: 24px; text-decoration: none')}>
          <div style={sx('flex: 1 1 260px; display: flex; flex-direction: column; gap: 8px')}>
            <span style={sx('display: inline-flex; align-self: flex-start; align-items: center; gap: 6px; height: 22px; padding: 0 8px; background: #DEFF4C; color: #231F20; font-size: 12px; font-weight: 600; border-radius: 6px')}>
              <span style={sx('width: 6px; height: 6px; border-radius: 50%; background: #231F20')} />{hero.status === 'live' ? 'Live now' : hero.statusWord}
            </span>
            <b style={sx('font-size: 30px; font-weight: 600; letter-spacing: -0.02em')}>{hero.name}</b>
            <span style={{ fontSize: 14, color: '#77726F' }}>{hero.dateEn} · {hero.placeEn}</span>
            <span style={{ fontSize: 14, color: '#77726F' }}><b style={{ color: '#FFFFFF' }}>{n(hero.registered)}</b> registered · <b style={{ color: '#FFFFFF' }}>{n(hero.finishedAll)}</b> finished all stages · {hero.isPublic ? 'listed on the events hub' : 'private link'}</span>
            <span style={sx('margin-top: 8px; font-size: 14px; font-weight: 600; color: #DEFF4C')}>Open workspace →</span>
          </div>
          <div style={sx('flex: 1.3 1 320px; display: flex; flex-direction: column; gap: 6px; justify-content: center')}>
            {all.map((e) => (
              <div key={e.slug} style={sx('display: grid; grid-template-columns: 150px minmax(0, 1fr) 54px; gap: 10px; align-items: center; font-size: 12px')}>
                <span style={{ color: '#77726F', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{e.name}</span>
                <span style={{ height: 8, background: '#ECEAE4', borderRadius: 4, overflow: 'hidden', display: 'flex' }}><span style={{ width: `${hero.registered ? Math.round((Math.min(e.registered, hero.registered) / hero.registered) * 100) : 0}%`, background: e.slug === hero.slug ? '#DEFF4C' : '#77726F' }} /></span>
                <span style={sx('font-variant-numeric: tabular-nums; text-align: right')}>{n(e.registered)}</span>
              </div>
            ))}
          </div>
        </Link>
      )}

      <div role="tablist" aria-label="Filter by status" style={sx('display: flex; flex-wrap: wrap; gap: 8px')}>
        {FILTERS.map((k) => {
          const c = k === 'All' ? all.length : all.filter((e) => e.statusWord === k).length;
          const on = f === k;
          return (
            <button key={k} type="button" role="tab" aria-selected={on} onClick={() => setF(k)}
              style={{ height: 32, padding: '0 12px', borderRadius: 999, border: on ? '1px solid #231F20' : '1px solid #E4E1DA', background: on ? '#231F20' : '#FFFFFF', color: on ? '#FFFFFF' : '#231F20', fontSize: 12, fontWeight: 500, cursor: 'pointer' }}>
              {k} {c}
            </button>
          );
        })}
      </div>

      <div style={sx('background: #FFFFFF; border-radius: 20px; padding: 14px 16px')}>
        <Table cols="minmax(0, 1.6fr) 104px minmax(0, 1.4fr) minmax(0, 1fr) 118px minmax(0, 1.1fr) 176px" head={['Event', 'Status', 'When', 'Where', 'Guests', 'Link', '']}
          rows={list.map((e) => [
            <Link key="n" href={ae('', e.slug)} style={{ fontWeight: 600, color: '#231F20' }}>{e.name}</Link>,
            <Status key="s" text={e.statusWord} />, e.dateEn, <span key="w" style={{ color: '#5A5654' }}>{e.placeEn}</span>, `${n(e.registered)} registered`,
            <span key="j" title={`captures.id/e/${e.slug}`} style={{ color: '#5A5654', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'block' }}>/{e.slug} · {e.status === 'draft' ? 'draft · not public yet' : e.isPublic ? 'public' : 'private'}</span>,
            <span key="a" style={sx('display: flex; gap: 6px; justify-content: flex-end')}>
              <Btn href={ae('/settings', e.slug)} style={{ height: 34, padding: '0 12px', fontSize: 13 }}>Edit</Btn>
              {staff && e.registered === 0 && <button type="button" aria-label={`Delete ${e.name}`} onClick={() => remove(e)} style={sx('height: 34px; padding: 0 12px; background: #FFFFFF; color: #9B3B2F; border: 1px solid #9B3B2F; border-radius: 999px; font-weight: 500; font-size: 13px; cursor: pointer')}>Delete</button>}
            </span>,
          ])} />
        {events !== null && list.length === 0 && <span style={{ fontSize: 13, color: '#5A5654' }}>No events with this status.</span>}
      </div>
      {err && <span role="status" style={{ fontSize: 13, color: '#9B3B2F' }}>{err}</span>}
      <Note icon="lock">Each event stands alone: a guest who attends two events keeps one CAPTURES ID but has two separate event records. Nothing crosses events. An event with guests can be deleted once its guest data is removed in Event settings → Danger zone.</Note>
    </AdminShell>
  );
}
