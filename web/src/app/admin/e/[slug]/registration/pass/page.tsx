'use client';
/** R2 — 02 Register: the pass guests get (name + number prefix, saved to Event) and the rules for duplicates and a lost phone. Design: design/project/R2-RegistrationSettings.dc.html */
import { useCallback, useEffect, useState } from 'react';
import { sx } from '@/lib/sx';
import { useDemo } from '@/lib/demo';
import type { EventDetail } from '@/server/admin';
import { AdminShell, ae, Btn, Chip, Note, PhonePreview, QR, Section, Setting, TitleBlock } from '@/components/admin/ui';
import { regTabs } from '@/data/admin-events';
import { useSlug } from '@/app/admin/events/_kit';

const STAFF = 'Krit C.'; // until team sign-in (A2) is on the database
function Input({ label, value, onChange, hint, mono }: { label: string; value: string; onChange: (v: string) => void; hint?: string; mono?: boolean }) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: '1 1 200px', minWidth: 0 }}>
      <span style={{ fontSize: 12, color: '#5A5654' }}>{label}</span>
      <input type="text" value={value} onChange={(e) => onChange(e.target.value)} style={sx(`height: 42px; padding: 0 12px; border: 1px solid #E4E1DA; border-radius: 14px; background: #F5F4EF; font-size: 13px; min-width: 0${mono ? '; font-variant-numeric: tabular-nums' : ''}`)} />
      {hint && <span style={{ fontSize: 12, color: '#5A5654' }}>{hint}</span>}
    </label>
  );
}

export default function RegistrationSettings() {
  const slug = useSlug();
  const { act } = useDemo();
  const [ev, setEv] = useState<EventDetail | null>(null);
  const [passName, setPassName] = useState('');
  const [prefix, setPrefix] = useState('');
  const [msg, setMsg] = useState('');
  const load = useCallback(async () => { const r = await fetch(`/api/admin/events?event=${slug}`).then((x) => x.json()).catch(() => null); if (r?.ok) { setEv(r); setPassName(r.passName); setPrefix(r.passPrefix); } }, [slug]);
  useEffect(() => { load(); }, [load]);
  const dirty = !!ev && (passName.trim() !== ev.passName || prefix.trim().toUpperCase() !== ev.passPrefix);
  const save = async () => { const r = await act({ type: 'admin.event.save', slug, patch: { passName: passName.trim(), passPrefix: prefix.trim().toUpperCase() }, by: STAFF }); setMsg(r.ok ? 'Saved — new passes use this name and prefix' : `Could not save: ${r.error}`); await load(); };

  return (
    <AdminShell crumbs={[['Registration', ae('/registration', slug)], 'Pass']} current="Registration" subtabs={regTabs(slug)} currentTab={ae('/registration/pass', slug)}
      right={<Btn href={`/e/${slug}/pass`} icon="eye">Preview as guest</Btn>}
      aside={
        <PhonePreview label="Guest preview (P3)" href={`/e/${slug}/pass`}>
          <div style={sx('background: #111111; color: #FFFFFF; border-radius: 18px; padding: 12px; display: flex; flex-direction: column; align-items: center; gap: 8px')}>
            <span style={sx('align-self: stretch; display: flex; justify-content: space-between; font-size: 11px')}><b style={{ fontWeight: 600 }}>{passName || 'Pass'}</b><span style={{ color: '#CEFF00' }}>● พร้อมใช้</span></span>
            <QR size={96} pad={6} label="Pass QR (sample)" />
            <b style={sx('font-size: 15px; font-weight: 600; font-variant-numeric: tabular-nums')}>#{(prefix || 'XXX').toUpperCase()}-03842</b>
            <span style={{ fontSize: 10, color: '#BDBDBD' }}>Best · Half · โซน B</span>
          </div>
          <span style={{ fontSize: 11, color: '#5A5654' }}>The QR is a signed token for this event only — no personal data inside.</span>
        </PhonePreview>
      }>
      <TitleBlock title="02 Register — the pass" sub="The pass guests get the moment they join, and what happens on a duplicate or a lost phone."
        right={msg ? <span style={{ fontSize: 13, color: msg.startsWith('Could') ? '#9B3B2F' : '#2F6B4F', alignSelf: 'center' }}>{msg}</span> : undefined} />
      <Section title="Pass" sub="One pass per guest for this event; the CAPTURES ID stays the same across events." num={1}>
        <div style={sx('display: flex; flex-wrap: wrap; gap: 10px')}>
          <Input label="Pass name" value={passName} onChange={setPassName} hint="What guests call it, e.g. Move Pass" />
          <Input label="Pass number prefix" value={prefix} onChange={setPrefix} mono hint={`Prefix + 5 digits, e.g. #${(prefix || 'XXX').toUpperCase()}-03842`} />
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Btn kind="primary" icon="check" onClick={save} style={dirty ? undefined : { opacity: 0.45, cursor: 'default' }}>Save</Btn>
          {dirty && <Btn onClick={() => { if (ev) { setPassName(ev.passName); setPrefix(ev.passPrefix); } }}>Cancel</Btn>}
        </div>
        <Setting label="QR code" sub="Signed, works only at this event, no personal data inside"><Chip kind="ink">Signed token</Chip></Setting>
        <Setting label="Shows on the pass" sub="Nickname · runner group · start zone"><Chip kind="ink">From 02 Register</Chip></Setting>
      </Section>
      <Section title="Rules" num={2}>
        <Setting label="Same phone registers again" sub="No second record — the guest sees the same pass again"><Chip kind="ink">Same pass</Chip></Setting>
        <Setting label="Lost the phone" sub="Sign in on a new phone with the same number + SMS code; the pass is there (P8 Help)"><Chip kind="ink">SMS code</Chip></Setting>
        <Setting label="Delivery" sub="The pass lives in the guest’s CAPTURES ID — no SMS or email delivery yet"><Chip kind="muted">In the app</Chip></Setting>
        <Note>SMS sending (pass links, recovery codes) needs a Thai SMS provider — an open decision in docs/decisions.md. Until then the sign-in code is shown on screen in development.</Note>
      </Section>
    </AdminShell>
  );
}
