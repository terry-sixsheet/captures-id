'use client';
/** A2 — Team sign-in (CAPTURES staff and brand teams; email + 6-digit code, mock). Design: design/project/A2-TeamSignIn.dc.html */
import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { sx } from '@/lib/sx';
import { Chip, DocPage, Field, Note, Section, Setting } from '@/components/admin/ui';

const LANDS: [string, string, string][] = [
  ['CAPTURES staff (krit@captures.co)', 'All events, Members (A1), booths, settings', 'Events E1'],
  ['Agency viewer (ton@agency.example)', 'Only Nike Move Bangkok reports', 'Reports D1'],
];

export default function TeamSignIn() {
  const router = useRouter();
  const [code, setCode] = useState(['3', '0', '7', '1', '', '']);
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const setDigit = (i: number, v: string) => {
    const d = v.replace(/\D/g, '').slice(-1);
    setCode((c) => c.map((x, j) => (j === i ? d : x)));
    if (d && i < 5) refs.current[i + 1]?.focus();
  };

  return (
    <DocPage>
      <div style={sx('display: flex; flex-wrap: wrap; gap: 48px; align-items: flex-start')}>
        <form onSubmit={(e) => { e.preventDefault(); router.push('/admin/events'); }}
          style={sx('flex: 0 1 480px; min-width: 300px; background: #FFFFFF; border-radius: 24px; padding: 32px; display: flex; flex-direction: column; gap: 16px')}>
          <div style={sx('width: 44px; height: 44px; background: #DEFF4C; display: flex; align-items: center; justify-content: center; font-weight: 600; font-size: 24px')}>C</div>
          <h1 style={sx('margin: 0; font-size: 30px; font-weight: 500; letter-spacing: -0.02em')}>Sign in to CAPTURES ID</h1>
          <span style={{ fontSize: 14, color: '#5A5654' }}>For CAPTURES staff and brand teams. Guests never sign in here.</span>
          <Field label="Work email" value="ploy@captures.co" />
          <span style={{ fontSize: 13, color: '#5A5654' }}>We send a 6-digit code to this email. No passwords.</span>
          <div role="group" aria-label="6-digit code" style={sx('display: flex; gap: 8px')}>
            {code.map((c, i) => (
              <input key={i} ref={(el) => { refs.current[i] = el; }} value={c} inputMode="numeric" maxLength={1} aria-label={`Digit ${i + 1}`}
                onChange={(e) => setDigit(i, e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Backspace' && !code[i] && i > 0) refs.current[i - 1]?.focus(); }}
                style={sx('flex: 1; min-width: 0; width: 100%; height: 48px; border: 1px solid #E4E1DA; border-radius: 12px; background: #FFFFFF; text-align: center; font-size: 20px; font-weight: 600; font-variant-numeric: tabular-nums')} />
            ))}
          </div>
          <button type="submit" style={sx('height: 44px; border-radius: 999px; background: #231F20; color: #FFFFFF; border: 1px solid #231F20; font-size: 14px; font-weight: 500; cursor: pointer')}>Sign in</button>
          <Note icon="lock">Optional for CAPTURES staff: sign in with the company Google account. Two-step check is on for Event Admins.</Note>
        </form>
        <div style={sx('flex: 1 1 480px; min-width: 300px; display: flex; flex-direction: column; gap: 16px')}>
          <Section title="Who lands where" sub="One sign-in, then each person sees only what their role allows (S1).">
            {LANDS.map(([a, b, c]) => <Setting key={a} label={a} sub={b}><Chip kind="ink">{c}</Chip></Setting>)}
          </Section>
          <Section title="Brand teams" sub="Invited by CAPTURES from Team & roles (S1).">
            <Setting label="Sees" sub="Their own event only — never Members (A1) or other brands"><Chip kind="ink">Event scope</Chip></Setting>
            <Setting label="Contact details" sub="Masked unless the role allows them"><Chip kind="muted">Masked</Chip></Setting>
            <Setting label="Every sign-in" sub="Written to the audit log"><Chip kind="muted">Logged</Chip></Setting>
          </Section>
        </div>
      </div>
    </DocPage>
  );
}
