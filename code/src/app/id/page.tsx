'use client';
/**
 * H1 — CAPTURES ID events hub. Design: design/project/H1-EventsHub.dc.html
 * Which events show comes from the database (11 Nov 2026): "my events" = the ones this member joined; "open to join" = every other event
 * that is listed on the hub (public) and live or open — signed in or not. Until then Nike showed only to a signed-out visitor, so it
 * vanished the moment a guest signed in without having joined it; and an event made in the admin never showed at all.
 */
import Link from 'next/link';
import { Card, CapturesLogo, Dot, EB, H1, HubTabBar, Icon, LangSwitch, Main, NikeLogo, Note, Phone } from '@/components/guest/ui';
import { EVENTS, coverBg, type EventInfo } from '@/data/sample';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';

function Mark({ e }: { e: EventInfo }) {
  return e.look.mark === 'nike' ? <NikeLogo size={26} color={e.look.fg} />
    : <span style={{ fontWeight: 700, fontSize: 15, letterSpacing: '0.06em', color: e.look.accent }}>{e.look.word}</span>;
}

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
          <span style={sx('font-size: 13px; color: var(--muted)')}>{sub}</span>
        </span>
        <span style={sx('display: inline-flex; align-items: center; gap: 4px; font-size: 14px; font-weight: 500; white-space: nowrap; min-height: 44px')}>{cta}<Icon name="chev" size={16} sw={2.2} /></span>
      </span>
    </Link>
  );
}

export default function EventsHub() {
  const { t } = useLang();
  const { demo } = useDemo();
  const [nike, kinetic, trail] = EVENTS;
  const pts = demo.points['nike-move-bkk'] ?? 0;
  // The event as the database has it now (status, listed or not); the three sample events keep their designed tiles below.
  const db = (slug: string) => demo.events.find((e) => e.slug === slug);
  const joinable = (slug: string) => { const e = db(slug); return !!e && e.public && (e.status === 'live' || e.status === 'open') && !demo.joined[slug]; };
  const SAMPLES = EVENTS.map((e) => e.slug);
  const others = demo.events.filter((e) => !SAMPLES.includes(e.slug));
  const chip = (e: EventInfo) => e.status === 'live' ? { text: t('กำลังจัด · วันนี้'), bg: '#CEFF00', fg: '#111111', dot: true }
    : e.status === 'ended' ? { text: t('จบแล้ว'), bg: '#FFFFFF', fg: e.look.bg } : { text: t('เปิดลงทะเบียน'), bg: e.look.accent, fg: e.look.bg };
  return (
    <Phone noLang>
      <header style={sx('padding: 52px 20px 0; display: flex; flex-direction: column; gap: 14px')}>
        <div style={sx('display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap')}>
          <CapturesLogo size={26} />
          <span style={sx('display: flex; align-items: center; gap: 6px')}>
            <LangSwitch inline />
            <Link href={demo.signedIn ? '/id/me' : '/id/sign-in'} aria-label="CAPTURES ID" style={sx('width: 44px; height: 44px; border-radius: 999px; background: var(--surface); display: inline-flex; align-items: center; justify-content: center; color: var(--fg); font-weight: 600; text-decoration: none')}>
              {demo.signedIn ? demo.member.nickname.slice(0, 1) : <Icon name="users" size={18} />}
            </Link>
          </span>
        </div>
        <h1 style={sx(`${H1}; font-size: 28px`)}>{demo.signedIn ? t('สวัสดี Best', `Hi ${demo.member.nickname}`).replace('Best', demo.member.nickname) : t('งานทั้งหมด', 'Events')}</h1>
      </header>
      <Main pad="14px 20px 16px" gap={14}>
        <p style={sx('margin: 0; font-size: 15px; color: var(--fg-2)')}>{t('บัญชีเดียว เข้าได้ทุกงาน — ข้อมูลส่วนตัวกรอกครั้งเดียว แต่ละงานถามแค่คำถามของงานนั้น')}</p>
        {demo.signedIn && (
          <>
            <span style={sx(EB)}>{t('งานของฉัน')}</span>
            {demo.joined['nike-move-bkk'] && (
              <Tile e={nike} status={{ text: t('กำลังจัด · วันนี้'), bg: '#CEFF00', fg: '#111111', dot: true }} href="/e/nike-move-bkk/pass" cta={t('เปิด Move Pass')}
                sub={t(`เข้าร่วมแล้ว · ${demo.joined['nike-move-bkk'].passNo} · ${pts} แต้ม`, `Joined · ${demo.joined['nike-move-bkk'].passNo} · ${pts} points`)} />
            )}
            {demo.joined['kinetic-night-run'] && (
              <Tile e={kinetic} status={{ text: t('จบแล้ว'), bg: '#FFFFFF', fg: '#1F2A44' }} href="/id/past/kinetic-night-run" cta={t('ดูรูปและผล')} sub={t('เข้าร่วมแล้ว · 5 รูป · 1 รูป AI')} />
            )}
            {others.filter((e) => demo.joined[e.slug]).map((e) => (
              <Tile key={e.slug} e={e} status={chip(e)} href={`/e/${e.slug}/pass`} cta={t('เปิดบัตร', 'Open pass')}
                sub={t(`เข้าร่วมแล้ว · ${demo.joined[e.slug].passNo}`, `Joined · ${demo.joined[e.slug].passNo}`)} />
            ))}
            {demo.joined['trailhead-2026'] && (
              <Tile e={trail} status={{ text: t('เปิดลงทะเบียน'), bg: '#E8D9B5', fg: '#2E3B2A' }} href="/id/events/trailhead-2026" cta={t('ดูงาน')} sub={t(`เข้าร่วมแล้ว · ${demo.joined['trailhead-2026'].passNo}`, `Joined · ${demo.joined['trailhead-2026'].passNo}`)} />
            )}
          </>
        )}
        <span style={sx(`${EB}; padding-top: 4px`)}>{t('งานที่เปิดให้เข้าร่วม')}</span>
        {joinable('trailhead-2026') && (
          <Tile e={trail} status={{ text: t('เปิดลงทะเบียน'), bg: '#E8D9B5', fg: '#2E3B2A' }} href="/id/events/trailhead-2026" cta={t('ดูงาน')} sub={t('เข้าร่วมด้วย CAPTURES ID — ตอบแค่ 2 คำถาม')} />
        )}
        {joinable('nike-move-bkk') && (
          <Tile e={nike} status={{ text: t('กำลังจัด · วันนี้'), bg: '#CEFF00', fg: '#111111', dot: true }} href="/e/nike-move-bkk" cta={t('ดูงาน')} sub={t('เข้าร่วมด้วย CAPTURES ID', 'Join with CAPTURES ID')} />
        )}
        {others.filter((e) => joinable(e.slug)).map((e) => (
          <Tile key={e.slug} e={e} status={chip(e)} href={`/e/${e.slug}`} cta={t('ดูงาน')} sub={t('เข้าร่วมด้วย CAPTURES ID', 'Join with CAPTURES ID')} />
        ))}
        <Card pad="16px">
          <div style={sx('display: flex; align-items: center; gap: 12px')}>
            <Icon name="link" size={22} />
            <span style={sx('flex: 1; display: flex; flex-direction: column; gap: 2px')}>
              <b style={{ fontWeight: 600 }}>{t('มีลิงก์หรือ QR ของงาน?')}</b>
              <span style={sx('font-size: 13px; color: var(--muted)')}>{t('งานส่วนตัวไม่แสดงในหน้านี้ เข้าได้จากลิงก์ที่ได้รับเท่านั้น')}</span>
            </span>
          </div>
          <Link href="/e/nike-move-bkk" style={sx('height: 48px; border-radius: 999px; border: 1px solid var(--line); display: flex; align-items: center; justify-content: center; gap: 8px; color: var(--fg); text-decoration: none; font-weight: 500')}>
            <Icon name="scan" size={18} />{t('สแกน QR หรือวางลิงก์')}
          </Link>
        </Card>
        <Note icon="lock" size={13}>{t('แต่ละงานเห็นเฉพาะข้อมูลที่คุณแชร์ตอนเข้าร่วม และผลการเล่นในงานนั้น — ไม่เห็นงานอื่นของคุณ')}</Note>
      </Main>
      <HubTabBar active="hub" />
    </Phone>
  );
}
