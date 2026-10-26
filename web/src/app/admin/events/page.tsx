'use client';
/** E1 — Events: every event of the organization (rail only). Design: design/project/E1-EventsOverview.dc.html */
import Link from 'next/link';
import { useState } from 'react';
import { sx } from '@/lib/sx';
import { AdminShell, ae, Btn, Chip, Note, Section, Setting, Table, TitleBlock } from '@/components/admin/ui';
import { FUNNEL, funnelPct, ORG_EVENTS, TEMPLATES } from '@/data/admin-events';
import { Status } from './_kit';

const FILTERS = ['All', 'Live', 'Published', 'Draft', 'Completed'];

export default function EventsOverview() {
  const [f, setF] = useState('All');
  const list = ORG_EVENTS.filter((e) => f === 'All' || e.status === f);

  return (
    <AdminShell nav="org" rail="Events" crumbs={['Events']}
      aside={<>
        <Section title="Start from a template">
          {TEMPLATES.map(([a, b, c]) => <Setting key={a} label={a} sub={b}><Chip kind="ink">{c}</Chip></Setting>)}
          <Btn href="/admin/events/new">Create from template</Btn>
        </Section>
        <Section title="Across events">
          <Note icon="lock">Each event stands alone: a guest who attends two events keeps one Member ID but has two separate event records. Cross-event matching is off (S2).</Note>
        </Section>
      </>}>
      <TitleBlock title="Events" sub="Nike Thailand · 4 events" right={<Btn kind="primary" icon="plus" href="/admin/events/new">Create event</Btn>} />

      <Link href={ae()} style={sx('background: #231F20; color: #FFFFFF; padding: 22px 24px; border-radius: 24px; display: flex; flex-wrap: wrap; gap: 24px; text-decoration: none')}>
        <div style={sx('flex: 1 1 260px; display: flex; flex-direction: column; gap: 8px')}>
          <span style={sx('display: inline-flex; align-self: flex-start; align-items: center; gap: 6px; height: 22px; padding: 0 8px; background: #DEFF4C; color: #231F20; font-size: 12px; font-weight: 600; border-radius: 6px')}>
            <span style={sx('width: 6px; height: 6px; border-radius: 50%; background: #231F20')} />Live now
          </span>
          <b style={sx('font-size: 30px; font-weight: 600; letter-spacing: -0.02em')}>Nike Move Bangkok</b>
          <span style={{ fontSize: 14, color: '#77726F' }}>Sat 24 Oct 2026 · 11:00–21:00 · Siam Square</span>
          <span style={{ fontSize: 14, color: '#77726F' }}><b style={{ color: '#FFFFFF' }}>2,418</b> registered · <b style={{ color: '#FFFFFF' }}>486</b> finished all stages · 5 booths online</span>
          <span style={sx('margin-top: 8px; font-size: 14px; font-weight: 600; color: #DEFF4C')}>Open workspace →</span>
        </div>
        <div style={sx('flex: 1.3 1 320px; display: flex; flex-direction: column; gap: 6px; justify-content: center')}>
          {FUNNEL.map(([c, s, n]) => (
            <div key={c} style={sx('display: grid; grid-template-columns: 110px minmax(0, 1fr) 54px; gap: 10px; align-items: center; font-size: 12px')}>
              <span style={{ color: '#77726F' }}>{c} {s}</span>
              <span style={{ height: 8, background: '#F2F8D9', display: 'flex' }}><span style={{ width: `${funnelPct(n)}%`, background: c === '01' ? '#77726F' : '#DEFF4C' }} /></span>
              <span style={sx('font-variant-numeric: tabular-nums; text-align: right')}>{n.toLocaleString('en-US')}</span>
            </div>
          ))}
        </div>
      </Link>

      <div role="tablist" aria-label="Filter by status" style={sx('display: flex; flex-wrap: wrap; gap: 8px')}>
        {FILTERS.map((k) => {
          const n = k === 'All' ? ORG_EVENTS.length : ORG_EVENTS.filter((e) => e.status === k).length;
          const on = f === k;
          return (
            <button key={k} type="button" role="tab" aria-selected={on} onClick={() => setF(k)}
              style={{ height: 32, padding: '0 12px', borderRadius: 999, border: on ? '1px solid #231F20' : '1px solid #E4E1DA', background: on ? '#231F20' : '#FFFFFF', color: on ? '#FFFFFF' : '#231F20', fontSize: 12, fontWeight: 500, cursor: 'pointer' }}>
              {k} {n}
            </button>
          );
        })}
      </div>

      <div style={sx('background: #FFFFFF; border-radius: 20px; padding: 14px 16px')}>
        <Table cols="minmax(0, 1.6fr) 104px minmax(0, 1.4fr) minmax(0, 1fr) 130px minmax(0, 1.1fr)" head={['Event', 'Status', 'When', 'Where', 'Guests', 'Journey']}
          rows={list.map((e) => [
            e.href ? <Link key="n" href={e.href} style={{ fontWeight: 600, color: '#231F20' }}>{e.name}</Link> : <b key="n" style={{ fontWeight: 600 }}>{e.name}</b>,
            <Status key="s" text={e.status} />, e.when, <span key="w" style={{ color: '#5A5654' }}>{e.where}</span>, e.guests, <span key="j" style={{ color: '#5A5654' }}>{e.journey}</span>,
          ])} />
        {list.length === 0 && <span style={{ fontSize: 13, color: '#5A5654' }}>No events with this status.</span>}
      </div>
    </AdminShell>
  );
}
