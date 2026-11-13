'use client';
/** A2 — Team sign-in: work email + 6-digit code, no passwords (CAPTURES staff and event teams). Design: design/project/A2-TeamSignIn.dc.html */
import { useState } from 'react';
import { sx } from '@/lib/sx';
import { DocPage, Note } from '@/components/admin/ui';

const FIELD = 'height: 44px; border: 1px solid #E4E1DA; border-radius: 12px; background: #FFFFFF; padding: 0 14px; font: inherit; font-size: 15px; width: 100%; box-sizing: border-box';
const BTN = 'height: 44px; border-radius: 999px; background: #231F20; color: #FFFFFF; border: 1px solid #231F20; font-size: 14px; font-weight: 500; cursor: pointer';
const post = (body: object) => fetch('/api/act', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).then((r) => r.json());
const ERR: Record<string, string> = { email: 'That does not look like an email address.', code: 'That code is not right — check it, or send a new one.', 'not on the team': 'This email is not on a CAPTURES ID team yet. Ask CAPTURES to add you.',
  locked: 'Too many wrong tries — send a new code.', too_many: 'Too many codes for this email — try again within the hour.' };

export default function TeamSignIn() {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState('');      // the dev code (no email is sent yet)
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const send = async () => {
    setBusy(true); setErr('');
    const r = await post({ type: 'staff.request', email });
    setBusy(false);
    if (r.ok) { setSent(r.devCode ?? ''); setCode(''); } else setErr(ERR[r.error] ?? r.error);
  };
  const verify = async () => {
    setBusy(true); setErr('');
    const r = await post({ type: 'staff.verify', email, code });
    if (!r.ok) { setBusy(false); setErr(ERR[r.error] ?? r.error); return; }
    const next = new URLSearchParams(window.location.search).get('next');
    window.location.href = next && next.startsWith('/admin') ? next : '/admin/events';
  };

  return (
    <DocPage>
      <form onSubmit={(e) => { e.preventDefault(); if (sent) verify(); else send(); }}
        style={sx('align-self: center; width: 100%; max-width: 440px; background: #FFFFFF; border-radius: 24px; padding: 32px; display: flex; flex-direction: column; gap: 16px; box-sizing: border-box')}>
        <div style={sx('width: 44px; height: 44px; background: #DEFF4C; display: flex; align-items: center; justify-content: center; font-weight: 600; font-size: 24px')}>C</div>
        <h1 style={sx('margin: 0; font-size: 30px; font-weight: 500; letter-spacing: -0.02em')}>Sign in to CAPTURES ID</h1>
        <span style={{ fontSize: 14, color: '#5A5654' }}>For CAPTURES staff and event teams. Guests never sign in here.</span>
        <label style={sx('display: flex; flex-direction: column; gap: 6px; font-size: 13px; font-weight: 600')}>
          Work email
          <input type="email" autoComplete="email" value={email} readOnly={!!sent} onChange={(e) => setEmail(e.target.value)} placeholder="name@company.com" style={sx(FIELD)} />
        </label>
        {!sent && <span style={{ fontSize: 13, color: '#5A5654' }}>We send a 6-digit code to this email. No passwords.</span>}
        {sent && (
          <>
            <label style={sx('display: flex; flex-direction: column; gap: 6px; font-size: 13px; font-weight: 600')}>
              6-digit code
              <input inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                style={sx(`${FIELD}; font-size: 20px; font-weight: 600; letter-spacing: 0.3em; font-variant-numeric: tabular-nums`)} />
            </label>
            <Note icon="mail">Test code: {sent} — no email is sent yet.</Note>
          </>
        )}
        {err && <span role="alert" style={{ fontSize: 14, color: '#A3341F' }}>{err}</span>}
        <button type="submit" disabled={busy || (sent ? code.length < 6 : !email.trim())} style={sx(BTN)}>{sent ? 'Sign in' : 'Send code'}</button>
        {sent && <button type="button" onClick={() => { setSent(''); setCode(''); setErr(''); }} style={sx('background: none; border: 0; padding: 0; font: inherit; font-size: 13px; color: #5A5654; text-decoration: underline; cursor: pointer; align-self: flex-start')}>Use another email</button>}
      </form>
    </DocPage>
  );
}
