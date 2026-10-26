'use client';
/** T6d — 07 Game: Reaction — 3 rounds, tap the moment the pad turns lime; best (lowest) time saved to demo.games.reaction, +5 points. Design: design/project/T6d-Game-Reaction.dc.html */
import { useParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Icon, Main, Phone, TabBar } from '@/components/guest/ui';
import { earnGame, merge, recordPlay } from '@/data/stage-screens';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';
import { GameHeader, GameOver, buzz, pointsFor } from '../kit';

const ROUNDS = 3;
const ms = (s?: string) => (s ? Number(s.replace(/[^0-9]/g, '')) || 0 : 0);

export default function ReactionGame() {
  const { slug } = useParams<{ slug: string }>();
  const { t } = useLang();
  const { demo, update } = useDemo();
  const [times, setTimes] = useState<number[]>([]);
  const [phase, setPhase] = useState<'ready' | 'wait' | 'go' | 'early' | 'between' | 'done'>('ready');
  const [isBest, setIsBest] = useState(false);
  const [earned, setEarned] = useState(0);
  const goAt = useRef(0);
  const timer = useRef<number | undefined>(undefined);
  const bestRef = useRef(0);
  bestRef.current = ms(demo.games.reaction);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const arm = () => {
    setPhase('wait');
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => { goAt.current = performance.now(); setPhase('go'); buzz(30); }, 1200 + Math.random() * 1800);
  };

  const finish = (all: number[]) => {
    const best = Math.min(...all);
    const prev = bestRef.current;
    setIsBest(!prev || best < prev);
    setEarned(pointsFor(demo.history, !!demo.joined[slug]));
    setPhase('done');
    update((d) => merge(d,
      (s) => (!ms(s.games.reaction) || best < ms(s.games.reaction) ? { games: { ...s.games, reaction: `${best} ms` } } : {}),
      (s) => recordPlay(s, 'reaction', `${best} ms`),
      (s) => earnGame(s, slug, 'Reaction')));
  };

  const press = () => {
    if (phase === 'ready' || phase === 'between' || phase === 'early') return arm();
    if (phase === 'wait') { window.clearTimeout(timer.current); setPhase('early'); buzz(80); return; }
    if (phase === 'go') {
      const next = [...times, Math.round(performance.now() - goAt.current)];
      setTimes(next);
      if (next.length >= ROUNDS) finish(next); else setPhase('between');
    }
  };
  const again = () => { setTimes([]); setIsBest(false); setEarned(0); setPhase('ready'); };

  const round = Math.min(times.length + 1, ROUNDS);
  const go = phase === 'go';
  const pad: Record<string, [string, string]> = {
    ready: [t('แตะเพื่อเริ่ม', 'Tap to start'), t('รอให้จอเปลี่ยนสี แล้วแตะให้ไวที่สุด', 'Wait for the colour change, then tap as fast as you can')],
    wait: [t('รอ…', 'Wait…'), t('แตะเมื่อจอเปลี่ยนสี', 'Tap when the screen changes colour')],
    go: [t('แตะเลย!'), t('จอเปลี่ยนสีแล้ว')],
    early: [t('เร็วไป!', 'Too soon!'), t('แตะเพื่อเริ่มรอบนี้ใหม่', 'Tap to restart this round')],
    between: [`${times[times.length - 1] ?? 0} ms`, t(`แตะเพื่อเริ่มรอบ ${round}`, `Tap to start round ${round}`)],
  };

  return (
    <Phone>
      <GameHeader slug={slug} title="Reaction" right={t(`รอบ ${round} / ${ROUNDS}`, `Round ${round} / ${ROUNDS}`)} />
      <Main pad="14px 20px 22px" gap={14}>
        <div style={sx('display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px')}>
          {Array.from({ length: ROUNDS }, (_, i) => (
            <span key={i} style={sx('background: var(--surface); border-radius: 16px; padding: 10px; display: flex; flex-direction: column')}>
              <span style={sx('font-size: 14px; color: var(--muted)')}>{t(`รอบ ${i + 1}`, `Round ${i + 1}`)}</span>
              <b style={sx('font-size: 16px; font-variant-numeric: tabular-nums')}>{times[i] != null ? `${times[i]} ms` : i === times.length && phase !== 'done' ? t('ตอนนี้') : '—'}</b>
            </span>
          ))}
        </div>
        {phase === 'done' ? (
          <GameOver slug={slug} result={t(`${Math.min(...times)} ms · เฉลี่ย ${Math.round(times.reduce((a, b) => a + b, 0) / times.length)} ms`, `${Math.min(...times)} ms · average ${Math.round(times.reduce((a, b) => a + b, 0) / times.length)} ms`)} best={demo.games.reaction ?? '—'} isBest={isBest} onAgain={again} points={earned} />
        ) : (
          <button type="button" data-testid="reaction-pad" data-phase={phase} aria-label={t('แตะเมื่อจอเป็นสีเขียว')} onPointerDown={(e) => { e.preventDefault(); press(); }} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(); } }}
            style={sx(`flex: 1; min-height: 320px; border: 0; border-radius: 28px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; cursor: pointer; touch-action: manipulation; user-select: none; -webkit-user-select: none; ${go ? 'background: #CEFF00; color: #111111' : 'background: #111111; color: #FFFFFF'}`)}>
            <Icon name={phase === 'early' ? 'warn' : phase === 'wait' ? 'clock' : 'bolt'} size={56} sw={2.2} />
            <span style={sx('font-size: 28px; font-weight: 600; font-variant-numeric: tabular-nums')}>{pad[phase][0]}</span>
            <span style={sx('font-size: 15px; padding: 0 16px')}>{pad[phase][1]}</span>
          </button>
        )}
      </Main>
      <TabBar active="quests" slug={slug} />
    </Phone>
  );
}
