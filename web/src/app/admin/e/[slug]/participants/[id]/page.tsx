'use client';
/** R4 — Participant 360: everything one guest did at this event, with consents. Only Best has a full sample record. Design: design/project/R4-Participant360.dc.html */
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { sx } from '@/lib/sx';
import { AdminShell, ae, Btn, Chip, Note, Section, Setting } from '@/components/admin/ui';
import { QUIZ } from '@/data/sample';
import { PEOPLE, TIMELINE, type Person } from '@/data/admin-events';
import { MiniMedia, StageNum, useSlug } from '@/app/admin/events/_kit';

const HALF: [string, string, string] = ['#DEFF4C', '#111111', 'HALF 21K'];
const MEDIA: [string, string, [string, string, string] | undefined, boolean][] = [
  ['Photo', '#F2F8D9', HALF, false], ['Photo', '#F2F8D9', HALF, false], ['Photo', '#F2F8D9', HALF, false], ['Photo', '#F2F8D9', HALF, false],
  ['GIF', '#3D3D44', HALF, false], ['AI', '#1F2A44', undefined, true], ['Video', '#1F2A44', undefined, true],
];

function Header({ p, sent, onResend, best }: { p: Person; sent: string; onResend: (s: string) => void; best: boolean }) {
  return (
    <section style={sx('background: #FFFFFF; border-radius: 24px; padding: 18px 20px; display: flex; flex-wrap: wrap; gap: 16px; align-items: center')}>
      <span style={sx('width: 56px; height: 56px; border-radius: 50%; background: #DEFF4C; display: flex; align-items: center; justify-content: center; font-size: 22px; font-weight: 600; flex: none')}>{p.nick[0]}</span>
      <div style={sx('flex: 1 1 260px; min-width: 0; display: flex; flex-direction: column; gap: 4px')}>
        <div style={sx('display: flex; flex-wrap: wrap; align-items: baseline; gap: 10px')}>
          <h1 style={sx('margin: 0; font-size: 28px; font-weight: 500')}>{p.nick}</h1>
          <span style={sx('font-variant-numeric: tabular-nums; font-size: 13px; color: #5A5654')}>{best ? 'CAP-7K2M-Q9X4 · #NMV-03842' : p.contact}</span>
        </div>
        <div style={sx('display: flex; gap: 6px; flex-wrap: wrap')}>
          <Chip>{p.group} · zone {p.zone}</Chip>{p.type !== '—' && <Chip kind="ink">{p.type}</Chip>}<Chip>{best ? 8 : p.done} of 8 stages</Chip>
          <Chip kind={p.marketing ? 'ok' : 'muted'}>Marketing: {p.marketing ? 'yes' : 'no'}</Chip>
          {p.gallery !== '—' && <Chip kind={p.gallery === 'On screen' ? 'ok' : 'warn'}>Live Gallery: {p.gallery.toLowerCase()}</Chip>}
        </div>
        {sent && <span style={{ fontSize: 12, color: '#2F6B4F' }}>{sent}</span>}
      </div>
      <Btn icon="chat" onClick={() => onResend('Same pass sent again by SMS · just now')}>Resend pass</Btn>
      <Btn onClick={() => onResend('New pass issued · the old QR and link stop working')}>Re-issue pass</Btn>
    </section>
  );
}

export default function Participant360() {
  const slug = useSlug();
  const { id } = useParams<{ id: string }>();
  const p = PEOPLE.find((x) => x.id === String(id).toLowerCase()) ?? PEOPLE[0];
  const best = p.id === 'best';
  const [sent, setSent] = useState('');
  const [showPhone, setShowPhone] = useState(false);
  const crumbs: [string, string][] = [['Participants', ae('/participants', slug)]];

  if (!best) {
    return (
      <AdminShell crumbs={[...crumbs, p.nick]} current="Participants">
        <Header p={p} sent={sent} onResend={setSent} best={false} />
        <Section title="Journey" sub={`${p.done} of 8 stages done · last: ${p.last}`}>
          <Note>Sample data: the full 360 (timeline, quiz, media, consents) is filled in for Best only.</Note>
          <div><Btn href={ae('/participants/best', slug)}>Open Best’s 360</Btn></div>
        </Section>
      </AdminShell>
    );
  }

  return (
    <AdminShell crumbs={[...crumbs, 'Best']} current="Participants"
      aside={<>
        <Section title="Common profile · CAPTURES ID" sub="Shared with Nike (v3.0) · masked for your role">
          <Setting label="CAPTURES ID" sub="Also in 1 other event — details stay in that event"><span style={sx('font-variant-numeric: tabular-nums; font-size: 13px')}>CAP-7K2M-Q9X4</span></Setting>
          <Setting label="Phone" sub="Verified with an SMS code"><span style={sx('font-variant-numeric: tabular-nums; font-size: 13px')}>{showPhone ? '081-234-4821' : '081-•••-4821'}</span></Setting>
          <Setting label="Email · birth year" sub="Shared as set in R1"><span style={{ fontSize: 13 }}>best.k@example.com · 2541</span></Setting>
          <Btn icon="eye" onClick={() => setShowPhone(!showPhone)}>{showPhone ? 'Hide number' : 'Show full number (logged)'}</Btn>
        </Section>
        <Section title="Consents">
          {[['CAPTURES ID privacy v1.0', 'Platform · accepted 17 Oct 2026'], ['Share with Nike v3.0', 'Given 14:02 at registration'], ['Marketing v2.1', 'Given 14:02 · SMS / LINE'], ['Live Gallery display v1.0', 'Given 14:24 for photo 3']].map(([a, b]) => (
            <Setting key={a} label={a} sub={b}><Chip kind="ok">Given</Chip></Setting>
          ))}
        </Section>
        <Section title="Profile (08)">
          <Setting label="Interests" sub="From 02 Register · multiple choice"><Chip>Running · Sneakers · Nike events</Chip></Setting>
          <Setting label="LINE follow" sub="Not yet"><Chip kind="muted">No</Chip></Setting>
        </Section>
        <Section title="Requests">
          <Setting label="Copy of my data" sub="None" />
          <Setting label="Delete my data" sub="None" />
          <Note icon="lock">Delete removes the Event Participation, media and consents for this event; the Member ID stays only if other events use it.</Note>
        </Section>
      </>}>
      <Header p={p} sent={sent} onResend={setSent} best />
      <Section title="Journey" sub="Sat 24 Oct · every stage writes one Stage Activity record">
        {TIMELINE.map(([c, s, t, d]) => (
          <div key={c} style={sx('display: grid; grid-template-columns: 34px 110px 54px minmax(0, 1fr); gap: 12px; align-items: center; padding: 9px 0; border-top: 1px solid #E4E1DA')}>
            <StageNum code={c} />
            <b style={{ fontSize: 14, fontWeight: 600 }}>{s}</b>
            <span style={sx('font-variant-numeric: tabular-nums; font-size: 12px; color: #5A5654')}>{t}</span>
            <span style={sx('font-size: 13px; line-height: 18px')}>{d}</span>
          </div>
        ))}
      </Section>
      <div style={sx('display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px')}>
        <Section title="Quiz answers (03 Play)">
          {QUIZ.map((qq, i) => (
            <div key={qq.q} style={sx('padding: 7px 0; border-top: 1px solid #E4E1DA; display: flex; flex-direction: column')}>
              <span style={{ fontSize: 12, color: '#5A5654' }}>{i + 1} · {qq.q}</span>
              <b style={{ fontSize: 13, fontWeight: 600 }}>{qq.a}</b>
            </div>
          ))}
        </Section>
        <Section title="Media" sub="7 assets · deleted on 24 Jan 2027">
          <div style={sx('display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px')}>
            {MEDIA.map(([l, bg, band, ai], i) => <MiniMedia key={i} label={l} bg={bg} band={band} ai={ai} />)}
          </div>
          <Btn href={ae('/reports/media', slug)}>Open in media gallery</Btn>
        </Section>
      </div>
    </AdminShell>
  );
}
