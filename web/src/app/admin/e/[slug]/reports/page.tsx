'use client';
/** D1 — Reports: event dashboard (the whole journey at a glance). Design: design/project/D1-EventDashboard.dc.html */
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { AdminShell, ae, Btn, Chip, Note, Section, Setting, TitleBlock } from '@/components/admin/ui';
import { FUNNEL, GROUPS, MOVE_TYPES, PER_HOUR, QUIZ_TOP, REG, REPORT_TABS } from '@/data/admin-results';
import { HBar, Kpis, Status } from './kit';
import { sx } from '@/lib/sx';

const TWO = 'display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px';

export default function EventDashboard() {
  const { slug } = useParams<{ slug: string }>();
  return (
    <AdminShell crumbs={[['Reports', ae('/reports', slug)], 'Dashboard']} current="Reports" subtabs={REPORT_TABS(slug)} currentTab={ae('/reports', slug)}
      aside={<>
        <Section title="Live now" sub="14:52">
          {[['K1 LED portal', 'Entrance', 'Online'], ['B-06 Play Booth', '2 staff phones', 'Online'], ['B-04 Captures booth', 'Queue 4 min', 'Online'],
            ['AI page (phones)', '3 in queue · avg 7.8 s', 'Busy'], ['K4 Game Booth', 'Tap challenge', 'Online']].map(([n, s, st]) => (
            <Setting key={n} label={n} sub={s}><Status>{st}</Status></Setting>
          ))}
          <Btn icon="booth" href={ae('/booths', slug)}>Booths & Media</Btn>
        </Section>
        <Section title="Definitions">
          <Note>Registered = Move Passes issued for this event. A stage is done as defined in Journey (J1). Guests can do 03–08 in any order, so stages don’t add up like a classic funnel. Numbers are illustrative.</Note>
        </Section>
      </>}>
      <TitleBlock title="Event dashboard"
        sub="Nike Move Bangkok · live since 11:00 · numbers refresh every minute. Stages give play data, not prizes — this is the whole journey at a glance."
        right={<Btn icon="up" href={ae('/reports/export', slug)}>Export</Btn>} />
      <Kpis items={[['Registered', '2,418', 'of 3,000 · 81%'], ['Finished all 8 stages', '486', '20% of registered'], ['Photos & videos', '10,584', '6,600 photos · 1,214 AI · 1,120 videos'],
        ['Live Gallery', '480', 'on the list · 612 sent'], ['Coupons redeemed', '918', '604 used']]} />
      <Section title="Stage funnel" sub="Guests who finished each stage. 01 counts landing-page opens; the rest count Move Pass holders.">
        <div style={{ overflowX: 'auto' }}><div style={{ minWidth: 480 }}>
          {FUNNEL.map(([c, s, n]) => (
            <HBar key={c} label={`${c} ${s}`} value={n.toLocaleString('en-US')} pct={Math.round((Math.min(n, REG) / REG) * 100)} strong={c !== '01'}
              sub={c === '01' ? 'landing opens' : `${Math.round((n / REG) * 100)}% of registered`} />
          ))}
        </div></div>
        <Link href={ae('/journey', slug)} style={{ fontSize: 13, fontWeight: 600, color: '#231F20' }}>Open Journey (J1) →</Link>
      </Section>
      <div style={sx(TWO)}>
        <Section title="Registrations per hour" sub="Sat 24 Oct">
          <div style={sx('display: flex; align-items: flex-end; gap: 10px; height: 150px; padding-top: 6px')}>
            {PER_HOUR.map(([h, v]) => (
              <div key={h} style={sx('flex: 1; display: flex; flex-direction: column; align-items: center; gap: 6px; justify-content: flex-end; height: 100%')}>
                <span style={{ fontSize: 11, fontVariantNumeric: 'tabular-nums' }}>{v}</span>
                <span style={{ width: '100%', height: Math.round((v / 720) * 100), background: h === '14:00' ? '#DEFF4C' : '#231F20', border: '1px solid #231F20', borderRadius: 6 }} />
                <span style={{ fontSize: 11, color: '#5A5654' }}>{h}</span>
              </div>
            ))}
          </div>
          <Note>14:00 is still running. Pre-registration opened Tue 20 Oct.</Note>
        </Section>
        <Section title="Runner groups & Move Types" sub="From 02 Register and 03 Play">
          {GROUPS.map(([g, n, p]) => <HBar key={g} label={g} value={n.toLocaleString('en-US')} pct={p} sub={`${p}%`} lw={80} vw={54} />)}
          {MOVE_TYPES.map(([t, p]) => <HBar key={t} label={t} value={`${p}%`} pct={p} strong={false} lw={80} vw={54} />)}
        </Section>
      </div>
      <div style={sx(TWO)}>
        <Section title="Quiz answers (03 Play)" sub="Top answer per question · 1,826 finished the quiz">
          {QUIZ_TOP.map(([q, a, p], i) => (
            <div key={q} style={sx('padding: 8px 0; border-top: 1px solid #E4E1DA; display: flex; flex-direction: column; gap: 4px')}>
              <span style={{ fontSize: 12, color: '#5A5654' }}>{i + 1} · {q}</span>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}><b style={{ fontSize: 13 }}>{a}</b><span style={{ fontSize: 12, fontVariantNumeric: 'tabular-nums' }}>{p}%</span></div>
            </div>
          ))}
        </Section>
        <Section title="Media, games, profile">
          {[['Captures booth', '4 shots per session · 1,412 prints', '6,600 photos'], ['AI worlds', 'City Runner most picked (44%)', '1,214 images'],
            ['Live Gallery', '612 sent · 9 withdrawn · 3 hidden today', '480 on the list'], ['Games', '4,980 plays · best Tap challenge 9,120', '1,388 players'],
            ['Profile', 'Opened · top interest Running 62% · LINE follows 642', '1,104 opened'], ['Marketing consent', 'Gates promotions on the Profile page', '67%']].map(([a, b, c]) => (
            <Setting key={a} label={a} sub={b}><Chip kind="ink">{c}</Chip></Setting>
          ))}
        </Section>
      </div>
    </AdminShell>
  );
}
