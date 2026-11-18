'use client';
/** D1 — Reports: event dashboard (the whole journey at a glance), counts from the database (GET /api/admin/reports). Design: design/project/D1-EventDashboard.dc.html */
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AdminShell, ae, Btn, Chip, Note, Section, Setting, TitleBlock, useEventHead } from '@/components/admin/ui';
import { HBar, Kpis } from './kit';
import { sx } from '@/lib/sx';
import { useDemo } from '@/lib/demo';
import { stageIsOn } from '@/lib/phase';
import type { Reports } from '@/server/admin';

const TWO = 'display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px';
const STAGES: [string, string][] = [['01', 'Attract'], ['02', 'Register'], ['03', 'Play'], ['04', 'Capture'], ['05', 'Game'], ['06', 'Profile']];
const n = (x: number) => x.toLocaleString('en-US');
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);

export default function EventDashboard() {
  const { demo } = useDemo();
  const p2 = demo.phase2;
  const { slug } = useParams<{ slug: string }>();
  const event = useEventHead(slug);
  const [r, setR] = useState<(Reports & { booths: { code: string; sessions: number; held: number; last: string }[] }) | null>(null);
  useEffect(() => { fetch(`/api/admin/reports?event=${slug}&extra=1`).then((x) => x.json()).then((x) => { if (x.ok) setR(x); }).catch(() => {}); }, [slug]);

  const reg = r?.registered ?? 0;
  const maxHour = Math.max(1, ...(r?.perHour.map((h) => h.n) ?? [1]));
  return (
    <AdminShell crumbs={['Reports']}
      aside={<>
        <Section title="Booths" sub="Booth codes reported by the booth software · online status comes with Phase 1">
          {r && r.booths.length === 0 && <Note>No booth session yet.</Note>}
          {(r?.booths ?? []).map((b) => <Setting key={b.code} label={b.code} sub={`${n(b.sessions)} session${b.sessions === 1 ? '' : 's'}${b.held ? ` · ${b.held} waiting to be claimed` : ''} · last ${b.last}`}><Chip kind="ink">{n(b.sessions)}</Chip></Setting>)}
          <Btn icon="booth" href={ae('/reports/media', slug)}>Media gallery</Btn>
        </Section>
        <Section title="Definitions">
          <Note>Registered = passes issued for this event. A stage is done as shown on Overview. Guests can do 03–05 in any order, so stages don’t add up like a classic funnel. Every number on this page is counted from the database.</Note>
        </Section>
      </>}>
      <TitleBlock title="Event dashboard"
        sub={`${event?.name ?? '…'} · numbers come straight from the database when the page opens. Stages give play data, not prizes — this is the whole journey at a glance.`}
        right={<Btn icon="up" href={ae('/reports/export', slug)}>Export</Btn>} />
      <Kpis items={[
        ['Registered', r ? n(reg) : '…', r ? `${n(r.finishedAll)} finished all stages` : ''],
        [`Finished all ${STAGES.filter(([c]) => stageIsOn(demo.journey[slug], c, p2)).length} stages`, r ? n(r.finishedAll) : '…', `${pct(r?.finishedAll ?? 0, reg)}% of registered`],
        ['Photos & videos', r ? n(r.media.total) : '…', r ? `${n(r.media.photos)} photos · ${n(r.media.gifs)} GIFs${p2 ? ` · ${n(r.media.ai)} AI · ${n(r.media.videos)} videos` : ''}` : ''],
        ...(p2 ? [['Live Gallery', r ? n(r.liveGallery.approved) : '…', r ? `on the list · ${n(r.liveGallery.sent)} waiting · ${n(r.liveGallery.hidden)} hidden` : ''] as [string, string, string]] : []),
        ['Coupons redeemed', r ? n(r.coupons.issued) : '…', r ? `${n(r.coupons.used)} used · ${n(r.points.given)} points given` : ''],
      ]} />
      <Section title="Stage funnel" sub="Guests who finished each stage (01–02 = joined with a pass; the rest as shown on Overview).">
        <div style={{ overflowX: 'auto' }}><div style={{ minWidth: 480 }}>
          {STAGES.filter(([c]) => stageIsOn(demo.journey[slug], c, p2)).map(([c, s]) => {
            const v = r?.perStage[c] ?? 0;
            return <HBar key={c} label={`${c} ${s}`} value={n(v)} pct={pct(Math.min(v, reg), reg)} strong={c !== '01'} sub={c === '01' ? 'event opened (joined)' : `${pct(v, reg)}% of registered`} />;
          })}
        </div></div>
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
        <Section title={p2 ? 'Runner groups & Move Types' : 'Runner groups'} sub={p2 ? 'From 02 Register and 03 Play' : 'From 02 Register'}>
          {(r?.groups ?? []).map((g) => <HBar key={g.name} label={g.name} value={n(g.n)} pct={g.pct} sub={`${g.pct}%`} lw={80} vw={54} />)}
          {p2 && (r?.moveTypes ?? []).map((t) => <HBar key={t.type} label={t.type} value={`${t.pct}%`} pct={t.pct} strong={false} lw={80} vw={54} />)}
        </Section>
      </div>
      <div style={sx(TWO)}>
        {p2 && <Section title="Quiz answers (03 Play)" sub={`Top answer per question · ${n(r?.quizDone ?? 0)} finished the quiz`}>
          {(r?.quizTop ?? []).map((q, i) => (
            <div key={q.q} style={sx('padding: 8px 0; border-top: 1px solid #E4E1DA; display: flex; flex-direction: column; gap: 4px')}>
              <span style={{ fontSize: 12, color: '#5A5654' }}>{i + 1} · {q.q}</span>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}><b style={{ fontSize: 13 }}>{q.a}</b><span style={{ fontSize: 12, fontVariantNumeric: 'tabular-nums' }}>{q.pct}%</span></div>
            </div>
          ))}
        </Section>}
        <Section title={p2 ? 'Media, games, profile' : 'Media & profile'}>
          {r && ([
            ['Captures booth', `${n(r.sessions.done)} sessions finished · ${n(r.sessions.held)} waiting to be claimed by phone`, `${n(r.media.photos)} photos`],
            ...(p2 ? [
              ['AI photos', 'Made by the booth, in the same session', `${n(r.media.ai)} images`],
              ['Live Gallery', `${n(r.liveGallery.sent)} waiting · ${n(r.liveGallery.withdrawn)} withdrawn · ${n(r.liveGallery.hidden)} hidden`, `${n(r.liveGallery.approved)} on the list`],
              ['Games', `${n(r.games.plays)} plays · best Tap challenge ${n(r.games.bestTap)}`, `${n(r.games.players)} players`],
            ] : []),
            ['Profile', `Opened${r.topInterest ? ` · top interest ${r.topInterest.name} ${r.topInterest.pct}%` : ''}${p2 ? ` · LINE follows ${n(r.lineFollows)}` : ''}`, `${n(r.profileOpened)} opened`],
            ['Marketing consent', 'Guests who agreed to news from the brand', `${r.marketingPct}%`],
          ] as [string, string, string][]).map(([a, b, c]) => (
            <Setting key={a} label={a} sub={b}><Chip kind="ink">{c}</Chip></Setting>
          ))}
        </Section>
        {r && r.missions.length > 0 && (
          <Section title="Play missions" sub="Results guests scanned from the printed QR · one per guest per mission">
            {r.missions.map((m) => (
              <Setting key={m.id} label={`${m.name}${m.on ? '' : ' (off)'}`} sub={m.results.map((x) => `${x.label} +${x.points}: ${n(x.n)}`).join(' · ')}>
                <Chip kind="ink">{`${n(m.players)} played`}</Chip>
              </Setting>
            ))}
            <Btn href={ae('/missions', slug)}>Edit missions</Btn>
          </Section>
        )}
        {r && r.promos.length > 0 && (
          <Section title="Promotions" sub="สำหรับคุณ in the Profile tab · guests with marketing consent only · views count once per guest every 30 minutes">
            {r.promos.map((x) => (
              <Setting key={x.id} label={x.title} sub={`${x.placement === 'featured' ? 'Featured' : 'Card'} · ${x.status} · ${n(x.viewers)} guests saw it · ${n(x.tappers)} tapped`}>
                <Chip kind="ink">{`${n(x.views)} views · ${n(x.taps)} taps${x.views ? ` · ${pct(x.taps, x.views)}%` : ''}`}</Chip>
              </Setting>
            ))}
            <Btn href={ae('/promotions', slug)}>Edit promotions</Btn>
          </Section>
        )}
      </div>
    </AdminShell>
  );
}
