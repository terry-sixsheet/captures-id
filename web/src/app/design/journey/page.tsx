'use client';
/** J0 — customer journey map: Best at Nike Move Bangkok, 8 stages (wide; scrolls sideways on small screens). Design: design/project/J0-CustomerJourney.dc.html */
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Icon } from '@/components/guest/ui';
import { route } from '@/app/admin/overview/doc-kit';
import { sx } from '@/lib/sx';

const EB = 'font-size: 14px; color: #5A5654; font-weight: 500';
const HEAD = "font-family: var(--font-head); font-weight: 500; letter-spacing: -0.02em";

const STAGES: [string, string, string][] = [
  ['01', 'Attract', 'Enter the Nike world'], ['02', 'Register', 'Create your Move Pass · 14:02'], ['03', 'Play', 'Find your move · 14:08'],
  ['04', 'Capture', 'Capture your move · 14:15'], ['05', 'AI', 'Create your Nike world · 14:18'], ['06', 'Live Gallery', 'In the Captures tab · 14:24'],
  ['07', 'Game', 'Move & win · 14:30'], ['08', 'Profile', 'Your Nike profile · 14:36'],
];
const N = STAGES.length;
const HOT = new Set(['04', '05']);
const DOES = [
  'Walks past the LED portal (a static page set up by the organizer); the graphic follows Best. Reads “how do you move?” and heads to Register.',
  'Signs in with CAPTURES ID (phone + SMS code) — her common profile from Kinetic Night Run fills in. Then only Nike’s questions: distance + how often (single choice), interests (multiple choice), and two Nike consents. Gets Move Pass #NMV-03842 (Half group, zone B).',
  'Picks a game from the fixed list (Touch Reaction), plays it at Play Booth with staff (offline), answers 4 single-choice quiz questions, then scans the staff’s QR to see the result → Move Type Speed 75%.',
  'Captures booth tab shows 5 steps: show the QR → the booth scans it → photo taken → wait for photos → download. 4 shots + GIF land on the phone.',
  'Custom AI page: uploads a photo (camera, album or a Captures photo), the AI builds the City Runner image + 6 s video, downloads both.',
  'In the same Captures booth tab: picks a photo, ticks display consent, sends it. Staff choose in the back office which photos go on the event screen.',
  'Picks one of 4 game types (speed, reaction, memory, fun), plays on the phone or at the Game Booth — free play, no prizes. Sees the result after each game.',
  'Opens Profile: what she registered (read-only) and the result from each quest she did, then offers that fit her and LINE follow. Opening the page completes stage 08.',
];
const SEES: [string, string, string][][] = [
  [['K1-Attract', 'K1', 'Attract LED'], ['P1-Landing', 'P1', 'Landing']],
  [['P2-Register', 'P2', 'Register'], ['H2-SignIn', 'H2', 'CAPTURES ID'], ['P3-Pass', 'P3', 'Move Pass']],
  [['T5a-Quiz-Intro', 'T5', 'Play'], ['T5b-Quiz-Question', 'T5b', 'Quiz'], ['T5c-Quiz-Result', 'T5c', 'Scan staff QR']],
  [['P6-Moments', 'P6', 'Captures booth tab']],
  [['T2a-AI-Detail', 'T2', 'AI'], ['T2c-AI-Confirm', 'T2c', 'Result']],
  [['P6-Moments', 'P6', 'Captures booth tab'], ['B6-LiveGallery', 'B6', 'Staff choose']],
  [['T6a-Game-Intro', 'T6', 'Game'], ['K4-Game', 'K4', 'Booth']],
  [['P7-Rewards', 'P7', 'Profile']],
];
const TOUCH: [string, string][] = [
  ['eye', 'Vertical LED / digital portal at the entrance'], ['moments', 'Register Booth or phone'], ['game', 'Play Booth · offline game with staff + phone quiz'],
  ['camera', 'Capture Booth · print tray'], ['ai', 'Phone (custom AI page)'], ['screen', 'Phone (Captures tab) · event screen'], ['game', 'Game Booth or phone'], ['users', 'Phone · Profile tab'],
];
const SYSTEM = [
  'Static page: content set in J2 (no logic). Counts portal views; no data collected yet.',
  'Register → reuses the CAPTURES ID common profile (or creates it), adds an Event Participation #03842 with Nike’s answers. Share with Nike v3.0 and marketing v2.1 stored per event.',
  'Play → the staff QR carries the booth score; quiz answers + Move Type (most-picked answer, tie → booth score) saved to the profile.',
  'Capture → the CAPTURES booth software scans the Move Pass, shoots, uploads; the phone tracker moves through the 5 steps. Idempotent on session ID.',
  'AI → custom page built per event: upload → AI image + 6 s video. A failed run is retried free.',
  'Live Gallery → photo + display consent v1.0 (separate, versioned); staff approve in B6 and export for the event screen.',
  'Game → 4 game types; result per game (best score / fastest time) saved to the profile. No prizes, no chances.',
  'Profile → read-only registration answers + one result card per quest that is switched on; offers matched to interests (marketing consent only).',
];
const WATCH: [string, string][] = [
  ['“What is this?”', 'No form at the portal — one big CTA and an arrow to Register.'], ['Feels like a long form.', 'One question per screen; only a nickname and one contact.'],
  ['“Did my booth score count?”', 'Scanning the staff QR saves the score and quiz answers on the spot.'], ['“Where are my photos?”', 'The 5-step tracker shows where it is: scanned, shooting, uploading, ready.'],
  ['AI wait or a bad result.', '5–10 s with a product animation; recreate is one tap.'], ['My photo on a public screen.', 'Guest picks the photo and ticks consent; staff choose again; withdraw any time.'],
  ['“What do I get?”', 'No prizes — photos at the booth, Play and Game earn points for this event, spent on coupons; the Profile tab shows what you did.'], ['“My details are wrong.”', 'Profile is read-only; staff fix it at the Register Booth. Nothing is asked twice.'],
];
const FEEL: [number, string][] = [[3, 'Curious'], [3.5, 'Quick'], [4, 'That’s me'], [4.5, 'Nice move'], [5, 'Wow'], [4.5, 'On screen!'], [5, 'Won!'], [4, 'Seen']];
const TYPES: [string, string, string, string, string, string, string, string, string, string][] = [
  ['game', 'Play Booth + quiz (T5)', '03 Play', 'Find your move', 'Play Booth (offline) + phone', 'Picks a game from a fixed list, plays at the booth, answers the quiz (single choice), scans the staff QR to see the result.', '≈ 2 min', 'Can’t scan? Staff scan the Move Pass instead.', 'T5a-Quiz-Intro', 'T5a–c'],
  ['camera', 'Captures booth (P6)', '04 Capture', 'Capture your move', 'Captures booth B-04', '5 steps: show QR → booth scans → photo → wait → download.', '≈ 1 min', 'Retake is free; nothing is spent on failure.', 'P6-Moments', 'P6'],
  ['ai', 'Custom AI page (T2)', '05 AI', 'Create your Nike world', 'Phone', 'Upload a photo; the AI builds an image + 6 s video.', '5–10 s', 'Make a new one any time; failure costs nothing.', 'T2a-AI-Detail', 'T2a–c'],
  ['screen', 'Live Gallery (in P6)', '06 Live Gallery', 'Show your move', 'Captures booth tab + event screen', 'Picks a photo, ticks display consent, sends; staff choose in B6.', 'Instant', 'Staff check first; withdraw any time.', 'P6-Moments', 'P6'],
  ['game', 'Game · 4 types (T6)', '07 Game', 'Move & play', 'Game Booth or phone', 'Speed, reaction, memory, fun; result shown after each game and kept in the profile.', '10–30 s', 'Play again any time; no prizes.', 'T6a-Game-Intro', 'T6a–f'],
];
const RULES: [string, string][] = [
  ['One light look', 'Paper and ink on every screen, booth screens included. No dark mode; the camera view is the only dark surface.'],
  ['Lime is a moment', 'A dot, a highlight band, the selected pill or the success circle. Larger areas use the lime-wash tint, never solid lime.'],
  ['Sentence case, host voice', 'No all caps, no Black weights, no mono labels. Campaign lines read “Unlock your move”, not shouted.'],
  ['State is a dot and a word', 'Green, amber and red only as a small dot next to plain words. Errors say what to do next.'],
];
const SWATCHES: [string, string][] = [['Paper', '#F5F4EF'], ['Card', '#FFFFFF'], ['Ink', '#231F20'], ['Ink 2', '#5A5654'], ['Line', '#E4E1DA'], ['Lime', '#DEFF4C'], ['Lime wash', '#F2F8D9'], ['Teal wash', '#E7EDED']];

function ChipL({ stem, code, label, dark }: { stem: string; code: string; label: string; dark?: boolean }) {
  return (
    <Link href={route(stem)} style={sx(`display: inline-flex; align-items: center; gap: 6px; height: 32px; padding: 0 12px; border-radius: 999px; ${dark ? 'background: #231F20; color: #FFFFFF; border: 1px solid #231F20' : 'background: #FFFFFF; color: #231F20; border: 1px solid #E4E1DA'}; font-size: 12px; font-weight: 600; text-decoration: none; white-space: nowrap`)}>
      <span style={{ fontVariantNumeric: 'tabular-nums', fontWeight: 700, color: dark ? '#DEFF4C' : '#4D6600' }}>{code}</span>{label}
    </Link>
  );
}

const Label = ({ text, sub }: { text: string; sub?: string }) => (
  <div style={sx('padding: 18px 16px; border-top: 1px solid #E4E1DA; display: flex; flex-direction: column; gap: 6px; background: #F5F4EF; position: sticky; left: 0; z-index: 1')}>
    <span style={sx(`${EB}; color: #231F20`)}>{text}</span>{sub && <span style={{ fontSize: 12, color: '#5A5654', lineHeight: '16px' }}>{sub}</span>}
  </div>
);
const Cell = ({ children, bg = '#FFFFFF' }: { children: ReactNode; bg?: string }) => (
  <div style={{ padding: '18px 16px', borderTop: '1px solid #E4E1DA', borderLeft: '1px solid #E4E1DA', background: bg, fontSize: 15, lineHeight: '21px', display: 'flex', flexDirection: 'column', gap: 8 }}>{children}</div>
);

function FeelRow() {
  const H = 230, y = (v: number) => 30 + ((5 - v) / 4) * 160;
  const pts = FEEL.map(([v], i) => `${((i + 0.5) * 1000) / N},${y(v)}`).join(' ');
  return (
    <div style={{ gridColumn: `2 / span ${N}`, borderTop: '1px solid #E4E1DA', borderLeft: '1px solid #E4E1DA', position: 'relative', height: H, background: '#FFFFFF' }}>
      {Array.from({ length: N - 1 }, (_, i) => <span key={i} aria-hidden="true" style={{ position: 'absolute', top: 0, bottom: 0, left: `${((i + 1) * 100) / N}%`, borderLeft: '1px solid #E4E1DA' }} />)}
      {[5, 3, 1].map((v) => <span key={v} aria-hidden="true" style={{ position: 'absolute', left: 0, right: 0, top: y(v), borderTop: '1px dashed #E4E1DA' }} />)}
      <svg viewBox={`0 0 1000 ${H}`} preserveAspectRatio="none" aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: H, overflow: 'visible' }}>
        <polyline points={pts} fill="none" stroke="#231F20" strokeWidth={3} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </svg>
      {FEEL.map(([v, lab], i) => {
        const x = ((i + 0.5) * 100) / N;
        return (
          <span key={lab}>
            <span style={{ position: 'absolute', left: `calc(${x}% - 9px)`, top: y(v) - 9, width: 18, height: 18, borderRadius: '50%', background: v >= 5 ? '#DEFF4C' : v <= 3 ? '#F3E6D8' : '#FFFFFF', border: '3px solid #231F20', boxSizing: 'border-box' }} />
            <span style={{ position: 'absolute', left: `calc(${x}% - 70px)`, width: 140, top: y(v) + 14, textAlign: 'center', fontSize: 13, fontWeight: 600, lineHeight: '16px' }}>{lab}</span>
          </span>
        );
      })}
      <span className="sr-only" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>{FEEL.map(([v, l], i) => `${STAGES[i][1]}: ${l} (${v} of 5)`).join('; ')}</span>
    </div>
  );
}

export default function CustomerJourney() {
  return (
    <div style={sx('min-height: 100vh; background: #F5F4EF; color: #231F20; padding: clamp(24px, 4vw, 64px); display: flex; flex-direction: column; gap: 48px')}>
      <div style={sx('display: flex; flex-wrap: wrap; gap: 32px 48px; align-items: stretch')}>
        <div style={sx('flex: 1 1 520px; display: flex; flex-direction: column; gap: 16px; min-width: 0')}>
          <span style={sx(EB)}>08 · Customer journey · CAPTURES ID · source: New Age Org Customize Features (PDF)</span>
          <h1 style={sx(`margin: 0; font-size: clamp(40px, 5vw, 72px); line-height: 1.05; ${HEAD}`)}>One pass, eight stages.<br /><span style={{ background: '#DEFF4C', padding: '0 8px', borderRadius: 12 }}>Best</span> unlocks the move</h1>
          <p style={sx('margin: 0; font-size: 20px; line-height: 30px; color: #5A5654; max-width: 1100px')}>Nike — Unlock your move, run as one experience system: every booth is joined by one Move Pass QR, so Best never types the same details twice. Attract → Register → Play → Capture → AI → Share (Live Gallery) → Game → CRM. Every code opens its screen; the rows below show each stage’s screens, booth screens last.</p>
        </div>
        <div style={sx('flex: 0 1 600px; min-width: 280px; background: #FFFFFF; border-radius: 24px; padding: 28px; display: flex; flex-direction: column; gap: 18px')}>
          <div style={sx('display: flex; gap: 16px; align-items: center')}>
            <span style={sx('width: 64px; height: 64px; border-radius: 999px; background: #DEFF4C; display: inline-flex; align-items: center; justify-content: center; font-weight: 600; font-size: 24px; flex: none')}>B</span>
            <span style={{ display: 'flex', flexDirection: 'column', gap: 4 }}><span style={sx(`font-size: 26px; ${HEAD}`)}>Best</span><span style={{ fontSize: 15, color: '#5A5654', fontVariantNumeric: 'tabular-nums' }}>Move Pass #NMV-03842 · session #03842</span></span>
          </div>
          <div style={sx('display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 14px 24px; font-size: 15px; line-height: 21px')}>
            {[['Interest', 'Running · Lifestyle'], ['Move type', 'Speed'], ['Media', '4 photos + GIF · 2 AI (image, video)'], ['Result', 'On Live Gallery · best game 8,420 · marketing consent: yes']].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}><span style={{ fontSize: 12, color: '#5A5654', fontWeight: 600 }}>{k}</span><span>{v}</span></div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ overflowX: 'auto', borderRadius: 24 }} role="region" aria-label="Journey map — scroll sideways" tabIndex={0}>
        <div style={{ display: 'grid', gridTemplateColumns: `180px repeat(${N}, minmax(220px, 1fr))`, minWidth: 180 + N * 220, border: '1px solid #E4E1DA', background: '#FFFFFF', borderRadius: 24, overflow: 'hidden' }}>
          <div style={sx('padding: 18px 16px; background: #F5F4EF; display: flex; flex-direction: column; justify-content: flex-end; gap: 4px; position: sticky; left: 0; z-index: 1')}>
            <span style={sx(EB)}>Stage</span><span style={{ fontSize: 14, color: '#5A5654' }}>Sat 24 Oct 2026</span>
          </div>
          {STAGES.map(([n, name, when]) => (
            <div key={n} style={{ padding: '18px 16px', background: HOT.has(n) ? '#F2F8D9' : '#FFFFFF', borderLeft: '1px solid #E4E1DA', display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: '#5A5654', fontVariantNumeric: 'tabular-nums' }}>{n}</span>
              <span style={sx(`font-size: 22px; line-height: 1.05; ${HEAD}`)}>{name}</span>
              <span style={{ fontSize: 13, color: '#5A5654' }}>{when}</span>
            </div>
          ))}
          <Label text="Best does" />
          {DOES.map((t, i) => <Cell key={i}><span>{t}</span></Cell>)}
          <Label text="Best sees" sub="Phone screens (P, T) and booth screens (K)" />
          {SEES.map((chips, i) => <Cell key={i}><div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>{chips.map(([s, c, l], j) => <ChipL key={c} stem={s} code={c} label={l} dark={j === 0} />)}</div></Cell>)}
          <Label text="Touchpoint" />
          {TOUCH.map(([icon, t], i) => (
            <Cell key={i}><span style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}><span style={sx('width: 28px; height: 28px; border-radius: 8px; background: #E7EDED; display: inline-flex; align-items: center; justify-content: center; flex: none')}><Icon name={icon} size={16} /></span><span>{t}</span></span></Cell>
          ))}
          <Label text="Behind the scenes" sub="CAPTURES ID" />
          {SYSTEM.map((t, i) => <Cell key={i} bg="#F5F4EF"><span style={{ fontSize: 14, lineHeight: '20px', color: '#5A5654' }}>{t}</span></Cell>)}
          <Label text="Best feels" sub="From frustrated (bottom) to delighted (top)" />
          <FeelRow />
          <Label text="Watch-out → our answer" />
          {WATCH.map(([risk, answer]) => <Cell key={risk}><span style={{ fontWeight: 600 }}>{risk}</span><span style={{ fontSize: 14, lineHeight: '20px', color: '#5A5654' }}>→ {answer}</span></Cell>)}
        </div>
      </div>

      <div style={sx('display: flex; flex-direction: column; gap: 20px')}>
        <div style={sx('display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 16px 24px')}>
          <div style={sx('display: flex; flex-direction: column; gap: 8px')}><span style={sx(EB)}>Quest types, grouped by stage</span><h2 style={sx(`margin: 0; font-size: 40px; ${HEAD}`)}>Five stage types, eight stages</h2></div>
          <span style={{ fontSize: 15, color: '#5A5654', maxWidth: 760 }}>Each stage that is a quest uses one of the shared quest types — same shell, same Quest Attempt record. Solid cards sit on the main path; Explore missions were archived on 22 Oct 2026.</span>
        </div>
        <div style={sx('display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px')}>
          {TYPES.map(([icon, name, rel, quest, where, counts, time, wrong, stem, code]) => (
            <div key={name} style={sx('background: #FFFFFF; border: 1px solid #E4E1DA; border-radius: 24px; padding: 20px; display: flex; flex-direction: column; gap: 14px')}>
              <div style={sx('display: flex; gap: 12px; align-items: center')}>
                <span style={sx('width: 40px; height: 40px; border-radius: 999px; background: #F2F8D9; display: inline-flex; align-items: center; justify-content: center; flex: none')}><Icon name={icon} size={20} /></span>
                <span style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span style={{ fontSize: 17, fontWeight: 600 }}>{name}</span>
                  <span style={sx('display: inline-flex; align-self: flex-start; height: 28px; align-items: center; padding: 0 12px; border-radius: 999px; background: #F2F8D9; color: #2F6B4F; font-size: 14px; font-weight: 500')}>{rel}</span>
                </span>
              </div>
              <span style={sx('font-size: 15px; font-weight: 600; border-top: 1px solid #E4E1DA; padding-top: 12px')}>{quest}</span>
              {[['Where', where], ['How it counts', counts], ['Time', time], ['If it goes wrong', wrong]].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}><span style={{ fontSize: 12, color: '#5A5654', fontWeight: 500 }}>{k}</span><span style={{ fontSize: 14, lineHeight: '19px' }}>{v}</span></div>
              ))}
              <div style={{ marginTop: 'auto' }}><ChipL stem={stem} code={code} label="Open flow" dark /></div>
            </div>
          ))}
        </div>
      </div>

      <div style={sx('display: flex; flex-direction: column; gap: 20px')}>
        <div style={sx('display: flex; flex-direction: column; gap: 8px')}><span style={sx(EB)}>Look & feel</span><h2 style={sx(`margin: 0; font-size: 40px; ${HEAD}`)}>One look: CAPTURES soft UI</h2></div>
        <div style={sx('display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px')}>
          {RULES.map(([a, b]) => (
            <div key={a} style={sx('background: #FFFFFF; border: 1px solid #E4E1DA; border-radius: 24px; padding: 24px; display: flex; flex-direction: column; gap: 8px')}>
              <span style={{ fontSize: 20, fontWeight: 500 }}>{a}</span><span style={{ fontSize: 15, lineHeight: 1.5, color: '#5A5654' }}>{b}</span>
            </div>
          ))}
          <div style={sx('background: #FFFFFF; border: 1px solid #E4E1DA; border-radius: 24px; padding: 24px; display: flex; flex-direction: column; gap: 16px')}>
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
              {SWATCHES.map(([n, v]) => (
                <span key={n} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span style={{ width: 56, height: 40, borderRadius: 12, background: v, border: '1px solid #E4E1DA' }} /><span style={{ fontSize: 14, color: '#5A5654' }}>{n}</span></span>
              ))}
            </div>
            <Link href="/design/tokens" style={{ fontSize: 15, fontWeight: 500, color: '#231F20' }}>All participant tokens →</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
