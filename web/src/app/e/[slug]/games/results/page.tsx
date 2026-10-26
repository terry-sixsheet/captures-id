'use client';
/** T6c — 07 Game: my results per game type + leaderboard per game (top 10, Tap / Reaction / Memory). Design: design/project/T6c-Game-Score.dc.html */
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { BackHeader, Btn, Hl, Icon, Main, Note, Phone, TabBar, ev } from '@/components/guest/ui';
import { GAMES } from '@/data/sample';
import { GAME_INFO, gameMeta } from '@/data/stage-screens';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';

const num = (s?: string) => (s ? Number(s.replace(/[^0-9]/g, '')) || 0 : 0);
const secs = (v?: string) => { if (!v || !v.includes(':')) return 0; const [m, x] = v.split(':').map(Number); return m * 60 + x; };
type Board = 'tap' | 'reaction' | 'memory';
/** My best as a number for each board, and how a score is shown. Reaction and Memory: lower is better. */
const BOARD: Record<Board, { name: string; mine: (v?: string) => number; show: (n: number) => string; lowWins: boolean }> = {
  tap: { name: 'Tap challenge', mine: num, show: (n) => n.toLocaleString('en-US'), lowWins: false },
  reaction: { name: 'Reaction', mine: num, show: (n) => `${n} ms`, lowWins: true },
  memory: { name: 'Memory', mine: secs, show: (n) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`, lowWins: true },
};

function LbRow({ rank, name, score, me }: { rank: string; name: string; score: string; me?: boolean }) {
  return (
    <div style={sx(`display: flex; align-items: center; gap: 12px; border-top: 1px solid var(--line); font-size: 15px; ${me ? 'background: var(--accent); margin: 0 -16px; padding: 8px 16px' : 'padding: 8px 0'}`)}>
      <span style={sx('width: 28px; font-weight: 600; font-variant-numeric: tabular-nums')}>{rank}</span>
      <span style={{ flex: 1, fontWeight: me ? 600 : 400 }}>{name}</span>
      <b style={sx('font-weight: 600; font-variant-numeric: tabular-nums')}>{score}</b>
    </div>
  );
}

export default function GameResults() {
  const { slug } = useParams<{ slug: string }>();
  const { t } = useLang();
  const { demo } = useDemo();
  const meta = gameMeta(demo);
  const tap = demo.games.tap;
  const me = `${demo.member.nickname} ${demo.member.nickname === 'Best' ? 'B.' : ''}`.trim();

  // Leaderboard for the chosen game: other guests + me, top 10.
  const [board, setBoard] = useState<Board>('tap');
  const B = BOARD[board];
  const myScore = B.mine(demo.games[board]);
  const others = ((demo.extra[`leaderboards:${slug}`] as Record<Board, { name: string; score: number }[]> | undefined)?.[board]) ?? [];
  const rows = [...others.map((r) => ({ ...r, me: false })), ...(myScore ? [{ name: me, score: myScore, me: true }] : [])]
    .sort((a, b) => (B.lowWins ? a.score - b.score : b.score - a.score)).slice(0, 10);
  const myIdx = rows.findIndex((r) => r.me);
  const [all, setAll] = useState(false);
  const shown = all ? rows : myIdx >= 0 && myIdx < 4 ? rows.slice(0, 4) : rows.slice(0, 3);

  const sub = (key: string, typeTh: string, typeEn: string) => {
    const m = meta[key];
    const info = GAME_INFO[key];
    if (key === 'spin') return m ? t(`${typeTh} · เล่น ${m.plays} ครั้ง · ${m.at}`, `${typeEn} · Played ${m.plays} times · ${m.at}`) : t(`${typeTh} · ไม่มีคะแนน`, `${typeEn} · No score`);
    if (!m) return t(`${typeTh} · ยังไม่ได้เล่น`, `${typeEn} · Not played yet`);
    if (key === 'reaction') return t(`${typeTh} · ${info.playsTh} · ${m.at}`, `${typeEn} · ${info.playsEn} · ${m.at}`);
    return t(`${typeTh} · เล่น ${m.plays} ครั้ง · ${m.at}`, `${typeEn} · Played ${m.plays} times · ${m.at}`);
  };

  return (
    <Phone>
      <BackHeader href={ev('/games', slug)} label={t('กลับไปเลือกเกม')} eyebrow={t('ผลของฉัน · Move & play')} />
      <Main pad="14px 20px 22px" gap={12}>
        <section className="nike" style={sx('background: var(--bg); color: var(--fg); border-radius: 28px; padding: 18px; display: flex; flex-direction: column; gap: 6px')}>
          <span style={sx('font-size: 14px; color: var(--muted)')}>{t('คะแนนดีที่สุด · Tap challenge')}</span>
          <span style={sx('font-family: var(--font-head); font-size: 34px; font-weight: 500; line-height: 1.1; font-variant-numeric: tabular-nums')}>{tap ?? '—'}</span>
          <span style={sx('display: inline-flex; align-items: center; gap: 8px; font-size: 17px; font-weight: 600')}>
            <Icon name="users" size={20} />{tap ? <>{t('เก็บไว้ใน')}<Hl>{t('โปรไฟล์')}</Hl>{t('แล้ว')}</> : t('เล่นเกมแล้วคะแนนจะเก็บไว้ในโปรไฟล์', 'Play a game and your score is saved to your profile')}
          </span>
        </section>
        <section style={sx('background: var(--surface); border-radius: 24px; padding: 4px 16px 6px; display: flex; flex-direction: column')}>
          {GAMES.map((g, i) => {
            const val = g.key === 'spin' ? '—' : demo.games[g.key] ?? '—';
            return (
              <div key={g.key} style={sx(`display: flex; align-items: center; gap: 12px; padding: 10px 0; ${i ? 'border-top: 1px solid var(--line)' : ''}`)}>
                <span style={sx(`width: 40px; height: 40px; border-radius: 14px; background: ${g.key === 'tap' ? 'var(--lime)' : 'var(--surface-2)'}; display: flex; align-items: center; justify-content: center; flex: none`)}><Icon name={g.icon} size={18} /></span>
                <span style={sx('flex: 1; min-width: 0; display: flex; flex-direction: column')}>
                  <span style={sx('font-size: 15px; font-weight: 600')}>{g.name}</span>
                  <span style={sx('font-size: 14px; color: var(--muted)')}>{sub(g.key, g.typeTh, g.typeEn)}</span>
                </span>
                <span style={sx('font-size: 18px; font-weight: 600; white-space: nowrap; font-variant-numeric: tabular-nums')}>{val}</span>
              </div>
            );
          })}
        </section>
        <section style={sx('background: var(--surface); border-radius: 24px; padding: 14px 16px; display: flex; flex-direction: column')}>
          <div style={sx('display: flex; justify-content: space-between; align-items: baseline; gap: 8px; padding-bottom: 4px')}>
            <b style={sx('font-size: 17px; font-weight: 600')}>{t('อันดับในงาน', 'Event leaderboard')}</b>
            <span style={sx('font-size: 14px; color: var(--muted); white-space: nowrap')}>{t('อัปเดต 14:52')}</span>
          </div>
          <div role="tablist" aria-label={t('เลือกเกม', 'Pick a game')} style={sx('display: flex; gap: 6px; padding: 4px 0 8px; flex-wrap: wrap')}>
            {(Object.keys(BOARD) as Board[]).map((k) => (
              <button key={k} type="button" role="tab" aria-selected={board === k} onClick={() => setBoard(k)}
                style={sx(`min-height: 44px; padding: 0 14px; border-radius: 999px; font-size: 14px; font-weight: 500; cursor: pointer; ${board === k ? 'background: var(--cta-bg); color: var(--cta-fg); border: 0' : 'background: transparent; color: var(--fg); border: 1px solid var(--line)'}`)}>{BOARD[k].name}</button>
            ))}
          </div>
          {shown.map((r) => <LbRow key={r.name} rank={String(rows.indexOf(r) + 1)} name={r.me ? t(`คุณ · ${r.name}`, `You · ${r.name}`) : r.name} score={B.show(r.score)} me={r.me} />)}
          {!all && myIdx >= shown.length && (
            <>
              <LbRow rank="…" name="" score="" />
              <LbRow rank={String(myIdx + 1)} name={t(`คุณ · ${me}`, `You · ${me}`)} score={B.show(rows[myIdx].score)} me />
            </>
          )}
          {myIdx < 0 && <span style={sx('font-size: 14px; color: var(--muted); padding-top: 6px')}>{myScore ? t(`คุณยังไม่ติด 10 อันดับ — ลองเล่น ${B.name} อีกครั้ง`, `You are not in the top 10 yet — try ${B.name} again`) : t(`ยังไม่ได้เล่น ${B.name}`, `You haven’t played ${B.name} yet`)}</span>}
          <button type="button" onClick={() => setAll((v) => !v)} style={sx('align-self: flex-start; min-height: 44px; background: none; border: 0; padding: 0; font-size: 14px; color: var(--fg-2); text-decoration: underline; cursor: pointer')}>{all ? t('ย่อ', 'Show less') : t(`ดูทั้ง ${rows.length} อันดับ`, `See all ${rows.length}`)}</button>
          <span style={sx('font-size: 14px; color: var(--muted); padding-top: 6px')}>{t('แสดงแค่ชื่อเล่น + อักษรแรก · 10 อันดับต่อเกม · ไม่มีของรางวัล')}</span>
        </section>
        <Note icon="info">{t('เล่นซ้ำได้ไม่จำกัด · เก็บคะแนนที่ดีที่สุดของแต่ละเกม')}</Note>
        <div style={sx('margin-top: auto; display: flex; flex-direction: column; gap: 10px')}>
          <Btn href={ev('/games', slug)} icon="game">{t('เล่นเกมอื่น')}</Btn>
          <Btn href={ev('/profile', slug)} kind="secondary" icon="users">{t('ดูโปรไฟล์ของฉัน')}</Btn>
        </div>
      </Main>
      <TabBar active="quests" slug={slug} />
    </Phone>
  );
}
