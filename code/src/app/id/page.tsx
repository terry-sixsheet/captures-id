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
  if (e.look.mark === 'image' && e.look.logo) return <img src={e.look.logo} alt={e.brand} style={{ height: 28, maxWidth: 120, objectFit: 'contain', display: 'block' }} />;
  return e.look.mark === 'nike' ? <NikeLogo size={26} color={e.look.fg} />
    : <span style={{ fontWeight: 700, fontSize: 15, letterSpacing: '0.06em', color: e.look.accent }}>{e.look.word}</span>;
}

/** One event as a big card (Krit, 13 Nov 2026: big again — it looks better): its cover with logo, status and name; date · place and a line below. */
function Tile({ e, status, href, cta, sub }: { e: EventInfo; status: { text: string; bg: string; fg: string; dot?: boolean }; href: string; cta: string; sub: string }) {
  const { lang } = useLang();
  return (
    <Link href={href} style={sx('display: flex; flex-direction: column; border-radius: 24px; overflow: hidden; background: var(--surface); text-decoration: none; color: var(--fg)')}>
      <span style={{ background: coverBg(e), color: '#FFFFFF', padding: 16, minHeight: 168, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 10 }}>
        <span style={sx('display: flex; justify-content: space-between; align-items: center; gap: 8px')}>
          <Mark e={e} />
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 26, padding: '0 10px', borderRadius: 999, background: status.bg, color: status.fg, fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap' }}>
            {status.dot && <Dot color="#111111" size={6} />}{status.text}
          </span>
        </span>
        <span style={sx('font-size: 24px; font-weight: 600; line-height: 1.15; text-shadow: 0 1px 12px rgba(0,0,0,0.35)')}>{e.name}</span>
      </span>
      <span style={sx('padding: 12px 16px; display: flex; justify-content: space-between; align-items: center; gap: 12px')}>
        <span style={sx('display: flex; flex-direction: column; gap: 2px; min-width: 0')}>
          <span style={sx('font-size: 14px; color: var(--fg-2)')}>{lang === 'en' ? `${e.dateEn} · ${e.placeEn}` : `${e.date} · ${e.place}`}</span>
          {sub && <span style={sx('font-size: 13px; color: var(--muted)')}>{sub}</span>}
        </span>
        <span style={sx('display: inline-flex; align-items: center; gap: 4px; font-size: 14px; font-weight: 500; white-space: nowrap; min-height: 44px')}>{cta}<Icon name="chev" size={16} sw={2.2} /></span>
      </span>
    </Link>
  );
}

export default function EventsHub() {
  const { t } = useLang();
  const { demo } = useDemo();
  // Every event from the database, the same rules for all (13 Nov 2026 — no hand-made tiles for the sample events):
  // "my events" = joined; "open to join" = listed on the hub (public), live or open, not joined yet.
  const events: EventInfo[] = demo.events.length ? demo.events : [];
  const RANK: Record<string, number> = { live: 0, open: 1, draft: 2, ended: 3 }; // happening now first, ended last (QA, 20 Nov 2026)
  const mine = events.filter((e) => demo.joined[e.slug]).sort((a, b) => (RANK[a.status] ?? 2) - (RANK[b.status] ?? 2));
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
        <div style={sx('display: flex; justify-content: space-between; align-items: baseline; gap: 12px')}>
          <h1 style={sx(`${H1}; font-size: 28px`)}>{demo.signedIn ? t('สวัสดี Best', `Hi ${demo.member.nickname}`).replace('Best', demo.member.nickname) : t('งานทั้งหมด', 'Events')}</h1>
          {mine.length > 0 && <span style={sx(EB)}>{t('งานของฉัน')}</span>}
        </div>
      </header>
      <Main pad="14px 20px 16px" gap={14}>
        {mine.length > 0 && (
          <>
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
