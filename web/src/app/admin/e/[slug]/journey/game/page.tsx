'use client';
/** J6 — 07 Game: 4 game types, free play, results, Game Booth K4. Design: design/project/J6-GameSetup.dc.html */
import { useState } from 'react';
import { sx } from '@/lib/sx';
import { AdminShell, Btn, Chip, G3, Icon, LINE, MUTED, Note, PhonePreview, Section, Select, Setting, Stats, TitleBlock, Toggle, ToggleRow } from '@/components/admin/ui';
import { J_GAMES, useAe } from '@/data/admin-journey';
import { SaveBar } from '../_kit';

const COLS = '44px 34px 1.1fr 1fr 1.2fr 1.1fr 60px';

export default function GameSetup() {
  const a = useAe();
  const [on, setOn] = useState<Record<string, boolean>>({ gm_tap: true, gm_react: true, gm_mem: true, gm_spin: true, lb: true, k4score: true });
  const [asked, setAsked] = useState(false);
  const tg = (k: string) => (v: boolean) => setOn({ ...on, [k]: v });

  return (
    <AdminShell crumbs={[['Journey', a('/journey')], 'Game']} current="Journey" stage="07" right={<SaveBar preview="/e/nike-move-bkk/games" />}
      aside={<>
        <PhonePreview label="Guest preview (T6a)" href="/e/nike-move-bkk/games">
          <span style={{ fontSize: 11, color: '#5A5654' }}>07 Game · 4 ประเภท</span>
          <b style={sx('font-size: 18px; font-weight: 500')}>เลือกเกมที่อยากเล่น</b>
          {J_GAMES.filter((g) => on[g.key]).map((g) => (
            <div key={g.key} style={sx('display: flex; align-items: center; gap: 8px; background: #FFFFFF; border-radius: 14px; padding: 8px 10px')}>
              <span style={sx('width: 30px; height: 30px; border-radius: 10px; background: #F2F8D9; display: flex; align-items: center; justify-content: center; flex: none')}><Icon name={g.icon} size={15} /></span>
              <span style={sx('flex: 1; display: flex; flex-direction: column')}><b style={sx('font-size: 12px; font-weight: 600')}>{g.name}</b><span style={{ fontSize: 10, color: '#5A5654' }}>ประเภท: {g.th}</span></span>
              <span style={sx('height: 26px; padding: 0 10px; border-radius: 999px; background: #231F20; color: #FFFFFF; font-size: 11px; display: flex; align-items: center')}>เล่น</span>
            </div>
          ))}
          <span style={{ fontSize: 10, color: '#5A5654' }}>เล่นได้ไม่จำกัด · จบเกมแล้วดูผลได้ทันที</span>
        </PhonePreview>
        <Stats title="Game today" rows={[['Stage done (one game played)', '1,388'], ['Plays', '4,980'], ['Tap challenge best', '9,120'], ['Reaction fastest', '198 ms'], ['Speed · Tap', '58% of plays', 58], ['Reaction', '24%', 24], ['Memory', '11%', 11], ['Fun · Spin', '7%', 7]]} />
      </>}>
      <TitleBlock title="07 Game — 4 game types, free play"
        sub="Online mini-games on the guest’s phone, plus the Game Booth (K4). There are 4 game types, one game each. Free play: no chances, no prizes. Guests see their result after every game, and the best of each game is kept in their profile."
        right={<Chip kind="ink">4 types</Chip>} />
      <Section title="Games in this event" sub="Each game is custom-built for this event by CAPTURES on one of the platform game types below. Turn a game off to remove it from the guest’s list." num={1}>
        <div style={{ overflowX: 'auto' }}>
          <div style={{ minWidth: 640 }}>
            <div style={{ display: 'grid', gridTemplateColumns: COLS, gap: 10, fontSize: 11, fontWeight: 600, color: MUTED, paddingBottom: 6 }}>
              <span>On</span><span /><span>Game</span><span>Type</span><span>Setting</span><span>Result</span><span>Better</span>
            </div>
            {J_GAMES.map((g) => (
              <div key={g.key} style={{ padding: '10px 0', borderTop: `1px solid ${LINE}`, display: 'grid', gridTemplateColumns: COLS, gap: 10, alignItems: 'center', opacity: on[g.key] ? 1 : 0.45 }}>
                <Toggle on={on[g.key]} onChange={tg(g.key)} label={g.name} />
                <span style={{ width: 34, height: 34, borderRadius: 10, background: G3, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name={g.icon} size={18} /></span>
                <b style={{ fontSize: 14, fontWeight: 600 }}>{g.name}</b>
                <span style={sx('display: flex; flex-direction: column; gap: 2px; align-items: flex-start')}><Chip kind="ink">{g.type}</Chip><span style={{ fontSize: 12, color: MUTED }}>{g.th}</span></span>
                <Select label={g.lab} value={g.val} options={g.opts} />
                <span style={{ fontSize: 13 }}>{g.res}</span>
                <span style={{ fontSize: 13, color: MUTED }}>{g.better}</span>
              </div>
            ))}
          </div>
        </div>
        <Setting label="Build status" sub="All 4 games delivered by CAPTURES on 20 Oct · Nike approved"><Chip kind="ok">Ready</Chip></Setting>
      </Section>
      <Section title="Game types (CAPTURES ID platform list)" sub="A type fixes how the result is worked out and shown, so results, Profile and reports work the same for any custom game." num={2}>
        {[['Speed', 'ความเร็ว', 'Count in a fixed time — higher wins', 'Count'], ['Reaction', 'ความไว', 'Fastest time over rounds — lower wins', 'Milliseconds'],
          ['Memory', 'ความจำ', 'Time to finish — lower wins', 'Seconds'], ['Fun', 'เล่นสนุก', 'Shows what happened; nothing is scored or kept', 'No score']].map(([t, th, rule, unit]) => (
          <Setting key={t} label={`${t} · ${th}`} sub={rule}><Chip kind="ink">{unit}</Chip></Setting>
        ))}
        <Btn icon={asked ? 'check' : 'plus'} onClick={() => setAsked(true)}>{asked ? 'Request sent to CAPTURES' : 'Ask CAPTURES for a new game type'}</Btn>
      </Section>
      <Section title="Results guests see" num={3}>
        <Setting label="After each game" sub="Result screen: this score, best score so far, play again"><Chip kind="ink">Result screen</Chip></Setting>
        <Setting label="My results (T6c)" sub="One line per game type with the best result"><Chip kind="ink">All 4 types</Chip></Setting>
        <Setting label="In Profile (08)" sub="Best per game, under 07 Game"><Chip kind="ink">Best per game</Chip></Setting>
        <Setting label="Spin wheel" sub="Shows what the wheel landed on; nothing is scored or kept"><Chip kind="muted">Fun only</Chip></Setting>
      </Section>
      <Section title="Play rules" num={4}>
        <Setting label="Plays per guest" sub="Play as often as they like"><Chip kind="ink">Unlimited</Chip></Setting>
        <Setting label="Counts as done" sub="07 Game is done after one game"><Chip kind="ink">One game played</Chip></Setting>
        <ToggleRow label="Leaderboard" sub="On for Nike Move Bangkok: top 10 per game, nickname + first letter only, no prizes" on={on.lb} onChange={tg('lb')} />
        <Note>Scores are timed on the server; impossible scores are rejected.</Note>
      </Section>
      <Section title="Game Booth (K4)" num={5}>
        <div style={sx('display: flex; flex-wrap: wrap; gap: 10px')}><Select label="Booth" value="K4 Game Booth · B-05" /><Select label="Game at the booth" value="Tap challenge" options={J_GAMES.map((g) => g.name)} /></div>
        <ToggleRow label="Show the guest’s best and last score" sub="After they scan their Move Pass" on={on.k4score} onChange={tg('k4score')} />
      </Section>
    </AdminShell>
  );
}
