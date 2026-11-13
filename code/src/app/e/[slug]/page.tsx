'use client';
/**
 * P1 — an event's front page, one template for every event (Krit, 13 Nov 2026: "เอาตาม config เท่านั้น").
 * Everything on it comes from the event's config — nothing is written for one brand:
 *   Event settings & theme → name, date, place, status, colours, cover picture, logo (Nike swoosh or a word), pass name;
 *   Landing page (J2)      → headline + highlight + sub line (no headline set → the event's name);
 *   which stages are on    → the "what's on" chips.
 * Design: design/project/P1-Landing.dc.html (the Nike poster there is now just Nike's config on this template).
 */
import Link from 'next/link';
import { Btn, H1, Hl, Icon, Phone, ev } from '@/components/guest/ui';
import { coverBg, eventBySlug, eventVars, passNameOf } from '@/data/sample';
import { stageOn } from '@/data/event-screens';
import { attractOf } from '@/data/stage-screens';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';
import { EventMark } from '../../id/_kit/ui';
import { useSlug } from './pass/_kit';

export default function Landing() {
  const { t, lang } = useLang();
  const slug = useSlug();
  const e = eventBySlug(slug);
  const { demo } = useDemo();
  const pass = passNameOf(e);
  const head = attractOf(demo.journey[slug]);
  const title = head.title || e.name;
  const sub = lang === 'en' ? head.subEn || head.sub : head.sub;
  const joined = !!demo.joined[slug];
  const ended = e.status === 'ended';
  const on = (code: string) => stageOn(demo, slug, code);
  const steps = ([
    ['pass', t(`รับ ${pass}`, `Get your ${pass}`)],
    on('03') && ['bolt', t('เล่นที่บูธ', 'Play at the booth')],
    on('04') && ['camera', t('ถ่ายรูปที่ตู้', 'Photos at the booth')],
    on('05') && ['game', t('เล่นเกม', 'Games')],
    ['users', t('โปรไฟล์ของคุณ')],
  ].filter(Boolean) as [string, string][]);
  const status = e.status === 'live' ? t('กำลังจัด · วันนี้') : ended ? t('จบแล้ว') : e.status === 'open' ? t('เปิดลงทะเบียน') : '';

  return (
    <Phone>
      <div style={{ ...eventVars(e), background: coverBg(e), borderRadius: '0 0 32px 32px', padding: '52px 20px 24px', minHeight: 360, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 16, flex: 'none' }}>
        <header style={sx('display: flex; justify-content: space-between; align-items: center; gap: 12px')}>
          <EventMark e={e} size={40} />
          {status && <span style={sx('display: inline-flex; align-items: center; height: 28px; padding: 0 12px; border-radius: 999px; background: var(--cta-bg); color: var(--cta-fg); font-size: 12px; font-weight: 600; white-space: nowrap')}>{status}</span>}
        </header>
        <div style={sx('display: flex; flex-direction: column; gap: 6px; text-shadow: 0 1px 12px rgba(0,0,0,0.35)')}>
          <span style={sx('font-size: 14px; color: var(--fg-2)')}>{head.title ? `${e.name} · ` : ''}{lang === 'en' ? `${e.dateEn} · ${e.placeEn}` : `${e.date} · ${e.place}`}</span>
          <h1 style={sx(`${H1}; font-size: 32px; font-weight: 600; color: var(--fg)`)}>
            {head.highlight && title.includes(head.highlight)
              ? <>{title.slice(0, title.indexOf(head.highlight))}<Hl>{head.highlight}</Hl>{title.slice(title.indexOf(head.highlight) + head.highlight.length)}</>
              : title}
          </h1>
          {sub && <span style={sx('font-size: 15px; color: var(--fg-2)')}>{sub}</span>}
        </div>
      </div>
      <main style={sx('flex: 1; padding: 16px 20px 20px; display: flex; flex-direction: column; gap: 12px')}>
        <div style={sx('display: flex; flex-wrap: wrap; gap: 8px')}>
          {steps.map(([icon, label]) => (
            <span key={icon} style={sx('display: inline-flex; align-items: center; gap: 8px; min-height: 40px; padding: 0 14px 0 10px; border-radius: 999px; background: var(--surface); font-size: 14px; font-weight: 500')}>
              <Icon name={icon} size={17} sw={2.2} />{label}
            </span>
          ))}
        </div>
        <div style={sx('margin-top: auto; display: flex; flex-direction: column; gap: 10px; padding-top: 12px')}>
          {joined ? <Btn href={ev('/pass', slug)} icon="arrow">{t(`เปิด ${pass}`, `Open my ${pass}`)}</Btn>
            : ended ? <Btn href="/id" kind="secondary">{t('งานนี้จบแล้ว · ดูงานอื่น', 'This event has ended · See other events')}</Btn>
            : <Btn href={ev('/register', slug)} icon="arrow">{t('เข้าร่วมงาน', 'Join this event')}</Btn>}
          {!joined && !ended && !demo.signedIn && <Btn href={ev('/register', slug)} kind="secondary">{t('มี CAPTURES ID แล้ว? เข้าสู่ระบบ')}</Btn>}
          <div style={sx('display: flex; justify-content: space-between; align-items: center; gap: 12px; font-size: 13px; color: var(--faint)')}>
            <Link href={ev('/privacy', slug)} style={sx('color: var(--muted); min-height: 44px; display: inline-flex; align-items: center')}>{t('นโยบายความเป็นส่วนตัว (PDPA)')}</Link>
            <span>Powered by CAPTURES ID</span>
          </div>
        </div>
      </main>
    </Phone>
  );
}
