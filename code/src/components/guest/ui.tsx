'use client';
/**
 * Guest building blocks — CAPTURES soft UI. Ported from design/tools/lib.py so screens match the design files
 * (design/project/*.dc.html, previews in design/previews/A · Frontend — customer). Use these before writing new styles.
 */
import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { ICONS } from '@/lib/icons';
import { QR_PATH } from '@/lib/qr';
import { sx } from '@/lib/sx';
import { useLang } from '@/lib/i18n';

export const EVENT = 'nike-move-bkk';
export const ev = (path = '', slug = EVENT) => `/e/${slug}${path}`;

export const EB = 'font-size: 14px; color: var(--muted); font-weight: 500';
export const H1 = 'margin: 0; font-weight: 500';
export const MONO = 'font-variant-numeric: tabular-nums';
export const FIELD = 'height: 52px; padding: 0 14px; background: var(--field); color: var(--fg); border: 1px solid var(--line-2); border-radius: 16px; font-size: 18px; width: 100%';

export function Icon({ name, size = 20, sw = 2, color, style }: { name: string; size?: number; sw?: number; color?: string; style?: CSSProperties }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true" style={{ flex: 'none', color, ...style }} dangerouslySetInnerHTML={{ __html: ICONS[name] ?? '' }} />
  );
}

export function Dot({ color = 'var(--lime)', size = 8 }: { color?: string; size?: number }) {
  return <span aria-hidden="true" style={{ width: size, height: size, borderRadius: 999, background: color, flex: 'none', display: 'inline-block' }} />;
}

/** Key-word highlight: a lime band behind ink text. */
export function Hl({ children }: { children: ReactNode }) {
  return <span style={sx('background: var(--hl-bg); color: var(--hl-fg); padding: 0 6px; margin: 0 -2px; border-radius: 8px; -webkit-box-decoration-break: clone; box-decoration-break: clone')}>{children}</span>;
}

const STATE_DOT: Record<string, string> = { ok: 'var(--ok-fg)', warn: 'var(--warn-fg)', bad: 'var(--bad-fg)', info: 'var(--fg-2)' };
/** Pill tag. accent = selected (lime); ok / warn / bad / info = dot + word. */
export function Chip({ children, kind = 'line', icon }: { children: ReactNode; kind?: 'line' | 'accent' | 'ok' | 'warn' | 'bad' | 'info'; icon?: string }) {
  const st = kind === 'accent' ? 'background: var(--lime); color: var(--fg); border: 1px solid var(--lime)' : 'background: var(--surface); color: var(--fg-2); border: 1px solid var(--line)';
  return (
    <span style={sx(`display: inline-flex; align-items: center; gap: 8px; height: 32px; padding: 0 14px; border-radius: 999px; ${st}; font-size: 14px; font-weight: 500; white-space: nowrap`)}>
      {STATE_DOT[kind] ? <Dot color={STATE_DOT[kind]} /> : icon ? <Icon name={icon} size={14} sw={2.4} /> : null}
      {children}
    </span>
  );
}

export function Card({ children, gap = 10, pad = '20px', style, className }: { children: ReactNode; gap?: number; pad?: string; style?: CSSProperties; className?: string }) {
  return <section className={className} style={{ background: 'var(--surface)', borderRadius: 24, padding: pad, display: 'flex', flexDirection: 'column', gap, ...style }}>{children}</section>;
}

export function Note({ icon = 'info', children, color = 'var(--muted)', size = 14 }: { icon?: string; children: ReactNode; color?: string; size?: number }) {
  return <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: size, lineHeight: 1.5, color }}><Icon name={icon} size={18} /><span>{children}</span></div>;
}

/** Pill button. Pass href for a link, onClick for an action. */
export function Btn({ children, href, onClick, kind = 'primary', icon, style, disabled }: {
  children: ReactNode; href?: string; onClick?: () => void; kind?: 'primary' | 'secondary'; icon?: string; style?: CSSProperties; disabled?: boolean;
}) {
  const st = kind === 'primary' ? 'background: var(--cta-bg); color: var(--cta-fg); border: 1px solid var(--cta-bg)' : 'background: transparent; color: var(--fg); border: 1px solid var(--line)';
  const s = sx(`min-height: 56px; padding: 0 24px; ${st}; border-radius: 999px; font-size: 17px; font-weight: 500; display: flex; align-items: center; justify-content: center; gap: 8px; text-decoration: none; text-align: center; cursor: pointer; width: 100%`, { opacity: disabled ? 0.45 : 1, ...style });
  const inner = <>{icon && <Icon name={icon} size={18} sw={2.2} />}{children}</>;
  return href && !disabled ? <Link href={href} style={s}>{inner}</Link> : <button type="button" onClick={onClick} disabled={disabled} style={s}>{inner}</button>;
}

/** Prototype-only control (simulate the booth, a staff action…): dashed, visibly not product UI. */
export function Sim({ children, href, onClick }: { children: ReactNode; href?: string; onClick?: () => void }) {
  const { t } = useLang();
  const s = sx('min-height: 48px; padding: 8px 16px; border: 1px dashed var(--fg-2); color: var(--fg-2); border-radius: 999px; display: flex; align-items: center; justify-content: center; gap: 8px; font-weight: 500; font-size: 14px; text-decoration: none; background: transparent; cursor: pointer; width: 100%');
  const inner = <><span style={{ fontWeight: 600, color: 'var(--fg)' }}>{t('จำลอง', 'Demo')}</span>{children}</>;
  return href ? <Link href={href} style={s}>{inner}</Link> : <button type="button" onClick={onClick} style={s}>{inner}</button>;
}

export function Actions({ children, gap = 10 }: { children: ReactNode; gap?: number }) {
  return <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap }}>{children}</div>;
}

export function Segs({ done, total = 5, current }: { done: number; total?: number; current?: number }) {
  return (
    <div style={{ display: 'flex', gap: 4 }}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} style={{ flex: 1, height: 6, borderRadius: 999, background: i < done ? 'var(--prog)' : current === i ? 'var(--lime)' : 'var(--track)' }} />
      ))}
    </div>
  );
}

export function QR({ size = 196, label = 'QR', pad = 0 }: { size?: number; label?: string; pad?: number }) {
  return (
    <span style={{ background: '#FFFFFF', padding: pad, display: 'inline-flex', flex: 'none', borderRadius: 12 }}>
      <svg viewBox="0 0 33 33" width={size} height={size} shapeRendering="crispEdges" role="img" aria-label={label}><path fill="#231F20" d={QR_PATH} /></svg>
    </span>
  );
}

/** Photo / media placeholder tile. */
export function Media({ label, alt, ratio = '1', style }: { label: string; alt?: boolean; ratio?: string; style?: CSSProperties }) {
  return (
    <span style={{ aspectRatio: ratio, background: alt ? 'var(--media-2)' : 'var(--media)', borderRadius: 14, display: 'flex', alignItems: 'flex-end', padding: 6, ...style }}>
      <span style={{ fontSize: 14, fontWeight: 500, background: 'var(--tag-bg)', color: 'var(--tag-fg)', padding: '0 8px', borderRadius: 999 }}>{label}</span>
    </span>
  );
}

export function SuccessIcon({ name = 'check', size = 64 }: { name?: string; size?: number }) {
  return <span style={{ width: size, height: size, borderRadius: 999, background: 'var(--lime)', color: 'var(--fg)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name={name} size={size / 2} sw={2.6} /></span>;
}

const SWOOSH = 'M24 7.8L6.4 15.3c-1.5.6-2.7.9-3.7.9-1.1 0-1.9-.4-2.4-1.2-.7-1-.4-2.6.7-4.3.6-1 1.4-1.9 2.2-2.8-.2.3-1.4 2.3-.1 3.3.3.2.6.3 1 .3.4 0 .8-.1 1.3-.2L24 7.8z';
/** Nike swoosh in the current text colour. Placeholder — use the official asset from the brand team. */
export function NikeLogo({ size = 32, color = 'var(--fg)' }: { size?: number; color?: string }) {
  const h = Math.max(14, Math.round(size * 0.55));
  return <svg role="img" aria-label="Nike" viewBox="0 6.6 24 10" height={h} width={Math.round(h * 2.4)} style={{ flex: 'none', color }}><path fill="currentColor" d={SWOOSH} /></svg>;
}

export function CapturesMark({ size = 20, color = '#DEFF4C' }: { size?: number; color?: string }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ flex: 'none' }}><g stroke={color} strokeWidth={3.4} strokeLinecap="round"><path d="M12 2.5v19M2.5 12h19M5.3 5.3l13.4 13.4M18.7 5.3L5.3 18.7" /></g></svg>;
}

export function CapturesLogo({ size = 32 }: { size?: number }) {
  return (
    <span role="img" aria-label="CAPTURES" style={{ display: 'inline-flex', alignItems: 'center', gap: size / 4, height: size, padding: `0 ${Math.round(size / 3)}px`, borderRadius: Math.round(size / 3), background: '#231F20', color: '#DEFF4C', flex: 'none' }}>
      <CapturesMark size={Math.round(size * 0.6)} />
      <span style={{ fontFamily: 'var(--font-head)', fontWeight: 600, fontSize: Math.round(size * 0.5), lineHeight: 1 }}>CAPTURES</span>
    </span>
  );
}

/** ไทย | EN switch. inline = for a header; default = floating pill in the status-bar area. */
export function LangSwitch({ inline }: { inline?: boolean }) {
  const { lang, setLang } = useLang();
  const btn = (l: 'th' | 'en', label: string) => (
    <button type="button" onClick={() => setLang(l)} aria-pressed={lang === l}
      style={sx(`height: 44px; min-width: 48px; padding: 0 12px; border: 0; cursor: pointer; font-size: 13px; font-weight: 600; ${lang === l ? 'background: var(--fg); color: var(--bg)' : 'background: transparent; color: var(--muted)'}`)}>{label}</button>
  );
  return (
    <div role="group" aria-label="ภาษา / Language" style={inline ? sx('display: inline-flex; border: 1px solid var(--line-2); border-radius: 999px; overflow: hidden; background: var(--surface)')
      : sx('position: absolute; top: 4px; right: 16px; z-index: 20; display: inline-flex; border: 1px solid var(--line); border-radius: 999px; overflow: hidden; background: var(--surface)')}>
      {btn('th', 'ไทย')}{btn('en', 'EN')}
    </div>
  );
}

/** A guest screen: phone-width column; brand = Nike theme. No language pill here any more: ไทย | EN is only on My CAPTURES ID (13 Nov 2026); noLang is kept so old calls still compile. */
export function Phone({ children, brand, style }: { children: ReactNode; brand?: boolean; noLang?: boolean; style?: CSSProperties }) {
  return (
    <div className="desk-bg">
      <div className={'phone' + (brand ? ' nike' : '')} style={style}>
        {children}
      </div>
    </div>
  );
}

export function BackHeader({ href, eyebrow, right, label }: { href: string; eyebrow: ReactNode; right?: ReactNode; label?: string }) {
  const { t } = useLang();
  return (
    <header style={sx('padding: 52px 20px 0; display: flex; justify-content: space-between; align-items: center; gap: 12px')}>
      <Link href={href} aria-label={label ?? t('ย้อนกลับ', 'Back')} style={sx('width: 44px; height: 44px; border: 1px solid var(--line); background: var(--surface); border-radius: 999px; display: inline-flex; align-items: center; justify-content: center; color: var(--fg); flex: none')}>
        <Icon name="back" size={20} sw={2.2} />
      </Link>
      <span style={sx(`${EB}; text-align: center`)}>{eyebrow}</span>
      {right ?? <span style={{ width: 44 }} />}
    </header>
  );
}

/** Header of the 4 event tabs: event name + swoosh, big title, optional right element. */
export function TabHeader({ title, right, eventName = 'Nike Move Bangkok' }: { title: ReactNode; right?: ReactNode; eventName?: string }) {
  return (
    <header style={sx('padding: 52px 20px 0; display: flex; flex-direction: column; gap: 14px')}>
      <div style={sx('display: flex; justify-content: space-between; align-items: flex-end; gap: 12px')}>
        <div style={sx('display: flex; flex-direction: column; gap: 2px')}>
          <span style={sx(`${EB}; display: inline-flex; align-items: center; gap: 8px`)}><NikeLogo size={22} />{eventName}</span>
          <h1 style={sx(`${H1}; font-size: 28px`)}>{title}</h1>
        </div>
        {right}
      </div>
    </header>
  );
}

/** Bottom menu inside an event: บัตร · Quest · Captures booth · โปรไฟล์ (no Quest map in the MVP: src/lib/phase.ts). */
/** The event's bottom menu. Mission (Play missions, 18 Nov 2026) took the place of the phase 2 Quest tab; the journey map is linked from it in phase 2. */
export function TabBar({ active, slug = EVENT }: { active: 'pass' | 'missions' | 'quests' | 'captures' | 'profile'; slug?: string }) {
  const { t } = useLang();
  const items: [string, string, string, string, number][] = [
    ['pass', t('บัตร', 'Pass'), 'pass', '/pass', 1], ['missions', t('ภารกิจ', 'Missions'), 'flag', '/missions', 1],
    ['captures', 'Captures booth', 'spark', '/captures', 1.4], ['profile', t('โปรไฟล์', 'Profile'), 'users', '/profile', 1],
  ];
  return (
    <nav className="tabbar" aria-label={t('เมนูงาน', 'Event menu')} style={sx('height: 72px; flex: none; border-top: 1px solid var(--line); display: flex; background: var(--surface)')}>
      {items.map(([key, label, icon, path, grow]) => {
        const act = key === active;
        return (
          <Link key={key} href={ev(path, slug)} aria-current={act ? 'page' : undefined}
            style={{ flex: `${grow} 1 0`, minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2, textDecoration: 'none', color: act ? 'var(--fg)' : 'var(--muted)', fontSize: 13, fontWeight: act ? 600 : 500, whiteSpace: 'nowrap' }}>
            <Icon name={icon} size={22} />{label}{act ? <Dot size={6} /> : <span style={{ height: 6 }} />}
          </Link>
        );
      })}
    </nav>
  );
}

/** Bottom menu of the CAPTURES ID platform pages (outside an event). */
export function HubTabBar({ active }: { active: 'hub' | 'me' }) {
  const { t } = useLang();
  const items: [string, string, string, string][] = [['hub', t('งานทั้งหมด', 'Events'), 'map', '/id'], ['me', t('CAPTURES ID ของฉัน', 'My CAPTURES ID'), 'users', '/id/me']];
  return (
    <nav className="tabbar" aria-label="CAPTURES ID" style={sx('height: 72px; flex: none; border-top: 1px solid var(--line); display: flex; background: var(--surface)')}>
      {items.map(([key, label, icon, href]) => {
        const act = key === active;
        return (
          <Link key={key} href={href} aria-current={act ? 'page' : undefined}
            style={{ flex: '1 1 0', minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2, textDecoration: 'none', color: act ? 'var(--fg)' : 'var(--muted)', fontSize: 13, fontWeight: act ? 600 : 500, whiteSpace: 'nowrap' }}>
            <Icon name={icon} size={22} />{label}{act ? <Dot size={6} /> : <span style={{ height: 6 }} />}
          </Link>
        );
      })}
    </nav>
  );
}

/** Main area of a guest screen. */
export function Main({ children, pad = '14px 20px 20px', gap = 12, style }: { children: ReactNode; pad?: string; gap?: number; style?: CSSProperties }) {
  return <main style={{ flex: 1, padding: pad, display: 'flex', flexDirection: 'column', gap, ...style }}>{children}</main>;
}

/** Row of label / value with a hairline. */
export function Row({ k, v, first }: { k: ReactNode; v: ReactNode; first?: boolean }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '8px 0', borderTop: first ? undefined : '1px solid var(--line)', fontSize: 15 }}>
      <span style={{ color: 'var(--muted)' }}>{k}</span><b style={{ fontWeight: 600, textAlign: 'right' }}>{v}</b>
    </div>
  );
}

/** Checkbox consent row. */
export function ConsentRow({ text, sub, required, checked, onChange }: { text: ReactNode; sub: ReactNode; required?: boolean; checked: boolean; onChange: (v: boolean) => void }) {
  const { t } = useLang();
  return (
    <label style={sx('display: flex; gap: 12px; align-items: flex-start; font-size: 15px; cursor: pointer; background: var(--surface); border-radius: 24px; padding: 16px')}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} style={sx('width: 22px; height: 22px; margin: 2px 0 0; accent-color: var(--prog); flex: none')} />
      <span style={sx('display: flex; flex-direction: column; gap: 2px')}>
        <b>{text}</b><span style={sx('font-size: 13px; color: var(--muted)')}>{sub}</span>
        <span style={{ fontSize: 12, fontWeight: 700, color: required ? 'var(--fg)' : 'var(--muted)' }}>{required ? t('จำเป็น', 'Required') : t('ไม่บังคับ', 'Optional')}</span>
      </span>
    </label>
  );
}

/** 6 boxes for an SMS code. */
export function OtpBoxes({ code, error }: { code: string; error?: boolean }) {
  return (
    <div style={{ display: 'flex', gap: 8 }}>
      {Array.from({ length: 6 }, (_, i) => (
        <span key={i} style={{ flex: 1, height: 56, borderRadius: 16, background: 'var(--surface)', boxSizing: 'border-box', border: i === code.length ? `2px solid ${error ? 'var(--bad-fg)' : 'var(--fg)'}` : '1px solid var(--line)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
          {code[i] ?? ''}
        </span>
      ))}
    </div>
  );
}
