'use client';
/** T5c — 03 Play: scan the staff QR, then the saved result (Move Type). Design: design/project/T5c-Quiz-Result.dc.html */
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { BackHeader, Btn, H1, Hl, Icon, Main, NikeLogo, Phone, QR, Sim, SuccessIcon, TabBar, ev } from '@/components/guest/ui';
import { MOVE_LINES, MOVE_TYPES, clock, earn, moveType, playGameOf, type PlayResult } from '@/data/stage-screens';
import type { DemoState } from '@/lib/demo';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';

const CORNERS = [
  'left: 22px; top: 22px; border-width: 3px 0 0 3px; border-radius: 12px 0 0 0',
  'right: 22px; top: 22px; border-width: 3px 3px 0 0; border-radius: 0 12px 0 0',
  'left: 22px; bottom: 22px; border-width: 0 0 3px 3px; border-radius: 0 0 0 12px',
  'right: 22px; bottom: 22px; border-width: 0 3px 3px 0; border-radius: 0 0 12px 0',
];

/** Stages done out of 8, from what the demo store knows. */
function stagesDone(d: DemoState, slug: string) {
  const joined = d.joined[slug] ? 2 : 0; // 01 Attract + 02 Register
  return joined + [d.playDone, d.captureStep >= 5, d.aiDone, d.liveGallery.sent, Object.keys(d.games).length > 0].filter(Boolean).length;
}

export default function PlayResultPage() {
  const { slug } = useParams<{ slug: string }>();
  const { t } = useLang();
  const { demo, update } = useDemo();
  const [stamped, setStamped] = useState(false);
  const game = playGameOf(demo.extra.playGame);
  const saved = demo.extra.playResult as PlayResult | undefined;

  const scan = () => {
    update((d) => {
      const g = playGameOf(d.extra.playGame);
      const m = moveType(d.quizAnswers, g.score);
      const now = clock();
      const result: PlayResult = { type: m.type, pct: m.pct, game: g.key, score: g.score, answered: m.answered, playedAt: now, quizAt: now, scannedAt: now };
      const pts = d.playDone ? {} : earn(d, slug, 15, 'bolt', '03 Play · ผลจากบูธ', '03 Play · booth result');
      return { ...pts, playDone: true, extra: { ...d.extra, playResult: result } };
    });
    setStamped(true);
  };

  const r = stamped ? saved : undefined;
  const done = stagesDone(demo, slug);
  const unit = (n: number) => t(`${n} ${game.unitTh}`, `${n} ${game.unitEn}`);

  return (
    <Phone>
      <BackHeader href={ev('/play/quiz', slug)} eyebrow={t('03 · Play · สแกนเก็บผล')} />
      <Main pad="14px 20px 20px" gap={12}>
        {!r ? (
          <div style={sx('flex: 1; display: flex; flex-direction: column; gap: 12px')}>
            <div style={sx('display: flex; flex-direction: column; gap: 4px')}>
              <h1 style={sx(`${H1}; font-size: 28px; line-height: 1.2`)}>{t('สแกน QR จากทีมงาน')}</h1>
              <span style={sx('font-size: 15px; color: var(--fg-2)')}>{t('ขอ QR ผลเกมจากทีมงานที่ Play Booth แล้วสแกนเพื่อบันทึกผลและคำตอบ')}</span>
            </div>
            <div style={sx('flex: 1; min-height: 300px; background: #231F20; color: #FFFFFF; border-radius: 24px; position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; overflow: hidden; padding: 20px')}>
              {CORNERS.map((c) => <span key={c} aria-hidden="true" style={sx(`position: absolute; width: 36px; height: 36px; border-color: #FFFFFF; border-style: solid; ${c}`)} />)}
              <div style={sx('position: relative; background: #FFFFFF; color: #231F20; border-radius: 20px; padding: 12px 12px 10px; display: flex; flex-direction: column; align-items: center; gap: 6px; transform: rotate(-3deg); box-shadow: 0 10px 30px rgba(0,0,0,.35)')}>
                <span style={sx('display: inline-flex; align-items: center; gap: 6px; font-size: 14px; font-weight: 600')}>
                  <span style={sx('height: 22px; padding: 0 8px; border-radius: 999px; background: #DEFF4C; display: inline-flex; align-items: center')}>Staff</span>Play Booth
                </span>
                <QR size={132} label={t('QR ผลเกมจากทีมงาน (ตัวอย่าง)')} />
                <span style={sx('font-size: 14px; color: #5A5654')}>{t(`ผลเกม · ${game.name} ${game.score} ${game.unitTh}`, `Game result · ${game.name} ${game.score} ${game.unitEn}`)}</span>
                <span aria-hidden="true" style={sx('position: absolute; left: 8px; right: 8px; top: 46%; height: 3px; border-radius: 999px; background: #DEFF4C; box-shadow: 0 0 12px #DEFF4C')} />
              </div>
              <span style={sx('font-size: 15px; color: #E4E1DA; text-align: center')}>{t('เล็ง QR ของทีมงานให้อยู่ในกรอบ')}</span>
            </div>
            <div style={sx('display: flex; flex-direction: column; gap: 10px')}>
              <Sim onClick={scan}>{t('สแกน QR ทีมงานสำเร็จ')}</Sim>
              <span style={sx('font-size: 14px; color: var(--muted); text-align: center')}>{t('สแกนไม่ได้? ให้ทีมงานสแกน Move Pass ของคุณแทน')}</span>
            </div>
          </div>
        ) : (
          <div style={sx('flex: 1; display: flex; flex-direction: column; gap: 12px')}>
            <div style={sx('display: flex; align-items: center; gap: 14px')}>
              <SuccessIcon size={56} />
              <span style={sx('display: flex; flex-direction: column; gap: 2px')}>
                <span style={sx('font-size: 20px; font-weight: 600')}>{t('บันทึกผลแล้ว')}</span>
                <span style={sx('font-size: 15px; color: var(--fg-2)')}>{t('ผลเกมและคำตอบอยู่ในโปรไฟล์แล้ว')}</span>
              </span>
            </div>
            <div className="nike" style={sx('background: var(--bg); color: var(--fg); border-radius: 24px; padding: 16px; display: flex; flex-direction: column; gap: 6px')}>
              <div style={sx('display: flex; justify-content: space-between; align-items: center')}>
                <span style={sx('font-size: 14px; color: var(--muted); font-weight: 500')}>Your move type</span>
                <NikeLogo size={26} />
              </div>
              <span style={sx('font-size: 26px; font-weight: 600; line-height: 1.1')}><Hl>{r.type}</Hl></span>
              <span style={sx('font-size: 15px; color: var(--fg-2)')}>{MOVE_LINES[r.type]}</span>
              <div style={sx('margin-top: 4px; display: flex; flex-direction: column; gap: 6px')}>
                {[...MOVE_TYPES].sort((a, b) => r.pct[b] - r.pct[a]).map((m) => (
                  <div key={m} style={sx('display: flex; flex-direction: column; gap: 4px')}>
                    <div style={sx('display: flex; justify-content: space-between; font-size: 14px; font-weight: 500')}><span>{m}</span><span>{r.pct[m]}%</span></div>
                    <div style={sx('height: 8px; border-radius: 999px; background: var(--track); display: flex')}>
                      <span style={{ display: 'block', height: 8, borderRadius: 999, width: `${r.pct[m]}%`, background: m === r.type ? 'var(--prog)' : 'var(--muted)' }} />
                    </div>
                  </div>
                ))}
              </div>
              {r.answered === 0 && <span style={sx('font-size: 14px; color: var(--muted)')}>{t('ไม่ได้ตอบ Quiz — ใช้ผลจากบูธอย่างเดียว', 'No quiz answers — based on the booth score only')}</span>}
            </div>
            <section style={sx('background: var(--surface); border-radius: 24px; padding: 14px 16px; display: flex; flex-direction: column; gap: 10px')}>
              {[
                [t('เล่นเกมที่ Play Booth'), `${unit(r.score)} · ${r.playedAt}`],
                [r.answered ? t(`ตอบ Quiz ${r.answered} ข้อ`, `Answered ${r.answered} quiz questions`) : t('ตอบ Quiz', 'Quiz'), r.answered ? r.quizAt : t('ข้าม', 'Skipped')],
                [t('สแกน QR ทีมงาน'), r.scannedAt],
              ].map(([k, v]) => (
                <div key={k} style={sx('display: flex; gap: 12px; align-items: center')}>
                  <span style={sx('width: 28px; height: 28px; border-radius: 999px; background: var(--prog); color: var(--on-prog); display: inline-flex; align-items: center; justify-content: center; flex: none')}><Icon name="check" size={14} sw={3} /></span>
                  <span style={sx('flex: 1; min-width: 0; display: flex; justify-content: space-between; gap: 8px; font-size: 15px; color: var(--fg)')}>
                    <span style={{ fontWeight: 500 }}>{k}</span><span style={sx('font-size: 14px; color: var(--muted); white-space: nowrap')}>{v}</span>
                  </span>
                </div>
              ))}
            </section>
            <div style={sx('display: flex; flex-direction: column; gap: 6px')}>
              <div style={sx('display: flex; justify-content: space-between; font-size: 14px; color: var(--muted)')}>
                <span>{t('สำเร็จ', 'Done')} <b style={{ color: 'var(--fg)' }}>{t(`${done} จาก 8`, `${done} of 8`)}</b> {t('สเตจ', 'stages')}</span>
                <span>{t('ทุกอย่างอยู่ในโปรไฟล์')}</span>
              </div>
              <div style={sx('display: flex; gap: 4px')}>
                {Array.from({ length: 8 }, (_, i) => <span key={i} style={{ flex: 1, height: 6, background: i < done ? 'var(--prog)' : 'var(--track)' }} />)}
              </div>
            </div>
            <div style={sx('margin-top: auto; display: flex; flex-direction: column; gap: 10px')}>
              <Btn href={ev('/quests', slug)}>{t('กลับไปหน้า Quest')}</Btn>
            </div>
          </div>
        )}
      </Main>
      <TabBar active="quests" slug={slug} />
    </Phone>
  );
}
