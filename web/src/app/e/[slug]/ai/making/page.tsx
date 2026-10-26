'use client';
/** T2b — 05 AI: processing; continues to the result by itself after ~3 s. Design: design/project/T2b-AI-Processing.dc.html */
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { BackHeader, H1, Icon, Main, Note, Phone, Sim, TabBar, ev } from '@/components/guest/ui';
import { clock } from '@/data/stage-screens';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';

const MS = 3000;

export default function AiMaking() {
  const { slug } = useParams<{ slug: string }>();
  const { t } = useLang();
  const router = useRouter();
  const [started, setStarted] = useState('');
  const [pct, setPct] = useState(0);

  useEffect(() => {
    setStarted(clock(true));
    const t0 = Date.now();
    const tick = window.setInterval(() => setPct(Math.min(100, ((Date.now() - t0) / MS) * 100)), 100);
    const go = window.setTimeout(() => router.push(ev('/ai/result', slug)), MS + 300);
    return () => { window.clearInterval(tick); window.clearTimeout(go); };
  }, [router, slug]);

  const left = Math.max(0, Math.ceil(((100 - pct) / 100) * (MS / 1000)));
  return (
    <Phone>
      <BackHeader href={ev('/ai', slug)} eyebrow="05 · AI · City Runner" />
      <Main pad="18px 20px 24px" gap={16}>
        <div style={sx('display: flex; flex-direction: column; gap: 4px')}>
          <span style={sx('font-size: 14px; font-weight: 600; color: var(--accent-text)')}>{started ? t(`เริ่ม ${started}`, `Started ${started}`) : ' '}</span>
          <h1 style={sx(`${H1}; font-size: 28px; line-height: 1.2`)}>{t('กำลังสร้าง', 'Creating')}<br />{t('โลกของคุณ…', 'your world…')}</h1>
        </div>
        <div style={sx('height: 220px; display: flex')}>
          <span style={sx('background: var(--surface-2); color: var(--fg); overflow: hidden; display: flex; border-radius: 24px; flex-direction: column; align-items: center; justify-content: center; gap: 8px; flex: 1')}>
            <Icon name="ai" size={40} sw={1.6} /><span style={sx('font-size: 17px; font-weight: 500')}>Nike product animation</span>
          </span>
        </div>
        <div style={sx('display: flex; flex-direction: column; gap: 8px')}>
          <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)} aria-label={t('กำลังสร้างรูป AI', 'Making your AI image')}
            style={sx('height: 10px; background: var(--track); position: relative; border-radius: 999px; overflow: hidden')}>
            <span style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${pct}%`, background: 'var(--prog)', transition: 'width .1s linear' }} />
          </div>
          <div style={sx('display: flex; justify-content: space-between; gap: 8px; font-size: 14px; color: var(--muted)')}>
            <span>{t('รูป AI · แล้วต่อด้วยวิดีโอ 6 วินาที')}</span>
            <span style={sx('color: var(--fg); font-weight: 600; white-space: nowrap')}>{t('อีกประมาณ')} <span style={{ fontVariantNumeric: 'tabular-nums' }}>0:{String(left).padStart(2, '0')}</span></span>
          </div>
        </div>
        <Note icon="bell">{t('ปกติใช้ 5–10 วินาที ถ้าไม่สำเร็จจะลองใหม่ให้อัตโนมัติ')}</Note>
        <div style={sx('margin-top: auto; display: flex; flex-direction: column; gap: 10px')}>
          <Sim href={ev('/ai/result', slug)}>{t('AI สร้างเสร็จแล้ว')}</Sim>
        </div>
      </Main>
      <TabBar active="quests" slug={slug} />
    </Phone>
  );
}
