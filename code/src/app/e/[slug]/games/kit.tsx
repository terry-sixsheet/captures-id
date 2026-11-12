'use client';
/** Shared bits for the 05 Game screens (T6b–T6f): header with back to the game list, 3-2-1 start, vibration, finished-game panel. */
import { useEffect, useState, type ReactNode } from 'react';
import { BackHeader, Btn, ev } from '@/components/guest/ui';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';

export function GameHeader({ slug, title, right }: { slug: string; title: string; right: ReactNode }) {
  const { t } = useLang();
  return <BackHeader href={ev('/games', slug)} label={t('กลับไปเลือกเกม')} eyebrow={title} right={<span style={sx('font-size: 14px; color: var(--muted); white-space: nowrap')}>{right}</span>} />;
}

/** A short vibration on phones that support it (silently nothing elsewhere). */
export function buzz(ms = 12) {
  try { navigator.vibrate?.(ms); } catch {}
}

/** 3 · 2 · 1 before a timed game; calls onDone once at the end. */
export function useCountdown(onDone: () => void) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!n) return;
    const id = window.setTimeout(() => {
      if (n === 1) { setN(0); buzz(40); onDone(); } else { setN(n - 1); buzz(); }
    }, 700);
    return () => window.clearTimeout(id);
  }, [n, onDone]);
  return { count: n, start: () => { buzz(); setN(3); } };
}

/** Big number shown during the 3-2-1. */
export function CountdownPad({ n }: { n: number }) {
  const { t } = useLang();
  return (
    <div role="status" aria-live="assertive" className="nike" style={sx('flex: 1; min-height: 320px; border-radius: 28px; background: var(--bg); color: var(--fg); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px')}>
      <span style={sx('font-size: 15px; color: var(--muted)')}>{t('เตรียมตัว…', 'Get ready…')}</span>
      <span key={n} style={sx('font-family: var(--font-head); font-size: 120px; font-weight: 500; line-height: 1; color: #CEFF00; animation: cd-pop .7s ease-out')}>{n}</span>
      <style>{'@keyframes cd-pop { from { transform: scale(1.35); opacity: .3 } to { transform: scale(1); opacity: 1 } }'}</style>
    </div>
  );
}

/** Shown when a round ends: result, "new best", points earned, play again, see results. */
export function GameOver({ slug, result, best, isBest, onAgain, points }: { slug: string; result: string; best: string; isBest: boolean; onAgain: () => void; points?: number }) {
  const { t } = useLang();
  return (
    <div className="nike" style={sx('flex: 1; min-height: 220px; border-radius: 28px; background: var(--bg); color: var(--fg); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; padding: 20px; text-align: center')}>
      <span style={sx('font-size: 15px; color: var(--muted)')}>{t('ผลรอบนี้', 'This round')}</span>
      <span style={sx('font-family: var(--font-head); font-size: 34px; font-weight: 500; line-height: 1.1')}>{result}</span>
      <span style={sx('font-size: 15px; color: var(--fg-2)')}>{isBest ? t('สถิติใหม่! เก็บไว้ในโปรไฟล์แล้ว', 'New best! Saved to your profile') : t(`ดีที่สุดของคุณ: ${best}`, `Your best: ${best}`)}</span>
      {points ? <span style={sx('font-size: 15px; font-weight: 600; color: #CEFF00')}>{t(`+${points} แต้ม`, `+${points} points`)}</span> : null}
      <div style={sx('display: flex; flex-direction: column; gap: 10px; width: 100%; margin-top: 8px')}>
        <Btn onClick={onAgain} icon="refresh">{t('เล่นอีกครั้ง', 'Play again')}</Btn>
        <Btn href={ev('/games/results', slug)} kind="secondary">{t('ดูผลของฉัน')}</Btn>
      </div>
    </div>
  );
}

/** Points this play would earn (5 per game, max 25 per event, joined guests only) — mirrors earnGame(). */
export function pointsFor(history: { what: string; points: number }[], joined: boolean) {
  if (!joined) return 0;
  const got = history.filter((h) => h.what.startsWith('05 Game')).reduce((s, h) => s + h.points, 0);
  return got >= 25 ? 0 : 5;
}
