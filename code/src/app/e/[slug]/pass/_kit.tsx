'use client';
/** Small shared pieces for the guest event screens P1–P9 (not a route). */
import { useParams } from 'next/navigation';
import type { ReactNode } from 'react';
import { EVENT, H1, OtpBoxes } from '@/components/guest/ui';
import { sx } from '@/lib/sx';
import type { EventInfo } from '@/data/sample';
import { EventMark } from '../../../id/_kit/ui';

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

/** Header of an event tab (Missions, Captures booth, Profile — Krit, 22 Nov 2026): the title on the left and the event's logo on the right, in one row; `sub` goes underneath. */
export function TabHeader({ e, title, sub }: { e: EventInfo; title: ReactNode; sub?: ReactNode }) {
  return (
    <header style={sx('padding: 52px 20px 0; display: flex; flex-direction: column; gap: 8px')}>
      <div style={sx('display: flex; justify-content: space-between; align-items: center; gap: 12px')}>
        <h1 style={sx(`${H1}; font-size: 20px; line-height: 1.2`)}>{title}</h1>
        <span role="img" aria-label={e.name} title={e.name} style={{ display: 'inline-flex', alignItems: 'center', flex: 'none' }}><EventMark e={e} size={26} color="var(--fg)" /></span>
      </div>
      {sub}
    </header>
  );
}
