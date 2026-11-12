'use client';
/** DS — participant design tokens (CAPTURES soft UI). Design: design/project/DS-ParticipantThemes.dc.html */
import Link from 'next/link';
import { sx } from '@/lib/sx';

const EB = 'font-size: 14px; color: #5A5654; font-weight: 500';
// token, role, value (same as :root in globals.css and SOFT in design/tools/lib.py)
const ROLES: [string, string, string][] = [
  ['bg', 'Page (paper)', '#F5F4EF'], ['surface', 'Cards, rows', '#FFFFFF'], ['surface-2', 'Covers, AI placeholders (teal wash)', '#E7EDED'], ['field', 'Inputs', '#F5F4EF'],
  ['line', 'Hairlines, input borders', '#E4E1DA'], ['fg', 'Text, primary buttons (ink)', '#231F20'], ['fg-2', 'Body and small text (ink 2)', '#5A5654'],
  ['lime', 'Dots, highlight band, selected pill — about 5%', '#DEFF4C'], ['accent', 'Soft panels (lime wash)', '#F2F8D9'], ['cta-bg', 'Primary pill button', '#231F20'],
  ['prog', 'Progress, done stamps', '#231F20'], ['track', 'Progress track', '#E4E1DA'], ['ok-fg', 'State dot: ok', '#2F6B4F'], ['warn-fg', 'State dot: warn', '#8A5A17'], ['bad-fg', 'State dot: stop', '#9B3B2F'],
];
const NOTES: [string, string][] = [
  ['Type', 'Headings Neulis Alt 500 (Figtree stand-in, Anuphan for Thai). Body Google Sans (DM Sans stand-in, IBM Plex Sans Thai).'],
  ['Shape', 'Cards 24px · inputs 16px · thumbnails 14px · buttons and chips full pill. No shadows except stickers.'],
  ['Contrast', 'Small text uses ink 2 (6.4:1). Ink 3 only at 19px and up. Only ink sits on lime.'],
  ['Thai', 'No tracking or capitals on Thai; line-height 1.5 so marks above and below never collide.'],
];

export default function ParticipantTokens() {
  return (
    <div style={sx('min-height: 100vh; background: #F5F4EF; color: #231F20; padding: clamp(24px, 4vw, 64px); display: flex; flex-direction: column; gap: 32px')}>
      <div style={sx('display: flex; flex-direction: column; gap: 10px')}>
        <span style={sx(EB)}>01 · Design system · participant app</span>
        <h1 style={sx('margin: 0; font-size: clamp(34px, 4.5vw, 56px); line-height: 1.1; font-family: var(--font-head); font-weight: 500; letter-spacing: -0.02em')}>Participant tokens — CAPTURES soft UI</h1>
        <p style={sx('margin: 0; font-size: 17px; line-height: 1.6; color: #5A5654; max-width: 70ch')}>One light theme for every participant and booth screen. Source: the captures-soft-ui skill (.claude/skills). Names on the left are the CSS variables the screens use.</p>
      </div>
      <div style={sx('display: flex; flex-wrap: wrap; gap: 32px; align-items: flex-start')}>
        <div style={sx('flex: 1 1 520px; min-width: 0; background: #FFFFFF; border-radius: 24px; overflow-x: auto')}>
          <table style={{ width: '100%', minWidth: 480, borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ textAlign: 'left' }}>{['Token', 'Role', 'Value'].map((h) => <th key={h} style={sx(`padding: 0 16px; height: 48px; ${EB}`)}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {ROLES.map(([k, role, v]) => (
                <tr key={k} style={{ borderTop: '1px solid #E4E1DA' }}>
                  <td style={{ padding: '0 16px', height: 56, fontSize: 15, fontWeight: 500, whiteSpace: 'nowrap' }}>--{k}</td>
                  <td style={{ padding: '0 16px', fontSize: 15, color: '#5A5654' }}>{role}</td>
                  <td style={{ padding: '0 16px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ width: 40, height: 28, borderRadius: 8, background: `var(--${k}, ${v})`, border: '1px solid #E4E1DA', display: 'inline-block' }} />
                      <span style={{ fontSize: 14, color: '#5A5654', fontVariantNumeric: 'tabular-nums' }}>{v}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={sx('flex: 0 1 360px; min-width: 260px; display: flex; flex-direction: column; gap: 16px')}>
          {NOTES.map(([a, b]) => (
            <div key={a} style={sx('background: #FFFFFF; border-radius: 24px; padding: 24px; display: flex; flex-direction: column; gap: 6px')}>
              <span style={{ fontSize: 20, fontWeight: 500 }}>{a}</span><span style={{ fontSize: 15, lineHeight: 1.5, color: '#5A5654' }}>{b}</span>
            </div>
          ))}
          <Link href="/e/nike-move-bkk/pass" style={sx('height: 48px; border-radius: 999px; background: #231F20; color: #FFFFFF; display: flex; align-items: center; justify-content: center; font-weight: 500; font-size: 15px; text-decoration: none')}>See the Move Pass</Link>
          <Link href="/design/journey" style={{ fontSize: 14, color: '#5A5654', textAlign: 'center' }}>Customer journey map (J0) →</Link>
        </div>
      </div>
    </div>
  );
}
