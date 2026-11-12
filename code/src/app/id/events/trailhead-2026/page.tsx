'use client';
/** H4 — Event page before joining, in the event's own look. Design: design/project/H4-EventPage.dc.html */
import { Actions, Btn, CapturesLogo, Icon, Main, Note, Phone } from '@/components/guest/ui';
import { eventBySlug } from '@/data/sample';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';
import { EventHero, Panel } from '../../_kit/ui';

const SLUG = 'trailhead-2026';

function Feature({ icon, title, sub }: { icon: string; title: string; sub: string }) {
  return (
    <div style={sx('display: flex; gap: 12px; align-items: center; padding: 8px 0; border-top: 1px solid var(--line)')}>
      <Icon name={icon} size={20} />
      <span style={sx('display: flex; flex-direction: column')}><b style={sx('font-weight: 600; font-size: 15px')}>{title}</b><span style={sx('font-size: 13px; color: var(--muted)')}>{sub}</span></span>
    </div>
  );
}

export default function EventPage() {
  const { t } = useLang();
  const { demo } = useDemo();
  const e = eventBySlug(SLUG);
  const joined = !!demo.joined[SLUG];
  return (
    <Phone>
      <EventHero e={e} backHref="/id" backLabel={t('กลับไปหน้ารวมงาน')} word="Trailhead">
        <span style={{ fontSize: 14, color: e.look.accent }}>{t('ส. 14 พ.ย. 2569 · ไบเทค บางนา · 10:00–19:00')}</span>
        <h1 style={sx('margin: 0; font-size: 28px; font-weight: 500; line-height: 1.15')}>{e.name}</h1>
        <span style={{ fontSize: 15, color: e.look.fg }}>{t('งานเดินป่าและแคมป์ปิ้ง · ลองอุปกรณ์ ถ่ายรูปที่ตู้ เล่นเกม')}</span>
      </EventHero>
      <Main pad="16px 20px 20px">
        <Panel title={t('ในงานมีอะไร')}>
          <Feature icon="spark" title="Captures booth" sub={t('ถ่ายรูปกับฉากป่า โหลดรูปได้ทันที')} />
          <Feature icon="game" title={t('เกม 2 แบบ')} sub={t('ความเร็ว · ความจำ')} />
          <Feature icon="users" title={t('โปรไฟล์ของคุณ')} sub={t('สรุปที่เล่น + แต้มของงานนี้')} />
        </Panel>
        {demo.signedIn ? (
          <Panel gap={8}>
            <div style={sx('display: flex; align-items: center; gap: 10px')}><CapturesLogo size={30} /><b style={{ fontWeight: 600 }}>{joined ? t('คุณเข้าร่วมงานนี้แล้ว', 'You have joined this event') : t('คุณมี CAPTURES ID แล้ว')}</b></div>
            <span style={sx('font-size: 14px; color: var(--fg-2)')}>{joined ? t('บัตรของงานนี้ส่งทาง SMS แล้ว · ดูได้ใน “งานของฉัน”', 'Your pass for this event was sent by SMS · see it in “My events”') : t('ข้อมูลกลางกรอกให้เลย ตอบแค่ 2 คำถามของงานนี้ ใช้เวลาไม่ถึง 30 วินาที')}</span>
          </Panel>
        ) : (
          <Panel gap={8}>
            <div style={sx('display: flex; align-items: center; gap: 10px')}><CapturesLogo size={30} /><b style={{ fontWeight: 600 }}>{t('เข้าร่วมด้วย CAPTURES ID', 'Join with CAPTURES ID')}</b></div>
            <span style={sx('font-size: 14px; color: var(--fg-2)')}>{t('เข้าสู่ระบบด้วยเบอร์มือถือก่อน แล้วกลับมาเข้าร่วมงานนี้', 'Sign in with your phone number first, then come back to join')}</span>
          </Panel>
        )}
        <Note icon="lock" size={13}>{t('จัดโดย Kinetic Apparel · เห็นเฉพาะข้อมูลที่คุณยอมแชร์ตอนเข้าร่วม และสิ่งที่คุณเล่นในงานนี้')}</Note>
        <Actions>
          {joined ? <Btn href="/id" icon="check">{t('คุณเข้าร่วมงานนี้แล้ว', 'You have joined this event')}</Btn>
            : <Btn href={demo.signedIn ? `/id/events/${SLUG}/join` : '/id/sign-in'} icon="arrow">{t('เข้าร่วมด้วย CAPTURES ID')}</Btn>}
          <span style={sx('font-size: 13px; color: var(--muted); text-align: center')}>{t('ลิงก์ของงาน: captures.id/e/trailhead-2026')}</span>
        </Actions>
      </Main>
    </Phone>
  );
}
