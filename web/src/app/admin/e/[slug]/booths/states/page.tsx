'use client';
/** B4 — Captures booth console states: what the console shows when something goes wrong, and what staff do. Design: design/project/B4-OperatorStates.dc.html */
import Link from 'next/link';
import { sx } from '@/lib/sx';
import { DocPage, MUTED } from '@/components/admin/ui';
import { CONSOLE_STATES, useAe } from '@/data/admin-journey';

const TONE = { warn: '#E8C27A', muted: '#B5B0AC', blue: '#A9C2E8' };

function Box({ title, lines }: { title: string; lines: string[] }) {
  return (
    <div style={sx('background: #FFFFFF; border-radius: 20px; padding: 18px; display: flex; flex-direction: column; gap: 10px')}>
      <b style={{ fontSize: 15, fontWeight: 600 }}>{title}</b>
      {lines.map((l) => <span key={l} style={{ fontSize: 13, lineHeight: '18px', color: MUTED }}>{l}</span>)}
    </div>
  );
}

export default function OperatorStates() {
  const a = useAe();
  return (
    <DocPage>
      <div style={sx('display: flex; flex-direction: column; gap: 10px')}>
        <span style={sx('display: flex; gap: 12px; align-items: center; flex-wrap: wrap; font-size: 12px; font-weight: 600; color: #5A5654')}>
          <Link href={a('/booths')} style={{ color: MUTED }}>← Booths & Media</Link><span>B4 · Captures booth console · states</span>
        </span>
        <h1 style={sx('margin: 0; font-size: 52px; line-height: 1; font-weight: 500; letter-spacing: -0.02em')}>When something goes wrong at the booth.</h1>
        <p style={sx('margin: 0; font-size: 17px; line-height: 26px; color: #5A5654; max-width: 1080px')}>
          What the console (<Link href={a('/booths/console')} style={{ color: '#231F20' }}>B3</Link>) shows and what staff do. The guest never loses a photo and never has to register twice; nothing here uses up anything — there are no chances.
        </p>
      </div>
      <div style={sx('display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 14px')}>
        {CONSOLE_STATES.map(([title, tone, screen, todo]) => (
          <div key={title} style={sx('background: #FFFFFF; border-radius: 20px; overflow: hidden; display: flex; flex-direction: column')}>
            <div style={sx('min-height: 150px; background: #231F20; color: #FFFFFF; padding: 16px; display: flex; flex-direction: column; justify-content: center; gap: 8px')}>
              <span style={{ fontSize: 11, fontWeight: 600, color: TONE[tone] }}>{title}</span>
              <span style={sx('font-size: 20px; font-weight: 600; line-height: 1.15')}>{screen}</span>
            </div>
            <div style={sx('padding: 12px 14px; display: flex; flex-direction: column; gap: 4px')}>
              <span style={{ fontSize: 12, fontWeight: 600, color: MUTED }}>What to do</span>
              <span style={{ fontSize: 13, lineHeight: '18px' }}>{todo}</span>
            </div>
          </div>
        ))}
      </div>
      <div style={sx('display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 14px')}>
        <Box title="Privacy on the booth screen" lines={['Nickname and Move Type only.', 'Never the full name, phone or Member ID on screen.']} />
        <Box title="Records" lines={['Each session writes one Stage Activity for 04 Capture when the first photo is ready.', 'Media are linked to the guest, the session and the frame.']} />
        <Box title="Staff sign-in" lines={['Booth Staff open the console with their shift code (S1).', 'Codes end at 21:30; lost tablet → revoke the code.']} />
      </div>
    </DocPage>
  );
}
