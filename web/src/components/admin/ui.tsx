'use client';
/**
 * Admin building blocks — CAPTURES soft UI, ported from the admin kit in design/tools/stages.py (+ admin_soft.py).
 * Design reference: design/project/<code>-*.dc.html and design/previews/B · Backend — admin/*.png.
 */
import Link from 'next/link';
import { useState, type CSSProperties, type ReactNode } from 'react';
import { sx } from '@/lib/sx';
import { Icon, QR } from '@/components/guest/ui';

export const INK = '#231F20', BG = '#F5F4EF', LINE = '#E4E1DA', BORDER = '#E4E1DA', MUTED = '#5A5654', MUTED2 = '#77726F', VOLT = '#DEFF4C', VTINT = '#F2F8D9', VTEXT = '#2F6B4F', G3 = '#F5F4EF';
export const MONO = 'font-variant-numeric: tabular-nums';
export const CAPS = 'font-size: 12px; font-weight: 600; color: #5A5654';
export const SLUG = 'nike-move-bkk';
export const ae = (path = '', slug = SLUG) => `/admin/e/${slug}${path}`;

// ------------------------------------------------------------------ navigation
const NAV: [string, string, string][] = [
  ['Overview', ae(), ''], ['Registration', ae('/registration'), '2,418'], ['Journey', ae('/journey'), '8'], ['Booths & Media', ae('/booths'), '4'],
  ['Points & coupons', ae('/points'), '4'], ['Participants', ae('/participants'), ''], ['Reports', ae('/reports'), ''], ['Event settings', ae('/settings'), ''],
];
const SETTINGS_NAV: [string, string][] = [['Team & roles', '/admin/settings/team'], ['Consent & privacy', '/admin/settings/consent'], ['Integrations & API', '/admin/settings/integrations']];
export const STAGE_TABS: [string, string, string][] = [
  ['01', 'Attract', ae('/journey/attract')], ['02', 'Register', ae('/registration')], ['03', 'Play', ae('/journey/play')], ['04', 'Capture', ae('/journey/capture')],
  ['05', 'AI', ae('/journey/ai')], ['06', 'Live Gallery', ae('/booths/live-gallery')], ['07', 'Game', ae('/journey/game')], ['08', 'Profile', ae('/journey/profile')],
];

function Rail({ current }: { current: string }) {
  const item = (href: string, label: string, icon: string) => {
    const cur = current === label;
    return (
      <Link key={label} href={href} aria-label={label} aria-current={cur ? 'page' : undefined}
        style={{ width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 14, background: cur ? VTINT : 'transparent', color: cur ? INK : MUTED }}>
        <Icon name={icon} size={20} />
      </Link>
    );
  };
  return (
    <nav aria-label="Organization" style={sx('width: 64px; flex: none; background: #FFFFFF; border-right: 1px solid #E4E1DA; display: flex; flex-direction: column; align-items: center; padding: 12px 0; gap: 4px; align-self: stretch; position: sticky; top: 0; height: 100vh')}>
      <Link href="/admin/events" aria-label="CAPTURES ID home" style={sx('width: 40px; height: 40px; background: #231F20; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-weight: 600; font-size: 20px; color: #DEFF4C; text-decoration: none; margin-bottom: 12px')}>C</Link>
      {item('/admin/events', 'Events', 'cal')}{item('/admin/booths', 'Booths', 'booth')}{item('/admin/members', 'Members', 'users')}{item('/admin/settings/team', 'Settings', 'gear')}
      <Link href="/admin/sign-in" aria-label="Account: Krit C. (sign-in page)" style={sx('margin-top: auto; width: 36px; height: 36px; border-radius: 50%; background: #231F20; color: #FFFFFF; display: flex; align-items: center; justify-content: center; font-weight: 600; font-size: 13px; text-decoration: none')}>KC</Link>
    </nav>
  );
}

function EventSidebar({ current }: { current: string }) {
  return (
    <nav className="admin-side" aria-label="Event workspace" style={sx('width: 240px; flex: 0 0 240px; background: #FFFFFF; border-right: 1px solid #E4E1DA; display: flex; flex-direction: column; align-self: stretch')}>
      <div style={sx('padding: 20px 16px 16px; border-bottom: 1px solid #E4E1DA; display: flex; flex-direction: column; gap: 8px')}>
        <Link href="/admin/events" style={sx('font-size: 12px; color: #5A5654; text-decoration: none')}>← All events</Link>
        <div style={sx('font-weight: 600; font-size: 15px')}>Nike Move Bangkok</div>
        <div style={sx('display: flex; align-items: center; gap: 8px')}>
          <span style={sx('display: inline-flex; align-items: center; gap: 6px; height: 22px; padding: 0 8px; background: #DEFF4C; border-radius: 999px; font-size: 12px; font-weight: 600')}><span style={sx('width: 6px; height: 6px; background: #231F20; border-radius: 50%')} />Live</span>
          <span style={sx('font-size: 12px; color: #5A5654')}>Sat 24 Oct 2026 · Siam Square</span>
        </div>
        <Link href="/e/nike-move-bkk" style={sx('margin-top: 6px; height: 36px; border: 1px solid #231F20; border-radius: 999px; display: inline-flex; align-items: center; justify-content: center; gap: 8px; font-size: 13px; font-weight: 600; text-decoration: none; color: #231F20')}>View participant experience <Icon name="ext" size={14} /></Link>
      </div>
      <div style={sx('padding: 8px; display: flex; flex-direction: column; gap: 2px; font-size: 14px')}>
        {NAV.map(([label, href, count]) => {
          const cur = label === current;
          return (
            <Link key={label} href={href} aria-current={cur ? 'page' : undefined}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 40, padding: '0 12px', textDecoration: 'none', borderRadius: 12, background: cur ? INK : 'transparent', color: cur ? '#FFFFFF' : INK, fontWeight: cur ? 600 : 400 }}>
              {label}{count && <span style={{ fontSize: 12, color: cur ? '#E4E1DA' : MUTED, fontVariantNumeric: 'tabular-nums' }}>{count}</span>}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

function SettingsSidebar({ current }: { current: string }) {
  return (
    <nav className="admin-side" aria-label="Settings" style={sx('width: 240px; flex: 0 0 240px; background: #FFFFFF; border-right: 1px solid #E4E1DA; padding: 20px 8px; display: flex; flex-direction: column; gap: 2px; align-self: stretch')}>
      <span style={sx('padding: 0 12px 10px; font-weight: 600; font-size: 15px')}>Settings</span>
      {SETTINGS_NAV.map(([label, href]) => (
        <Link key={label} href={href} style={{ height: 40, display: 'flex', alignItems: 'center', padding: '0 12px', borderRadius: 12, textDecoration: 'none', background: label === current ? INK : 'transparent', color: label === current ? '#FFFFFF' : INK }}>{label}</Link>
      ))}
    </nav>
  );
}

export type Crumb = string | [string, string];

/**
 * One admin page. nav: 'event' (event sidebar) · 'settings' · 'org' (rail only).
 * tabs: true = the 8 stage tabs (pass the current stage code in stage). subtabs: [label, href][] with current href.
 */
export function AdminShell({ title, crumbs, nav = 'event', current = '', rail = 'Events', right, stage, subtabs, currentTab, children, aside }: {
  title?: string; crumbs: Crumb[]; nav?: 'event' | 'settings' | 'org'; current?: string; rail?: string; right?: ReactNode; stage?: string;
  subtabs?: [string, string][]; currentTab?: string; children: ReactNode; aside?: ReactNode;
}) {
  return (
    <div className="admin">
      <Rail current={nav === 'settings' ? 'Settings' : rail} />
      {nav === 'event' && <EventSidebar current={current} />}
      {nav === 'settings' && <SettingsSidebar current={current} />}
      <main style={sx('flex: 999 1 560px; min-width: 0; display: flex; flex-direction: column')}>
        <header style={sx('background: #FFFFFF; border-bottom: 1px solid #E4E1DA; display: flex; flex-direction: column')}>
          <div style={sx('min-height: 56px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; padding: 8px 32px; gap: 12px')}>
            <nav aria-label="Breadcrumb" style={sx('display: flex; align-items: center; gap: 8px; font-size: 13px; color: #5A5654; flex-wrap: wrap')}>
              {nav === 'event' && <><Link href="/admin/events" style={{ color: MUTED, textDecoration: 'none' }}>Events</Link><span>/</span><Link href={ae()} style={{ color: MUTED, textDecoration: 'none' }}>Nike Move Bangkok</Link><span>/</span></>}
              {crumbs.map((c, i) => (
                <span key={i} style={{ display: 'contents' }}>
                  {i > 0 && <span>/</span>}
                  {Array.isArray(c) ? <Link href={c[1]} style={{ color: MUTED, textDecoration: 'none' }}>{c[0]}</Link> : <span style={{ color: INK, fontWeight: 600 }}>{c}</span>}
                </span>
              ))}
            </nav>
            <div style={sx('display: flex; align-items: center; gap: 8px; font-size: 13px')}>{right}</div>
          </div>
          {stage && (
            <div role="tablist" aria-label="Stages" style={sx('display: flex; gap: 22px; padding: 0 32px; font-size: 14px; font-weight: 600; overflow-x: auto')}>
              <Link href={ae('/journey')} style={sx('padding: 10px 0 12px; border-bottom: 2px solid transparent; text-decoration: none; color: #5A5654; white-space: nowrap')}>All stages</Link>
              {STAGE_TABS.map(([c, l, href]) => (
                <Link key={c} href={href} role="tab" aria-selected={c === stage}
                  style={{ padding: '10px 0 12px', borderBottom: `2px solid ${c === stage ? INK : 'transparent'}`, textDecoration: 'none', color: c === stage ? INK : MUTED, whiteSpace: 'nowrap' }}>
                  <span style={{ fontSize: 12, marginRight: 4, fontVariantNumeric: 'tabular-nums' }}>{c}</span>{l}
                </Link>
              ))}
            </div>
          )}
          {subtabs && (
            <div role="tablist" aria-label="Sections" style={sx('display: flex; gap: 24px; padding: 0 32px; font-size: 14px; font-weight: 600; overflow-x: auto')}>
              {subtabs.map(([l, href]) => (
                <Link key={href} href={href} role="tab" aria-selected={href === currentTab}
                  style={{ padding: '10px 0 12px', borderBottom: `2px solid ${href === currentTab ? INK : 'transparent'}`, textDecoration: 'none', color: href === currentTab ? INK : MUTED, whiteSpace: 'nowrap' }}>{l}</Link>
              ))}
            </div>
          )}
        </header>
        <div style={sx('padding: 24px 32px 48px; display: flex; flex-wrap: wrap; gap: 24px; align-items: flex-start; max-width: 1280px; width: 100%')}>
          <div style={sx('flex: 1 1 560px; min-width: 0; display: flex; flex-direction: column; gap: 16px')}>
            {title && <span style={{ display: 'none' }}>{title}</span>}
            {children}
          </div>
          {aside && <aside style={sx('flex: 0 1 360px; min-width: 300px; display: flex; flex-direction: column; gap: 16px')}>{aside}</aside>}
        </div>
      </main>
    </div>
  );
}

/** A full-width document page (Main, IA, E5): no sidebar. */
export function DocPage({ children }: { children: ReactNode }) {
  return <div style={sx('min-height: 100vh; background: #F5F4EF; padding: 56px 64px; display: flex; flex-direction: column; gap: 36px')}>{children}</div>;
}

// ------------------------------------------------------------------ atoms
export function Btn({ children, kind = 'secondary', href, onClick, icon, style }: { children: ReactNode; kind?: 'primary' | 'secondary' | 'volt'; href?: string; onClick?: () => void; icon?: string; style?: CSSProperties }) {
  const st = kind === 'secondary' ? `background: #FFFFFF; color: ${INK}; border: 1px solid ${BORDER}` : `background: ${INK}; color: #FFFFFF; border: 1px solid ${INK}`;
  const s = sx(`height: 40px; padding: 0 16px; ${st}; border-radius: 999px; font-weight: 500; font-size: 14px; display: inline-flex; align-items: center; justify-content: center; gap: 6px; white-space: nowrap; text-decoration: none; cursor: pointer`, style);
  const inner = <>{icon && <Icon name={icon} size={14} />}{children}</>;
  return href ? <Link href={href} style={s}>{inner}</Link> : <button type="button" onClick={onClick} style={s}>{inner}</button>;
}

const DOTS: Record<string, string> = { ok: '#2F6B4F', warn: '#8A5A17', blue: '#5A5654' };
/** Pill tag. ok / warn / blue = dot + word. */
export function Chip({ children, kind = 'line' }: { children: ReactNode; kind?: 'line' | 'muted' | 'volt' | 'ink' | 'ok' | 'warn' | 'blue' }) {
  const st: Record<string, string> = { line: `background: #FFFFFF; border: 1px solid ${LINE}; color: ${INK}`, muted: `background: ${BG}; color: ${MUTED}`, volt: `background: ${VTINT}; color: ${INK}`, ink: `background: ${INK}; color: #FFFFFF` };
  return (
    <span style={sx(`display: inline-flex; align-items: center; gap: 6px; height: 26px; padding: 0 10px; border-radius: 999px; ${st[kind] ?? st.line}; font-size: 12px; font-weight: 500; white-space: nowrap`)}>
      {DOTS[kind] && <span style={{ width: 7, height: 7, borderRadius: 999, background: DOTS[kind], flex: 'none' }} />}{children}
    </span>
  );
}

export function Caps({ children }: { children: ReactNode }) { return <span style={sx(CAPS)}>{children}</span>; }

export function Field({ label, value, mono, hint, wide = true, onChange }: { label: string; value: string; mono?: boolean; hint?: string; wide?: boolean; onChange?: (v: string) => void }) {
  const [v, setV] = useState(value);
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 4, ...(wide ? { flex: 1, minWidth: 0 } : {}) }}>
      {label && <span style={{ fontSize: 12, color: MUTED }}>{label}</span>}
      <input type="text" value={v} onChange={(e) => { setV(e.target.value); onChange?.(e.target.value); }}
        style={sx(`height: 42px; padding: 0 12px; border: 1px solid ${BORDER}; border-radius: 14px; background: ${BG}; font-size: 13px; min-width: 0${mono ? '; font-variant-numeric: tabular-nums' : ''}`)} />
      {hint && <span style={{ fontSize: 12, color: MUTED }}>{hint}</span>}
    </label>
  );
}

export function Select({ label, value, options, hint }: { label: string; value: string; options?: string[]; hint?: string }) {
  const [v, setV] = useState(value);
  const opts = options && options.length ? options : [value];
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1, minWidth: 0 }}>
      {label && <span style={{ fontSize: 12, color: MUTED }}>{label}</span>}
      <select value={v} onChange={(e) => setV(e.target.value)} style={sx(`height: 42px; padding: 0 12px; border: 1px solid ${BORDER}; border-radius: 14px; background: ${BG}; font-size: 13px; min-width: 0`)}>
        {opts.map((o) => <option key={o}>{o}</option>)}
      </select>
      {hint && <span style={{ fontSize: 12, color: MUTED }}>{hint}</span>}
    </label>
  );
}

/** Interactive switch. Controlled (on + onChange) or uncontrolled (initial). */
export function Toggle({ on, initial = true, onChange, label }: { on?: boolean; initial?: boolean; onChange?: (v: boolean) => void; label?: string }) {
  const [inner, setInner] = useState(initial);
  const val = on ?? inner;
  return (
    <button type="button" role="switch" aria-checked={val} aria-label={label} onClick={() => { const n = !val; setInner(n); onChange?.(n); }}
      style={{ width: 44, height: 26, background: val ? INK : BORDER, border: 0, borderRadius: 999, padding: 0, position: 'relative', cursor: 'pointer', flex: 'none' }}>
      <span style={{ position: 'absolute', top: 3, [val ? 'right' : 'left']: 3, width: 20, height: 20, borderRadius: 999, background: val ? VOLT : '#FFFFFF' }} />
    </button>
  );
}

export function ToggleRow({ label, sub, initial = true, on, onChange }: { label: string; sub?: string; initial?: boolean; on?: boolean; onChange?: (v: boolean) => void }) {
  return (
    <div style={sx(`display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 10px 0; border-top: 1px solid ${LINE}`)}>
      <span style={sx('display: flex; flex-direction: column; gap: 2px; min-width: 0')}><span style={sx('font-size: 14px; font-weight: 600')}>{label}</span>{sub && <span style={{ fontSize: 12, color: MUTED }}>{sub}</span>}</span>
      <Toggle initial={initial} on={on} onChange={onChange} label={label} />
    </div>
  );
}

export function Setting({ label, sub, children }: { label: ReactNode; sub?: ReactNode; children?: ReactNode }) {
  return (
    <div style={sx(`display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 10px 0; border-top: 1px solid ${LINE}`)}>
      <span style={sx('display: flex; flex-direction: column; gap: 2px; min-width: 0')}><span style={sx('font-size: 14px; font-weight: 600')}>{label}</span>{sub && <span style={{ fontSize: 12, color: MUTED }}>{sub}</span>}</span>
      <span style={sx('flex: none; display: flex; align-items: center; gap: 8px')}>{children}</span>
    </div>
  );
}

export function Section({ title, sub, num, children, style }: { title: ReactNode; sub?: ReactNode; num?: number; children?: ReactNode; style?: CSSProperties }) {
  return (
    <section style={sx('background: #FFFFFF; border-radius: 24px; padding: 22px 24px; display: flex; flex-direction: column; gap: 12px', style)}>
      <div style={sx('display: flex; gap: 10px; align-items: flex-start')}>
        {num != null && <span style={sx('width: 26px; height: 26px; border-radius: 999px; background: #231F20; color: #FFFFFF; display: inline-flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600; flex: none')}>{num}</span>}
        <div style={sx('display: flex; flex-direction: column; gap: 2px')}>
          <h2 style={sx('margin: 0; font-size: 17px; font-weight: 500')}>{title}</h2>
          {sub && <span style={sx('font-size: 13px; color: #5A5654; line-height: 18px')}>{sub}</span>}
        </div>
      </div>
      {children}
    </section>
  );
}

export function Note({ children, icon = 'info' }: { children: ReactNode; icon?: string }) {
  return <div style={sx('display: flex; gap: 8px; align-items: flex-start; font-size: 12px; line-height: 17px; color: #5A5654')}><Icon name={icon} size={14} /><span>{children}</span></div>;
}

export function TitleBlock({ title, sub, right }: { title: ReactNode; sub?: ReactNode; right?: ReactNode }) {
  return (
    <div style={sx('display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 12px')}>
      <div style={sx('display: flex; flex-direction: column; gap: 6px; max-width: 720px')}>
        <h1 style={sx('margin: 0; font-size: 28px; line-height: 32px; font-weight: 500')}>{title}</h1>
        {sub && <div style={sx('font-size: 14px; color: #5A5654; line-height: 20px')}>{sub}</div>}
      </div>
      {right && <div style={sx('display: flex; gap: 8px; flex-wrap: wrap')}>{right}</div>}
    </div>
  );
}

/** Stats card: rows of [label, value] or [label, value, percent-bar]. */
export function Stats({ title, rows, sub = 'Today · Nike Move Bangkok' }: { title: string; rows: (readonly [string, string] | readonly [string, string, number])[]; sub?: string }) {
  return (
    <Section title={title} sub={sub}>
      {rows.map((r) => (
        <div key={r[0]} style={sx(`display: flex; flex-direction: column; gap: 4px; padding: 8px 0; border-top: 1px solid ${LINE}`)}>
          <div style={sx('display: flex; justify-content: space-between; font-size: 13px')}><span style={{ color: MUTED }}>{r[0]}</span><b style={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{r[1]}</b></div>
          {r.length > 2 && <span style={{ height: 6, background: G3, display: 'flex', borderRadius: 999 }}><span style={{ width: `${r[2]}%`, background: INK, borderRadius: 999 }} /></span>}
        </div>
      ))}
    </Section>
  );
}

/** Small phone preview of a guest screen, shown in the admin side column. */
export function PhonePreview({ label = 'Guest preview', children, href }: { label?: string; children: ReactNode; href?: string }) {
  return (
    <div style={sx('display: flex; flex-direction: column; gap: 8px')}>
      <span style={{ display: 'flex', justifyContent: 'space-between' }}><Caps>{label}</Caps>{href && <Link href={href} style={{ fontSize: 12, color: MUTED }}>Open →</Link>}</span>
      <div style={sx(`width: 300px; align-self: center; background: #F5F4EF; border: 8px solid ${INK}; border-radius: 28px; padding: 16px 14px; display: flex; flex-direction: column; gap: 10px; color: #231F20`)}>{children}</div>
    </div>
  );
}

export function SoftCard({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <div style={sx('background: #FFFFFF; border-radius: 14px; padding: 10px 12px; display: flex; flex-direction: column; gap: 4px', style)}>{children}</div>;
}

export { QR, Icon };

/** Simple table: header labels + rows of cells, grid columns as CSS. */
export function Table({ cols, head, rows, highlight }: { cols: string; head: string[]; rows: ReactNode[][]; highlight?: number }) {
  return (
    <div style={{ overflowX: 'auto' }}>
      <div style={{ minWidth: 640 }}>
        <div style={{ display: 'grid', gridTemplateColumns: cols, gap: 10, fontSize: 12, fontWeight: 600, color: MUTED, padding: '0 0 6px' }}>{head.map((h, i) => <span key={i}>{h}</span>)}</div>
        {rows.map((r, i) => (
          <div key={i} style={{ display: 'grid', gridTemplateColumns: cols, gap: 10, alignItems: 'center', padding: '9px 0', borderTop: `1px solid ${LINE}`, fontSize: 13, background: highlight === i ? VTINT : undefined }}>{r.map((c, j) => <span key={j} style={{ minWidth: 0 }}>{c}</span>)}</div>
        ))}
      </div>
    </div>
  );
}
