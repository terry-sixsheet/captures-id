'use client';
/** T5b — 03 Play: 4 single-choice quiz questions, answers kept in demo.quizAnswers. Design: design/project/T5b-Quiz-Question.dc.html */
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { Btn, Dot, H1, Icon, Main, Phone, Sim, TabBar, ev } from '@/components/guest/ui';
import { QUIZ } from '@/data/sample';
import { QUIZ_EN } from '@/data/stage-screens';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';

const LETTERS = ['A', 'B', 'C', 'D'];
const OPT = 'width: 100%; min-height: 60px; padding: 10px 14px; display: flex; align-items: center; gap: 14px; text-align: left; border-radius: 16px; font-size: 16px; font-weight: 500; cursor: pointer; color: var(--fg); background: var(--surface)';
const MARK = 'width: 32px; height: 32px; border-radius: 999px; display: inline-flex; align-items: center; justify-content: center; flex: none; font-size: 14px; font-weight: 600';

export default function PlayQuiz() {
  const { slug } = useParams<{ slug: string }>();
  const { t } = useLang();
  const { demo, update } = useDemo();
  const [idx, setIdx] = useState(0);
  const q = QUIZ[idx];
  const picked = demo.quizAnswers[idx];
  const last = idx === QUIZ.length - 1;
  const pick = (a: string) => update((d) => ({ quizAnswers: { ...d.quizAnswers, [idx]: a } }));
  const clear = () => update((d) => { const next = { ...d.quizAnswers }; delete next[idx]; return { quizAnswers: next }; });

  return (
    <Phone>
      <header style={sx('padding: 52px 20px 0; display: flex; flex-direction: column; gap: 12px')}>
        <div style={sx('display: flex; justify-content: space-between; align-items: center; gap: 8px')}>
          <Link href={ev('/play', slug)} aria-label={t('ออก')} style={sx('width: 44px; height: 44px; display: inline-flex; align-items: center; justify-content: center; margin-left: -10px; color: var(--fg)')}>
            <Icon name="x" size={20} sw={2.2} />
          </Link>
          <span style={sx('font-size: 14px; color: var(--muted); font-weight: 500')}>{t(`Quiz · ข้อ ${idx + 1} จาก ${QUIZ.length}`, `Quiz · Question ${idx + 1} of ${QUIZ.length}`)}</span>
          <span style={sx('display: inline-flex; align-items: center; gap: 6px; font-size: 14px; color: var(--muted)')}><Dot color="var(--ok-fg)" />{t('เล่นที่บูธแล้ว')}</span>
        </div>
        <div style={sx('display: flex; gap: 4px')}>
          {QUIZ.map((_, i) => (
            <span key={i} style={{ flex: 1, height: 4, borderRadius: 999, background: i < idx || (i === idx && picked) ? 'var(--prog)' : i === idx ? 'var(--lime)' : 'var(--track)' }} />
          ))}
        </div>
      </header>
      <Main pad="18px 20px 24px" gap={16}>
        <h1 style={sx(`${H1}; font-size: 28px; line-height: 1.2`)}>{t(q.q, QUIZ_EN[q.q])}</h1>
        <div role="radiogroup" aria-label={t(q.q, QUIZ_EN[q.q])} style={sx('display: flex; flex-direction: column; gap: 10px')}>
          {q.options.map((o, i) => {
            const on = picked === o.th;
            return (
              <button key={o.th} type="button" role="radio" aria-checked={on} onClick={() => pick(o.th)}
                style={sx(`${OPT}; ${on ? 'border: 2px solid var(--accent-line)' : 'border: 1px solid var(--line-2)'}`, { opacity: picked && !on ? 0.55 : 1 })}>
                <span style={sx(`${MARK}; ${on ? 'background: var(--prog); color: var(--on-prog)' : 'border: 1px solid var(--line-2); color: var(--muted)'}`)}>{LETTERS[i]}</span>
                <span style={{ flex: 1 }}>{t(o.th, QUIZ_EN[o.th])}</span>
              </button>
            );
          })}
        </div>
        {picked && last && (
          <div style={sx('background: var(--ok-bg); color: var(--ok-fg); border-radius: 16px; padding: 12px 14px; display: flex; gap: 10px; font-size: 14px')}>
            <Icon name="check" size={18} sw={3} />
            <span><b>{t('ครบ 4 ข้อแล้ว')}</b> {t('ไม่มีคำตอบผิด — ทุกคำตอบบอกสไตล์ของคุณ')}</span>
          </div>
        )}
        <div style={sx('margin-top: auto; display: flex; flex-direction: column; gap: 10px')}>
          {!picked && <button type="button" disabled style={sx('min-height: 56px; background: var(--surface-2); color: var(--faint); border: 0; border-radius: 999px; font-weight: 500; font-size: 15px')}>{t('เลือก 1 ข้อ')}</button>}
          {picked && !last && <Btn onClick={() => setIdx(idx + 1)} icon="arrow">{t('ข้อถัดไป', 'Next question')}</Btn>}
          {picked && last && <Btn href={ev('/play/result', slug)} icon="qr">{t('ส่งคำตอบ · ไปสแกน QR ทีมงาน')}</Btn>}
          {idx > 0 && <Btn kind="secondary" onClick={() => setIdx(idx - 1)}>{t('ข้อก่อนหน้า', 'Previous question')}</Btn>}
          {picked && <Sim onClick={clear}>{t('เลือกใหม่')}</Sim>}
          {!picked && idx === 0 && <Btn kind="secondary" href={ev('/play/result', slug)}>{t('ข้าม Quiz · ไปสแกน QR ทีมงาน', 'Skip the quiz · scan the staff QR')}</Btn>}
        </div>
      </Main>
      <TabBar active="quests" slug={slug} />
    </Phone>
  );
}
