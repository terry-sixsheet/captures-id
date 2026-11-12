'use client';
/**
 * An event page opened by someone who has not joined the event (signed out, or signed in without a pass):
 * say so and offer the way in, instead of an empty page with nothing to do (Krit, 11 Nov 2026).
 * The pass (P3) and the profile (P7) already did this; the Captures booth tab and the points pages use this one.
 */
import { Btn, Card, EB, H1, Main, NikeLogo, Phone, TabBar, ev } from '@/components/guest/ui';
import { eventBySlug } from '@/data/sample';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';

export function NotJoined({ slug, title, sub, tab }: { slug: string; title: string; sub: string; tab: 'pass' | 'captures' | 'profile' }) {
  const { t } = useLang();
  const e = eventBySlug(slug);
  return (
    <Phone>
      <header style={sx('padding: 52px 20px 0; display: flex; flex-direction: column; gap: 2px')}>
        <span style={sx(`${EB}; display: inline-flex; align-items: center; gap: 8px`)}><NikeLogo size={22} />{e.name}</span>
        <h1 style={sx(`${H1}; font-size: 28px`)}>{title}</h1>
      </header>
      <Main>
        <Card gap={12}>
          <b style={{ fontSize: 18, fontWeight: 600 }}>{t('ยังไม่ได้เข้าร่วมงานนี้', "You haven't joined this event yet")}</b>
          <span style={sx('font-size: 15px; color: var(--fg-2)')}>{sub}</span>
          <Btn href={ev('/register', slug)} icon="arrow">Start your move</Btn>
        </Card>
      </Main>
      <TabBar active={tab} slug={slug} />
    </Phone>
  );
}
