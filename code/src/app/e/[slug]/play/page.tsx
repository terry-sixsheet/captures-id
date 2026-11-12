'use client';
/** T5a — 03 Play: pick a booth game, flow strip, continue to the quiz. Design: design/project/T5a-Quiz-Intro.dc.html */
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Btn, Chip, EB, H1, Icon, Main, Phone, TabBar, ev } from '@/components/guest/ui';
import { PLAY_GAMES, playGameOf } from '@/data/stage-screens';
import { playGamesOn } from '@/data/event-screens';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';

function Step({ icon, title, sub, on }: { icon: string; title: string; sub: string; on?: boolean }) {
  return (
    <div style={sx('flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center')}>
      <span style={sx(`width: 52px; height: 52px; border-radius: 999px; color: var(--fg); display: flex; align-items: center; justify-content: center; ${on ? 'background: var(--lime)' : 'background: var(--surface); border: 1px solid var(--line)'}`)}>
        <Icon name={icon} size={22} />
      </span>
      <span style={sx('font-size: 14px; font-weight: 600; line-height: 1.3')}>{title}</span>
      <span style={sx('font-size: 14px; color: var(--muted); line-height: 1.3')}>{sub}</span>
    </div>
  );
}

const Arrow = () => <span aria-hidden="true" style={sx('padding-top: 16px; color: var(--fg-2); flex: none')}><Icon name="arrow" size={16} /></span>;

export default function PlayIntro() {
  const { slug } = useParams<{ slug: string }>();
  const { t } = useLang();
  const { demo, act } = useDemo();
  const picked = playGameOf(demo.extra.playGame).key;
  const on = playGamesOn(demo, slug);
  const games = PLAY_GAMES.filter((g) => !on || on.includes(g.key)); // the organizer's list (J3)
  return (
    <Phone>
      <div style={sx('height: 236px; flex: none; background: var(--surface-2); border-radius: 0 0 24px 24px; position: relative; display: flex; flex-direction: column; justify-content: flex-end; gap: 6px; padding: 20px')}>
        <Link href={ev('/quests', slug)} aria-label={t('กลับไปหน้า Quest')} style={sx('position: absolute; top: 52px; left: 20px; width: 44px; height: 44px; background: var(--surface); color: var(--fg); display: inline-flex; align-items: center; justify-content: center; border-radius: 999px')}>
          <Icon name="back" size={20} sw={2.2} />
        </Link>
        <span style={sx('position: absolute; top: 58px; right: 20px; display: flex')}><Chip>Play Booth</Chip></span>
        <span style={sx(`${EB}; display: inline-flex; align-items: center; gap: 6px`)}><Icon name="game" size={16} />03 · Play</span>
        <h1 style={sx(`${H1}; font-size: 28px; line-height: 1.2`)}>Hey {demo.member.nickname} 👋<br />What’s your move?</h1>
      </div>
      <Main pad="18px 20px 24px" gap={12}>
        <span style={sx('font-size: 17px; font-weight: 600')}>{t('เลือกเกมที่จะเล่นที่บูธ')}</span>
        <span style={sx('font-size: 14px; color: var(--muted); margin-top: -6px')}>{t('เกมออฟไลน์ เล่นกับทีมงานที่ Play Booth — ไม่ต้องใช้มือถือตอนเล่น')}</span>
        {games.map((g) => {
          const on = g.key === picked;
          return (
            <button key={g.key} type="button" aria-pressed={on} onClick={() => act({ type: 'pref.set', slug, key: 'playGame', value: g.key })}
              style={sx(`${on ? 'border: 2px solid var(--fg); background: var(--accent)' : 'border: 1px solid var(--line); background: var(--surface)'}; border-radius: 20px; padding: 12px 14px; display: flex; align-items: center; gap: 12px; text-align: left; color: var(--fg); cursor: pointer; width: 100%; min-height: 68px`)}>
              <span style={sx('width: 40px; height: 40px; border-radius: 999px; background: var(--surface-2); display: flex; align-items: center; justify-content: center; flex: none')}><Icon name="game" size={18} /></span>
              <span style={sx('flex: 1; display: flex; flex-direction: column')}>
                <b style={sx('font-size: 16px; font-weight: 600')}>{g.name}</b>
                <span style={sx('font-size: 14px; color: var(--muted)')}>{t(g.th, g.en)}</span>
              </span>
              {on && <Icon name="check" size={18} sw={3} />}
            </button>
          );
        })}
        <section style={sx('background: var(--surface); border-radius: 24px; padding: 14px; display: flex; flex-direction: column; gap: 10px')}>
          <div style={sx('display: flex; align-items: flex-start; gap: 4px')}>
            <Step icon="game" title={t('เล่นที่บูธ')} sub={t('กับทีมงาน')} on />
            <Arrow />
            <Step icon="quiz" title={t('ตอบ Quiz')} sub={t('4 ข้อ · ถ้ามี')} />
            <Arrow />
            <Step icon="scan" title={t('สแกน QR')} sub={t('ดูผลของคุณ')} />
          </div>
        </section>
        <div style={sx('margin-top: auto; display: flex; flex-direction: column; gap: 10px')}>
          <Btn href={ev('/play/quiz', slug)} icon="arrow">{t('เล่นที่บูธเสร็จแล้ว · ไปต่อ')}</Btn>
          <Btn href={ev('/quests', slug)} kind="secondary">{t('ไว้ทีหลัง')}</Btn>
        </div>
      </Main>
      <TabBar active="quests" slug={slug} />
    </Phone>
  );
}
