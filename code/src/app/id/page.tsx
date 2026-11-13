'use client';
/**
 * H1 — CAPTURES ID events hub. Design: design/project/H1-EventsHub.dc.html
 * Which events show comes from the database (11 Nov 2026): "my events" = the ones this member joined; "open to join" = every other event
 * that is listed on the hub (public) and live or open — signed in or not. Until then Nike showed only to a signed-out visitor, so it
 * vanished the moment a guest signed in without having joined it; and an event made in the admin never showed at all.
 */
import Link from 'next/link';
import { CapturesLogo, Dot, EB, H1, HubTabBar, Icon, Main, NikeLogo, Phone } from '@/components/guest/ui';
import { coverBg, passNameOf, type EventInfo } from '@/data/sample';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';

function Mark({ e }: { e: EventInfo }) {
  return e.look.mark === 'nike' ? <NikeLogo size={24} color={e.look.fg} />
    : <span style={{ fontWeight: 700, fontSize: 11, letterSpacing: '0.04em', color: e.look.accent, textAlign: 'center', lineHeight: 1.1, padding: '0 4px', overflowWrap: 'anywhere' }}>{e.look.word}</span>;
}

/** One event as a compact row (Krit, 13 Nov 2026: smaller, so more events fit on a screen): cover thumbnail · name · date · status. */
function Tile({ e, status, href, cta, sub }: { e: EventInfo; status: { text: string; bg: string; fg: string; dot?: boolean }; href: string; cta: string; sub: string }) {
  const { lang } = useLang();
  const light = status.bg.toUpperCase() === '#FFFFFF';
  return (
    <Link href={href} aria-label={`${e.name} · ${cta}`} style={sx('display: flex; align-items: center; gap: 12px; padding: 10px 12px 10px 10px; border-radius: 20px; background: var(--surface); text-decoration: none; color: var(--fg); min-height: 84px')}>
      <span aria-hidden style={{ width: 64, height: 64, flex: 'none', borderRadius: 14, background: coverBg(e), backgroundSize: 'cover', backgroundPosition: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
        {!e.look.cover && <Mark e={e} />}
      </span>
      <span style={sx('flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px')}>
        <b style={sx('font-size: 16px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis')}>{e.name}</b>
        <span style={sx('font-size: 13px; color: var(--fg-2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis')}>{lang === 'en' ? `${e.dateEn} · ${e.placeEn}` : `${e.date} · ${e.place}`}</span>
        <span style={sx('display: flex; align-items: center; gap: 6px; min-width: 0')}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, height: 20, padding: '0 8px', borderRadius: 999, background: status.bg, color: status.fg, border: light ? '1px solid var(--line)' : 'none', fontSize: 11, fontWeight: 600, whiteSpace: 'nowrap', flex: 'none' }}>
            {status.dot && <Dot color="#111111" size={5} />}{status.text}
          </span>
          {sub && <span style={sx('font-size: 12px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis')}>{sub}</span>}
        </span>
      </span>
      <Icon name="chev" size={16} sw={2.2} />
    </Link>
  );
}

export default function EventsHub() {
  const { t } = useLang();
  const { demo } = useDemo();
  // Every event from the database, the same rules for all (13 Nov 2026 — no hand-made tiles for the sample events):
  // "my events" = joined; "open to join" = listed on the hub (public), live or open, not joined yet.
  const events: EventInfo[] = demo.events.length ? demo.events : [];
  const mine = events.filter((e) => demo.joined[e.slug]);
  const open = events.filter((e) => e.public && (e.status === 'live' || e.status === 'open') && !demo.joined[e.slug]);
  const chip = (e: EventInfo) => e.status === 'live' ? { text: t('กำลังจัด · วันนี้'), bg: '#CEFF00', fg: '#111111', dot: true }
    : e.status === 'ended' ? { text: t('จบแล้ว'), bg: '#FFFFFF', fg: e.look.bg } : { text: t('เปิดลงทะเบียน'), bg: e.look.accent, fg: e.look.bg };
  const joinedLine = (e: EventInfo) => {
    const j = demo.joined[e.slug]; const pts = demo.points[e.slug];
    return t(`เข้าร่วมแล้ว · ${j.passNo}${pts !== undefined ? ` · ${pts} แต้ม` : ''}`, `Joined · ${j.passNo}${pts !== undefined ? ` · ${pts} points` : ''}`);
  };
  return (
    <Phone noLang>
      <header style={sx('padding: 52px 20px 0; display: flex; flex-direction: column; gap: 14px')}>
        <div style={sx('display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap')}>
          <CapturesLogo size={26} />
          <span style={sx('display: flex; align-items: center; gap: 6px')}>
            <Link href="/id/me" aria-label={t('CAPTURES ID ของฉัน', 'My CAPTURES ID')} style={sx('width: 44px; height: 44px; border-radius: 999px; background: var(--surface); display: inline-flex; align-items: center; justify-content: center; color: var(--fg); font-weight: 600; text-decoration: none')}>
              {demo.signedIn ? demo.member.nickname.slice(0, 1) : <Icon name="users" size={18} />}
            </Link>
          </span>
        </div>
        <h1 style={sx(`${H1}; font-size: 28px`)}>{demo.signedIn ? t('สวัสดี Best', `Hi ${demo.member.nickname}`).replace('Best', demo.member.nickname) : t('งานทั้งหมด', 'Events')}</h1>
      </header>
      <Main pad="14px 20px 16px" gap={10}>
        {mine.length > 0 && (
          <>
            <span style={sx(EB)}>{t('งานของฉัน')}</span>
            {mine.map((e) => (
              <Tile key={e.slug} e={e} status={chip(e)} sub={joinedLine(e)}
                href={e.status === 'ended' ? `/id/past/${e.slug}` : `/e/${e.slug}/pass`} cta={e.status === 'ended' ? t('ดูรูปและผล') : t(`เปิด ${passNameOf(e)}`, `Open ${passNameOf(e)}`)} />
            ))}
          </>
        )}
        {open.length > 0 && <span style={sx(`${EB}; padding-top: 4px`)}>{t('งานที่เปิดให้เข้าร่วม')}</span>}
        {open.map((e) => <Tile key={e.slug} e={e} status={chip(e)} href={`/e/${e.slug}`} cta={t('ดูงาน')} sub="" />)}
        {events.length > 0 && mine.length === 0 && open.length === 0 && <span style={sx('font-size: 15px; color: var(--muted)')}>{t('ตอนนี้ยังไม่มีงานที่เปิดให้เข้าร่วม', 'No events open to join right now')}</span>}
      </Main>
      <HubTabBar active="hub" />
    </Phone>
  );
}
