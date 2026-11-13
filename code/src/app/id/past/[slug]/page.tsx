'use client';
/** H9 — Past event (13 Nov 2026: real data only): the event from its config, this guest's pass, points and booth photos; data kept until the event's deletion date. Design: design/project/H9-PastEvent.dc.html */
import { useParams } from 'next/navigation';
import { HubTabBar, Icon, Main, Phone, Row } from '@/components/guest/ui';
import { eventBySlug, passNameOf, showDate } from '@/data/sample';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';
import { EventHero, MoreLink, Panel } from '../../_kit/ui';

type Shot = { at: string; frame: string; booth: string; media: { kind: string; index: number; url: string }[] };

export default function PastEvent() {
  const { t, lang } = useLang();
  const params = useParams<{ slug: string }>();
  const slug = String(params?.slug ?? '');
  const { demo } = useDemo();
  const e = eventBySlug(slug);
  const j = demo.joined[slug];
  const shots = (demo.extra[`shots:${slug}`] as Shot[] | undefined) ?? [];
  const photos = shots.flatMap((x) => x.media);
  const keep = showDate(e.retention, lang);
  return (
    <Phone>
      <EventHero e={e} backHref="/id" backLabel={t('กลับไปหน้ารวมงาน')}>
        <h1 style={sx('margin: 0; font-size: 28px; font-weight: 500; line-height: 1.15')}>{e.name}</h1>
        <span style={sx('font-size: 14px; color: #D4D4D4')}>{lang === 'en' ? `${e.dateEn} · ${e.placeEn}` : `${e.date} · ${e.place}`} · {t('จบแล้ว')}</span>
      </EventHero>
      <Main pad="16px 20px 16px">
        {j ? (
          <Panel pad="14px 16px 8px" gap={0}>
            <Row k={passNameOf(e)} v={j.passNo} />
            <Row k={t('เข้าร่วม', 'Joined')} v={j.joinedAt} />
            {demo.points[slug] !== undefined && <Row k={t('แต้ม', 'Points')} v={String(demo.points[slug])} />}
            <Row k={t('รูปจากตู้', 'Booth photos')} v={String(photos.length)} />
          </Panel>
        ) : (
          <Panel><span style={sx('font-size: 15px; color: var(--fg-2)')}>{t('คุณไม่ได้เข้าร่วมงานนี้', 'You did not join this event')}</span></Panel>
        )}
        {keep && <span style={sx('display: inline-flex; gap: 8px; align-items: center; font-size: 13px; color: var(--muted)')}><Icon name="clock" size={15} />{t(`ข้อมูลของงานนี้ลบวันที่ ${keep}`, `This event's data is deleted on ${keep}`)}</span>}
        {j && <MoreLink href="/id/me" style={{ alignSelf: 'flex-start' }}>{t('จัดการความยินยอมของงานนี้')}</MoreLink>}
      </Main>
      <HubTabBar active="hub" />
    </Phone>
  );
}
