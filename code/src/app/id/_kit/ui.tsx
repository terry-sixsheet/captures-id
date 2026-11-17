'use client';
/**
 * Small pieces shared by the CAPTURES ID platform pages (H2–H11). Built on the guest kit (@/components/guest/ui);
 * styles copied from design/project/H*.dc.html. Private folder (_kit) so Next does not route it.
 */
import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { Btn, CapturesLogo, EB, FIELD, Icon, NikeLogo, OtpBoxes } from '@/components/guest/ui';
import { coverBg, type EventInfo } from '@/data/sample';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';

/** Header with the CAPTURES lockup on the left and "ขั้น N จาก M" on the right (H2, H10). */
export function LogoStepHeader({ step }: { step?: ReactNode }) {
  return (
    <header style={sx('padding: 52px 20px 0; display: flex; justify-content: space-between; align-items: center; gap: 12px')}>
      <CapturesLogo size={30} />
      {step && <span style={sx(EB)}>{step}</span>}
    </header>
  );
}

/** Page title of a step (30–34px). */
export function Title({ children, size = 30 }: { children: ReactNode; size?: number }) {
  return <h1 style={{ margin: 0, fontWeight: 500, fontSize: size }}>{children}</h1>;
}

export function Lead({ children, muted, size = 15 }: { children: ReactNode; muted?: boolean; size?: number }) {
  return <p style={{ margin: 0, fontSize: size, color: muted ? 'var(--muted)' : 'var(--fg-2)' }}>{children}</p>;
}

/** Column that fills the main area; the last child with Actions sticks to the bottom. */
export function StepBody({ children, gap = 14 }: { children: ReactNode; gap?: number }) {
  return <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap }}>{children}</div>;
}

/** Back (secondary, narrow) + main action, as in the design's step footers. */
export function StepActions({ onBack, backLabel, children }: { onBack?: () => void; backLabel?: string; children: ReactNode }) {
  const { t } = useLang();
  return (
    <div style={sx('margin-top: auto; display: flex; gap: 10px; padding-top: 8px')}>
      {onBack && <Btn kind="secondary" onClick={onBack} style={{ width: 'auto', flex: 'none', padding: '0 20px', fontSize: 15 }}>{backLabel ?? t('ย้อนกลับ')}</Btn>}
      <div style={{ flex: 1, display: 'flex' }}>{children}</div>
    </div>
  );
}

/** Label + text input (FIELD look). */
export function TextField({ label, value, onChange, type = 'text', placeholder, inputMode, autoComplete }: {
  label: ReactNode; value: string; onChange: (v: string) => void; type?: string; placeholder?: string; inputMode?: 'tel' | 'numeric' | 'email' | 'text'; autoComplete?: string;
}) {
  return (
    <label style={sx('display: flex; flex-direction: column; gap: 6px')}>
      <span style={sx('font-size: 15px; color: var(--fg-2)')}>{label}</span>
      <input type={type} value={value} placeholder={placeholder} inputMode={inputMode} autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)} style={sx(`${FIELD}; font-variant-numeric: tabular-nums`)} />
    </label>
  );
}

/** 6 SMS-code boxes with a real (invisible) input on top, so typing / pasting works. Any 6 digits pass in the demo. */
export function OtpInput({ code, onChange, error, label }: { code: string; onChange: (v: string) => void; error?: boolean; label?: string }) {
  const { t } = useLang();
  return (
    <label style={{ position: 'relative', display: 'block', cursor: 'text' }}>
      <OtpBoxes code={code} error={error} />
      <input value={code} onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" autoComplete="one-time-code"
        aria-label={label ?? t('รหัส 6 หลัก', '6-digit code')} maxLength={6}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0, border: 0, fontSize: 16 }} />
    </label>
  );
}

/** Pill choice (gender, event questions). selected = ink. */
export function Choice({ children, selected, onClick, check }: { children: ReactNode; selected: boolean; onClick: () => void; check?: boolean }) {
  return (
    <button type="button" aria-pressed={selected} onClick={onClick}
      style={sx(`height: 44px; padding: 0 16px; border-radius: 999px; display: inline-flex; align-items: center; gap: 6px; font-size: 15px; cursor: pointer; ${selected ? 'background: var(--cta-bg); color: var(--cta-fg); border: 1px solid var(--cta-bg)' : 'background: var(--surface); color: var(--fg); border: 1px solid var(--line)'}`)}>
      {check && selected && <Icon name="check" size={14} sw={2.4} />}{children}
    </button>
  );
}

/** On/off switch (52×32), a real button with role=switch. */
export function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)}
      style={sx('width: 60px; height: 44px; padding: 0; border: 0; background: transparent; cursor: pointer; display: inline-flex; align-items: center; justify-content: flex-end; flex: none')}>
      <span style={{ width: 52, height: 32, borderRadius: 999, background: on ? 'var(--prog)' : 'var(--track)', position: 'relative', display: 'inline-block' }}>
        <span style={{ position: 'absolute', top: 4, left: on ? 24 : 4, width: 24, height: 24, borderRadius: 999, background: '#FFFFFF', transition: 'left .15s' }} />
      </span>
    </button>
  );
}

/** A field a brand receives / does not receive (H5 step 1, H7). */
export function GrantRow({ label, sub, yes, first }: { label: ReactNode; sub?: ReactNode; yes: boolean; first?: boolean }) {
  const { t } = useLang();
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: '9px 0', borderTop: first ? undefined : '1px solid var(--line)', fontSize: 15 }}>
      <span style={sx('display: flex; flex-direction: column; min-width: 0')}><span>{label}</span>{sub && <span style={sx('font-size: 13px; color: var(--muted)')}>{sub}</span>}</span>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: yes ? 'var(--fg)' : 'var(--muted)', whiteSpace: 'nowrap' }}>
        <Icon name={yes ? 'check' : 'x'} size={14} sw={2.4} />{yes ? t('ได้รับ') : t('ไม่ได้รับ')}
      </span>
    </div>
  );
}

/** Line with a check or a cross in front (consents, what-gets-deleted lists). */
export function Tick({ ok, children, muted, size = 14, iconSize = 16 }: { ok: boolean; children: ReactNode; muted?: boolean; size?: number; iconSize?: number }) {
  return (
    <span style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: size, color: muted ? 'var(--muted)' : 'var(--fg)' }}>
      <Icon name={ok ? 'check' : 'x'} size={iconSize} sw={2.4} style={{ marginTop: 2 }} />{children}
    </span>
  );
}

/** Small text link with a chevron (แก้ไข ›, จัดการ ›). */
export function MoreLink({ href, children, style }: { href: string; children: ReactNode; style?: CSSProperties }) {
  return (
    <Link href={href} style={sx('font-size: 14px; color: var(--fg-2); min-height: 44px; min-width: 44px; display: inline-flex; align-items: center; gap: 4px', style)}>
      {children}<Icon name="chev" size={14} sw={2.2} />
    </Link>
  );
}

/** Event mark in the event's own look: Nike swoosh, or the event word. */
/** The event's logo from its config: the Nike swoosh, or its word in the accent colour. `color` overrides (e.g. on a light page). */
export function EventMark({ e, size = 26, word, color }: { e: EventInfo; size?: number; word?: string; color?: string }) {
  if (e.look.mark === 'image' && e.look.logo) return <img src={e.look.logo} alt={e.brand} style={{ height: Math.round(size * 1.1), maxWidth: size * 4, objectFit: 'contain', display: 'block', flex: 'none' }} />;
  return e.look.mark === 'nike' ? <NikeLogo size={size} color={color ?? e.look.fg} />
    : <span style={{ fontWeight: 700, fontSize: Math.max(13, Math.round(size * 0.55)), letterSpacing: '0.06em', color: color ?? e.look.accent }}>{word ?? e.look.word}</span>;
}

/** Top band of an event page in its own look (H4, H9). */
export function EventHero({ e, backHref, backLabel, word, children }: { e: EventInfo; backHref: string; backLabel: string; word?: string; children: ReactNode }) {
  return (
    <div style={{ background: coverBg(e), color: '#FFFFFF', padding: '52px 20px 22px', minHeight: 300, display: 'flex', flexDirection: 'column', gap: 12, flex: 'none' }}>
      <div style={sx('display: flex; justify-content: space-between; align-items: center; gap: 12px')}>
        <Link href={backHref} aria-label={backLabel} style={{ width: 44, height: 44, borderRadius: 999, background: 'rgba(255,255,255,0.12)', color: e.look.fg, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="back" size={20} sw={2.2} />
        </Link>
        <EventMark e={e} word={word} />
      </div>
      {children}
    </div>
  );
}

/** Section card with a bold title, as in the design (padding 16px 18px). */
export function Panel({ title, children, gap = 4, pad = '16px 18px', style }: { title?: ReactNode; children: ReactNode; gap?: number; pad?: string; style?: CSSProperties }) {
  return (
    <section style={{ background: 'var(--surface)', borderRadius: 24, padding: pad, display: 'flex', flexDirection: 'column', gap, ...style }}>
      {title && <b style={sx('font-size: 17px; font-weight: 600')}>{title}</b>}
      {children}
    </section>
  );
}

/** Quiet confirmation line shown after a mock action (copy request sent, download started…). */
export function Done({ children }: { children: ReactNode }) {
  return (
    <div role="status" style={sx('display: flex; gap: 8px; align-items: center; font-size: 14px; color: var(--ok-fg); background: var(--ok-bg); border-radius: 16px; padding: 10px 14px')}>
      <Icon name="check" size={16} sw={2.4} /><span>{children}</span>
    </div>
  );
}
