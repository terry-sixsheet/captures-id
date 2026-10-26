'use client';
/** T6e — 07 Game: Memory — 12 cards (6 pairs of shoes), clock starts on the first card; best time saved to demo.games.memory, +5 points. Design: design/project/T6e-Game-Memory.dc.html */
import { useParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Icon, Main, NikeLogo, Phone, TabBar } from '@/components/guest/ui';
import { SHOES, earnGame, merge, recordPlay } from '@/data/stage-screens';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';
import { GameHeader, GameOver, buzz, pointsFor } from '../kit';

const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const secs = (v?: string) => { if (!v || !v.includes(':')) return 0; const [m, s] = v.split(':').map(Number); return m * 60 + s; };
const deck = () => SHOES.flatMap((s) => [s, s]);
function shuffle<T>(a: T[]) { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }

export default function MemoryGame() {
  const { slug } = useParams<{ slug: string }>();
  const { t } = useLang();
  const { demo, update } = useDemo();
  const [cards, setCards] = useState<string[]>(deck);
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [startAt, setStartAt] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [isBest, setIsBest] = useState(false);
  const [moves, setMoves] = useState(0);
  const [earned, setEarned] = useState(0);
  const bestRef = useRef(0);
  bestRef.current = secs(demo.games.memory);
  const done = matched.length === SHOES.length;

  useEffect(() => { setCards(shuffle(deck())); }, []);
  useEffect(() => {
    if (!startAt || done) return;
    const id = window.setInterval(() => setElapsed(Math.floor((Date.now() - startAt) / 1000)), 250);
    return () => window.clearInterval(id);
  }, [startAt, done]);

  const flip = (i: number) => {
    if (done || open.includes(i) || matched.includes(cards[i]) || open.length === 2) return;
    if (!startAt) setStartAt(Date.now());
    const next = [...open, i];
    setOpen(next);
    if (next.length < 2) return;
    const [a, b] = next;
    setMoves((m) => m + 1);
    if (cards[a] === cards[b]) {
      const m = [...matched, cards[a]];
      const last = m.length === SHOES.length;
      const total = Math.max(1, Math.floor((Date.now() - (startAt || Date.now())) / 1000));
      buzz(20);
      window.setTimeout(() => { setMatched(m); setOpen([]); if (last) setElapsed(total); }, 250);
      if (last) {
        setIsBest(!bestRef.current || total < bestRef.current);
        setEarned(pointsFor(demo.history, !!demo.joined[slug]));
        update((d) => merge(d,
          (s) => (!secs(s.games.memory) || total < secs(s.games.memory) ? { games: { ...s.games, memory: fmtTime(total) } } : {}),
          (s) => recordPlay(s, 'memory', fmtTime(total)),
          (s) => earnGame(s, slug, 'Memory')));
      }
    } else {
      window.setTimeout(() => setOpen([]), 700);
    }
  };
  const again = () => { setCards(shuffle(deck())); setOpen([]); setMatched([]); setStartAt(0); setElapsed(0); setIsBest(false); setMoves(0); setEarned(0); };

  return (
    <Phone>
      <GameHeader slug={slug} title="Memory" right={t('6 คู่')} />
      <Main pad="14px 20px 22px" gap={14}>
        <div style={sx('display: flex; justify-content: space-between; font-size: 15px')}>
          <span>{t('จับคู่แล้ว')} <b data-testid="pairs">{matched.length} / {SHOES.length}</b> · {t(`เปิด ${moves} ครั้ง`, `${moves} tries`)}</span>
          <span style={{ color: 'var(--fg-2)' }}>{t('เวลา')} <b style={{ fontVariantNumeric: 'tabular-nums' }}>{fmtTime(elapsed)}</b></span>
        </div>
        {done ? (
          <GameOver slug={slug} result={t(`${fmtTime(elapsed)} · ${moves} ครั้ง`, `${fmtTime(elapsed)} · ${moves} tries`)} best={demo.games.memory ?? fmtTime(elapsed)} isBest={isBest} onAgain={again} points={earned} />
        ) : (
          <>
            <div style={sx('display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px')}>
              {cards.map((c, i) => {
                const isMatched = matched.includes(c);
                const isOpen = open.includes(i);
                const base = 'aspect-ratio: 1; border-radius: 16px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; cursor: pointer; padding: 0; width: 100%';
                const label = isMatched ? t(`จับคู่แล้ว · ${c}`, `Matched · ${c}`) : isOpen ? c : t(`การ์ดใบที่ ${i + 1}`, `Card ${i + 1}`);
                return isMatched ? (
                  <span key={i} aria-label={label} style={sx(`${base}; background: var(--surface); color: var(--muted); opacity: .55; cursor: default`)}><Icon name="check" size={22} sw={2.4} /></span>
                ) : isOpen ? (
                  <button key={i} type="button" aria-label={label} style={sx(`${base}; background: var(--accent); border: 2px solid var(--fg); color: var(--fg)`)}>
                    <Icon name="bag" size={26} sw={1.8} /><span style={sx('font-size: 14px; font-weight: 600')}>{c}</span>
                  </button>
                ) : (
                  <button key={i} type="button" data-testid="card" data-i={i} aria-label={label} onClick={() => flip(i)} className="nike" style={sx(`${base}; background: #111111; border: 0`)}><NikeLogo size={24} /></button>
                );
              })}
            </div>
            <span style={sx('font-size: 14px; color: var(--muted); text-align: center')}>{t('เปิดทีละ 2 ใบ ถ้าเป็นรองเท้ารุ่นเดียวกันจะจับคู่ได้')}</span>
          </>
        )}
      </Main>
      <TabBar active="quests" slug={slug} />
    </Phone>
  );
}
