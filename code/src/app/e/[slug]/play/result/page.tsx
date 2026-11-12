'use client';
/** T5c — 03 Play: scan the staff QR (B7) — the QR is a link to this page with a signed token (?r=…) that saves the result once — then the Move Type. Design: design/project/T5c-Quiz-Result.dc.html */
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef, useState } from 'react';
import { BackHeader, Btn, H1, Hl, Icon, Main, NikeLogo, Phone, SuccessIcon, TabBar, ev } from '@/components/guest/ui';
import { MOVE_LINES, MOVE_TYPES, playGameOf, type PlayResult } from '@/data/stage-screens';
import { stagesDone } from '@/data/event-screens';
import { STAGES } from '@/data/sample';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';

const CORNERS = [
  'left: 22px; top: 22px; border-width: 3px 0 0 3px; border-radius: 12px 0 0 0',
  'right: 22px; top: 22px; border-width: 3px 3px 0 0; border-radius: 0 12px 0 0',
  'left: 22px; bottom: 22px; border-width: 0 0 3px 3px; border-radius: 0 0 0 12px',
  'right: 22px; bottom: 22px; border-width: 0 3px 3px 0; border-radius: 0 0 12px 0',
];

function PlayResultInner() {
  const { slug } = useParams<{ slug: string }>();
  const token = useSearchParams().get('r');
  const { t } = useLang();
  const { demo, act } = useDemo();
  const [stamped, setStamped] = useState(false);
  const [err, setErr] = useState('');
  const tried = useRef<string | null>(null);
  const game = playGameOf(demo.extra.playGame);
  const saved = demo.extra.playResult as PlayResult | undefined;
  const joined = !!demo.joined[slug];

  // opened from the staff QR: save the result once (the server checks the token — one use, 2 minutes)
  useEffect(() => {
    if (!token || !joined || tried.current === token) return;
    tried.current = token;
    act({ type: 'play.scan', slug, token }).then((r) => {
      if (r.ok) setStamped(true);
      else setErr(r.error === 'used' ? t('QR นี้ถูกใช้ไปแล้ว ขอ QR ใหม่จากทีมงาน', 'This QR was already used — ask staff for a new one')
        : r.error === 'qr' ? t('QR หมดอายุแล้ว (ใช้ได้ 2 นาที) หรือไม่ใช่ของงานนี้ ขอ QR ใหม่จากทีมงาน', 'This QR expired (2 minutes) or is not for this event — ask staff for a new one')
          : t('บันทึกไม่สำเร็จ ลองใหม่อีกครั้ง', 'Could not save — please try again'));
    });
  }, [token, joined, slug, act, t]);

  const r = saved && (stamped || !token) ? saved : undefined;
  const done = Object.values(stagesDone(demo, slug)).filter(Boolean).length;
  const unit = (n: number) => t(`${n} ${game.unitTh}`, `${n} ${game.unitEn}`);

  return (
    <Phone>
      <BackHeader href={ev('/play/quiz', slug)} eyebrow={t('03 · Play · สแกนเก็บผล')} />
      <Main pad="14px 20px 20px" gap={12}>
        {!r ? (
          <div style={sx('flex: 1; display: flex; flex-direction: column; gap: 12px')}>
            <div style={sx('display: flex; flex-direction: column; gap: 4px')}>
              <h1 style={sx(`${H1}; font-size: 28px; line-height: 1.2`)}>{t('สแกน QR จากทีมงาน')}</h1>
              <span style={sx('font-size: 15px; color: var(--fg-2)')}>{t('ขอ QR ผลเกมจากทีมงานที่ Play Booth แล้วสแกนด้วยกล้องมือถือเพื่อบันทึกผลและคำตอบ', 'Ask staff at the Play Booth for the result QR and scan it with your phone camera to save your result and answers')}</span>
            </div>
            {token && !joined && (
              <div role="status" style={sx('background: var(--surface); border-radius: 20px; padding: 14px 16px; display: flex; flex-direction: column; gap: 8px; font-size: 14px')}>
                <b>{t('ต้องเข้าร่วมงานก่อน', 'Join the event first')}</b>
                <span style={{ color: 'var(--muted)' }}>{t('ลงทะเบียนด้วย CAPTURES ID แล้วสแกน QR อีกครั้ง', 'Register with your CAPTURES ID, then scan the QR again')}</span>
                <Link href={ev('/register', slug)} style={sx('min-height: 44px; border-radius: 999px; background: var(--cta-bg); color: var(--cta-fg); display: inline-flex; align-items: center; justify-content: center; font-size: 15px; font-weight: 500; text-decoration: none')}>{t('ลงทะเบียน', 'Register')}</Link>
              </div>
            )}
            {token && joined && !err && <div role="status" style={sx('font-size: 14px; color: var(--muted); text-align: center')}>{t('กำลังบันทึกผล…', 'Saving your result…')}</div>}
            {err && <div role="alert" style={sx('background: var(--surface); border-radius: 16px; padding: 12px 14px; font-size: 14px; color: var(--fg)')}>{err}</div>}
            <div style={sx('flex: 1; min-height: 300px; background: #231F20; color: #FFFFFF; border-radius: 24px; position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; overflow: hidden; padding: 20px')}>
              {CORNERS.map((c) => <span key={c} aria-hidden="true" style={sx(`position: absolute; width: 36px; height: 36px; border-color: #FFFFFF; border-style: solid; ${c}`)} />)}
              <span style={sx('display: inline-flex; align-items: center; gap: 6px; font-size: 14px; font-weight: 600; background: #FFFFFF; color: #231F20; border-radius: 999px; padding: 6px 12px')}>
                <span style={sx('height: 22px; padding: 0 8px; border-radius: 999px; background: #DEFF4C; display: inline-flex; align-items: center')}>Staff</span>Play Booth
              </span>
              <Icon name="scan" size={56} sw={1.5} />
              <span style={sx('font-size: 15px; color: #E4E1DA; text-align: center')}>{t('เปิดกล้องมือถือ เล็ง QR ของทีมงาน แล้วแตะลิงก์ที่ขึ้นมา', 'Open your phone camera, point it at the staff QR and tap the link that appears')}</span>
            </div>
            <span style={sx('font-size: 14px; color: var(--muted); text-align: center')}>{t('กล้องเปิดไม่ได้? ให้ทีมงานส่งลิงก์ผลเกมให้แทน', 'Camera won’t open? Ask staff to send you the result link instead')}</span>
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
                <span>{t('สำเร็จ', 'Done')} <b style={{ color: 'var(--fg)' }}>{t(`${done} จาก ${STAGES.length}`, `${done} of ${STAGES.length}`)}</b> {t('สเตจ', 'stages')}</span>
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

export default function PlayResultPage() {
  return <Suspense fallback={null}><PlayResultInner /></Suspense>;
}
