'use client';
/** Mission tab (Krit, 18 Nov 2026): the event's offline games — how to play, where, the points per result, and this guest's results. */
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Btn, Card, Chip, EB, H1, Icon, Main, Phone, TabBar, ev } from '@/components/guest/ui';
import { eventBySlug } from '@/data/sample';
import { EventMark } from '../../../id/_kit/ui';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';
import { useSlug } from '../pass/_kit';
import { MissionPic, takePending } from './_kit';

export default function Missions() {
  const { t, lang } = useLang();
  const slug = useSlug();
  const router = useRouter();
  const { demo, ready } = useDemo();
  const e = eventBySlug(slug);
  const joined = !!demo.joined[slug];
  const list = demo.missions?.[slug] ?? [];
  const done = list.filter((m) => m.claimed);
  const pts = done.reduce((a, m) => a + (m.claimed?.points ?? 0), 0);
  const L = (th: string, en: string) => (lang === 'en' ? en || th : th || en);
  useEffect(() => { // a QR scanned before joining: claim it now
    if (!ready || !joined) return;
    const tok = takePending(slug);
    if (tok) router.push(`${ev('/missions/claim', slug)}?c=${encodeURIComponent(tok)}`);
  }, [ready, joined, slug, router]);

  return (
    <Phone>
      <header style={sx('padding: 52px 20px 0; display: flex; flex-direction: column; gap: 2px')}>
        <span style={sx(`${EB}; display: inline-flex; align-items: center; gap: 8px`)}><EventMark e={e} size={22} color="var(--fg)" />{e.name}</span>
        <h1 style={sx(`${H1}; font-size: 28px`)}>{t('ภารกิจ', 'Missions')}</h1>
      </header>
      <Main>
        {!joined && (
          <Card gap={10}>
            <b style={{ fontSize: 17, fontWeight: 600 }}>{t('เข้าร่วมงานก่อน แล้วค่อยรับผลจากภารกิจ', 'Join the event first to collect mission results')}</b>
            <Btn href={ev('/register', slug)} icon="arrow">{t('เข้าร่วมงาน', 'Join this event')}</Btn>
          </Card>
        )}
        {joined && list.length > 0 && (
          <div style={sx('display: flex; justify-content: space-between; align-items: center; gap: 8px; padding: 0 4px; font-size: 14px; color: var(--muted)')}>
            <span>{t(`เล่นแล้ว ${done.length} จาก ${list.length}`, `${done.length} of ${list.length} played`)}</span>
            <span>{t(`ได้ ${pts} แต้ม`, `${pts} points earned`)}</span>
          </div>
        )}
        {list.length === 0 && (
          <Card><span style={sx('font-size: 15px; color: var(--fg-2)')}>{ready ? t('งานนี้ยังไม่มีภารกิจ', 'No missions at this event yet') : '…'}</span></Card>
        )}
        {list.map((m) => {
          const got = m.claimed ? m.results.find((r) => r.id === m.claimed!.resultId) : null;
          const top = Math.max(0, ...m.results.map((r) => r.points));
          return (
            <Link key={m.id} href={ev(`/missions/${m.id}`, slug)} style={sx('background: var(--surface); border-radius: 24px; padding: 14px 16px; display: flex; gap: 14px; align-items: center; text-decoration: none; color: var(--fg); min-height: 56px')}>
              <MissionPic src={m.image} />
              <span style={sx('flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px')}>
                <b style={sx('font-size: 17px; font-weight: 600')}>{L(m.name, m.nameEn)}</b>
                {(m.where || m.whereEn) && <span style={sx('font-size: 13px; color: var(--muted); display: inline-flex; align-items: center; gap: 4px')}><Icon name="pin" size={13} />{L(m.where, m.whereEn)}</span>}
                <span style={{ marginTop: 2 }}>
                  {got ? <Chip kind="ok" icon="check">{`${L(got.label, got.labelEn)} · +${m.claimed!.points}`}</Chip> : <Chip kind="accent">{t(`ได้สูงสุด +${top} แต้ม`, `Up to +${top} points`)}</Chip>}
                </span>
              </span>
              <Icon name="chev" size={16} />
            </Link>
          );
        })}
        {demo.phase2 && (
          <Link href={ev('/quests', slug)} style={sx('display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 52px; padding: 0 16px; border: 1px solid var(--line); border-radius: 999px; text-decoration: none; color: var(--fg); font-size: 15px')}>
            {t('เส้นทางทุกสเตจของงาน', 'Your journey — every stage')}<Icon name="chev" size={14} />
          </Link>
        )}
      </Main>
      <TabBar active="missions" slug={slug} />
    </Phone>
  );
}
