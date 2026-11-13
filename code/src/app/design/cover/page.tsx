'use client';
/** Cover — CAPTURES ID, the ERM platform: the 1600×900 poster, scaled to fit the width. Design: design/project/Cover.dc.html */
import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { CapturesLogo, CapturesMark, Icon, NikeLogo, QR } from '@/components/guest/ui';
import { sx } from '@/lib/sx';

const W = 1600, H = 900;
const INK = '#231F20', INK2 = '#5A5654', PAPER = '#F5F4EF', LINE = '#E4E1DA', LIME = '#DEFF4C', WASH = '#F2F8D9', TEAL = '#E7EDED', PEACH = '#F3E6D8';
const HEAD = 'var(--font-head)';

function Pillar({ icon, title, sub, bg }: { icon: string; title: string; sub: string; bg: string }) {
  return (
    <div style={sx(`flex: 1; min-width: 0; background: ${bg}; border-radius: 24px; padding: 22px; display: flex; flex-direction: column; gap: 10px`)}>
      <span style={sx(`width: 44px; height: 44px; border-radius: 999px; background: #FFFFFF; display: flex; align-items: center; justify-content: center; color: ${INK}`)}><Icon name={icon} size={22} /></span>
      <b style={{ fontFamily: HEAD, fontSize: 22, fontWeight: 500, letterSpacing: '-0.01em' }}>{title}</b>
      <span style={{ fontSize: 15, lineHeight: 1.45, color: INK2 }}>{sub}</span>
    </div>
  );
}

function Tile({ name, when, bg, fg, mark, pillBg, pillFg, pill }: { name: string; when: string; bg: string; fg: string; mark: ReactNode; pillBg: string; pillFg: string; pill: string }) {
  return (
    <div style={{ background: bg, color: fg, borderRadius: 18, padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 8 }}>
      <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>{mark}
        <span style={{ fontSize: 10, fontWeight: 600, padding: '3px 8px', borderRadius: 999, background: pillBg, color: pillFg }}>{pill}</span></span>
      <b style={{ fontSize: 17, fontWeight: 600, lineHeight: 1.15 }}>{name}</b><span style={{ fontSize: 10, opacity: 0.8 }}>{when}</span>
    </div>
  );
}
const Word = ({ text, color }: { text: string; color: string }) => <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', color }}>{text}</span>;

function Poster() {
  return (
    <div style={{ width: W, height: H, background: PAPER, color: INK, boxSizing: 'border-box', padding: '64px 72px', display: 'flex', gap: 40, overflow: 'hidden', position: 'relative' }}>
      <div style={sx('flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; gap: 28px')}>
        <div style={sx('display: flex; align-items: center; gap: 14px')}>
          <CapturesLogo size={40} />
          <span style={sx(`height: 34px; padding: 0 14px; border-radius: 999px; border: 1px solid ${LINE}; background: #FFFFFF; display: inline-flex; align-items: center; gap: 8px; font-size: 14px; color: ${INK2}`)}>
            <span style={{ width: 8, height: 8, borderRadius: 999, background: LIME }} />Engagement Relationship Management for events
          </span>
        </div>
        <h1 style={{ margin: 0, fontFamily: HEAD, fontWeight: 500, letterSpacing: '-0.03em', lineHeight: 0.98 }}>
          <span style={{ display: 'block', fontSize: 88, whiteSpace: 'nowrap' }}>CAPTURES ID</span>
          <span style={{ display: 'block', fontSize: 60, marginTop: 12 }}>the <span style={{ background: LIME, padding: '0 12px', borderRadius: 14 }}>ERM</span> platform</span>
        </h1>
        <p style={{ margin: 0, maxWidth: '44ch', fontSize: 20, lineHeight: 1.5, color: INK2 }}>One account for every guest. Every event in one place, each with its own look. Every CAPTURES booth turns a photo into customer data.</p>
        <p lang="th" style={{ margin: 0, fontSize: 17, color: INK2 }}>บัญชีเดียวทุกงาน · รวมทุกอีเวนต์ · ตู้ CAPTURES เก็บข้อมูลลูกค้าได้จริง</p>
        <div style={sx('margin-top: auto; display: flex; gap: 14px')}>
          <Pillar icon="users" title="Real customer accounts" sub="Phone + SMS code. A common profile filled once, shared across events." bg="#FFFFFF" />
          <Pillar icon="map" title="Events hub" sub="Every event in one place, with its own look, link and questions." bg={TEAL} />
          <Pillar icon="scan" title="Touchless booth data" sub="Scan, shoot, upload by API — photos, points and coupons per event." bg={PEACH} />
        </div>
      </div>
      <div style={{ flex: 'none', width: 760, height: 660, position: 'relative', alignSelf: 'center' }}>
        <svg width="760" height="660" viewBox="0 0 760 660" aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d="M560 200 C 470 230, 450 260, 470 310" fill="none" stroke={INK} strokeWidth="2" strokeDasharray="6 7" strokeLinecap="round" />
          <path d="M370 180 C 450 120, 500 110, 556 120" fill="none" stroke={INK} strokeWidth="2" strokeDasharray="6 7" strokeLinecap="round" />
        </svg>
        <span style={sx(`position: absolute; left: 418px; top: 88px; background: #FFFFFF; border: 1px solid ${LINE}; border-radius: 999px; padding: 6px 12px; font-size: 12px; font-weight: 600`)}>API · pre-config</span>
        <span style={sx(`position: absolute; left: 402px; top: 240px; background: #FFFFFF; border: 1px solid ${LINE}; border-radius: 999px; padding: 6px 12px; font-size: 12px; font-weight: 600`)}>photos + data</span>
        {/* phone: events hub */}
        <div style={sx(`position: absolute; left: 70px; top: 40px; width: 300px; height: 620px; background: ${INK}; border-radius: 44px; padding: 10px; box-sizing: border-box; transform: rotate(-4deg); box-shadow: 0 30px 60px rgba(35,31,32,.18)`)}>
          <div style={sx(`width: 100%; height: 100%; background: ${PAPER}; border-radius: 36px; padding: 34px 16px 16px; box-sizing: border-box; display: flex; flex-direction: column; gap: 10px; overflow: hidden`)}>
            <div style={sx('display: flex; justify-content: space-between; align-items: center')}><CapturesLogo size={22} />
              <span style={sx('width: 30px; height: 30px; border-radius: 999px; background: #FFFFFF; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600')}>B</span></div>
            <span style={{ fontFamily: HEAD, fontSize: 24, fontWeight: 500 }}>Hi Best</span>
            <span style={{ fontSize: 10, color: INK2 }}>My events</span>
            <Tile name="Nike Move Bangkok" when="Sat 24 Oct 2026 · Siam Square" bg="#111111" fg="#FFFFFF" mark={<NikeLogo size={16} color="#FFFFFF" />} pillBg="#CEFF00" pillFg="#111111" pill="On now" />
            <Tile name="Kinetic Night Run" when="Sat 17 Oct 2026 · Benjakitti Park" bg="#1F2A44" fg="#FFFFFF" mark={<Word text="Kinetic" color="#FF8A4C" />} pillBg="#FFFFFF" pillFg="#1F2A44" pill="Ended" />
            <span style={{ fontSize: 10, color: INK2 }}>Open to join</span>
            <Tile name="Trailhead Expo 2026" when="Sat 14 Nov 2026 · BITEC" bg="#2E3B2A" fg="#F2EAD3" mark={<Word text="Trailhead" color="#E8D9B5" />} pillBg="#E8D9B5" pillFg="#2E3B2A" pill="Open" />
          </div>
        </div>
        {/* booth */}
        <div style={sx(`position: absolute; left: 560px; top: 30px; width: 190px; height: 270px; background: ${INK}; color: #FFFFFF; border-radius: 26px; padding: 18px; box-sizing: border-box; display: flex; flex-direction: column; gap: 10px; box-shadow: 0 24px 48px rgba(35,31,32,.16)`)}>
          <span style={sx('display: flex; align-items: center; gap: 8px')}><CapturesMark size={18} /><b style={{ fontSize: 13, fontWeight: 600 }}>CAPTURES booth</b></span>
          <span style={{ fontSize: 11, color: '#D4D4D4' }}>Touchless · scan to start</span>
          <div style={sx('flex: 1; border-radius: 16px; background: #3A3637; position: relative; display: flex; align-items: center; justify-content: center')}>
            {([['top', 'left', '3px 0 0 3px'], ['top', 'right', '3px 3px 0 0'], ['bottom', 'left', '0 0 3px 3px'], ['bottom', 'right', '0 3px 3px 0']] as const).map(([v, h, bw]) => (
              <span key={v + h} style={{ position: 'absolute', [v]: 12, [h]: 12, width: 22, height: 22, borderColor: LIME, borderStyle: 'solid', borderWidth: bw }} />
            ))}
            <Icon name="camera" size={34} sw={1.8} color="#FFFFFF" />
          </div>
          <span style={{ fontSize: 11, color: '#D4D4D4' }}>Shoot → upload → done</span>
        </div>
        {/* pass */}
        <div style={sx('position: absolute; left: 330px; top: 300px; width: 250px; background: #FFFFFF; border-radius: 24px; padding: 18px; box-sizing: border-box; transform: rotate(3deg); box-shadow: 0 24px 48px rgba(35,31,32,.14); display: flex; flex-direction: column; gap: 10px')}>
          <div style={sx('display: flex; justify-content: space-between; align-items: center')}><NikeLogo size={22} color={INK} /><span style={{ fontSize: 11, color: INK2 }}>Move Pass</span></div>
          <div style={sx('display: flex; gap: 12px; align-items: center')}>
            <QR size={84} label="Move Pass QR (sample)" />
            <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}><b style={{ fontSize: 18, fontWeight: 600 }}>Best</b><span style={{ fontSize: 12, color: INK2, fontVariantNumeric: 'tabular-nums' }}>#NMV-03842</span><span style={{ fontSize: 11, color: INK2 }}>Half · zone B</span></span>
          </div>
          <div style={sx(`display: flex; justify-content: space-between; align-items: center; background: ${WASH}; border-radius: 14px; padding: 8px 12px`)}>
            <span style={sx('font-size: 12px; display: inline-flex; align-items: center; gap: 6px')}><Icon name="star" size={14} /><b style={{ fontWeight: 600 }}>70 points</b></span>
            <span style={{ fontSize: 11, color: INK2 }}>+20 from the booth</span>
          </div>
        </div>
        {/* stamp */}
        <div style={sx(`position: absolute; left: 600px; top: 470px; width: 150px; height: 150px; border-radius: 999px; background: ${LIME}; color: ${INK}; transform: rotate(-10deg); box-shadow: 0 6px 18px rgba(35,31,32,.12); display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 2px`)}>
          <span style={{ fontFamily: HEAD, fontSize: 30, fontWeight: 600, lineHeight: 1 }}>1 ID</span>
          <span style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.2 }}>every event<br />every booth</span>
        </div>
      </div>
    </div>
  );
}

export default function Cover() {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setScale(Math.min(1, el.clientWidth / W));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <main style={sx('min-height: 100vh; background: #E9E7E0; padding: 24px 16px; display: flex; flex-direction: column; align-items: center; gap: 12px')}>
      <div ref={box} style={{ width: '100%', maxWidth: W }}>
        <div style={{ width: W * scale, height: H * scale, overflow: 'hidden', borderRadius: 16, boxShadow: '0 6px 18px rgba(35,31,32,.12)' }}>
          <div style={{ width: W, height: H, transform: `scale(${scale})`, transformOrigin: 'top left' }}><Poster /></div>
        </div>
      </div>
      <span style={{ fontSize: 13, color: '#5A5654' }}>Cover · 1600 × 900 · scaled to fit · <Link href="/admin/project" style={{ color: '#231F20' }}>All screens</Link></span>
    </main>
  );
}
