'use client';
/** B7 — Play Booth staff phone: pick the game, type the score, show a real result QR (signed link, one use, 2 minutes); the page sees when the guest scanned it. Design: design/project/B7-PlayBoothStaff.dc.html */
import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { sx } from '@/lib/sx';
import { useDemo } from '@/lib/demo';
import { Icon } from '@/components/admin/ui';
import { PLAY_GAMES } from '@/data/stage-screens';
import { useAe } from '@/data/admin-journey';
import { useSlug } from '@/app/admin/events/_kit';

type View = 'enter' | 'qr' | 'saved' | 'expired';
type Qr = { link: string; token: string; nonce: string; expiresAt: number; seconds: number; svg: string };
type Saved = { nickname: string; passNo: string; type?: string; score?: number; answered?: number; at: string };
const EYEBROW = 'font-size: 12px; font-weight: 600; color: #5A5654';
const BIG = 'font-size: 36px; line-height: 1; font-weight: 500; letter-spacing: -0.02em; margin: 0';
const CARD = 'background: #FFFFFF; border-radius: 20px; padding: 16px; display: flex; flex-direction: column; gap: 10px';
const PRIMARY = 'height: 56px; width: 100%; background: #231F20; color: #FFFFFF; border: 0; border-radius: 999px; font-weight: 600; font-size: 16px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px';
const SECOND = 'height: 48px; width: 100%; background: transparent; color: #5A5654; border: 1px solid #E4E1DA; border-radius: 999px; font-weight: 600; font-size: 14px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px';
const Bottom = ({ children }: { children: ReactNode }) => <div style={sx('margin-top: auto; display: flex; flex-direction: column; gap: 8px')}>{children}</div>;

export default function PlayBoothStaff() {
  const a = useAe();
  const slug = useSlug();
  const { demo } = useDemo();
  const ev = demo.events.find((e) => e.slug === slug);
  const allowed = demo.journey[slug]?.playGames;
  const games = PLAY_GAMES.filter((g) => !allowed || allowed.includes(g.key));
  const [view, setView] = useState<View>('enter');
  const [game, setGame] = useState<'touch' | 'movement'>(games[0]?.key ?? 'touch');
  const [score, setScore] = useState(0);
  const [qr, setQr] = useState<Qr | null>(null);
  const [left, setLeft] = useState(0);
  const [saved, setSaved] = useState<Saved | null>(null);
  const [today, setToday] = useState<number | null>(null);
  const [err, setErr] = useState('');
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const g = PLAY_GAMES.find((x) => x.key === game) ?? PLAY_GAMES[0];

  useEffect(() => { fetch(`/api/admin/reports?event=${slug}`).then((r) => r.json()).then((r) => { if (r.ok) setToday(r.perStage['03']); }).catch(() => {}); }, [slug, saved]);

  // while the QR shows: count down, and ask every 2 s whether the guest has scanned it
  useEffect(() => {
    if (view !== 'qr' || !qr) return;
    const tick = async () => {
      const s = Math.max(0, Math.round((qr.expiresAt - Date.now()) / 1000));
      setLeft(s);
      const r = await fetch(`/api/admin/play-qr?event=${slug}&check=${qr.nonce}`).then((x) => x.json()).catch(() => null);
      if (r?.used) { setSaved(r); setView('saved'); return; }
      if (s <= 0) setView('expired');
    };
    tick();
    timer.current = setInterval(tick, 2000);
    return () => { if (timer.current) clearInterval(timer.current); };
  }, [view, qr, slug]);

  const showQr = async () => {
    setErr('');
    const r = await fetch(`/api/admin/play-qr?event=${slug}&game=${game}&score=${score}`).then((x) => x.json()).catch(() => null);
    if (!r?.ok) { setErr('Could not make the QR — is the event in the database?'); return; }
    setQr(r); setLeft(r.seconds); setView('qr');
  };
  const clock = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;

  return (
    <div className="desk-bg">
      <div className="phone" style={{ background: '#F5F4EF', color: '#231F20' }}>
        <div style={sx('padding: 20px 20px 14px; display: flex; flex-direction: column; gap: 14px; border-bottom: 1px solid #E4E1DA')}>
          <Link href={a('/booths/sessions')} style={sx('font-size: 12px; color: #5A5654; text-decoration: none; min-height: 24px; display: inline-flex; align-items: center')}>← Booths & Media</Link>
          <div style={sx('display: flex; justify-content: space-between; align-items: flex-end; gap: 10px')}>
            <div style={sx('display: flex; flex-direction: column; gap: 2px')}><span style={sx(EYEBROW)}>Play Booth · 03 Play</span><span style={sx('font-size: 18px; font-weight: 600')}>{ev?.name ?? '…'}</span></div>
            <div style={sx('display: flex; flex-direction: column; align-items: flex-end; gap: 2px; font-size: 12px; color: #5A5654; text-align: right')}>
              <span>Staff phone</span><span style={{ fontVariantNumeric: 'tabular-nums' }}><b style={{ color: '#231F20' }}>{today == null ? '…' : today.toLocaleString('en-US')}</b> results so far</span>
            </div>
          </div>
        </div>
        <main aria-live="polite" style={sx('flex: 1 0 auto; display: flex; flex-direction: column; padding: 20px; gap: 16px')}>
          {view === 'enter' && <>
            <div style={sx('display: flex; flex-direction: column; gap: 4px')}><span style={sx(EYEBROW)}>Step 1 · record the result</span><h1 style={sx('font-size: 28px; line-height: 1.05; font-weight: 500; letter-spacing: -0.02em; margin: 0')}>How did they play?</h1></div>
            <div style={sx('display: flex; flex-direction: column; gap: 8px')}>
              <span style={{ fontSize: 12, color: '#5A5654' }}>Game at this booth</span>
              <div style={sx('display: flex; gap: 6px')}>
                {games.map((k) => (
                  <button key={k.key} type="button" aria-pressed={game === k.key} onClick={() => setGame(k.key)}
                    style={sx(`flex: 1; height: 44px; border-radius: 999px; font-weight: 600; font-size: 14px; cursor: pointer; ${game === k.key ? 'background: #231F20; color: #FFFFFF; border: 0' : 'background: transparent; color: #5A5654; border: 1px solid #E4E1DA'}`)}>{k.name}</button>
                ))}
              </div>
            </div>
            <div style={sx(CARD)}>
              <span style={{ fontSize: 12, color: '#5A5654' }}>Score · {g.unitEn}</span>
              <div style={sx('display: flex; align-items: center; gap: 12px')}>
                <button type="button" onClick={() => setScore(Math.max(0, score - 1))} aria-label="One less" style={sx('width: 56px; height: 56px; background: transparent; color: #231F20; border: 1px solid #E4E1DA; border-radius: 999px; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; font-size: 26px')}>−</button>
                <input type="number" inputMode="numeric" aria-label="Score" value={score} min={0} max={999} onChange={(e) => setScore(Math.max(0, Math.min(999, Math.floor(Number(e.target.value) || 0))))}
                  style={sx('flex: 1; min-width: 0; text-align: center; font-size: 56px; line-height: 1; font-weight: 600; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; border: 0; background: transparent; color: #231F20')} />
                <button type="button" onClick={() => setScore(Math.min(999, score + 1))} aria-label="One more" style={sx('width: 56px; height: 56px; background: transparent; color: #231F20; border: 1px solid #E4E1DA; border-radius: 999px; display: inline-flex; align-items: center; justify-content: center; cursor: pointer')}><Icon name="plus" size={22} /></button>
              </div>
              <span style={{ fontSize: 12, color: '#5A5654', textAlign: 'center' }}>Copy the number from the booth screen</span>
            </div>
            <div style={sx('display: flex; gap: 10px; align-items: flex-start; font-size: 13px; line-height: 18px; color: #5A5654')}><Icon name="clock" size={16} /><span>Ask the guest to answer the quiz on their phone first. When their phone says <b style={{ color: '#231F20' }}>Scan the staff QR</b>, show the code.</span></div>
            {err && <span style={{ fontSize: 13, color: '#9B3B2F' }}>{err}</span>}
            <Bottom><button type="button" onClick={showQr} style={sx(PRIMARY)}><Icon name="qr" size={18} />Show QR to guest</button></Bottom>
          </>}
          {view === 'qr' && qr && <>
            <span style={sx(EYEBROW)}>Step 2 · turn the screen to the guest</span>
            <div style={sx('background: #FFFFFF; border-radius: 20px; padding: 16px; display: flex; flex-direction: column; align-items: center; gap: 10px')}>
              <div style={sx('width: 100%; display: flex; justify-content: space-between; align-items: center')}>
                <span style={sx('display: inline-flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 600')}><span style={sx('height: 22px; padding: 0 8px; border-radius: 999px; background: #DEFF4C; display: inline-flex; align-items: center; font-size: 10px; font-weight: 600')}>Staff</span>Play Booth</span>
                <span style={{ fontSize: 12, color: '#5A5654', fontVariantNumeric: 'tabular-nums' }}>{clock}</span>
              </div>
              <span role="img" aria-label="Result QR — scan with the guest’s phone" style={{ width: 220, height: 220, display: 'block' }} dangerouslySetInnerHTML={{ __html: qr.svg }} />
              <span style={{ fontSize: 15, fontWeight: 600 }}>{g.name} · {score} {g.unitEn}</span>
              <span style={{ fontSize: 12, color: '#5A5654', textAlign: 'center' }}>The guest scans it with their phone camera — the result goes into their journey</span>
            </div>
            <div style={sx('display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: 13px')}>
              <span style={sx('display: inline-flex; align-items: center; gap: 8px')}><span style={sx('width: 8px; height: 8px; border-radius: 50%; background: #8A5A17')} />Waiting for the guest to scan</span>
              <span style={{ color: '#5A5654' }}>1 scan · 2 min</span>
            </div>
            <details style={{ fontSize: 12, color: '#5A5654' }}><summary style={{ cursor: 'pointer' }}>Camera won’t open? Send the link</summary><span style={{ wordBreak: 'break-all', fontVariantNumeric: 'tabular-nums' }}>{qr.link}</span></details>
            <Bottom><button type="button" onClick={() => setView('enter')} style={sx(SECOND)}>Back · change the score</button></Bottom>
          </>}
          {view === 'saved' && saved && <>
            <span style={sx('display: inline-flex; align-items: center; gap: 6px; height: 28px; padding: 0 12px; border-radius: 999px; background: #DEFF4C; color: #231F20; font-size: 12px; font-weight: 600; align-self: flex-start')}><Icon name="check" size={14} sw={3} />Saved to the guest</span>
            <div style={sx('display: flex; flex-direction: column; gap: 4px')}><h1 style={sx(BIG)}>{saved.nickname} · {saved.type ?? '—'}</h1><span style={{ fontSize: 14, color: '#5A5654' }}><span style={{ fontVariantNumeric: 'tabular-nums' }}>{saved.passNo}</span> · scanned the staff QR</span></div>
            <div style={sx(`${CARD}; font-size: 14px`)}>
              {[['Game', `${g.name} · ${saved.score ?? score} ${g.unitEn}`], ['Quiz', `${saved.answered ?? 0} of 4 answered`], ['Move Type', `${saved.type ?? '—'} — shown on their phone`], ['Saved', new Date(saved.at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' })]].map(([k, v]) => (
                <div key={k} style={sx('display: flex; justify-content: space-between; gap: 12px')}><span style={{ color: '#5A5654' }}>{k}</span><span style={{ textAlign: 'right' }}>{v}</span></div>
              ))}
            </div>
            <span style={{ fontSize: 13, color: '#5A5654', lineHeight: '18px' }}>The guest sees “บันทึกผลแล้ว” on their phone. One result per guest — playing again replaces it only if the score is higher.</span>
            <Bottom><button type="button" onClick={() => { setScore(0); setQr(null); setSaved(null); setView('enter'); }} style={sx(PRIMARY)}>Next guest</button></Bottom>
          </>}
          {view === 'expired' && <>
            <span style={sx('display: inline-flex; align-items: center; gap: 6px; height: 28px; padding: 0 12px; border-radius: 999px; background: #F3E6D8; color: #8A5A17; font-size: 12px; font-weight: 600; align-self: flex-start')}>QR expired · nothing saved</span>
            <h1 style={sx(BIG)}>No scan in 2 minutes</h1>
            <div style={sx('background: #FFFFFF; border-radius: 20px; padding: 16px; font-size: 14px; line-height: 20px; color: #5A5654')}>Each result QR works once and for 2 minutes, so a photo of it can’t be reused. The score is kept on this phone — show a fresh QR when the guest is ready.</div>
            <Bottom>
              <button type="button" onClick={showQr} style={sx(PRIMARY)}><Icon name="refresh" size={18} />Show a new QR</button>
              <button type="button" onClick={() => setView('enter')} style={sx(SECOND)}>Back · change the score</button>
            </Bottom>
          </>}
        </main>
      </div>
    </div>
  );
}
