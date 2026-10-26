'use client';
/** D1 — Reports: event dashboard (the whole journey at a glance), counts from the database (GET /api/admin/reports). Design: design/project/D1-EventDashboard.dc.html */
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AdminShell, ae, Btn, Chip, Note, Section, Setting, TitleBlock } from '@/components/admin/ui';
import { REPORT_TABS } from '@/data/admin-results';
import { eventBySlug } from '@/data/sample';
import { HBar, Kpis, Status } from './kit';
import { sx } from '@/lib/sx';
import type { Reports } from '@/server/admin';

const TWO = 'display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px';
const STAGES: [string, string][] = [['01', 'Attract'], ['02', 'Register'], ['03', 'Play'], ['04', 'Capture'], ['05', 'AI'], ['06', 'Live Gallery'], ['07', 'Game'], ['08', 'Profile']];
const n = (x: number) => x.toLocaleString('en-US');
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);

export default function EventDashboard() {
  const { slug } = useParams<{ slug: string }>();
  const event = eventBySlug(slug);
  const [r, setR] = useState<Reports | null>(null);
  useEffect(() => { fetch(`/api/admin/reports?event=${slug}`).then((x) => x.json()).then((x) => { if (x.ok) setR(x); }).catch(() => {}); }, [slug]);

  const reg = r?.registered ?? 0;
  const maxHour = Math.max(1, ...(r?.perHour.map((h) => h.n) ?? [1]));
  return (
    <AdminShell crumbs={[['Reports', ae('/reports', slug)], 'Dashboard']} current="Reports" subtabs={REPORT_TABS(slug)} currentTab={ae('/reports', slug)}
      aside={<>
        <Section title="Live now" sub="Booth heartbeats are not connected yet — sample statuses">
          {/* sample: booth online / queue status needs the booth software's heartbeat (Phase 1) */}
          {[['K1 LED portal', 'Entrance', 'Online'], ['B-06 Play Booth', '2 staff phones', 'Online'], ['B-04 Captures booth', r ? `${n(r.sessions.done)} sessions so far` : 'Queue 4 min', 'Online'],
            ['AI page (phones)', r ? `${n(r.perStage['05'])} AI images` : '3 in queue · avg 7.8 s', 'Online'], ['K4 Game Booth', 'Tap challenge', 'Online']].map(([nm, s, st]) => (
            <Setting key={nm} label={nm} sub={s}><Status>{st}</Status></Setting>
          ))}
          <Btn icon="booth" href={ae('/booths', slug)}>Booths & Media</Btn>
        </Section>
        <Section title="Definitions">
          <Note>Registered = passes issued for this event. A stage is done as defined in Journey (J1). Guests can do 03–08 in any order, so stages don’t add up like a classic funnel. Every number on this page is counted from the database.</Note>
        </Section>
      </>}>
      <TitleBlock title="Event dashboard"
        sub={`${event.name} · numbers come straight from the database when the page opens. Stages give play data, not prizes — this is the whole journey at a glance.`}
        right={<Btn icon="up" href={ae('/reports/export', slug)}>Export</Btn>} />
      <Kpis items={[
        ['Registered', r ? n(reg) : '…', r ? `${n(r.finishedAll)} finished all stages` : ''],
        ['Finished all 8 stages', r ? n(r.finishedAll) : '…', `${pct(r?.finishedAll ?? 0, reg)}% of registered`],
        ['Photos & videos', r ? n(r.media.total) : '…', r ? `${n(r.media.photos)} photos · ${n(r.media.gifs)} GIFs · ${n(r.media.ai)} AI · ${n(r.media.videos)} videos` : ''],
        ['Live Gallery', r ? n(r.liveGallery.approved) : '…', r ? `on the list · ${n(r.liveGallery.sent)} waiting · ${n(r.liveGallery.hidden)} hidden` : ''],
        ['Coupons redeemed', r ? n(r.coupons.issued) : '…', r ? `${n(r.coupons.used)} used · ${n(r.points.given)} points given` : ''],
      ]} />
      <Section title="Stage funnel" sub="Guests who finished each stage (01–02 = joined with a pass; the rest as defined in J1).">
        <div style={{ overflowX: 'auto' }}><div style={{ minWidth: 480 }}>
          {STAGES.map(([c, s]) => {
            const v = r?.perStage[c] ?? 0;
            return <HBar key={c} label={`${c} ${s}`} value={n(v)} pct={pct(Math.min(v, reg), reg)} strong={c !== '01'} sub={c === '01' ? 'event opened (joined)' : `${pct(v, reg)}% of registered`} />;
          })}
        </div></div>
        <Link href={ae('/journey', slug)} style={{ fontSize: 13, fontWeight: 600, color: '#231F20' }}>Open Journey (J1) →</Link>
      </Section>
      <div style={sx(TWO)}>
        <Section title="Registrations per hour" sub="By the time each pass was issued">
          {r && r.perHour.length ? (
            <div style={sx('display: flex; align-items: flex-end; gap: 10px; height: 150px; padding-top: 6px')}>
              {r.perHour.map(({ h, n: v }) => (
                <div key={h} style={sx('flex: 1; display: flex; flex-direction: column; align-items: center; gap: 6px; justify-content: flex-end; height: 100%')}>
                  <span style={{ fontSize: 11, fontVariantNumeric: 'tabular-nums' }}>{v}</span>
                  <span style={{ width: '100%', height: Math.max(4, Math.round((v / maxHour) * 100)), background: '#231F20', border: '1px solid #231F20', borderRadius: 6 }} />
                  <span style={{ fontSize: 11, color: '#5A5654' }}>{h}</span>
                </div>
              ))}
            </div>
          ) : <Note>No registrations yet.</Note>}
          <Note>Every pass counts once, in the hour it was issued.</Note>
        </Section>
        <Section title="Runner groups & Move Types" sub="From 02 Register and 03 Play">
          {(r?.groups ?? []).map((g) => <HBar key={g.name} label={g.name} value={n(g.n)} pct={g.pct} sub={`${g.pct}%`} lw={80} vw={54} />)}
          {(r?.moveTypes ?? []).map((t) => <HBar key={t.type} label={t.type} value={`${t.pct}%`} pct={t.pct} strong={false} lw={80} vw={54} />)}
        </Section>
      </div>
      <div style={sx(TWO)}>
        <Section title="Quiz answers (03 Play)" sub={`Top answer per question · ${n(r?.quizDone ?? 0)} finished the quiz`}>
          {(r?.quizTop ?? []).map((q, i) => (
            <div key={q.q} style={sx('padding: 8px 0; border-top: 1px solid #E4E1DA; display: flex; flex-direction: column; gap: 4px')}>
              <span style={{ fontSize: 12, color: '#5A5654' }}>{i + 1} · {q.q}</span>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}><b style={{ fontSize: 13 }}>{q.a}</b><span style={{ fontSize: 12, fontVariantNumeric: 'tabular-nums' }}>{q.pct}%</span></div>
            </div>
          ))}
        </Section>
        <Section title="Media, games, profile">
          {r && ([
            ['Captures booth', `${n(r.sessions.done)} sessions finished · ${n(r.sessions.held)} waiting to be claimed by phone`, `${n(r.media.photos)} photos`],
            ['AI worlds', 'City Runner (sample world — no AI provider yet)', `${n(r.perStage['05'])} images`],
            ['Live Gallery', `${n(r.liveGallery.sent)} waiting · ${n(r.liveGallery.withdrawn)} withdrawn · ${n(r.liveGallery.hidden)} hidden`, `${n(r.liveGallery.approved)} on the list`],
            ['Games', `${n(r.games.plays)} plays · best Tap challenge ${n(r.games.bestTap)}`, `${n(r.games.players)} players`],
            ['Profile', `Opened${r.topInterest ? ` · top interest ${r.topInterest.name} ${r.topInterest.pct}%` : ''} · LINE follows ${n(r.lineFollows)}`, `${n(r.profileOpened)} opened`],
            ['Marketing consent', 'Gates promotions on the Profile page', `${r.marketingPct}%`],
          ] as [string, string, string][]).map(([a, b, c]) => (
            <Setting key={a} label={a} sub={b}><Chip kind="ink">{c}</Chip></Setting>
          ))}
        </Section>
      </div>
    </AdminShell>
  );
}
