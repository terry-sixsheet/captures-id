'use client';
/** Small shared pieces for the guest event screens P1–P9 (not a route). */
import { useParams } from 'next/navigation';
import type { ReactNode } from 'react';
import { EVENT, OtpBoxes } from '@/components/guest/ui';
import { sx } from '@/lib/sx';

/** The event slug from the URL (falls back to the sample event). */
export function useSlug() {
  const p = useParams<{ slug: string }>();
  return p?.slug ?? EVENT;
}

/** On/off switch — 48×28 look inside a 44px-high touch target. */
export function Switch({ on, onChange, label, disabled }: { on: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} onClick={() => onChange(!on)}
      style={sx('height: 44px; min-width: 48px; padding: 0; border: 0; background: transparent; display: inline-flex; align-items: center; cursor: pointer; flex: none; margin-top: -6px', { opacity: disabled ? 0.45 : 1 })}>
      <span style={{ width: 48, height: 28, borderRadius: 14, position: 'relative', display: 'block', background: on ? 'var(--prog)' : 'var(--track)' }}>
        <span style={{ position: 'absolute', top: 3, width: 22, height: 22, borderRadius: '50%', left: on ? 23 : 3, background: on ? 'var(--on-prog)' : 'var(--fg)', transition: 'left .15s' }} />
      </span>
    </button>
  );
}

/** 6-digit SMS code: the OtpBoxes look with a real (transparent) input on top so typing and paste work. */
export function OtpField({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  return (
    <label style={{ position: 'relative', display: 'block' }}>
      <span style={sx('position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0)')}>{label}</span>
      <OtpBoxes code={value} />
      <input inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 6))}
        style={sx('position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; font-size: 16px; cursor: text')} />
    </label>
  );
}

/** Small pill tag at the top of a register step (CAPTURES or Nike). */
export function StepTag({ children }: { children: ReactNode }) {
  return <span style={sx('display: inline-flex; align-self: flex-start; align-items: center; gap: 8px; min-height: 30px; padding: 0 12px 0 4px; border-radius: 999px; background: var(--surface); font-size: 13px; font-weight: 500')}>{children}</span>;
}
