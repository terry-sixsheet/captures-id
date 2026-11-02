'use client';
/** T6f — 05 Game: Spin wheel, just for fun, no score. Design: design/project/T6f-Game-Spin.dc.html */
import { useParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Btn, Hl, Main, Note, Phone, TabBar, ev } from '@/components/guest/ui';
import { SPIN_SLICES } from '@/data/stage-screens';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';
import { GameHeader } from '../kit';

const C = 115, R = 109, N = SPIN_SLICES.length, STEP = 360 / N;
const pt = (deg: number, r = R) => { const a = ((deg - 90) * Math.PI) / 180; return `${(C + r * Math.cos(a)).toFixed(1)},${(C + r * Math.sin(a)).toFixed(1)}`; };

export default function SpinWheel() {
  const { slug } = useParams<{ slug: string }>();
  const { t } = useLang();
  const { act } = useDemo();
  const [turn, setTurn] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const spin = () => {
    if (spinning) return;
    const i = Math.floor(Math.random() * N);
    // Land slice i under the pointer at the top: its centre (STEP*i + STEP/2) must end at 0°.
    const target = 360 - (STEP * i + STEP / 2);
    const base = turn - (((turn % 360) + 360) % 360);
    setTurn(base + 360 * 5 + target);
    setSpinning(true);
    setResult(null);
    timer.current = window.setTimeout(() => {
      setSpinning(false);
      setResult(SPIN_SLICES[i].label);
      act({ type: 'game.result', slug, key: 'spin', display: SPIN_SLICES[i].label });
    }, 3200);
  };

  return (
    <Phone>
      <GameHeader slug={slug} title="Spin wheel" right={t('ไม่นับคะแนน')} />
      <Main pad="14px 20px 22px" gap={14}>
        <span style={sx('font-size: 15px; color: var(--fg-2); text-align: center')}>{t('หมุนเล่นสนุกๆ ดูว่าวันนี้คุณเป็นสาย Move แบบไหน')}</span>
        <div style={sx('position: relative; width: 230px; height: 246px; margin: 0 auto')}>
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" style={sx('position: absolute; left: 105px; top: 0; z-index: 2')}><path d="M0,0 L20,0 L10,20 Z" fill="#111111" /></svg>
          <div role="img" aria-label={t('วงล้อ')} style={{ position: 'absolute', left: 0, top: 16, width: 230, height: 230, transform: `rotate(${turn}deg)`, transition: spinning ? 'transform 3s cubic-bezier(.15,.85,.2,1)' : 'none' }}>
            <svg width="230" height="230" viewBox="0 0 230 230">
              {SPIN_SLICES.map((s, i) => {
                const a0 = STEP * i, a1 = STEP * (i + 1), mid = a0 + STEP / 2;
                const [tx, ty] = pt(mid, R * 0.62).split(',');
                return (
                  <g key={i}>
                    <path d={`M${C},${C} L${pt(a0)} A${R},${R} 0 0,1 ${pt(a1)} Z`} fill={s.fill} stroke="#E4E1DA" strokeWidth={1.5} />
                    <text x={tx} y={Number(ty) + 5} textAnchor="middle" fontSize={14} fontWeight={600} fill={s.text}>{s.label}</text>
                  </g>
                );
              })}
              <circle cx={C} cy={C} r={20} fill="#FFFFFF" stroke="#111111" strokeWidth={2} />
            </svg>
          </div>
        </div>
        <div aria-live="polite" data-testid="spin-result" style={sx('min-height: 30px; text-align: center; font-size: 20px; font-weight: 600')}>
          {result && <>{t('วันนี้คุณคือสาย', 'Today you are')} <Hl>{result}</Hl></>}
        </div>
        <Btn onClick={spin} icon="refresh" disabled={spinning}>{spinning ? t('กำลังหมุน…', 'Spinning…') : result ? t('หมุนอีกครั้ง', 'Spin again') : t('หมุนวงล้อ', 'Spin the wheel')}</Btn>
        <Note icon="info">{t('เกมนี้เล่นเพื่อความสนุก ไม่นับคะแนน')}</Note>
        <div style={sx('margin-top: auto; display: flex; flex-direction: column; gap: 10px')}>
          <Btn href={ev('/games/results', slug)} kind="secondary">{t('ดูผลของฉัน')}</Btn>
        </div>
      </Main>
      <TabBar active="quests" slug={slug} />
    </Phone>
  );
}
