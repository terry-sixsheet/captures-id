'use client';
/**
 * The page a printed mission QR opens (/e/<slug>/missions/claim?c=<token>) — from the phone's camera app or the in-page scanner.
 * Joined guest: the result is claimed once (the first scan per mission counts) and shown with its points. Not joined yet: the QR is kept
 * in this browser and claimed as soon as the guest has joined (Mission tab).
 */
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef, useState } from 'react';
import { BackHeader, Btn, Card, H1, Main, Phone, SuccessIcon, TabBar, ev } from '@/components/guest/ui';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';
import { useSlug } from '../../pass/_kit';
import { rememberPending } from '../_kit';

/** The event a mission QR was printed for (read only — the server checks the signature). */
function tokenEvent(tok: string): string | null {
  try { return (JSON.parse(atob(tok.split('.')[0].replace(/-/g, '+').replace(/_/g, '/'))) as { e?: string }).e ?? null; } catch { return null; }
}

type Out = { state: 'busy' } | { state: 'done'; already: boolean; missionId: string; resultId: string; points: number } | { state: 'error'; error: string };

function ClaimInner() {
  const { t, lang } = useLang();
  const slug = useSlug();
  const token = useSearchParams().get('c') ?? '';
  const { demo, ready, act } = useDemo();
  const [out, setOut] = useState<Out>({ state: 'busy' });
  const sent = useRef(false);
  const joined = !!demo.joined[slug];
  useEffect(() => {
    if (!ready || sent.current) return;
    if (!token) { setOut({ state: 'error', error: 'qr' }); return; }
    const forEvent = tokenEvent(token);
    if (forEvent && forEvent !== slug) { setOut({ state: 'error', error: 'qr' }); return; } // a QR of another event: say so, even before joining
    if (!joined) { rememberPending(slug, token); return; }
    sent.current = true;
    act({ type: 'mission.claim', slug, token }).then((r) => {
      if (r.ok && r.mission) setOut({ state: 'done', already: !!r.already, ...r.mission });
      else setOut({ state: 'error', error: r.error ?? 'qr' });
    });
  }, [ready, joined, token, slug, act]);

  const L = (th: string, en: string) => (lang === 'en' ? en || th : th || en);
  const m = out.state === 'done' ? (demo.missions?.[slug] ?? []).find((x) => x.id === out.missionId) : undefined;
  const r = out.state === 'done' ? m?.results.find((x) => x.id === out.resultId) : undefined;
  const ERR: Record<string, [string, string]> = {
    qr: ['QR นี้ใช้กับงานนี้ไม่ได้', 'This QR is not for this event'],
    old: ['QR นี้ถูกเปลี่ยนแล้ว — ขอ QR ใหม่จากทีมงาน', 'This QR has been replaced — ask the staff for the new one'],
    off: ['ภารกิจนี้ปิดอยู่ตอนนี้', 'This mission is switched off right now'],
  };

  return (
    <Phone>
      <BackHeader href={ev('/missions', slug)} eyebrow={t('ภารกิจ', 'Missions')} />
      <Main>
        {out.state === 'error' ? (
          <Card gap={10}>
            <b style={{ fontSize: 18, fontWeight: 600 }}>{t(...(ERR[out.error] ?? ['รับผลไม่สำเร็จ ลองใหม่อีกครั้ง', 'Could not get your result — try again']))}</b>
            <Btn href={ev('/missions', slug)} kind="secondary">{t('ไปที่ภารกิจ', 'Go to missions')}</Btn>
          </Card>
        ) : ready && !joined ? (
          <Card gap={10}>
            <b style={{ fontSize: 18, fontWeight: 600 }}>{t('เข้าร่วมงานก่อน แล้วรับผลได้เลย', 'Join the event, then your result comes in')}</b>
            <span style={sx('font-size: 15px; color: var(--fg-2); line-height: 1.5')}>{t('เราจำ QR นี้ไว้ในมือถือเครื่องนี้แล้ว — สมัครเสร็จ เปิดแท็บภารกิจ ผลจะเข้าเอง', 'We kept this QR on this phone — once you have joined, open the Missions tab and the result comes in')}</span>
            <Btn href={ev('/register', slug)} icon="arrow">{t('เข้าร่วมงาน', 'Join this event')}</Btn>
          </Card>
        ) : out.state === 'busy' ? (
          <Card><span>{t('กำลังรับผล…', 'Getting your result…')}</span></Card>
        ) : (
          <div style={sx('display: flex; flex-direction: column; align-items: center; gap: 12px; text-align: center; padding-top: 12px')}>
            <SuccessIcon name={out.already ? 'check' : 'star'} />
            <span style={sx('font-size: 15px; color: var(--muted)')}>{m ? L(m.name, m.nameEn) : ''}</span>
            <h1 style={sx(`${H1}; font-size: 30px; line-height: 1.2`)}>{r ? L(r.label, r.labelEn) : ''}</h1>
            <b style={sx('font-size: 22px; font-weight: 600')}>+{out.points} {t('แต้ม', 'points')}</b>
            {out.already && <span role="status" style={sx('font-size: 15px; color: var(--fg-2); line-height: 1.5; max-width: 300px')}>{t('คุณรับผลภารกิจนี้ไปแล้ว — ภารกิจละ 1 ผล ผลแรกคือผลที่ได้', 'You already have a result for this mission — one per mission, the first one counts')}</span>}
            <div style={sx('display: flex; flex-direction: column; gap: 10px; width: 100%; padding-top: 8px')}>
              <Btn href={ev('/missions', slug)}>{t('ภารกิจอื่น', 'More missions')}</Btn>
              <Btn href={ev('/points', slug)} kind="secondary">{t('ดูแต้มและแลกคูปอง', 'Points & coupons')}</Btn>
            </div>
          </div>
        )}
      </Main>
      <TabBar active="missions" slug={slug} />
    </Phone>
  );
}

export default function MissionClaim() {
  return <Suspense fallback={null}><ClaimInner /></Suspense>;
}
