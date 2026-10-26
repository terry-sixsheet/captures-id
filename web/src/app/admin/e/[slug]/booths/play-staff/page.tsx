'use client';
/** B7 — Play Booth staff phone: type the score, show the result QR, guest scans → saved; expired and Move Pass fallback. Design: design/project/B7-PlayBoothStaff.dc.html */
import Link from 'next/link';
import { useEffect, useState, type ReactNode } from 'react';
import { sx } from '@/lib/sx';
import { Icon, QR } from '@/components/admin/ui';
import { useAe } from '@/data/admin-journey';

type View = 'enter' | 'qr' | 'saved' | 'expired' | 'fallback';
const GAMES = { touch: { name: 'Touch Reaction', unit: 'hits', label: 'Score · lights hit in 30 seconds', hint: 'The booth wall counts the hits — copy the number from its screen' },
  move: { name: 'Movement tracking', unit: 'moves', label: 'Score · moves in 20 seconds', hint: 'The tracking screen counts the moves — copy the number from it' } };

const EYEBROW = 'font-size: 12px; font-weight: 600; color: #5A5654';
const BIG = 'font-size: 36px; line-height: 1; font-weight: 500; letter-spacing: -0.02em; margin: 0';
const CARD = 'background: #FFFFFF; border-radius: 20px; padding: 16px; display: flex; flex-direction: column; gap: 10px';
const PRIMARY = 'height: 56px; width: 100%; background: #231F20; color: #FFFFFF; border: 0; border-radius: 999px; font-weight: 600; font-size: 16px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px';
const SECOND = 'height: 48px; width: 100%; background: transparent; color: #5A5654; border: 1px solid #E4E1DA; border-radius: 999px; font-weight: 600; font-size: 14px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px';

function Bottom({ children }: { children: ReactNode }) {
  return <div style={sx('margin-top: auto; display: flex; flex-direction: column; gap: 8px')}>{children}</div>;
}

export default function PlayBoothStaff() {
  const a = useAe();
  const [view, setView] = useState<View>('enter');
  const [game, setGame] = useState<'touch' | 'move'>('touch');
  const [score, setScore] = useState(32);
  const [done, setDone] = useState(214);
  const [via, setVia] = useState('scanned the staff QR');
  const [left, setLeft] = useState(120);
  const [savedAt, setSavedAt] = useState('14:09:12');
  const g = GAMES[game];

  useEffect(() => {
    if (view !== 'qr') return;
    const t = setInterval(() => setLeft((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [view]);
  useEffect(() => { if (view === 'qr' && left === 0) setView('expired'); }, [left, view]);

  const showQr = () => { setLeft(120); setView('qr'); };
  const save = (how: string) => {
    setVia(how); setDone((d) => d + 1);
    const d = new Date(); setSavedAt([d.getHours(), d.getMinutes(), d.getSeconds()].map((x) => String(x).padStart(2, '0')).join(':'));
    setView('saved');
  };
  const clock = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;

  return (
    <div className="desk-bg">
      <div className="phone" style={{ background: '#F5F4EF', color: '#231F20' }}>
        <div style={sx('padding: 20px 20px 14px; display: flex; flex-direction: column; gap: 14px; border-bottom: 1px solid #E4E1DA')}>
          <Link href={a('/booths')} style={sx('font-size: 12px; color: #5A5654; text-decoration: none; min-height: 24px; display: inline-flex; align-items: center')}>← Booths & Media</Link>
          <div style={sx('display: flex; justify-content: space-between; align-items: flex-end; gap: 10px')}>
            <div style={sx('display: flex; flex-direction: column; gap: 2px')}><span style={sx(EYEBROW)}>Play Booth · 03 Play</span><span style={sx('font-size: 18px; font-weight: 600')}>Nike Move Bangkok</span></div>
            <div style={sx('display: flex; flex-direction: column; align-items: flex-end; gap: 2px; font-size: 12px; color: #5A5654; text-align: right')}>
              <span>Beam S. · Booth Operator</span><span style={{ fontVariantNumeric: 'tabular-nums' }}><b style={{ color: '#231F20' }}>{done.toLocaleString('en-US')}</b> results saved today</span>
            </div>
          </div>
        </div>
        <main aria-live="polite" style={sx('flex: 1 0 auto; display: flex; flex-direction: column; padding: 20px; gap: 16px')}>
          {view === 'enter' && <>
            <div style={sx('display: flex; flex-direction: column; gap: 4px')}><span style={sx(EYEBROW)}>Step 1 · record the result</span><h1 style={sx('font-size: 28px; line-height: 1.05; font-weight: 500; letter-spacing: -0.02em; margin: 0')}>How did they play?</h1></div>
            <div style={sx('display: flex; flex-direction: column; gap: 8px')}>
              <span style={{ fontSize: 12, color: '#5A5654' }}>Game at this booth</span>
              <div style={sx('display: flex; gap: 6px')}>
                {(['touch', 'move'] as const).map((k) => (
                  <button key={k} type="button" aria-pressed={game === k} onClick={() => setGame(k)}
                    style={sx(`flex: 1; height: 44px; border-radius: 999px; font-weight: 600; font-size: 14px; cursor: pointer; ${game === k ? 'background: #231F20; color: #FFFFFF; border: 0' : 'background: transparent; color: #5A5654; border: 1px solid #E4E1DA'}`)}>{GAMES[k].name}</button>
                ))}
              </div>
            </div>
            <div style={sx(CARD)}>
              <span style={{ fontSize: 12, color: '#5A5654' }}>{g.label}</span>
              <div style={sx('display: flex; align-items: center; gap: 12px')}>
                <button type="button" onClick={() => setScore(Math.max(0, score - 1))} aria-label="One less" style={sx('width: 56px; height: 56px; background: transparent; color: #231F20; border: 1px solid #E4E1DA; border-radius: 999px; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; font-size: 26px')}>−</button>
                <span aria-live="polite" style={sx('flex: 1; text-align: center; font-size: 64px; line-height: 1; font-weight: 600; letter-spacing: -0.02em; font-variant-numeric: tabular-nums')}>{score}</span>
                <button type="button" onClick={() => setScore(score + 1)} aria-label="One more" style={sx('width: 56px; height: 56px; background: transparent; color: #231F20; border: 1px solid #E4E1DA; border-radius: 999px; display: inline-flex; align-items: center; justify-content: center; cursor: pointer')}><Icon name="plus" size={22} /></button>
              </div>
              <span style={{ fontSize: 12, color: '#5A5654', textAlign: 'center' }}>{g.hint}</span>
            </div>
            <div style={sx('display: flex; gap: 10px; align-items: flex-start; font-size: 13px; line-height: 18px; color: #5A5654')}><Icon name="clock" size={16} /><span>Ask the guest to answer the 4 quiz questions on their phone first. When their phone says <b style={{ color: '#231F20' }}>Scan staff QR</b>, show the code.</span></div>
            <Bottom><button type="button" onClick={showQr} style={sx(PRIMARY)}><Icon name="qr" size={18} />Show QR to guest</button></Bottom>
          </>}
          {view === 'qr' && <>
            <span style={sx(EYEBROW)}>Step 2 · turn the screen to the guest</span>
            <div style={sx('background: #FFFFFF; border-radius: 20px; padding: 16px; display: flex; flex-direction: column; align-items: center; gap: 10px')}>
              <div style={sx('width: 100%; display: flex; justify-content: space-between; align-items: center')}>
                <span style={sx('display: inline-flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 600')}><span style={sx('height: 22px; padding: 0 8px; border-radius: 999px; background: #DEFF4C; display: inline-flex; align-items: center; font-size: 10px; font-weight: 600')}>Staff</span>Play Booth</span>
                <span style={{ fontSize: 12, color: '#5A5654', fontVariantNumeric: 'tabular-nums' }}>PB-0912</span>
              </div>
              <QR size={220} label="Result QR (sample)" />
              <span style={{ fontSize: 15, fontWeight: 600 }}>{g.name} · {score} {g.unit}</span>
              <span style={{ fontSize: 12, color: '#5A5654', textAlign: 'center' }}>Scan from your Move Pass page — the result goes into your journey</span>
            </div>
            <div style={sx('display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: 13px')}>
              <span style={sx('display: inline-flex; align-items: center; gap: 8px')}><span style={sx('width: 8px; height: 8px; border-radius: 50%; background: #8A5A17')} />Waiting for the guest to scan</span>
              <span style={{ color: '#5A5654', fontVariantNumeric: 'tabular-nums' }}>{clock} · 1 scan</span>
            </div>
            <Bottom>
              <button type="button" onClick={() => setView('fallback')} style={sx(SECOND)}>Guest can’t scan? Scan their Move Pass</button>
              <button type="button" onClick={() => setView('enter')} style={sx(SECOND)}>Back · change the score</button>
            </Bottom>
          </>}
          {view === 'saved' && <>
            <span style={sx('display: inline-flex; align-items: center; gap: 6px; height: 28px; padding: 0 12px; border-radius: 999px; background: #DEFF4C; color: #231F20; font-size: 12px; font-weight: 600; align-self: flex-start')}><Icon name="check" size={14} sw={3} />Saved to the guest</span>
            <div style={sx('display: flex; flex-direction: column; gap: 4px')}><h1 style={sx(BIG)}>Best · Speed</h1><span style={{ fontSize: 14, color: '#5A5654' }}><span style={{ fontVariantNumeric: 'tabular-nums' }}>#NMV-03842</span> · {via}</span></div>
            <div style={sx(`${CARD}; font-size: 14px`)}>
              {[['Game', <>{g.name} · <b>{score} {g.unit}</b></>], ['Quiz', '4 of 4 answered'], ['Move Type', 'Speed — shown on their phone'], ['Saved', <span key="s" style={{ fontVariantNumeric: 'tabular-nums' }}>{savedAt} · Beam S.</span>]].map(([k, v]) => (
                <div key={k as string} style={sx('display: flex; justify-content: space-between; gap: 12px')}><span style={{ color: '#5A5654' }}>{k}</span><span style={{ textAlign: 'right' }}>{v}</span></div>
              ))}
            </div>
            <span style={{ fontSize: 13, color: '#5A5654', lineHeight: '18px' }}>The guest sees “บันทึกผลแล้ว” on their phone. One result per guest — playing again replaces it only if the score is higher.</span>
            <Bottom><button type="button" onClick={() => { setScore(0); setView('enter'); }} style={sx(PRIMARY)}>Next guest</button></Bottom>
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
          {view === 'fallback' && <>
            <span style={sx(EYEBROW)}>Fallback · scan the guest’s Move Pass</span>
            <div style={sx('flex: 1; min-height: 260px; background: #231F20; border-radius: 20px; position: relative; display: flex; align-items: center; justify-content: center')}>
              {['left: 24px; top: 24px; border-width: 4px 0 0 4px', 'right: 24px; top: 24px; border-width: 4px 4px 0 0', 'left: 24px; bottom: 24px; border-width: 0 0 4px 4px', 'right: 24px; bottom: 24px; border-width: 0 4px 4px 0'].map((p) => (
                <span key={p} style={sx(`position: absolute; ${p}; width: 36px; height: 36px; border-color: #DEFF4C; border-style: solid`)} />
              ))}
              <span style={sx('font-size: 13px; color: #E4E1DA; text-align: center; padding: 0 48px; line-height: 18px')}>Point the camera at the Move Pass QR on the guest’s phone · saves <b style={{ color: '#DEFF4C' }}>{g.name} {score}</b></span>
            </div>
            <span style={{ fontSize: 13, color: '#5A5654', lineHeight: '18px' }}>Use this when the guest’s camera won’t open. Quiz answers they haven’t sent stay on their phone until they finish.</span>
            <button type="button" onClick={showQr} style={sx(SECOND)}>Back to the QR</button>
          </>}
        </main>
        <div style={sx('flex: none; background: #F2F8D9; border-top: 1px solid #E4E1DA; padding: 10px 12px 18px; display: flex; flex-wrap: wrap; gap: 6px; align-items: center')}>
          <span style={sx('font-size: 11px; color: #5A5654; font-weight: 600; width: 100%')}>Prototype · simulate</span>
          {([['Guest scanned the QR', () => save('scanned the staff QR')], ['QR expired', () => setView('expired')], ['Move Pass scanned', () => save('staff scanned the Move Pass')]] as [string, () => void][]).map(([l, fn]) => (
            <button key={l} type="button" onClick={fn} style={sx('height: 44px; padding: 0 14px; background: transparent; color: #231F20; border: 1px dashed #5A5654; border-radius: 999px; font-weight: 600; font-size: 12px; cursor: pointer')}>{l}</button>
          ))}
        </div>
      </div>
    </div>
  );
}
