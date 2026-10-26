'use client';
/** R1 — 02 Register: what the form asks (the 6 steps, common profile fields, this event's questions, runner groups) and how guests answered — read-only; the form itself is fixed for Phase 1. Design: design/project/R1-FormBuilder.dc.html */
import { useEffect, useState } from 'react';
import { sx } from '@/lib/sx';
import { AdminShell, ae, Btn, Chip, Icon, Note, PhonePreview, Section, Stats, TitleBlock, useEventHead } from '@/components/admin/ui';
import { regTabs } from '@/data/admin-events';
import { DISTANCES, FREQS, INTERESTS } from '@/data/event-screens';
import { HeadRow, useSlug } from '@/app/admin/events/_kit';
import type { Reports } from '@/server/admin';

const QT = ({ t }: { t: string }) => <Chip kind="blue">Type: {t}</Chip>;
function Step({ n, title, what, children }: { n: number; title: string; what: string; children: React.ReactNode }) {
  return (
    <div style={sx('padding: 12px 0; border-top: 1px solid #E4E1DA; display: flex; gap: 12px; align-items: flex-start')}>
      <span style={sx('width: 26px; height: 26px; background: #231F20; color: #FFFFFF; border-radius: 8px; display: inline-flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600; flex: none')}>{n}</span>
      <div style={sx('flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 6px')}>
        <b style={{ fontSize: 15, fontWeight: 600 }}>{title}</b>
        <span style={sx('font-size: 13px; color: #5A5654; line-height: 18px')}>{what}</span>
        <div style={sx('display: flex; flex-wrap: wrap; gap: 6px; align-items: center')}>{children}</div>
      </div>
    </div>
  );
}
const n = (x: number) => x.toLocaleString('en-US');

export default function FormBuilder() {
  const slug = useSlug();
  const ev = useEventHead(slug);
  const [r, setR] = useState<Reports | null>(null);
  useEffect(() => { fetch(`/api/admin/reports?event=${slug}`).then((x) => x.json()).then((x) => { if (x.ok) setR(x); }).catch(() => {}); }, [slug]);
  const brand = ev?.name.split(' ')[0] ?? 'the brand';

  return (
    <AdminShell crumbs={[['Registration', ae('/registration', slug)], 'Form & runner groups']} current="Registration" subtabs={regTabs(slug)} currentTab={ae('/registration', slug)}
      right={<Btn href={`/e/${slug}/register`} icon="eye">Preview as guest</Btn>}
      aside={<>
        <PhonePreview label="Guest preview (P2, step 4)" href={`/e/${slug}/register`}>
          <div style={sx('display: flex; justify-content: space-between; font-size: 11px; color: #5A5654')}><span>ขั้น 4 จาก 6</span><span>{brand}</span></div>
          <b style={sx('font-size: 20px; font-weight: 500')}>What’s your distance?</b>
          <div style={sx('display: grid; grid-template-columns: 1fr 1fr; gap: 6px')}>
            {DISTANCES.map((d) => <span key={d.key} style={{ borderRadius: 14, padding: 8, fontSize: 12, border: d.key === 'half' ? '2px solid #231F20' : '1px solid #E4E1DA', background: d.key === 'half' ? '#F2F8D9' : '#FFFFFF' }}><b style={{ fontWeight: 600 }}>{d.label}</b></span>)}
          </div>
          <span style={sx('font-size: 12px; font-weight: 500')}>วิ่งบ่อยแค่ไหน?</span>
          <div style={sx('display: flex; gap: 4px; flex-wrap: wrap')}>{FREQS.map((f) => <span key={f.key} style={{ fontSize: 10, padding: '4px 8px', borderRadius: 999, border: '1px solid #E4E1DA' }}>{f.th}</span>)}</div>
          <span style={sx('height: 36px; border-radius: 999px; background: #231F20; color: #FFFFFF; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 500')}>Next</span>
        </PhonePreview>
        <Stats title="How guests answered" sub={r ? `${n(r.registered)} registered` : '…'} rows={r ? [
          ...r.groups.map((g) => [g.name, `${n(g.n)} · ${g.pct}%`, g.pct] as const),
          ['Marketing consent', `${r.marketingPct}%`, r.marketingPct] as const,
          ['Top interest', r.topInterest ? `${r.topInterest.name} · ${r.topInterest.pct}%` : '—'] as const,
        ] : [['Registered', '…']]} />
      </>}>
      <TitleBlock title="02 Register — what the form asks"
        sub="Six short steps: guests sign in with CAPTURES ID (common profile, asked once per person), then answer this event’s own questions. Phone is the main contact. Distance becomes a runner group and a start zone. The form is fixed for Phase 1 — changing questions is a later step." />

      <Section title="The 6 steps guests see" num={1} sub="Steps 2–3 belong to CAPTURES ID (same for every event). Steps 4–6 are this event’s own. Event answers show read-only on the guest’s Profile page (08) and in Participants (R3).">
        <Step n={1} title="Welcome" what="Shows the pass they are about to get. No question."><Chip kind="muted">No question</Chip></Step>
        <Step n={2} title="Sign in with CAPTURES ID" what="Phone + 6-digit SMS code. A returning member is recognised here; a new phone creates a CAPTURES ID.">
          <QT t="Phone" /><Chip kind="ink">SMS code</Chip><Chip kind="volt">Common · CAPTURES ID</Chip>
        </Step>
        <Step n={3} title="CAPTURES ID profile" what="Returning members see their common profile filled in and just confirm. New members give a nickname and accept the CAPTURES ID privacy notice once.">
          <Chip kind="volt">Common · CAPTURES ID</Chip><Chip kind="muted">Not asked again in later events</Chip>
        </Step>
        <Step n={4} title="Distance + how often" what="Sets the runner group and start zone (table below). How often is optional.">
          <QT t="Single choice" />{DISTANCES.map((d) => <Chip key={d.key}>{d.label}</Chip>)}<Chip kind="ink">required</Chip>
        </Step>
        <Step n={5} title="Interests" what="“What do you want to see?” Shown in Participants, the dashboard and exports.">
          <QT t="Multiple choice" />{INTERESTS.map((i) => <Chip key={i}>{i}</Chip>)}<Chip kind="muted">optional</Chip>
        </Step>
        <Step n={6} title="Event consents" what="Two separate, versioned consents for this brand. Versions are set in Event settings (E4).">
          <QT t="Consent checkbox" /><Chip kind="ink">Share with {brand} · required</Chip><Chip>Marketing · optional</Chip>
        </Step>
      </Section>

      <Section title="Common profile — from CAPTURES ID" num={2} sub={`Asked once per person by CAPTURES ID, never by this form. ${brand} receives these only for guests who agreed to share.`}>
        <div style={{ overflowX: 'auto' }}><div style={{ minWidth: 520 }}>
          <HeadRow cols="1.1fr 1fr 0.8fr 1.4fr" labels={['Field', 'Type', 'Asked', `${brand} receives it`]} />
          {([['Nickname', 'Short text', 'Required', 'Always'], ['Phone', 'Phone + SMS code', 'Required', 'Masked · full number logged'], ['Email', 'Email', 'Optional', 'When shared'], ['Birth year', 'Number', 'Optional', 'When shared'], ['Gender', 'Single choice', 'Optional', 'Not sent']] as [string, string, string, string][]).map(([f, t, req, share]) => (
            <div key={f} style={sx('display: grid; grid-template-columns: 1.1fr 1fr 0.8fr 1.4fr; gap: 10px; align-items: center; padding: 8px 0; border-top: 1px solid #E4E1DA')}>
              <b style={sx('font-size: 14px; font-weight: 600; display: flex; align-items: center; gap: 6px')}><span style={{ color: '#77726F' }}><Icon name="lock" size={13} /></span>{f}</b>
              <span><QT t={t} /></span>
              <span style={{ fontSize: 13, color: '#5A5654' }}>{req}</span>
              <span><Chip kind={share === 'Not sent' ? 'muted' : 'ink'}>{share}</Chip></span>
            </div>
          ))}
        </div></div>
        <Note>Guests edit common fields in My CAPTURES ID (H3); the change reaches every event they shared with. Event answers stay fixed.</Note>
      </Section>

      <Section title="Runner groups & start zones" num={3} sub="From the distance answer. Guests see their group and zone on the pass (P3); the Captures booth suggests the matching frame.">
        <div style={{ overflowX: 'auto' }}><div style={{ minWidth: 520 }}>
          <HeadRow cols="1.2fr 1fr 1fr 1.2fr 70px" labels={['Distance answer', 'Runner group', 'Start zone', 'Suggested frame (04)', <span key="g" style={{ display: 'block', textAlign: 'right' }}>Guests</span>]} style={{ paddingTop: 4, paddingBottom: 4 }} />
          {DISTANCES.map((d) => {
            const g = r?.groups.find((x) => x.name === d.name);
            return (
              <div key={d.key} style={sx('display: grid; grid-template-columns: 1.2fr 1fr 1fr 1.2fr 70px; gap: 10px; align-items: center; padding: 8px 0; border-top: 1px solid #E4E1DA; font-size: 13px')}>
                <b style={{ fontSize: 14, fontWeight: 600 }}>{d.label}</b><span>{d.group}</span><span>Zone {d.zone}</span><span>{d.key === 'half' ? 'Half 21K' : d.key === 'full' ? 'Speed' : 'Nike Move'}</span>
                <span style={sx('font-variant-numeric: tabular-nums; text-align: right')}>{g ? n(g.n) : '…'}</span>
              </div>
            );
          })}
        </div></div>
      </Section>
    </AdminShell>
  );
}
