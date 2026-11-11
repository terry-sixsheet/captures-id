'use client';
/** E3 — Event workspace overview: KPIs, stages today, latest activity, setup checklist and booths — all from the database (GET /api/admin/reports). Design: design/project/E3-EventOverview.dc.html */
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { sx } from '@/lib/sx';
import { useDemo } from '@/lib/demo';
import { AdminShell, ae, Btn, Chip, Icon, Note, Section, Setting, TitleBlock, useEventHead } from '@/components/admin/ui';
import { J_STAGES } from '@/data/admin-journey';
import { PHASE2_STAGES, stageIsOn } from '@/lib/phase';
import { Bar, Kpis, StageNum, useSlug } from '@/app/admin/events/_kit';
import type { Reports } from '@/server/admin';

type Extra = { recent: { time: string; what: string; stage: string }[]; booths: { code: string; sessions: number; held: number; last: string }[]; checklist: { ok: boolean; text: string; href: string }[] };
const n = (x: number) => x.toLocaleString('en-US');

export default function EventOverview() {
  const slug = useSlug();
  const ev = useEventHead(slug);
  const { demo } = useDemo();
  const [r, setR] = useState<(Reports & Extra) | null>(null);
  useEffect(() => { fetch(`/api/admin/reports?event=${slug}&extra=1`).then((x) => x.json()).then((x) => { if (x.ok) setR(x); }).catch(() => {}); }, [slug]);
  const reg = r?.registered ?? 0;
  const pct = (v: number) => (reg ? Math.round((Math.min(v, reg) / reg) * 100) : 0);
  const ready = r?.checklist.filter((c) => c.ok).length ?? 0;

  return (
    <AdminShell crumbs={['Overview']}
      aside={<>
        <Section title="Setup checklist" sub={r ? `${ready} of ${r.checklist.length} ready` : '…'}>
          {(r?.checklist ?? []).map((c) => (
            <Link key={c.text} href={ae(c.href, slug)} style={sx('display: flex; gap: 10px; align-items: center; padding: 9px 0; min-height: 44px; border-top: 1px solid #E4E1DA; text-decoration: none; color: #231F20; font-size: 13px')}>
              <span style={{ width: 22, height: 22, borderRadius: 6, background: c.ok ? '#F2F8D9' : '#FFF1D6', color: c.ok ? '#2F6B4F' : '#9A5B00', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
                <Icon name={c.ok ? 'check' : 'info'} size={13} sw={2.6} />
              </span>
              <span style={{ flex: 1 }}>{c.text}</span><Icon name="chev" size={14} />
            </Link>
          ))}
        </Section>
        <Section title="Booths" sub="Booth codes reported by the booth software">
          {r && r.booths.length === 0 && <Note>No booth session yet. Booths appear here as soon as the CAPTURES booth reports one (Phase 1 booth API).</Note>}
          {(r?.booths ?? []).map((b) => <Setting key={b.code} label={b.code} sub={`${n(b.sessions)} session${b.sessions === 1 ? '' : 's'}${b.held ? ` · ${b.held} waiting to be claimed` : ''} · last ${b.last}`}><Btn href={ae('/booths/sessions', slug)}>Sessions</Btn></Setting>)}
        </Section>
      </>}>
      <TitleBlock title="Overview" sub={ev ? `${ev.name} · ${ev.statusWord} · ${ev.dateEn} · ${ev.placeEn}` : '…'}
        right={<Btn href={ae('/reports', slug)}>Open dashboard</Btn>} />
      <Kpis items={[
        ['Registered', r ? n(reg) : '…', 'with a pass'],
        ['Finished all stages', r ? n(r.finishedAll) : '…', `${pct(r?.finishedAll ?? 0)}%`],
        ['Booth sessions', r ? n(r.sessions.done) : '…', r?.sessions.held ? `${n(r.sessions.held)} waiting to be claimed` : 'finished'],
        ...(demo.phase2 ? [['Live Gallery', r ? n(r.liveGallery.sent) : '…', 'waiting for review'] as [string, string, string]] : []),
        ['Coupons redeemed', r ? n(r.coupons.issued) : '…', `${n(r?.coupons.used ?? 0)} used`],
      ]} />
      <Section title="Stages today" sub={demo.phase2 ? 'What guests walk through, in this order; they can do 03–05 in any order. Click a stage to open its setup.' : 'What guests walk through, in this order. Play and Game come in phase 2. Click a stage to open its setup.'}>
        {J_STAGES.map((s) => {
          const v = r?.perStage[s.code] ?? 0;
          const on = stageIsOn(demo.journey[slug], s.code, demo.phase2);
          if (!demo.phase2 && PHASE2_STAGES.includes(s.code)) return (
            <div key={s.code} style={sx('display: grid; grid-template-columns: 34px 170px minmax(0, 1fr) 70px; gap: 12px; align-items: center; padding: 7px 0; min-height: 44px; border-top: 1px solid #E4E1DA; color: #77726F')}>
              <StageNum code={s.code} />
              <span style={sx('display: flex; flex-direction: column; gap: 1px; min-width: 0')}><b style={{ fontSize: 14, fontWeight: 600 }}>{s.stage}</b><span style={{ fontSize: 12 }}>{s.doneWhen}</span></span>
              <span style={{ fontSize: 13 }}>Coming soon · phase 2</span><span />
            </div>
          );
          return (
            <Link key={s.code} href={ae(s.setup || '/participants', slug)} style={{ ...sx('display: grid; grid-template-columns: 34px 170px minmax(0, 1fr) 70px; gap: 12px; align-items: center; padding: 7px 0; min-height: 44px; border-top: 1px solid #E4E1DA; text-decoration: none; color: #231F20'), opacity: on ? 1 : 0.45 }}>
              <StageNum code={s.code} />
              <span style={sx('display: flex; flex-direction: column; gap: 1px; min-width: 0')}><b style={{ fontSize: 14, fontWeight: 600 }}>{s.stage}{on ? '' : ' · off'}</b><span style={{ fontSize: 12, color: '#5A5654' }}>{s.doneWhen}</span></span>
              <Bar pct={pct(v)} color={s.code === '01' ? '#77726F' : '#231F20'} />
              <span style={sx('font-variant-numeric: tabular-nums; font-size: 13px; text-align: right')}>{n(v)}</span>
            </Link>
          );
        })}
      </Section>
      <Section title="Activity" sub="Latest first · from the database">
        {r && r.recent.length === 0 && <Note>Nothing yet — the first registration shows up here.</Note>}
        {(r?.recent ?? []).map((a, i) => (
          <Setting key={i} label={<><span style={sx('font-variant-numeric: tabular-nums; font-size: 12px; color: #5A5654; margin-right: 8px; font-weight: 400')}>{a.time}</span>{a.what}</>}>
            <Chip kind="muted">{a.stage}</Chip>
          </Setting>
        ))}
      </Section>
    </AdminShell>
  );
}
