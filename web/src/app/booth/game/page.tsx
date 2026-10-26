'use client';
/** K4 — 07 Game booth screen (720×1280 kiosk), Nike theme, scaled to the window. Playable: Start → 3-2-1 → tap the screen for 10 s →
 * score; the best goes to the guest's profile like a game on the phone (demo.games.tap, +5 points). Design: design/project/K4-Game.dc.html */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Chip, Hl, Icon, NikeLogo } from '@/components/guest/ui';
import { earnGame, gameMeta, merge, recordPlay, type PlayResult } from '@/data/stage-screens';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';
import { buzz, useCountdown } from '../../e/[slug]/games/kit';
import { BoothFrame, KCARD, KH1 } from '../frame';

const EVENT = 'nike-move-bkk';
const SECONDS = 10;
const PER_TAP = 140;
const fmt = (n: number) => n.toLocaleString('en-US');
const num = (s?: string) => (s ? Number(s.replace(/[^0-9]/g, '')) || 0 : 0);

function Fact({ title, sub }: { title: string; sub: string }) {
  return (
    <div style={sx(`${KCARD}; padding: 18px; display: flex; flex-direction: column; gap: 8px`)}>
      <span style={sx('width: 44px; height: 44px; background: var(--prog); color: var(--on-prog); display: inline-flex; align-items: center; justify-content: center')}><Icon name="check" size={24} sw={3} /></span>
      <span style={sx('font-size: 26px; font-weight: 600; line-height: 1.2')}>{title}</span>
      <span style={sx('font-size: 15px; color: var(--muted)')}>{sub}</span>
    </div>
  );
}

export default function GameBooth() {
  const { t } = useLang();
  const { demo, update } = useDemo();
  const [phase, setPhase] = useState<'idle' | 'count' | 'playing' | 'done'>('idle');
  const [score, setScore] = useState(0);
  const [left, setLeft] = useState(SECONDS * 1000);
  const [isBest, setIsBest] = useState(false);
  const [pressed, setPressed] = useState(false);
  const scoreRef = useRef(0);
  const endAt = useRef(0);
  const bestRef = useRef(0);
  bestRef.current = num(demo.games.tap);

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
        update((d) => merge(d,
          (s) => (final > num(s.games.tap) ? { games: { ...s.games, tap: fmt(final) } } : {}),
          (s) => recordPlay(s, 'tap', fmt(final)),
          (s) => earnGame(s, EVENT, 'Tap challenge · Game Booth')));
      }
    }, 50);
    return () => window.clearInterval(id);
  }, [phase, update]);

  const begin = () => { scoreRef.current = 0; setScore(0); setLeft(SECONDS * 1000); setIsBest(false); setPhase('count'); start(); };
  const tap = () => { if (phase !== 'playing') return; scoreRef.current += PER_TAP; setScore(scoreRef.current); buzz(8); };

  const move = (demo.extra.playResult as PlayResult | undefined)?.type ?? 'Speed';
  const meta = gameMeta(demo).tap;
  const rows: [string, string][] = [
    [t('ดีที่สุดของคุณ'), demo.games.tap ?? '—'],
    [t('ครั้งล่าสุด', 'Last time'), meta?.last ? `${meta.last} · ${meta.at}` : '—'],
  ];
  const secs = Math.ceil(left / 1000);

  return (
    <BoothFrame label="K4 Game booth">
      <header style={sx('padding: 36px 40px 0; display: flex; justify-content: space-between; align-items: center')}>
        <span style={sx('display: inline-flex; align-items: center; gap: 14px')}>
          <NikeLogo size={44} />
          <span style={sx('font-size: 14px; color: var(--muted); font-weight: 500')}>07 · Game Booth</span>
        </span>
        <span style={{ marginRight: 72 }}><Chip kind="ok">Online</Chip></span>
      </header>

      {phase === 'idle' && (
        <main style={sx('flex: 1; min-height: 0; padding: 32px 40px 40px; display: flex; flex-direction: column; gap: 20px; position: relative')}>
          <div style={sx(`${KCARD}; display: flex; align-items: center; gap: 16px; padding: 16px 20px`)}>
            <span style={sx('width: 64px; height: 80px; flex: none; background: var(--media-2); border-radius: 14px; display: flex; align-items: flex-end; padding: 6px')}>
              <span style={sx('font-size: 14px; font-weight: 500; background: var(--tag-bg); color: var(--tag-fg); padding: 0 8px; border-radius: 999px')}>{t('ล่าสุด')}</span>
            </span>
            <span style={sx('flex: 1; display: flex; flex-direction: column')}>
              <span style={sx('font-size: 30px; font-weight: 600; line-height: 1.2')}>Welcome back, {demo.member.nickname || 'guest'}</span>
              <span style={sx('font-size: 16px; color: var(--muted)')}>{t('สแกน Move Pass แล้ว · 14:30')}</span>
            </span>
            <Chip kind="accent">Move type: {move}</Chip>
          </div>
          <h1 style={sx(KH1)}>Ready to<br /><Hl>move & play?</Hl></h1>
          <div style={sx('display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px')}>
            <Fact title={t('10 วินาที')} sub={t('แตะให้เร็วที่สุด')} />
            <Fact title={t('เล่นได้ไม่จำกัด')} sub={t('เล่นฟรี ไม่มีของรางวัล')} />
            <Fact title={t('เข้าโปรไฟล์')} sub={t('เก็บคะแนนดีที่สุด')} />
          </div>
          <div style={sx('display: flex; flex-direction: column; gap: 4px')}>
            <span style={sx('font-size: 36px; font-weight: 600; line-height: 1.2')}>10 sec challenge</span>
            <span style={sx('font-size: 20px; color: var(--muted)')}>{t('Tap as fast as you can — แตะให้เร็วที่สุดใน 10 วินาที', 'Tap as fast as you can in 10 seconds')}</span>
          </div>
          <div style={sx('display: flex; flex-direction: column; gap: 6px')}>
            {rows.map(([k, v]) => (
              <div key={k} style={sx(`${KCARD}; display: flex; justify-content: space-between; padding: 14px 18px; font-size: 22px`)}>
                <span style={{ fontWeight: 600 }}>{k}</span><b style={sx('font-weight: 600; font-variant-numeric: tabular-nums')}>{v}</b>
              </div>
            ))}
          </div>
          <button type="button" data-testid="booth-start" onClick={begin}
            style={sx('margin-top: auto; height: 96px; border: 0; background: var(--cta-bg); color: var(--cta-fg); display: flex; align-items: center; justify-content: center; gap: 14px; font-size: 32px; font-weight: 600; cursor: pointer')}>
            Start<Icon name="bolt" size={34} sw={2.6} />
          </button>
        </main>
      )}

      {phase === 'count' && (
        <main role="status" aria-live="assertive" style={sx('flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px')}>
          <span style={sx('font-size: 28px; color: var(--muted)')}>{t('เตรียมตัว…', 'Get ready…')}</span>
          <span key={count} style={sx('font-family: var(--font-head); font-size: 320px; font-weight: 600; line-height: 1; color: #CEFF00')}>{count || 1}</span>
        </main>
      )}

      {phase === 'playing' && (
        <main style={sx('flex: 1; min-height: 0; padding: 24px 40px 40px; display: flex; flex-direction: column; gap: 20px')}>
          <div style={sx('display: flex; justify-content: space-between; align-items: baseline')}>
            <span style={sx('font-size: 28px; color: var(--muted)')}>{t('เหลือเวลา')}</span>
            <span style={sx('font-family: var(--font-head); font-size: 72px; font-weight: 600; font-variant-numeric: tabular-nums')}>0:{String(secs).padStart(2, '0')}</span>
          </div>
          <button type="button" data-testid="booth-pad" aria-label={t('แตะเร็วๆ')}
            onPointerDown={(e) => { e.preventDefault(); setPressed(true); tap(); }} onPointerUp={() => setPressed(false)} onPointerLeave={() => setPressed(false)}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(); } }}
            style={sx('flex: 1; border: 0; border-radius: 40px; background: var(--surface); color: var(--fg); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 28px; cursor: pointer; touch-action: manipulation; user-select: none')}>
            <span style={{ ...sx('width: 380px; height: 380px; border-radius: 999px; background: #CEFF00; color: #111111; display: flex; align-items: center; justify-content: center; font-size: 72px; font-weight: 700; transition: transform 60ms ease-out'), transform: pressed ? 'scale(0.92)' : 'scale(1)' }}>Tap!</span>
            <span data-testid="booth-score" style={sx('font-size: 56px; font-weight: 600; font-variant-numeric: tabular-nums')}>{fmt(score)}</span>
          </button>
        </main>
      )}

      {phase === 'done' && (
        <main style={sx('flex: 1; padding: 40px; display: flex; flex-direction: column; justify-content: center; gap: 24px; text-align: center')}>
          <span style={sx('font-size: 28px; color: var(--muted)')}>{t('ผลรอบนี้', 'This round')}</span>
          <span data-testid="booth-result" style={sx('font-family: var(--font-head); font-size: 140px; font-weight: 600; line-height: 1; font-variant-numeric: tabular-nums')}>{fmt(score)}</span>
          <span style={sx('font-size: 32px; font-weight: 600')}>{isBest ? <Hl>{t('สถิติใหม่!', 'New best!')}</Hl> : t(`ดีที่สุดของคุณ: ${demo.games.tap ?? fmt(score)}`, `Your best: ${demo.games.tap ?? fmt(score)}`)}</span>
          <span style={sx('font-size: 22px; color: var(--muted)')}>{t('ผลเข้าโปรไฟล์ของคุณแล้ว · ดูบนมือถือในแท็บ Quest → Game', 'Saved to your profile · see it on your phone in Quest → Game')}</span>
          <div style={sx('display: flex; gap: 16px; margin-top: 24px')}>
            <button type="button" onClick={begin} style={sx('flex: 1; height: 96px; border: 0; background: var(--cta-bg); color: var(--cta-fg); font-size: 30px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 12px')}><Icon name="refresh" size={30} sw={2.4} />{t('เล่นอีกครั้ง', 'Play again')}</button>
            <button type="button" onClick={() => setPhase('idle')} style={sx('flex: 1; height: 96px; border: 2px solid var(--line); background: transparent; color: var(--fg); font-size: 30px; font-weight: 600; cursor: pointer')}>{t('เสร็จแล้ว', 'Done')}</button>
          </div>
        </main>
      )}
    </BoothFrame>
  );
}
