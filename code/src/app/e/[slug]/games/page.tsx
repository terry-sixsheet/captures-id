'use client';
/** T6a — 05 Game: choose one of the 4 game types. Design: design/project/T6a-Game-Intro.dc.html */
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { EB, H1, Icon, Main, Phone, TabBar, ev } from '@/components/guest/ui';
import { GAMES } from '@/data/sample';
import { GAME_INFO } from '@/data/stage-screens';
import { gamesOn } from '@/data/event-screens';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';

export default function GameIntro() {
  const { slug } = useParams<{ slug: string }>();
  const { t } = useLang();
  const { demo } = useDemo();
  const on = gamesOn(demo, slug);
  const games = GAMES.filter((g) => !on || on.includes(g.key)); // the organizer's list (J6)
  return (
    <Phone>
      <header style={sx('padding: 52px 20px 0; display: flex; flex-direction: column; gap: 2px')}>
        <span style={sx(EB)}>05 · Game · Move & play</span>
        <h1 style={sx(`${H1}; font-size: 28px; line-height: 1.2`)}>{t('เลือกเกมที่อยากเล่น')}</h1>
      </header>
      <Main pad="14px 20px 20px" gap={10}>
        <span style={sx('font-size: 15px; color: var(--fg-2)')}>
          <b style={{ color: 'var(--fg)' }}>{t(`${games.length} เกม`, `${games.length} games`)}</b>{t(': ความเร็ว · ความไว · ความจำ · เล่นสนุก — เล่นได้ไม่จำกัด จบเกมแล้วดูผลได้ทันที')}
        </span>
        {games.map((g) => {
          const fun = g.key === 'spin';
          const info = GAME_INFO[g.key];
          const best = demo.games[g.key] ?? '—';
          return (
            <Link key={g.key} href={ev(`/games/${g.route}`, slug)} style={sx('background: var(--surface); border-radius: 24px; padding: 12px 14px; display: flex; align-items: center; gap: 12px; text-decoration: none; color: var(--fg); min-height: 76px')}>
              <span style={sx(`width: 48px; height: 48px; border-radius: 16px; background: ${fun ? 'var(--surface-2)' : 'var(--accent)'}; display: flex; align-items: center; justify-content: center; flex: none`)}><Icon name={g.icon} size={22} /></span>
              <span style={sx('flex: 1; min-width: 0; display: flex; flex-direction: column')}>
                <span style={sx('font-size: 16px; font-weight: 600')}>{g.name} <span style={sx('font-size: 14px; font-weight: 500; color: var(--muted)')}>{t(`· ประเภท: ${g.typeTh}`, `· Type: ${g.typeEn.toLowerCase()}`)}</span></span>
                <span style={sx('font-size: 14px; color: var(--muted)')}>{t(info.th, info.en)}</span>
                {!fun && <span style={sx('font-size: 14px; color: var(--fg-2)')}>{t(`ดีที่สุด: ${best}`, `Best: ${best}`)}</span>}
              </span>
              <span style={sx(`height: 40px; padding: 0 16px; border-radius: 999px; ${fun ? 'background: transparent; border: 1px solid var(--line)' : 'background: var(--cta-bg); color: var(--cta-fg)'}; display: inline-flex; align-items: center; font-size: 15px; font-weight: 500; flex: none`)}>{t('เล่น')}</span>
            </Link>
          );
        })}
        <Link href={ev('/games/results', slug)} style={sx('min-height: 48px; border-radius: 999px; border: 1px solid var(--line); display: flex; align-items: center; justify-content: center; gap: 8px; font-size: 15px; font-weight: 500; text-decoration: none; color: var(--fg)')}>
          <Icon name="trophy" size={18} />{t('ดูผลของฉัน')}
        </Link>
      </Main>
      <TabBar active="quests" slug={slug} />
    </Phone>
  );
}
