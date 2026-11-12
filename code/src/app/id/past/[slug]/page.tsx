'use client';
/** H9 — Past event: my photos, what I played, deletion date. Design: design/project/H9-PastEvent.dc.html */
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { HubTabBar, Icon, Main, Media, Note, Phone, Row } from '@/components/guest/ui';
import { PAST_MEDIA, PAST_PLAYS } from '@/data/id-screens';
import { eventBySlug } from '@/data/sample';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';
import { Done, EventHero, MoreLink, Panel } from '../../_kit/ui';

export default function PastEvent() {
  const { t } = useLang();
  const params = useParams<{ slug: string }>();
  const slug = String(params?.slug ?? 'kinetic-night-run');
  // only Kinetic Night Run has past-event data; other slugs fall back to it
  const e = eventBySlug(slug === 'kinetic-night-run' ? slug : 'kinetic-night-run');
  const [downloading, setDownloading] = useState(false);
  return (
    <Phone>
      <EventHero e={e} backHref="/id" backLabel={t('กลับไปหน้ารวมงาน')} word="Kinetic">
        <h1 style={sx('margin: 0; font-size: 28px; font-weight: 500; line-height: 1.15')}>{e.name}</h1>
        <span style={sx('font-size: 14px; color: #D4D4D4')}>{t('ส. 17 ต.ค. 2569 · สวนเบญจกิติ · จบแล้ว')}</span>
      </EventHero>
      <Main pad="16px 20px 16px">
        <Panel pad="14px 16px" gap={10}>
          <div style={sx('display: flex; justify-content: space-between; align-items: center; gap: 12px')}>
            <b style={sx('font-size: 17px; font-weight: 600')}>{t('รูปของฉัน · 6')}</b>
            <button type="button" onClick={() => setDownloading(true)} style={sx('font-size: 14px; color: var(--fg-2); min-height: 44px; display: inline-flex; align-items: center; gap: 6px; background: transparent; border: 0; padding: 0; cursor: pointer; text-decoration: underline')}>
              <Icon name="download" size={16} />{t('โหลดทั้งหมด')}
            </button>
          </div>
          <div style={sx('display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px')}>
            {PAST_MEDIA.map((p, i) => <Media key={p.th} label={t(p.th, p.en)} alt={i % 2 === 1} />)}
          </div>
          {downloading && <Done>{t('กำลังเตรียมไฟล์ zip · 6 รูป', 'Preparing a zip file · 6 photos')}</Done>}
        </Panel>
        <Panel title={t('ที่คุณเล่น')} pad="14px 16px 8px" gap={0}>
          {PAST_PLAYS.map((p) => <Row key={p.k} k={p.k} v={t(p.vTh, p.vEn)} />)}
        </Panel>
        <Note icon="clock" size={13}>{t('รูปและข้อมูลของงานนี้ลบวันที่ 17 ม.ค. 2570 — โหลดเก็บไว้ก่อนได้')}</Note>
        <MoreLink href="/id/me" style={{ alignSelf: 'flex-start' }}>{t('จัดการความยินยอมของงานนี้')}</MoreLink>
      </Main>
      <HubTabBar active="hub" />
    </Phone>
  );
}
