'use client';
/**
 * Every /e/<slug> page: an event this browser may not see (unknown link, or still a draft) shows "not found" instead of falling back to
 * the sample event (QA pass, 20 Nov 2026). The state lists the events this browser may open — listed ones, joined ones, the one opened
 * by its own link (not a draft), and every event a signed-in team member can open.
 */
import type { ReactNode } from 'react';
import { Btn, H1, Main, Phone } from '@/components/guest/ui';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';
import { useSlug } from './pass/_kit';

export default function EventLayout({ children }: { children: ReactNode }) {
  const slug = useSlug();
  const { demo } = useDemo();
  const { t } = useLang();
  if (demo.events.some((e) => e.slug === slug)) return <>{children}</>;
  return (
    <Phone>
      <Main pad="96px 20px 24px" gap={14}>
        <h1 style={sx(`${H1}; font-size: 28px; line-height: 1.2`)}>{t('ไม่พบงานนี้', 'Event not found')}</h1>
        <span style={sx('font-size: 15px; color: var(--fg-2); line-height: 1.5')}>{t('ลิงก์อาจผิด หรืองานยังไม่เปิด ลองดูงานที่กำลังเปิดใน CAPTURES ID', 'The link may be wrong, or the event is not open yet. See the events that are open in CAPTURES ID.')}</span>
        <Btn href="/id">{t('ดูงานทั้งหมด', 'See all events')}</Btn>
      </Main>
    </Phone>
  );
}
