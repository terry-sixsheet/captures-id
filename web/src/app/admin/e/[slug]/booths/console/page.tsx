'use client';
/** B3 — Captures booth console (operator tablet): scan → matched → shoot → review → sent. Design: design/project/B3-OperatorConsole.dc.html */
import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { sx } from '@/lib/sx';
import { Icon } from '@/components/admin/ui';
import { useAe } from '@/data/admin-journey';

type View = 'scan' | 'matched' | 'capture' | 'review' | 'done';
const INK = '#231F20', LIME = '#DEFF4C', M2 = '#B5B0AC';

function CamBox({ children }: { children: ReactNode }) {
  const corner = (pos: string) => <span style={sx(`position: absolute; ${pos}; width: 44px; height: 44px; border-color: ${LIME}; border-style: solid`)} />;
  return (
    <div style={sx('flex: 1; margin: 24px; background: #2C2829; border-radius: 24px; position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; padding: 80px 40px; text-align: center')}>
      {corner('left: 28px; top: 28px; border-width: 5px 0 0 5px; border-top-left-radius: 14px')}{corner('right: 28px; top: 28px; border-width: 5px 5px 0 0; border-top-right-radius: 14px')}
      {corner('left: 28px; bottom: 28px; border-width: 0 0 5px 5px; border-bottom-left-radius: 14px')}{corner('right: 28px; bottom: 28px; border-width: 0 5px 5px 0; border-bottom-right-radius: 14px')}
      {children}
    </div>
  );
}

function Shot({ n, sel }: { n?: number; sel?: boolean }) {
  return (
    <span style={{ display: 'block', flex: 1, aspectRatio: '3 / 4', background: '#3A3637', position: 'relative', borderRadius: 12, overflow: 'hidden', outline: sel ? `4px solid ${LIME}` : undefined, outlineOffset: -4 }}>
      <span style={sx('position: absolute; left: 0; right: 0; bottom: 0; height: 20%; background: #DEFF4C; color: #111; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600')}>Half 21K</span>
      {n && <span style={sx('position: absolute; left: 10px; top: 10px; font-size: 12px; font-variant-numeric: tabular-nums')}>{n}</span>}
    </span>
  );
}

const BIG = `height: 72px; background: ${LIME}; color: ${INK}; border: 0; border-radius: 999px; font-size: 22px; font-weight: 600; cursor: pointer`;

export default function OperatorConsole() {
  const a = useAe();
  const [v, setV] = useState<View>('scan');
  const [sent, setSent] = useState(0);
  const pill = (t: string, light?: boolean) => <span style={sx(`display: inline-flex; align-items: center; height: 30px; padding: 0 12px; border-radius: 999px; font-size: 13px; font-weight: 500; ${light ? `background: ${LIME}; color: ${INK}` : 'border: 1px solid #5A5654; color: #FFFFFF'}`)}>{t}</span>;

  return (
    <div style={sx(`min-height: 100vh; background: ${INK}; color: #FFFFFF; display: flex; flex-direction: column; font-family: var(--font-body)`)}>
      <header style={sx('min-height: 56px; flex: none; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 24px; border-bottom: 1px solid #3A3637')}>
        <span style={sx('display: flex; align-items: center; gap: 12px; flex-wrap: wrap')}>
          <Link href={a('/booths')} aria-label="Back to Booths & Media" style={{ color: M2, display: 'inline-flex' }}><Icon name="back" size={18} /></Link>
          <span style={{ fontSize: 12, fontWeight: 600, color: M2 }}>B-04 Captures booth</span><b style={{ fontSize: 16, fontWeight: 600 }}>Nike Move Bangkok · 04 Capture</b>
        </span>
        <span style={sx(`display: flex; align-items: center; gap: 16px; font-size: 13px; color: ${M2}; flex-wrap: wrap`)}>
          <span style={sx('display: inline-flex; align-items: center; gap: 6px')}><span style={{ width: 8, height: 8, borderRadius: 999, background: LIME }} />Online</span>
          <span>Queue {Math.max(0, 4 - sent)}</span><span>Printer: {212 - sent} sheets</span><span>Beam S.</span>
        </span>
      </header>
      <main aria-live="polite" style={sx('flex: 1; min-height: 0; display: flex')}>
        {v === 'scan' && (
          <CamBox>
            <h1 style={sx('margin: 0; font-size: 36px; font-weight: 500; letter-spacing: -0.02em')}>Show your Captures QR</h1>
            <span style={{ fontSize: 16, color: M2, maxWidth: 520, lineHeight: '24px' }}>Guests open the Captures booth tab, pick a frame and tap “Open QR for photobooth”. Hold it up to the camera.</span>
          </CamBox>
        )}
        {v === 'matched' && (
          <div style={sx('flex: 1; padding: 32px 40px; display: flex; flex-direction: column; gap: 22px')}>
            <span style={sx(`display: inline-flex; align-self: flex-start; align-items: center; gap: 8px; height: 30px; padding: 0 12px; border-radius: 999px; background: ${LIME}; color: ${INK}; font-size: 13px; font-weight: 600`)}><Icon name="check" size={14} sw={3} />Move Pass matched · this event</span>
            <h1 style={sx('margin: 0; font-size: 64px; font-weight: 500; letter-spacing: -0.03em; line-height: 1')}>Welcome back, Best</h1>
            <div style={sx('display: flex; gap: 10px; flex-wrap: wrap')}>{pill('Half · zone B')}{pill('Speed', true)}{pill('Frame: Half 21K · picked on phone')}</div>
            <div style={sx('display: flex; gap: 14px; align-items: flex-end; flex-wrap: wrap')}>
              <span style={{ width: 150 }}><Shot /></span>
              <span style={{ fontSize: 15, color: M2, lineHeight: '22px', maxWidth: 460 }}>The guest’s frame comes from their phone. Change it only if they ask — they can always pick again on the phone.</span>
            </div>
            <button type="button" onClick={() => setV('capture')} style={sx(`margin-top: auto; ${BIG}`)}>Start · 4 shots</button>
          </div>
        )}
        {v === 'capture' && (
          <CamBox>
            <span style={{ fontSize: 13, fontWeight: 600, color: M2 }}>Shot 3 of 4 · look at the booth screen</span>
            <span style={{ fontSize: 200, fontWeight: 600, lineHeight: 1, color: LIME }}>2</span>
          </CamBox>
        )}
        {v === 'review' && (
          <div style={sx('flex: 1; padding: 32px 40px; display: flex; flex-direction: column; gap: 18px')}>
            <h1 style={sx('margin: 0; font-size: 36px; font-weight: 500; letter-spacing: -0.02em')}>4 shots · Half 21K</h1>
            <div style={sx('display: flex; gap: 14px; max-width: 760px')}><Shot n={1} /><Shot n={2} /><Shot n={3} sel /><Shot n={4} /></div>
            <span style={{ fontSize: 15, color: M2 }}>All 4 go to Best’s phone. Shot 3 is printed (the guest’s favourite) and becomes the AI source photo.</span>
            <button type="button" onClick={() => { setV('done'); setSent(sent + 1); }} style={sx(`margin-top: auto; ${BIG}`)}>Send to Best + print shot 3</button>
          </div>
        )}
        {v === 'done' && (
          <div style={sx('flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px; text-align: center; padding: 40px')}>
            <span style={sx(`width: 96px; height: 96px; border-radius: 999px; background: ${LIME}; color: ${INK}; display: flex; align-items: center; justify-content: center`)}><Icon name="check" size={52} sw={3} /></span>
            <h1 style={sx('margin: 0; font-size: 56px; font-weight: 500; letter-spacing: -0.03em')}>Sent to Best’s phone</h1>
            <span style={{ fontSize: 16, color: M2, lineHeight: '24px' }}>04 Capture done · 4 photos + GIF · printing shot 3<br /><span style={{ fontVariantNumeric: 'tabular-nums' }}>CS-20261024-03842 · 14:15:41</span></span>
            <button type="button" onClick={() => setV('scan')} style={sx(`height: 64px; padding: 0 40px; background: #FFFFFF; color: ${INK}; border: 0; border-radius: 999px; font-size: 20px; font-weight: 600; cursor: pointer`)}>Next guest</button>
          </div>
        )}
      </main>
      <div style={sx('flex: none; background: #2C2829; border-top: 1px solid #3A3637; padding: 10px 16px; display: flex; flex-wrap: wrap; gap: 8px; align-items: center')}>
        <span style={sx(`font-size: 11px; font-weight: 600; color: ${M2}; margin-right: 6px`)}>Prototype · simulate</span>
        {([['matched', 'Guest scanned Captures QR'], ['capture', 'Start'], ['review', 'Shots done'], ['done', 'Send'], ['scan', 'Next guest']] as [View, string][]).map(([to, l]) => (
          <button key={to} type="button" onClick={() => { if (to === 'done' && v !== 'done') setSent(sent + 1); setV(to); }}
            style={{ height: 36, padding: '0 14px', borderRadius: 999, fontWeight: 600, fontSize: 12, cursor: 'pointer', background: v === to ? LIME : 'transparent', color: v === to ? INK : '#FFFFFF', border: v === to ? 0 : '1px dashed #77726F' }}>{l}</button>
        ))}
        <Link href={a('/booths/states')} style={{ marginLeft: 'auto', color: M2, fontSize: 12 }}>Error states (B4) →</Link>
      </div>
    </div>
  );
}
