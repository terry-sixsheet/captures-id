'use client';
/** H4 — Event page before joining, in the event's own look. Design: design/project/H4-EventPage.dc.html */
import { Actions, Btn, Icon, Main, Phone } from '@/components/guest/ui';
import { eventBySlug } from '@/data/sample';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';
import { EventHero, Panel } from '../../_kit/ui';

const SLUG = 'trailhead-2026';

function Feature({ icon, title }: { icon: string; title: string }) {
  return (
    <div style={sx('display: flex; gap: 12px; align-items: center; padding: 8px 0; border-top: 1px solid var(--line)')}>
      <Icon name={icon} size={20} />
      <b style={sx('font-weight: 600; font-size: 15px')}>{title}</b>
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
        <span style={{ fontSize: 15, color: e.look.fg }}>{t('งานเดินป่าและแคมป์ปิ้ง', 'Hiking and camping expo')}</span>
      </EventHero>
      <Main pad="16px 20px 20px">
        <Panel title={t('ในงานมีอะไร')}>
          <Feature icon="spark" title="Captures booth" />
          {demo.phase2 && <Feature icon="game" title={t('เกม 2 แบบ')} />}
          <Feature icon="users" title={t('โปรไฟล์ของคุณ')} />
        </Panel>
        <Actions>
          {joined ? <Btn href="/id" icon="check">{t('คุณเข้าร่วมงานนี้แล้ว', 'You have joined this event')}</Btn>
            : <Btn href={demo.signedIn ? `/id/events/${SLUG}/join` : '/id/sign-in'} icon="arrow">{t('เข้าร่วมด้วย CAPTURES ID')}</Btn>}
        </Actions>
      </Main>
    </Phone>
  );
}
