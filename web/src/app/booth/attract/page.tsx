'use client';
/** K1 — 01 Attract: portrait LED portal screen (720×1280), Nike theme, scaled to the window. Design: design/project/K1-Attract.dc.html */
import { useEffect, useState } from 'react';
import { Chip, Hl, Icon, NikeLogo, Sim, ev } from '@/components/guest/ui';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';
import { BoothFrame, KCARD, KH1 } from '../frame';

/** The LED changes its line every 3–5 s (design note). */
const LINES = ['How do you move?', 'Find your move', 'Capture your move', 'Create your Nike world'];

export default function AttractLed() {
  const { t } = useLang();
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setI((n) => (n + 1) % LINES.length), 4000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <BoothFrame label="K1 LED portal">
      {[[520, 6, 0.6], [560, 3, 0.35], [600, 2, 0.2], [900, 4, 0.3]].map(([top, h, o]) => (
        <span key={top} aria-hidden="true" style={{ position: 'absolute', left: -100, top, width: 1000, height: h, background: 'var(--speed)', opacity: o, transform: 'rotate(-12deg)' }} />
      ))}
      <header style={sx('padding: 36px 40px 0; display: flex; justify-content: space-between; align-items: center')}>
        <span style={sx('display: inline-flex; align-items: center; gap: 14px')}>
          <NikeLogo size={44} />
          <span style={sx('font-size: 14px; color: var(--muted); font-weight: 500')}>01 · Attract</span>
        </span>
        <span style={{ marginRight: 72 }}><Chip>{t('LED แนวตั้ง')}</Chip></span>
      </header>
      <main style={sx('flex: 1; min-height: 0; padding: 32px 40px 40px; display: flex; flex-direction: column; gap: 22px; position: relative')}>
        <span style={sx('font-size: 16px; color: var(--muted); font-weight: 500')}>Nike — Unlock your move</span>
        <h1 style={sx(KH1)}>Unlock<br />your<br /><Hl>move</Hl></h1>
        <div style={sx('display: flex; align-items: center; gap: 16px')}>
          <span style={sx('height: 4px; width: 64px; background: var(--accent); flex: none')} />
          <span aria-live="off" style={sx('font-size: 44px; font-weight: 600; line-height: 1.2')}>{LINES[i]}</span>
        </div>
        <span style={sx('font-size: 20px; color: var(--muted)')}>{t('ภาพนักกีฬาเคลื่อนไหว · รองเท้าวิ่ง · เส้นความเร็ว — เปลี่ยนข้อความทุก 3–5 วินาที')}</span>
        <div style={sx('margin-top: auto; display: flex; flex-direction: column; gap: 16px')}>
          <span style={sx('height: 96px; background: var(--cta-bg); color: var(--cta-fg); display: flex; align-items: center; justify-content: center; gap: 14px; font-size: 32px; font-weight: 600')}>
            Start experience<Icon name="arrow" size={34} sw={2.6} />
          </span>
          <div style={sx(`${KCARD}; display: flex; align-items: center; gap: 16px; padding: 20px 24px`)}>
            <span style={sx('font-variant-numeric: tabular-nums; font-size: 18px; color: var(--accent-text); font-weight: 600')}>Step 01</span>
            <span style={sx('flex: 1; font-size: 24px; font-weight: 600')}>Create your Nike Move Pass</span>
            <span style={sx('display: inline-flex; align-items: center; gap: 8px; font-size: 18px; font-weight: 600; color: var(--accent-text)')}>Register Booth<Icon name="arrow" size={28} sw={2.6} /></span>
          </div>
        </div>
        <div style={sx('border: 1px dashed var(--line-2); border-radius: 24px; padding: 12px 16px; font-size: 14px; color: var(--faint)')}>
          <b style={sx('color: var(--muted); margin-right: 6px')}>{t('หมายเหตุดีไซน์')}</b>{t('ยังไม่ให้สแกนที่จอนี้ เพื่อลดขั้นตอน · ใช้เซนเซอร์ให้กราฟิกวิ่งตามคนที่เดินผ่าน')}
        </div>
        <Sim href={ev('')}>{t('ดูหน้าเดียวกันบนมือถือ · P1')}</Sim>
      </main>
    </BoothFrame>
  );
}
