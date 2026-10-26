'use client';
/** R4 — Participant 360: everything one guest did at this event, with consents — from the database (GET /api/admin/participants?id=). Design: design/project/R4-Participant360.dc.html */
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { sx } from '@/lib/sx';
import { useDemo } from '@/lib/demo';
import { AdminShell, ae, Btn, Chip, Note, Section, Setting } from '@/components/admin/ui';
import { MiniMedia, StageNum, useSlug } from '@/app/admin/events/_kit';

const STAFF = 'Krit C.'; // until team sign-in (A2) is on the database
type Consent = { kind: string; version: string; given: boolean; at: string | null };
type Detail = {
  id: string; shared: boolean; nick: string; contact: string; passNo: string; joinedAt: string; source: string; group: string; zone: string; type: string; done: number; gallery: string; marketing: boolean; last: string;
  points: number; earned: number; spent: number; memberCode: string; email: string; birthYear: string; otherEvents: number;
  platformConsent: { version: string; at: string } | null; consents: Consent[]; answers: { distance: string; freq: string; interests: string[] }; line: boolean;
  timeline: [string, string, string, string][]; quiz: { q: string; a: string }[]; media: { id: string; kind: string; index: number; gallery: string; frame: string; booth: string }[];
  retentionUntil: string | null; pointEntries: { at: string; what: string; points: number }[]; redemptions: { at: string; coupon: string; code: string; used: boolean; cost: number }[];
};
const CONSENT_LABEL: Record<string, string> = { share_with_brand: 'Share with the brand', brand_marketing: 'Marketing', display: 'Live Gallery display' };
const BAND: Record<string, [string, string, string]> = { 'Half 21K': ['#DEFF4C', '#111111', 'HALF 21K'], Speed: ['#111111', '#DEFF4C', 'SPEED'], 'Nike Move': ['#FFFFFF', '#111111', 'NIKE MOVE'] };
const KIND_LABEL: Record<string, string> = { photo: 'Photo', gif: 'GIF', ai: 'AI', video: 'Video' };

function Header({ p, sent, onResend }: { p: Detail; sent: string; onResend: (s: string) => void }) {
  return (
    <section style={sx('background: #FFFFFF; border-radius: 24px; padding: 18px 20px; display: flex; flex-wrap: wrap; gap: 16px; align-items: center')}>
      <span style={sx('width: 56px; height: 56px; border-radius: 50%; background: #DEFF4C; display: flex; align-items: center; justify-content: center; font-size: 22px; font-weight: 600; flex: none')}>{p.nick[0]}</span>
      <div style={sx('flex: 1 1 260px; min-width: 0; display: flex; flex-direction: column; gap: 4px')}>
        <div style={sx('display: flex; flex-wrap: wrap; align-items: baseline; gap: 10px')}>
          <h1 style={sx('margin: 0; font-size: 28px; font-weight: 500')}>{p.nick}</h1>
          <span style={sx('font-variant-numeric: tabular-nums; font-size: 13px; color: #5A5654')}>{p.memberCode} · {p.passNo}</span>
        </div>
        <div style={sx('display: flex; gap: 6px; flex-wrap: wrap')}>
          {p.group !== '—' && <Chip>{p.group} · zone {p.zone}</Chip>}{p.type !== '—' && <Chip kind="ink">{p.type}</Chip>}<Chip>{p.done} of 8 stages</Chip>
          <Chip kind={p.marketing ? 'ok' : 'muted'}>Marketing: {p.marketing ? 'yes' : 'no'}</Chip>
          {p.gallery !== '—' && <Chip kind={p.gallery === 'On screen' ? 'ok' : 'warn'}>Live Gallery: {p.gallery.toLowerCase()}</Chip>}
          <Chip kind="muted">{p.points} points</Chip>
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
  const { act } = useDemo();
  const [p, setP] = useState<Detail | null | undefined>(undefined);
  const [sent, setSent] = useState('');
  const [phone, setPhone] = useState<string | null>(null); // full number, only after "Show full number (logged)"
  const crumbs: [string, string][] = [['Participants', ae('/participants', slug)]];

  useEffect(() => {
    fetch(`/api/admin/participants?event=${slug}&id=${id}`).then((r) => r.json()).then((r) => setP(r.ok ? r : null)).catch(() => setP(null));
  }, [slug, id]);

  if (p === undefined) return <AdminShell crumbs={[...crumbs, '…']} current="Participants"><Note>Loading…</Note></AdminShell>;
  if (p === null) {
    return (
      <AdminShell crumbs={[...crumbs, 'Not found']} current="Participants">
        <Section title="No such participant" sub="This record is not in the event (or the guest left and their event data was removed).">
          <div><Btn href={ae('/participants', slug)}>Back to participants</Btn></div>
        </Section>
      </AdminShell>
    );
  }

  const reveal = async () => {
    if (phone) { setPhone(null); return; }
    const r = await act({ type: 'admin.participant.reveal', slug, id: p.id, by: STAFF });
    if (r.ok && r.phone) setPhone(r.phone);
  };
  const consentOf = (kind: string) => p.consents.find((c) => c.kind === kind)!;
  const share = consentOf('share_with_brand');

  return (
    <AdminShell crumbs={[...crumbs, p.nick]} current="Participants"
      aside={<>
        <Section title="Common profile · CAPTURES ID" sub={p.shared ? `Shared with the brand (${share.version}) · masked for your role` : 'Not shared — the guest withdrew sharing; common fields stay hidden'}>
          <Setting label="CAPTURES ID" sub={p.otherEvents ? `Also in ${p.otherEvents} other event${p.otherEvents === 1 ? '' : 's'} — details stay in that event` : 'This is their only event'}><span style={sx('font-variant-numeric: tabular-nums; font-size: 13px')}>{p.memberCode}</span></Setting>
          <Setting label="Phone" sub="Verified with an SMS code"><span style={sx('font-variant-numeric: tabular-nums; font-size: 13px')}>{phone ?? p.contact}</span></Setting>
          <Setting label="Email · birth year" sub="Shared as set in R1"><span style={{ fontSize: 13 }}>{[p.email, p.birthYear].filter(Boolean).join(' · ') || '—'}</span></Setting>
          {p.shared && <Btn icon="eye" onClick={reveal}>{phone ? 'Hide number' : 'Show full number (logged)'}</Btn>}
        </Section>
        <Section title="Consents">
          {p.platformConsent && <Setting label={`CAPTURES ID privacy ${p.platformConsent.version}`} sub={`Platform · accepted ${p.platformConsent.at}`}><Chip kind="ok">Given</Chip></Setting>}
          {p.consents.map((c) => (
            <Setting key={c.kind} label={`${CONSENT_LABEL[c.kind]} ${c.version}`} sub={c.at ? `${c.given ? 'Given' : 'Withdrawn'} ${c.at}${c.kind === 'brand_marketing' && c.given ? ' · SMS / LINE' : ''}` : 'Never asked'}>
              <Chip kind={c.given ? 'ok' : 'muted'}>{c.given ? 'Given' : c.at ? 'Withdrawn' : 'No'}</Chip>
            </Setting>
          ))}
        </Section>
        <Section title="Profile (08)">
          <Setting label="Interests" sub="From 02 Register · multiple choice"><Chip>{p.answers.interests.length ? p.answers.interests.join(' · ') : '—'}</Chip></Setting>
          <Setting label="Distance · how often" sub="From 02 Register"><Chip>{p.answers.distance} · {p.answers.freq}</Chip></Setting>
          <Setting label="LINE follow" sub={p.line ? 'Followed' : 'Not yet'}><Chip kind={p.line ? 'ok' : 'muted'}>{p.line ? 'Yes' : 'No'}</Chip></Setting>
        </Section>
        <Section title="Requests">
          <Setting label="Copy of my data" sub="None" />
          <Setting label="Delete my data" sub="None" />
          <Note icon="lock">Delete removes the Event Participation, media and consents for this event; the Member ID stays only if other events use it.</Note>
        </Section>
      </>}>
      <Header p={p} sent={sent} onResend={setSent} />
      <Section title="Journey" sub={`Joined ${p.joinedAt} · ${p.done} of 8 stages · every stage writes one Stage Activity record`}>
        {p.timeline.map(([c, s, t, d]) => (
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
          {p.quiz.map((qq, i) => (
            <div key={qq.q} style={sx('padding: 7px 0; border-top: 1px solid #E4E1DA; display: flex; flex-direction: column')}>
              <span style={{ fontSize: 12, color: '#5A5654' }}>{i + 1} · {qq.q}</span>
              <b style={{ fontSize: 13, fontWeight: 600 }}>{qq.a}</b>
            </div>
          ))}
        </Section>
        <Section title="Media" sub={`${p.media.length} asset${p.media.length === 1 ? '' : 's'}${p.retentionUntil ? ` · deleted on ${p.retentionUntil}` : ''}`}>
          {p.media.length ? (
            <div style={sx('display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px')}>
              {p.media.map((m) => <MiniMedia key={m.id} label={`${KIND_LABEL[m.kind] ?? m.kind}${m.gallery === 'approved' ? ' · on screen' : m.gallery === 'sent' ? ' · sent' : ''}`} bg={m.kind === 'photo' ? '#F2F8D9' : m.kind === 'gif' ? '#3D3D44' : '#1F2A44'} band={BAND[m.frame]} ai={m.kind === 'ai' || m.kind === 'video'} />)}
            </div>
          ) : <Note>No photos yet — they appear here after a Captures booth session.</Note>}
          <Btn href={ae('/reports/media', slug)}>Open in media gallery</Btn>
        </Section>
      </div>
      <div style={sx('display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px')}>
        <Section title="Points" sub={`${p.earned} earned · ${p.spent} spent · ${p.points} left (this event only)`}>
          {p.pointEntries.length ? p.pointEntries.map((e, i) => (
            <div key={i} style={sx('display: flex; justify-content: space-between; gap: 10px; padding: 7px 0; border-top: 1px solid #E4E1DA; font-size: 13px')}>
              <span><span style={{ color: '#5A5654', fontVariantNumeric: 'tabular-nums', marginRight: 8 }}>{e.at}</span>{e.what}</span><b style={{ fontVariantNumeric: 'tabular-nums' }}>+{e.points}</b>
            </div>
          )) : <Note>No points yet.</Note>}
        </Section>
        <Section title="Coupons" sub={`${p.redemptions.length} redeemed`}>
          {p.redemptions.length ? p.redemptions.map((r) => (
            <div key={r.code} style={sx('display: flex; justify-content: space-between; gap: 10px; align-items: center; padding: 7px 0; border-top: 1px solid #E4E1DA; font-size: 13px')}>
              <span style={{ display: 'flex', flexDirection: 'column' }}><b style={{ fontWeight: 600 }}>{r.coupon}</b><span style={{ fontSize: 12, color: '#5A5654', fontVariantNumeric: 'tabular-nums' }}>{r.at} · {r.code} · {r.cost} points</span></span>
              <Chip kind={r.used ? 'ok' : 'warn'}>{r.used ? 'Used' : 'Issued'}</Chip>
            </div>
          )) : <Note>No coupons redeemed.</Note>}
        </Section>
      </div>
    </AdminShell>
  );
}
