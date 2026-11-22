'use client';
/** R4 — Participant 360: everything one guest did at this event, with consents — from the database (GET /api/admin/participants?id=). Design: design/project/R4-Participant360.dc.html */
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { sx } from '@/lib/sx';
import { useDemo } from '@/lib/demo';
import { AdminShell, ae, Btn, Chip, Note, Section, Setting } from '@/components/admin/ui';
import { StageNum, useSlug } from '@/app/admin/events/_kit';
import { FrameThumb } from '@/components/FrameMock';
import { DeleteGuest } from '@/components/admin/DeleteGuest';
import { answerText, missingAnswers, type Answers, type FormQuestion } from '@/data/form';

type Consent = { kind: string; version: string; given: boolean; at: string | null };
type Detail = {
  id: string; shared: boolean; nick: string; contact: string; passNo: string; joinedAt: string; source: string; group: string; zone: string; type: string; done: number; gallery: string; marketing: boolean; last: string;
  points: number; earned: number; spent: number; memberCode: string; email: string; birthYear: string; gender: string; profileAsk: string[]; otherEvents: number;
  platformConsent: { version: string; at: string } | null; consents: Consent[]; answers: { distance: string; freq: string; interests: string[] }; form: FormQuestion[]; raw: Answers; line: boolean;
  timeline: [string, string, string, string][]; quiz: { q: string; a: string }[]; media: { id: string; kind: string; index: number; gallery: string; frame: string; frameKey: string; booth: string }[];
  stages: number; retentionUntil: string | null; pointEntries: { at: string; what: string; points: number }[]; redemptions: { at: string; coupon: string; code: string; used: boolean; cost: number }[];
};
const CONSENT_LABEL: Record<string, string> = { share_with_brand: 'Share with the brand', brand_marketing: 'Marketing', display: 'Live Gallery display' };
const KIND_LABEL: Record<string, string> = { photo: 'Photo', gif: 'GIF', ai: 'AI', video: 'Video' };

const FIELD = 'height: 36px; border: 1px solid #E4E1DA; border-radius: 10px; background: #FFFFFF; padding: 0 10px; font: inherit; font-size: 14px; width: 100%; box-sizing: border-box';

/** 02 Register answers — staff can correct them (the guest can't); every correction is logged. */
function AnswersBlock({ p, slug, onSaved }: { p: Detail; slug: string; onSaved: () => void }) {
  const { act } = useDemo();
  const [edit, setEdit] = useState<Answers | null>(null);
  const [err, setErr] = useState('');
  const save = async () => {
    if (!edit) return;
    const r = await act({ type: 'admin.participant.answers', slug, id: p.id, answers: edit });
    if (!r.ok) { setErr(r.error ?? 'Could not save'); return; }
    setEdit(null); setErr(''); onSaved();
  };
  const set = (id: string, v: string | string[]) => setEdit({ ...(edit ?? {}), [id]: v });
  return (
    <Section title="Registration answers (02)" sub={edit ? 'Correct what the guest answered — logged with your name' : 'From 02 Register'}>
      {p.form.length === 0 && <Note>This event asks no questions of its own.</Note>}
      {p.form.map((q) => (
        <Setting key={q.id} label={q.en || q.th} sub={q.type === 'text' ? 'Short text' : q.type === 'multi' ? 'Multiple choice' : 'Single choice'}>
          {!edit && <Chip>{answerText(q, p.raw[q.id], true)}</Chip>}
          {edit && q.type === 'text' && <input aria-label={`Answer: ${q.en || q.th}`} value={String(edit[q.id] ?? '')} onChange={(e) => set(q.id, e.target.value)} style={sx(FIELD)} />}
          {edit && q.type === 'single' && (
            <select aria-label={`Answer: ${q.en || q.th}`} value={String(edit[q.id] ?? '')} onChange={(e) => set(q.id, e.target.value)} style={sx(FIELD)}>
              <option value="">—</option>
              {q.options.map((o) => <option key={o.key} value={o.key}>{o.en || o.th}</option>)}
            </select>
          )}
          {edit && q.type === 'multi' && (
            <span style={sx('display: flex; flex-wrap: wrap; gap: 8px; justify-content: flex-end; max-width: 360px')}>
              {q.options.map((o) => {
                const list = Array.isArray(edit[q.id]) ? (edit[q.id] as string[]) : [];
                return <label key={o.key} style={sx('display: inline-flex; align-items: center; gap: 4px; font-size: 13px')}><input type="checkbox" checked={list.includes(o.key)} onChange={(e) => set(q.id, e.target.checked ? [...list, o.key] : list.filter((x) => x !== o.key))} />{o.en || o.th}</label>;
              })}
            </span>
          )}
        </Setting>
      ))}
      {p.form.length > 0 && (
        <div style={sx('display: flex; gap: 8px; align-items: center; flex-wrap: wrap')}>
          {!edit && <Btn icon="pencil" onClick={() => setEdit({ ...p.raw })}>Correct answers</Btn>}
          {edit && <><Btn kind="primary" icon="check" onClick={save}>{missingAnswers(p.form, edit).length ? 'Save (required answer missing)' : 'Save answers'}</Btn><Btn onClick={() => { setEdit(null); setErr(''); }}>Cancel</Btn></>}
          {err && <span role="alert" style={{ fontSize: 13, color: '#A3341F' }}>{err}</span>}
        </div>
      )}
    </Section>
  );
}

function Header({ p }: { p: Detail }) {
  const { demo } = useDemo();
  return (
    <section style={sx('background: #FFFFFF; border-radius: 24px; padding: 18px 20px; display: flex; flex-wrap: wrap; gap: 16px; align-items: center')}>
      <span style={sx('width: 56px; height: 56px; border-radius: 50%; background: #DEFF4C; display: flex; align-items: center; justify-content: center; font-size: 22px; font-weight: 600; flex: none')}>{p.nick[0]}</span>
      <div style={sx('flex: 1 1 260px; min-width: 0; display: flex; flex-direction: column; gap: 4px')}>
        <div style={sx('display: flex; flex-wrap: wrap; align-items: baseline; gap: 10px')}>
          <h1 style={sx('margin: 0; font-size: 28px; font-weight: 500')}>{p.nick}</h1>
          <span style={sx('font-variant-numeric: tabular-nums; font-size: 13px; color: #5A5654')}>{p.memberCode} · {p.passNo}</span>
        </div>
        <div style={sx('display: flex; gap: 6px; flex-wrap: wrap')}>
          {p.group !== '—' && <Chip>{p.group} · zone {p.zone}</Chip>}{p.type !== '—' && <Chip kind="ink">{p.type}</Chip>}<Chip>{p.done} of {p.stages} stages</Chip>
          <Chip kind={p.marketing ? 'ok' : 'muted'}>Marketing: {p.marketing ? 'yes' : 'no'}</Chip>
          {demo.phase2 && p.gallery !== '—' && <Chip kind={p.gallery === 'On screen' ? 'ok' : 'warn'}>Live Gallery: {p.gallery.toLowerCase()}</Chip>}
          <Chip kind="muted">{p.points} points</Chip>
        </div>
      </div>
    </section>
  );
}

const GENDER_EN: Record<string, string> = { 'หญิง': 'Female', 'ชาย': 'Male', 'ไม่ระบุ': 'Prefer not to say' };
const ASKABLE: { key: string; label: string; show: (p: Detail) => string }[] = [
  { key: 'email', label: 'Email', show: (p) => p.email },
  { key: 'birthYear', label: 'Birth year', show: (p) => p.birthYear },
  { key: 'gender', label: 'Gender', show: (p) => GENDER_EN[p.gender] ?? p.gender },
];

export default function Participant360() {
  const slug = useSlug();
  const { id } = useParams<{ id: string }>();
  const { demo, act } = useDemo();
  const [p, setP] = useState<Detail | null | undefined>(undefined);
  const [phone, setPhone] = useState<string | null>(null); // full number, only after "Show full number (logged)"
  const crumbs: [string, string][] = [['Profiles', ae('/participants', slug)]];

  const load = () => fetch(`/api/admin/participants?event=${slug}&id=${id}`).then((r) => r.json()).then((r) => setP(r.ok ? r : null)).catch(() => setP(null));
  useEffect(() => { load(); }, [slug, id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (p === undefined) return <AdminShell crumbs={[...crumbs, '…']}><Note>Loading…</Note></AdminShell>;
  if (p === null) {
    return (
      <AdminShell crumbs={[...crumbs, 'Not found']}>
        <Section title="No such participant" sub="This record is not in the event (or the guest left and their event data was removed).">
          <div><Btn href={ae('/participants', slug)}>Back to participants</Btn></div>
        </Section>
      </AdminShell>
    );
  }

  const reveal = async () => {
    if (phone) { setPhone(null); return; }
    const r = await act({ type: 'admin.participant.reveal', slug, id: p.id });
    if (r.ok && r.phone) setPhone(r.phone);
  };
  const consentOf = (kind: string) => p.consents.find((c) => c.kind === kind)!;
  const share = consentOf('share_with_brand');

  return (
    <AdminShell crumbs={[...crumbs, p.nick]}
      aside={<>
        <Section title="Common profile · CAPTURES ID" sub={p.shared ? `Shared with the brand (${share.version}) · masked for your role` : 'Not shared — the guest withdrew sharing; common fields stay hidden'}>
          <Setting label="CAPTURES ID" sub={p.otherEvents ? `Also in ${p.otherEvents} other event${p.otherEvents === 1 ? '' : 's'} — details stay in that event` : 'This is their only event'}><span style={sx('font-variant-numeric: tabular-nums; font-size: 13px')}>{p.memberCode}</span></Setting>
          <Setting label="Phone" sub="Verified with an SMS code"><span style={sx('font-variant-numeric: tabular-nums; font-size: 13px')}>{phone ?? p.contact}</span></Setting>
          {/* Only the standard fields this event asks for (Registration → Standard profile) reach the event team. */}
          {ASKABLE.filter((f) => p.profileAsk.includes(f.key)).map((f) => (
            <Setting key={f.key} label={f.label} sub="Asked by this event in Registration"><span style={{ fontSize: 13 }}>{f.show(p) || '—'}</span></Setting>
          ))}
          {p.profileAsk.length < ASKABLE.length && (
            <Setting label={ASKABLE.filter((f) => !p.profileAsk.includes(f.key)).map((f) => f.label).join(' · ')} sub="This event does not ask for it — switch it on in Registration"><Chip kind="muted">Not asked</Chip></Setting>
          )}
          {p.shared && <Btn icon="eye" onClick={reveal}>{phone ? 'Hide number' : 'Show full number (logged)'}</Btn>}
        </Section>
        <Section title="Consents">
          {p.platformConsent && <Setting label={`CAPTURES ID privacy ${p.platformConsent.version}`} sub={`Platform · accepted ${p.platformConsent.at}`}><Chip kind="ok">Given</Chip></Setting>}
          {p.consents.filter((c) => demo.phase2 || c.kind !== 'display').map((c) => ( /* Live Gallery display consent: phase 2 only */
            <Setting key={c.kind} label={`${CONSENT_LABEL[c.kind]} ${c.version}`} sub={c.at ? `${c.given ? 'Given' : 'Withdrawn'} ${c.at}${c.kind === 'brand_marketing' && c.given ? ' · SMS / LINE' : ''}` : 'Never asked'}>
              <Chip kind={c.given ? 'ok' : 'muted'}>{c.given ? 'Given' : c.at ? 'Withdrawn' : 'No'}</Chip>
            </Setting>
          ))}
        </Section>
        <AnswersBlock p={p} slug={slug} onSaved={load} />
        <Section title="Profile (06)">
          {demo.phase2 && <Setting label="LINE follow" sub={p.line ? 'Followed' : 'Not yet'}><Chip kind={p.line ? 'ok' : 'muted'}>{p.line ? 'Yes' : 'No'}</Chip></Setting>}
        </Section>
      </>}>
      <Header p={p} />
      <Section title="Journey" sub={`Joined ${p.joinedAt} · ${p.done} of ${p.stages} stages · every stage writes one Stage Activity record`}>
        {p.timeline.map(([c, s, t, d]) => (
          <div key={`${c} ${s}`} style={sx('display: grid; grid-template-columns: 34px 110px 54px minmax(0, 1fr); gap: 12px; align-items: center; padding: 9px 0; border-top: 1px solid #E4E1DA')}>
            <StageNum code={c} />
            <b style={{ fontSize: 14, fontWeight: 600 }}>{s}</b>
            <span style={sx('font-variant-numeric: tabular-nums; font-size: 12px; color: #5A5654')}>{t}</span>
            <span style={sx('font-size: 13px; line-height: 18px')}>{d}</span>
          </div>
        ))}
      </Section>
      <div style={sx('display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px')}>
        {demo.phase2 && <Section title="Quiz answers (03 Play)">
          {p.quiz.map((qq, i) => (
            <div key={qq.q} style={sx('padding: 7px 0; border-top: 1px solid #E4E1DA; display: flex; flex-direction: column')}>
              <span style={{ fontSize: 12, color: '#5A5654' }}>{i + 1} · {qq.q}</span>
              <b style={{ fontSize: 13, fontWeight: 600 }}>{qq.a}</b>
            </div>
          ))}
        </Section>}
        <Section title="Media" sub={`${p.media.length} asset${p.media.length === 1 ? '' : 's'}${p.retentionUntil ? ` · deleted on ${p.retentionUntil}` : ''}`}>
          {p.media.length ? (
            <div style={sx('display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px')}>
              {p.media.map((m) => <FrameThumb key={m.id} frameKey={m.frameKey} index={m.index} kind={m.kind} text={{ name: p.nick, no: p.passNo, brand: demo.events.find((e) => e.slug === slug)?.brand }} label={`${KIND_LABEL[m.kind] ?? m.kind}${m.gallery === 'approved' ? ' · on screen' : m.gallery === 'sent' ? ' · sent' : ''}`} />)}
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
        <DeleteGuest kind="event" slug={slug} id={p.id} code={p.passNo} after={() => { window.location.href = ae('/participants', slug); }} />
      </div>
    </AdminShell>
  );
}
