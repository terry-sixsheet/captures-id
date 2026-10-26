'use client';
/** T6b — 07 Game: Tap challenge — 3-2-1, then tap for 10 seconds; best score saved to demo.games.tap, +5 points. Design: design/project/T6b-Game-Play.dc.html */
import { useParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Main, Phone, TabBar } from '@/components/guest/ui';
import { earnGame, merge, recordPlay } from '@/data/stage-screens';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';
import { CountdownPad, GameHeader, GameOver, buzz, pointsFor, useCountdown } from '../kit';

const SECONDS = 10;
const PER_TAP = 140;
const fmt = (n: number) => n.toLocaleString('en-US');
const num = (s?: string) => (s ? Number(s.replace(/[^0-9]/g, '')) || 0 : 0);

export default function TapChallenge() {
  const { slug } = useParams<{ slug: string }>();
  const { t } = useLang();
  const { demo, update } = useDemo();
  const [phase, setPhase] = useState<'ready' | 'count' | 'playing' | 'done'>('ready');
  const [score, setScore] = useState(0);
  const [left, setLeft] = useState(SECONDS * 1000);
  const [isBest, setIsBest] = useState(false);
  const [earned, setEarned] = useState(0);
  const [pressed, setPressed] = useState(false);
  const scoreRef = useRef(0);
  const endAt = useRef(0);
  const bestRef = useRef(0);
  bestRef.current = num(demo.games.tap);
  const demoRef = useRef(demo);
  demoRef.current = demo;

  const go = useCallback(() => { endAt.current = Date.now() + SECONDS * 1000; setPhase('playing'); }, []);
  const { count, start } = useCountdown(go);

  useEffect(() => {
    if (phase !== 'playing') return;
    const id = window.setInterval(() => {
      const ms = Math.max(0, endAt.current - Date.now());
      setLeft(ms);
      if (ms === 0) {
        window.clearInterval(id);
        const final = scoreRef.current;
        setIsBest(final > bestRef.current);
        setPhase('done');
        buzz(60);
        setEarned(pointsFor(demoRef.current.history, !!demoRef.current.joined[slug]));
        update((d) => merge(d,
          (s) => (final > num(s.games.tap) ? { games: { ...s.games, tap: fmt(final) } } : {}),
          (s) => recordPlay(s, 'tap', fmt(final)),
          (s) => earnGame(s, slug, 'Tap challenge')));
      }
    }, 50);
    return () => window.clearInterval(id);
  }, [phase, update, slug]);

  const press = () => {
    if (phase === 'ready') { start(); setPhase('count'); return; }
    if (phase !== 'playing') return;
    scoreRef.current += PER_TAP;
    setScore(scoreRef.current);
    buzz(8);
  };
  const again = () => { scoreRef.current = 0; setScore(0); setLeft(SECONDS * 1000); setIsBest(false); setEarned(0); setPhase('ready'); };

  const secs = Math.ceil(left / 1000);
  const elapsed = SECONDS - left / 1000;
  return (
    <Phone>
      <GameHeader slug={slug} title="Tap challenge" right={t('10 วินาที')} />
      <Main pad="14px 20px 22px" gap={14}>
        <div style={sx('display: flex; justify-content: space-between; align-items: baseline')}>
          <span style={sx('font-size: 15px; color: var(--fg-2)')}>{t('เหลือเวลา')}</span>
          <span data-testid="time" style={sx('font-family: var(--font-head); font-size: 28px; font-weight: 500; font-variant-numeric: tabular-nums')}>0:{String(secs).padStart(2, '0')}</span>
        </div>
        <div style={sx('display: flex; gap: 4px')}>
          {Array.from({ length: SECONDS }, (_, i) => <span key={i} style={{ flex: 1, height: 6, borderRadius: 999, background: i < Math.floor(elapsed) ? 'var(--prog)' : 'var(--track)' }} />)}
        </div>
        {phase === 'done' ? (
          <GameOver slug={slug} result={fmt(score)} best={demo.games.tap ?? fmt(score)} isBest={isBest} onAgain={again} points={earned} />
        ) : phase === 'count' ? (
          <CountdownPad n={count || 1} />
        ) : (
          <button type="button" className="nike" data-testid="tap-pad" aria-label={t('แตะเร็วๆ')}
            onPointerDown={(e) => { e.preventDefault(); setPressed(true); press(); }} onPointerUp={() => setPressed(false)} onPointerLeave={() => setPressed(false)}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(); } }}
            style={sx('flex: 1; min-height: 320px; border: 0; border-radius: 28px; background: var(--bg); color: var(--fg); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; cursor: pointer; touch-action: manipulation; user-select: none; -webkit-user-select: none')}>
            <span style={{ ...sx('width: 150px; height: 150px; border-radius: 999px; background: #CEFF00; color: #111111; display: flex; align-items: center; justify-content: center; font-size: 28px; font-weight: 600; transition: transform 60ms ease-out'), transform: pressed ? 'scale(0.9)' : 'scale(1)' }}>{phase === 'ready' ? t('เริ่ม', 'Start') : 'Tap!'}</span>
            <span data-testid="score" style={sx('font-size: 20px; font-weight: 600; font-variant-numeric: tabular-nums')}>{phase === 'ready' ? t('แตะเพื่อเริ่ม · นับ 3-2-1 แล้วแตะให้เร็วที่สุด', 'Tap to start · 3-2-1, then tap as fast as you can') : t(`${fmt(score)} คะแนน`, `Score ${fmt(score)}`)}</span>
          </button>
        )}
      </Main>
      <TabBar active="quests" slug={slug} />
    </Phone>
  );
}
