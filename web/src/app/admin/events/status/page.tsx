'use client';
/** E5 — Event status states: Draft → Published → Live → Completed. Design: design/project/E5-EventStatusStates.dc.html */
import Link from 'next/link';
import { sx } from '@/lib/sx';
import { ae, Btn, Chip, DocPage } from '@/components/admin/ui';

const ROWS: [string, 'muted' | 'blue' | 'volt', string, string, string][] = [
  ['Draft', 'muted', 'Setup 3 of 6 · Nike Pop-up — Chiang Mai', 'Nothing is public. Finish setup, then publish.', 'Publish'],
  ['Published', 'blue', 'Registration open · Nike Run Club Night — Lumpini · 412 passes', 'Guests can register and get a Move Pass; booths wait for the start time (P9 “not started yet”).', 'Go live early'],
  ['Live', 'volt', '2,418 registered · 486 finished all stages · 5 booths online', 'Everything works. Stages and booths can still change — every change is logged.', 'End event'],
  ['Completed', 'muted', '86 registered · Nike Move — test run', 'Booths stop; guests keep their photos and profile page until the delete date.', 'Export · Archive'],
];
const BOXES: [string, string[]][] = [
  ['Archived', ['After Completed. Read-only; reports and exports still work.', 'Data is deleted on the event’s delete date (S2).']],
  ['Never blocking', ['A missing LINE OA or AI provider never blocks publishing — the stage shows sample output or hides the switch.']],
  ['Who can change status', ['Event Admin and Organizer (S1). Ending or deleting is logged.']],
];

export default function EventStatusStates() {
  return (
    <DocPage>
      <Link href={ae('/settings')} style={{ fontSize: 13, color: '#5A5654', textDecoration: 'none' }}>← Event settings</Link>
      <div style={sx('display: flex; flex-direction: column; gap: 10px')}>
        <span style={sx('font-size: 12px; font-weight: 600; color: #5A5654')}>E5 · event status</span>
        <h1 style={sx('margin: 0; font-size: 52px; line-height: 1; font-weight: 500; letter-spacing: -0.02em')}>Draft → Published → Live → Completed.</h1>
        <p style={sx('margin: 0; font-size: 17px; line-height: 26px; color: #5A5654; max-width: 1080px')}>What the event header shows in each status, and what guests and staff can do. Points and coupons (if on) work while the event is Live; coupons can be redeemed until their end date.</p>
      </div>
      <div style={sx('display: flex; flex-direction: column; gap: 12px')}>
        {ROWS.map(([s, k, h, d, a]) => (
          <div key={s} style={sx('background: #FFFFFF; border-radius: 20px; display: grid; grid-template-columns: 150px minmax(0, 1.4fr) minmax(0, 1.6fr) 170px; gap: 18px; align-items: center; padding: 18px 20px')}>
            <span><Chip kind={k}>{s}</Chip></span>
            <b style={{ fontSize: 15, fontWeight: 600 }}>{h}</b>
            <span style={sx('font-size: 13px; color: #5A5654; line-height: 18px')}>{d}</span>
            <Btn kind={s === 'Completed' ? 'secondary' : 'primary'}>{a}</Btn>
          </div>
        ))}
      </div>
      <div style={sx('display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 14px')}>
        {BOXES.map(([t, ls]) => (
          <div key={t} style={sx('background: #FFFFFF; border-radius: 20px; padding: 18px; display: flex; flex-direction: column; gap: 10px')}>
            <b style={{ fontSize: 15, fontWeight: 600 }}>{t}</b>
            {ls.map((l) => <span key={l} style={sx('font-size: 13px; line-height: 18px; color: #5A5654')}>{l}</span>)}
          </div>
        ))}
      </div>
    </DocPage>
  );
}
