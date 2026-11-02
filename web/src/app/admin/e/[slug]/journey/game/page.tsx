'use client';
/** J6 — 05 Game: which of the 4 games are on (saved to Event.journey — T6a follows), results and play rules. Design: design/project/J6-GameSetup.dc.html */
import { useEffect, useState } from 'react';
import { sx } from '@/lib/sx';
import { useDemo } from '@/lib/demo';
import { AdminShell, Btn, Chip, G3, Icon, LINE, MUTED, Note, Section, Setting, Stats, TitleBlock, Toggle } from '@/components/admin/ui';
import { J_GAMES, useAe } from '@/data/admin-journey';
import { useSlug } from '@/app/admin/events/_kit';
import type { Reports } from '@/server/admin';

const COLS = '44px 34px 1.1fr 1fr 1.2fr 60px';
const n = (x: number) => x.toLocaleString('en-US');

export default function GameSetup() {
  const a = useAe();
  const slug = useSlug();
  const { demo, act } = useDemo();
  const j = demo.journey[slug] ?? {};
  const on = (k: string) => !j.games || j.games.includes(k);
  const stageOn = !(j.stagesOff ?? []).includes('05');
  const [msg, setMsg] = useState('');
  const [r, setR] = useState<Reports | null>(null);
  useEffect(() => { fetch(`/api/admin/reports?event=${slug}`).then((x) => x.json()).then((x) => { if (x.ok) setR(x); }).catch(() => {}); }, [slug]);
  const rule = (demo.pointRules[slug] ?? []).find((x) => x.stage === '05');

  const save = async (patch: Partial<typeof j>) => { const res = await act({ type: 'admin.journey.save', slug, journey: { ...j, ...patch } }); setMsg(res.ok ? 'Saved — guests see it right away' : `Could not save: ${res.error}`); };
  const toggleGame = (k: string, v: boolean) => { const cur = J_GAMES.map((g) => g.key).filter(on); save({ games: v ? [...cur, k] : cur.filter((x) => x !== k) }); };
  const toggleStage = (v: boolean) => save({ stagesOff: v ? (j.stagesOff ?? []).filter((c) => c !== '05') : [...(j.stagesOff ?? []), '05'] });

  return (
    <AdminShell crumbs={[['Journey', a('/journey')], 'Game']} current="Journey" stage="05"
      right={<><Btn href={`/e/${slug}/games`} icon="eye">Preview as guest</Btn>{msg && <span style={{ fontSize: 13, color: msg.startsWith('Could') ? '#9B3B2F' : '#2F6B4F', alignSelf: 'center' }}>{msg}</span>}</>}
      aside={<Stats title="Game so far" sub={r ? `${n(r.registered)} registered` : '…'} rows={r ? [['Stage done (one game played)', n(r.perStage['05'])], ['Plays', n(r.games.plays)], ['Players', n(r.games.players)], ['Tap challenge best', n(r.games.bestTap)]] : [['Stage done', '…']]} />}>
      <TitleBlock title="05 Game — 4 game types, free play"
        sub="Online mini-games on the guest’s phone, plus the Game Booth (K4). Free play: no chances, no prizes. Guests see their result after every game; the best of each game is kept in their profile."
        right={<span style={sx('display: inline-flex; align-items: center; gap: 8px; font-size: 13px')}>Stage on <Toggle on={stageOn} onChange={toggleStage} label="05 Game on" /></span>} />
      <Section title="Games in this event" sub="Turn a game off to remove it from the guest’s list. At least one game stays on." num={1}>
        <div style={{ overflowX: 'auto' }}>
          <div style={{ minWidth: 560 }}>
            <div style={{ display: 'grid', gridTemplateColumns: COLS, gap: 10, fontSize: 11, fontWeight: 600, color: MUTED, paddingBottom: 6 }}>
              <span>On</span><span /><span>Game</span><span>Type</span><span>Result</span><span>Better</span>
            </div>
            {J_GAMES.map((g) => (
              <div key={g.key} style={{ padding: '10px 0', borderTop: `1px solid ${LINE}`, display: 'grid', gridTemplateColumns: COLS, gap: 10, alignItems: 'center', opacity: on(g.key) ? 1 : 0.45 }}>
                <Toggle on={on(g.key)} onChange={(v) => toggleGame(g.key, v)} label={g.name} />
                <span style={{ width: 34, height: 34, borderRadius: 10, background: G3, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name={g.icon} size={18} /></span>
                <b style={{ fontSize: 14, fontWeight: 600 }}>{g.name}</b>
                <span style={sx('display: flex; flex-direction: column; gap: 2px; align-items: flex-start')}><Chip kind="ink">{g.type}</Chip><span style={{ fontSize: 12, color: MUTED }}>{g.th}</span></span>
                <span style={{ fontSize: 13 }}>{g.res}</span>
                <span style={{ fontSize: 13, color: MUTED }}>{g.better}</span>
              </div>
            ))}
          </div>
        </div>
      </Section>
      <Section title="Rules" num={2}>
        <Setting label="Plays per guest" sub="Play as often as they like; the best result per game is kept"><Chip kind="ink">Unlimited</Chip></Setting>
        <Setting label="Counts as done" sub="05 Game is done after one game"><Chip kind="ink">One game played</Chip></Setting>
        <Setting label="Leaderboard" sub="Top 10 per game, nickname only, no prizes"><Chip kind="ink">On</Chip></Setting>
        <Setting label="Points" sub={rule ? `+${rule.points} per game${rule.cap ? ` · max ${rule.cap} points` : ''} · spin wheel earns nothing` : 'Points are off for this event'}><Btn href={a('/points')}>Point rules</Btn></Setting>
        <Note>Scores are timed on the server; the Game Booth (K4) runs the Tap challenge on a big screen and writes the same records.</Note>
      </Section>
    </AdminShell>
  );
}
