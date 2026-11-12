'use client';
/** Booth screen frame: a 720×1280 portrait canvas (LED / kiosk) in the Nike theme, scaled to fit the browser window. */
import { useEffect, useState, type ReactNode } from 'react';
import { LangSwitch } from '@/components/guest/ui';
import { sx } from '@/lib/sx';

export const W = 720;
export const H = 1280;

export function BoothFrame({ children, label }: { children: ReactNode; label: string }) {
  const [scale, setScale] = useState(0);
  useEffect(() => {
    const fit = () => setScale(Math.min(window.innerWidth / W, window.innerHeight / H));
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);
  return (
    <div style={sx('position: fixed; inset: 0; background: #000000; overflow: hidden')}>
      <div className="nike" aria-label={label} role="region"
        style={{ position: 'absolute', left: '50%', top: '50%', width: W, height: H, marginLeft: -W / 2, marginTop: -H / 2, transform: `scale(${scale || 0.5})`, visibility: scale ? 'visible' : 'hidden',
          background: 'var(--bg)', color: 'var(--fg)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <LangSwitch />
        {children}
      </div>
    </div>
  );
}

/** Kiosk heading lines (the design forces 56px headings on booth screens, weight 600 in the Nike theme). */
export const KH1 = 'margin: 0; font-family: var(--font-head); font-weight: 600; font-size: 56px; line-height: 1.05';
export const KCARD = 'background: var(--surface); border-radius: 24px';
