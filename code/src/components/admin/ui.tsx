'use client';
/**
 * Admin building blocks — CAPTURES soft UI, ported from the admin kit in design/tools/stages.py (+ admin_soft.py).
 * Design reference: design/project/<code>-*.dc.html and design/previews/B · Backend — admin/*.png.
 */
import Link from 'next/link';
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { useParams, usePathname, useRouter } from 'next/navigation';
import { sx } from '@/lib/sx';
import { Icon, QR } from '@/components/guest/ui';
import { useDemo } from '@/lib/demo';

export const INK = '#231F20', BG = '#F5F4EF', LINE = '#E4E1DA', BORDER = '#E4E1DA', MUTED = '#5A5654', MUTED2 = '#77726F', VOLT = '#DEFF4C', VTINT = '#F2F8D9', VTEXT = '#2F6B4F', G3 = '#F5F4EF';
export const MONO = 'font-variant-numeric: tabular-nums';
export const CAPS = 'font-size: 12px; font-weight: 600; color: #5A5654';
export const SLUG = 'nike-move-bkk';
export const ae = (path = '', slug = SLUG) => `/admin/e/${slug}${path}`;

// ------------------------------------------------------------------ navigation
/**
 * The event sidebar, grouped by what the organizer is doing (Krit, 11 Nov 2026): set up before the event, run it on the day, look at the results after.
 * Items marked phase 2 (src/lib/phase.ts) sit in their group when phase 2 is on; in the MVP they wait, greyed, in one "Coming soon" group at the bottom.
 */
type NavItem = [label: string, path: string, phase2?: string]; // phase2 = the name it has under "Coming soon"
const NAV: [string | null, NavItem[]][] = [
  [null, [['Overview', '']]],
  ['Set up', [['Event settings & theme', '/settings'], ['Landing page', '/journey/attract'], ['Registration', '/registration'], ['Capture setup', '/journey/capture'],
    ['Play setup', '/journey/play', 'Play (offline)'], ['Game setup', '/journey/game', 'Online game'], ['Play missions', '/missions'], ['Points & coupons', '/points'], ['Promotions', '/promotions'], ['Guest actions', '/actions']]],
  ['Event day', [['Coupon check', '/points/redemptions'], ['Live Gallery', '/booths/live-gallery', 'Live Gallery'], ['Play Booth staff', '/booths/play-staff', 'Play Booth staff']]], // Coupon check back on 21 Nov 2026 (Krit); the other two are phase 2
  ['Results', [['Profiles', '/participants'], ['Reports', '/reports'], ['Media gallery', '/reports/media'], ['Export', '/reports/export']]],
];
/** Which sidebar item a page belongs to — worked out from its address, so a page can't point at the wrong item. */
function navFor(path: string, slug: string) {
  const rest = path.replace(`/admin/e/${slug}`, '');
  const hit = NAV.flatMap(([, items]) => items).filter(([, p]) => p && (rest === p || rest.startsWith(`${p}/`))).sort((a, b) => b[1].length - a[1].length)[0];
  return hit ? hit[0] : rest === '' ? 'Overview' : '';
}
/** The event the sidebar and breadcrumb show — read once per page from the database. */
type EventHead = { name: string; statusWord: string; dateEn: string; placeEn: string; status: string };
export function useEventHead(slug: string) {
  const [ev, setEv] = useState<EventHead | null>(null);
  useEffect(() => { fetch(`/api/admin/events?event=${slug}`).then((r) => r.json()).then((r) => { if (r.ok) setEv(r); }).catch(() => {}); }, [slug]);
  return ev;
}
/**
 * Unsaved changes on this page: closing the tab or following a link asks first (QA, 21 Nov 2026 — an added registration question
 * was lost without a word). Links inside the app are plain <a> tags, so a click guard covers them as well.
 */
export function useLeaveGuard(dirty: boolean, text = 'You have changes that are not saved. Leave this page anyway?') {
  useEffect(() => {
    if (!dirty) return;
    const unload = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    const click = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a || a.target === '_blank' || a.hasAttribute('download') || e.defaultPrevented) return;
      if (!window.confirm(text)) { e.preventDefault(); e.stopPropagation(); }
    };
    window.addEventListener('beforeunload', unload);
    document.addEventListener('click', click, true);
    return () => { window.removeEventListener('beforeunload', unload); document.removeEventListener('click', click, true); };
  }, [dirty, text]);
}
export type StaffMe = { name: string; email: string; role: string; events: string[] };
/** Who is signed in to the admin side (A2). Signed out or expired → back to the sign-in page. */
export function useStaff() {
  const [me, setMe] = useState<StaffMe | null>(null);
  const router = useRouter();
  const path = usePathname();
  useEffect(() => {
    fetch('/api/admin/me').then((r) => r.json()).then((r) => {
      if (r.ok) setMe(r.staff); else router.replace(`/admin/sign-in?next=${encodeURIComponent(path)}`);
    }).catch(() => {});
  }, [router, path]);
  return me;
}
const signOut = async () => {
  await fetch('/api/act', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ type: 'staff.signOut' }) });
  window.location.href = '/admin/sign-in';
};
/** The event slug from the URL (nike-move-bkk outside an event). */
export function useAdminSlug() {
  const p = useParams<{ slug?: string }>();
  return (p && typeof p.slug === 'string' && p.slug) || SLUG;
}

function Rail({ current, me }: { current: string; me: StaffMe | null }) {
  const item = (href: string, label: string, icon: string) => {
    const cur = current === label;
    return (
      <Link key={label} href={href} aria-label={label} title={label} aria-current={cur ? 'page' : undefined}
        style={{ width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 14, background: cur ? VTINT : 'transparent', color: cur ? INK : MUTED }}>
        <Icon name={icon} size={20} />
      </Link>
    );
  };
  return (
    <nav className="admin-rail" aria-label="Organization" style={sx('width: 64px; flex: none; background: #FFFFFF; border-right: 1px solid #E4E1DA; display: flex; flex-direction: column; align-items: center; padding: 12px 0; gap: 4px; align-self: stretch; position: sticky; top: 0; height: 100vh')}>
      <Link href="/admin/events" aria-label="CAPTURES ID home" style={sx('width: 40px; height: 40px; background: #231F20; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-weight: 600; font-size: 20px; color: #DEFF4C; text-decoration: none; margin-bottom: 12px')}>C</Link>
      {item('/admin/events', 'Event hub', 'cal')}{me?.role === 'captures' && item('/admin/members', 'Users', 'users')}
      {me && (
        <button type="button" onClick={signOut} aria-label={`Sign out ${me.name}`} title={`${me.name} · ${me.email} — sign out`}
          style={sx('margin-top: auto; width: 36px; height: 36px; border-radius: 50%; background: #F5F4EF; border: 1px solid #E4E1DA; color: #231F20; font-size: 12px; font-weight: 600; cursor: pointer')}>
          {me.name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase()}
        </button>
      )}
      <Link href="/admin/project" aria-label="Project overview — features, journeys, every screen" title="Project overview" style={sx('width: 36px; height: 36px; border-radius: 50%; background: #FFFFFF; border: 1px solid #E4E1DA; color: #231F20; display: flex; align-items: center; justify-content: center; text-decoration: none')}><Icon name="map" size={16} /></Link>
    </nav>
  );
}

function EventSidebar({ slug, ev }: { slug: string; ev: EventHead | null }) {
  const live = ev?.status === 'live';
  const current = navFor(usePathname() ?? '', slug);
  const { phase2 } = useDemo().demo;
  return (
    <nav className="admin-side" aria-label="Event workspace" style={sx('width: 240px; flex: 0 0 240px; background: #FFFFFF; border-right: 1px solid #E4E1DA; display: flex; flex-direction: column; position: sticky; top: 0; height: 100vh; overflow-y: auto')}>
      <div className="admin-side-head" style={sx('padding: 20px 16px 16px; border-bottom: 1px solid #E4E1DA; display: flex; flex-direction: column; gap: 8px')}>
        <Link href="/admin/events" style={sx('font-size: 12px; color: #5A5654; text-decoration: none')}>← Event hub</Link>
        <div style={sx('font-weight: 600; font-size: 15px')}>{ev?.name ?? '…'}</div>
        <div style={sx('display: flex; align-items: center; gap: 8px; flex-wrap: wrap')}>
          <span style={sx(`display: inline-flex; align-items: center; gap: 6px; height: 22px; padding: 0 8px; background: ${live ? '#DEFF4C' : '#F5F4EF'}; border-radius: 999px; font-size: 12px; font-weight: 600`)}>{live && <span style={sx('width: 6px; height: 6px; background: #231F20; border-radius: 50%')} />}{ev?.statusWord ?? ''}</span>
          <span style={sx('font-size: 12px; color: #5A5654')}>{ev ? `${ev.dateEn} · ${ev.placeEn}` : ''}</span>
        </div>
        <Link href={`/e/${slug}`} style={sx('margin-top: 6px; height: 36px; border: 1px solid #231F20; border-radius: 999px; display: inline-flex; align-items: center; justify-content: center; gap: 8px; font-size: 13px; font-weight: 600; text-decoration: none; color: #231F20')}>Open guest view <Icon name="ext" size={14} /></Link>
      </div>
      <div className="admin-side-items" style={sx('padding: 8px; display: flex; flex-direction: column; gap: 2px; font-size: 14px')}>
        {NAV.filter(([, items]) => items.some(([, , p2]) => phase2 || !p2)).map(([group, items]) => (
          <div key={group ?? 'top'} role="group" aria-label={group ?? 'Event'} style={sx('display: flex; flex-direction: column; gap: 2px; padding-bottom: 2px')}>
            {group && <span style={sx('font-size: 11px; font-weight: 600; color: #77726F; padding: 8px 12px 2px; text-transform: uppercase; letter-spacing: 0.06em')}>{group}</span>}
            {items.filter(([, , p2]) => phase2 || !p2).map(([label, path]) => {
              const cur = label === current;
              return (
                <Link key={label} href={ae(path, slug)} aria-current={cur ? 'page' : undefined}
                  style={{ display: 'flex', alignItems: 'center', height: 34, padding: '0 12px', textDecoration: 'none', borderRadius: 12, background: cur ? INK : 'transparent', color: cur ? '#FFFFFF' : INK, fontWeight: cur ? 600 : 400 }}>
                  {label}
                </Link>
              );
            })}
          </div>
        ))}
        {!phase2 && (
          <div role="group" aria-label="Coming soon" title="Coming in phase 2" style={sx('display: flex; flex-direction: column; gap: 2px; padding-bottom: 2px')}>
            <span style={sx('font-size: 11px; font-weight: 600; color: #77726F; padding: 8px 12px 2px; text-transform: uppercase; letter-spacing: 0.06em')}>Coming soon</span>
            {NAV.flatMap(([, items]) => items).filter(([, , p2]) => p2).map(([label, , soon]) => (
              <div key={label} aria-disabled="true" style={{ display: 'flex', alignItems: 'center', height: 30, padding: '0 12px', color: '#9A9591', whiteSpace: 'nowrap', cursor: 'default' }}>{soon}</div>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}

export type Crumb = string | [string, string];

/**
 * One admin page. nav: 'event' (event sidebar, reads the event from the database) · 'org' (rail only).
 * subtabs: [label, href][] with current href. staffOnly: CAPTURES staff only (Users, Create event).
 */
export function AdminShell({ title, crumbs, nav = 'event', rail = 'Event hub', right, subtabs, currentTab, children, aside, staffOnly }: {
  title?: string; crumbs: Crumb[]; nav?: 'event' | 'org'; rail?: string; right?: ReactNode; staffOnly?: boolean;
  subtabs?: [string, string][]; currentTab?: string; children: ReactNode; aside?: ReactNode;
}) {
  const slug = useAdminSlug();
  const me = useStaff();
  const allowed = !me || me.role === 'captures' || (!staffOnly && (nav !== 'event' || me.events.includes(slug)));
  const ev = useEventHead(nav === 'event' && allowed ? slug : '');
  return (
    <div className="admin">
      <Rail current={rail} me={me} />
      {nav === 'event' && allowed && <EventSidebar slug={slug} ev={ev} />}
      <main style={sx('flex: 999 1 560px; min-width: 0; display: flex; flex-direction: column')}>
        <header style={sx('background: #FFFFFF; border-bottom: 1px solid #E4E1DA; display: flex; flex-direction: column')}>
          <div style={sx('min-height: 56px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; padding: 8px 32px; gap: 12px')}>
            <nav aria-label="Breadcrumb" style={sx('display: flex; align-items: center; gap: 8px; font-size: 13px; color: #5A5654; flex-wrap: wrap')}>
              {nav === 'event' && <><Link href="/admin/events" style={{ color: MUTED, textDecoration: 'none' }}>Event hub</Link><span>/</span><Link href={ae('', slug)} style={{ color: MUTED, textDecoration: 'none' }}>{ev?.name ?? '…'}</Link><span>/</span></>}
              {crumbs.map((c, i) => (
                <span key={i} style={{ display: 'contents' }}>
                  {i > 0 && <span>/</span>}
                  {Array.isArray(c) ? <Link href={c[1]} style={{ color: MUTED, textDecoration: 'none' }}>{c[0]}</Link> : <span style={{ color: INK, fontWeight: 600 }}>{c}</span>}
                </span>
              ))}
            </nav>
            <div style={sx('display: flex; align-items: center; gap: 8px; font-size: 13px')}>{right}</div>
          </div>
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
            {allowed ? children : (
              <div role="status" style={sx('background: #FFFFFF; border-radius: 24px; padding: 24px; display: flex; flex-direction: column; gap: 6px')}>
                <b style={{ fontSize: 17 }}>{staffOnly ? 'For CAPTURES staff only' : 'This event is not yours'}</b>
                <span style={{ fontSize: 14, color: MUTED }}>You are signed in as {me?.name} for {me?.events.join(', ') || 'no event'}. {staffOnly ? 'Ask CAPTURES if you need this.' : 'Ask CAPTURES to add you to this event.'}</span>
              </div>
            )}
          </div>
          {aside && allowed && <aside style={sx('flex: 0 1 360px; min-width: 300px; display: flex; flex-direction: column; gap: 16px')}>{aside}</aside>}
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
  if (href?.startsWith('/api/')) return <a href={href} style={s}>{inner}</a>; // a file download: <Link> would fetch it ahead of the click, and an export is logged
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

/** A phase 2 part of a page in the MVP (src/lib/phase.ts): what it will do, marked "Coming soon". */
export function ComingSoon({ title, sub, num }: { title: string; sub: string; num?: number }) {
  return (
    <Section title={<span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', color: MUTED }}>{title}<span style={{ fontSize: 11, fontWeight: 600, color: '#5A5654', background: '#F5F4EF', borderRadius: 999, padding: '2px 8px', whiteSpace: 'nowrap' }}>Coming soon</span></span>} sub={sub} num={num} style={{ opacity: 0.75 }} />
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

export { QR, Icon };

/** Simple table: header labels + rows of cells, grid columns as CSS. */
export function Table({ cols, head, rows, highlight }: { cols: string; head: string[]; rows: ReactNode[][]; highlight?: number }) {
  return (
    <div style={{ overflowX: 'auto' }}>
      <div role="table" style={{ minWidth: 640 }}>
        <div role="row" style={{ display: 'grid', gridTemplateColumns: cols, gap: 10, fontSize: 12, fontWeight: 600, color: MUTED, padding: '0 0 6px' }}>{head.map((h, i) => <span key={i} role="columnheader">{h}</span>)}</div>
        {rows.map((r, i) => (
          <div key={i} role="row" style={{ display: 'grid', gridTemplateColumns: cols, gap: 10, alignItems: 'center', padding: '9px 0', borderTop: `1px solid ${LINE}`, fontSize: 13, background: highlight === i ? VTINT : undefined }}>{r.map((c, j) => <span key={j} style={{ minWidth: 0 }}>{c}</span>)}</div>
        ))}
      </div>
    </div>
  );
}
