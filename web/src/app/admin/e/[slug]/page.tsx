'use client';
/** E3 — Event workspace overview: KPIs, stages today, activity, setup checklist. Design: design/project/E3-EventOverview.dc.html */
import Link from 'next/link';
import { sx } from '@/lib/sx';
import { AdminShell, ae, Btn, Chip, Icon, Section, Setting, STAGE_TABS, TitleBlock } from '@/components/admin/ui';
import { eventBySlug } from '@/data/sample';
import { CHECKLIST, EVENT_BOOTHS, FEED, FUNNEL, funnelPct } from '@/data/admin-events';
import { Bar, Kpis, StageNum, Status, useSlug } from '@/app/admin/events/_kit';

export default function EventOverview() {
  const slug = useSlug();
  const ev = eventBySlug(slug);
  const setup = Object.fromEntries(STAGE_TABS.map(([c, , href]) => [c, href]));

  return (
    <AdminShell crumbs={['Overview']} current="Overview"
      aside={<>
        <Section title="Setup checklist" sub="6 of 8 ready">
          {CHECKLIST.map(([k, t, href]) => (
            <Link key={t} href={href} style={sx('display: flex; gap: 10px; align-items: center; padding: 9px 0; min-height: 44px; border-top: 1px solid #E4E1DA; text-decoration: none; color: #231F20; font-size: 13px')}>
              <span style={{ width: 22, height: 22, borderRadius: 6, background: k === 'ok' ? '#F2F8D9' : '#FFF1D6', color: k === 'ok' ? '#2F6B4F' : '#9A5B00', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
                <Icon name={k === 'ok' ? 'check' : 'info'} size={13} sw={2.6} />
              </span>
              <span style={{ flex: 1 }}>{t}</span><Icon name="chev" size={14} />
            </Link>
          ))}
        </Section>
        <Section title="Booths">
          {EVENT_BOOTHS.map(([n, s, st]) => <Setting key={n} label={n} sub={s}><Status text={st} /></Setting>)}
        </Section>
      </>}>
      <TitleBlock title="Overview" sub={`${ev.name} · Live · ${ev.dateEn} · 11:00–21:00 · ${ev.placeEn}`}
        right={<><Btn href={ae('/reports', slug)}>Open dashboard</Btn><Btn kind="primary" href={ae('/journey', slug)}>Journey</Btn></>} />
      <Kpis items={[['Registered', '2,418', 'of 3,000'], ['Finished all stages', '486', '20%'], ['Booths', '5 / 5', '1 busy'], ['Live Gallery', '4', 'waiting for review'], ['Coupons redeemed', '918', 'today']]} />
      <Section title="Stages today" sub="Click a stage to open its setup">
        {FUNNEL.map(([c, s, n]) => (
          <Link key={c} href={setup[c]} style={sx('display: grid; grid-template-columns: 34px 140px minmax(0, 1fr) 70px; gap: 12px; align-items: center; padding: 7px 0; min-height: 44px; border-top: 1px solid #E4E1DA; text-decoration: none; color: #231F20')}>
            <StageNum code={c} />
            <b style={{ fontSize: 14, fontWeight: 600 }}>{s}</b>
            <Bar pct={funnelPct(n)} color={c === '01' ? '#77726F' : '#231F20'} />
            <span style={sx('font-variant-numeric: tabular-nums; font-size: 13px; text-align: right')}>{n.toLocaleString('en-US')}</span>
          </Link>
        ))}
      </Section>
      <Section title="Activity" sub="Latest first">
        {FEED.map(([t, d, s]) => (
          <Setting key={t + d} label={<><span style={sx('font-variant-numeric: tabular-nums; font-size: 12px; color: #5A5654; margin-right: 8px; font-weight: 400')}>{t}</span>{d}</>}>
            <Chip kind="muted">{s}</Chip>
          </Setting>
        ))}
      </Section>
    </AdminShell>
  );
}
