'use client';
/** One mission: picture, how to play, where, the points per result, this guest's result — and "Scan to get your result". */
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';
import { BackHeader, Btn, Card, Chip, H1, Icon, Main, Phone, TabBar, ev } from '@/components/guest/ui';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';
import { useSlug } from '../../pass/_kit';
import { MissionPic, Scanner } from '../_kit';

export default function Mission() {
  const { t, lang } = useLang();
  const slug = useSlug();
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const { demo, ready } = useDemo();
  const [scan, setScan] = useState(false);
  const m = (demo.missions?.[slug] ?? []).find((x) => x.id === id);
  const joined = !!demo.joined[slug];
  const L = (th: string, en: string) => (lang === 'en' ? en || th : th || en);
  const onToken = useCallback((tok: string) => { setScan(false); router.push(`${ev('/missions/claim', slug)}?c=${encodeURIComponent(tok)}`); }, [router, slug]);

  if (!m) {
    return (
      <Phone>
        <BackHeader href={ev('/missions', slug)} eyebrow={t('ภารกิจ', 'Missions')} />
        <Main><Card><span>{ready ? t('ไม่พบภารกิจนี้', 'This mission was not found') : '…'}</span></Card></Main>
        <TabBar active="missions" slug={slug} />
      </Phone>
    );
  }
  const got = m.claimed ? m.results.find((r) => r.id === m.claimed!.resultId) : null;

  return (
    <Phone>
      <BackHeader href={ev('/missions', slug)} eyebrow={t('ภารกิจ', 'Missions')} />
      <Main>
        <div style={sx('display: flex; gap: 14px; align-items: center')}>
          <MissionPic src={m.image} size={72} />
          <div style={sx('display: flex; flex-direction: column; gap: 4px; min-width: 0')}>
            <h1 style={sx(`${H1}; font-size: 26px; line-height: 1.2`)}>{L(m.name, m.nameEn)}</h1>
            {(m.where || m.whereEn) && <span style={sx('font-size: 14px; color: var(--muted); display: inline-flex; align-items: center; gap: 4px')}><Icon name="pin" size={14} />{L(m.where, m.whereEn)}</span>}
          </div>
        </div>
        {(m.how || m.howEn) && (
          <Card gap={6}>
            <b style={{ fontSize: 15, fontWeight: 600 }}>{t('วิธีเล่น', 'How to play')}</b>
            <span style={sx('font-size: 15px; color: var(--fg-2); line-height: 1.5; white-space: pre-line')}>{L(m.how, m.howEn)}</span>
          </Card>
        )}
        <Card gap={0} pad="12px 16px">
          <b style={sx('font-size: 15px; font-weight: 600; padding-bottom: 6px')}>{t('ผลลัพธ์และแต้ม', 'Results and points')}</b>
          {m.results.map((r) => {
            const mine = got?.id === r.id;
            return (
              <div key={r.id} style={sx(`display: flex; justify-content: space-between; align-items: center; gap: 12px; min-height: 44px; border-top: 1px solid var(--line); font-size: 15px; ${mine ? 'font-weight: 600' : ''}`)}>
                <span style={sx('display: inline-flex; align-items: center; gap: 6px')}>{mine && <Icon name="check" size={16} sw={2.4} />}{L(r.label, r.labelEn)}</span>
                <b style={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>+{r.points} {t('แต้ม', 'pts')}</b>
              </div>
            );
          })}
        </Card>
        {got ? (
          <Card gap={8}>
            <Chip kind="ok" icon="check">{t('รับผลแล้ว', 'Result collected')}</Chip>
            <b style={{ fontSize: 18, fontWeight: 600 }}>{L(got.label, got.labelEn)} · +{m.claimed!.points} {t('แต้ม', 'points')}</b>
            <span style={sx('font-size: 14px; color: var(--muted)')}>{t(`สแกนเมื่อ ${m.claimed!.at} · ภารกิจละ 1 ผล`, `Scanned at ${m.claimed!.at} · one result per mission`)}</span>
          </Card>
        ) : joined ? (
          <>
            <Btn icon="scan" onClick={() => setScan(true)}>{t('สแกนรับผล', 'Scan to get your result')}</Btn>
            <span style={sx('font-size: 13px; color: var(--muted); text-align: center; line-height: 1.4')}>{t('เล่นเสร็จแล้ว ทีมงานจะให้ QR ตามผลของคุณ · ภารกิจละ 1 ผล ผลแรกที่สแกนคือผลที่ได้', 'After you play, staff give you the QR of your result · one result per mission — the first scan counts')}</span>
          </>
        ) : (
          <Btn href={ev('/register', slug)} icon="arrow">{t('เข้าร่วมงานก่อน', 'Join the event first')}</Btn>
        )}
      </Main>
      {scan && <Scanner onToken={onToken} onClose={() => setScan(false)} />}
      <TabBar active="missions" slug={slug} />
    </Phone>
  );
}
