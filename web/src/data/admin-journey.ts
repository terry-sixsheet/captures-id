/**
 * Admin data for Journey (J1–J7) and Booths & Media (B1–B7). Copied from design/tools/stages.py and admin2.py
 * (Nike Move Bangkok sample). Illustrative numbers.
 */
import { useParams } from 'next/navigation';
import { ae, SLUG } from '@/components/admin/ui';

/** ae() bound to the current /admin/e/[slug] (falls back to nike-move-bkk). */
export function useAe() {
  const p = useParams<{ slug?: string }>();
  const slug = (p && typeof p.slug === 'string' && p.slug) || SLUG;
  return (path = '') => ae(path, slug);
}

export const REG = 2418;

/** J1 rows: code, stage, campaign name, what the guest does, done when, done today, setup path, setup label, can be turned off. */
export const J_STAGES: { code: string; stage: string; name: string; does: string; doneWhen: string; n: number; setup: string; setupLabel: string; canOff: boolean }[] = [
  { code: '01', stage: 'Attract', name: 'Enter the Nike world', does: 'Static page: landing + LED portal (K1) · no logic', doneWhen: 'Landing opened', n: 6980, setup: '/journey/attract', setupLabel: 'Static page', canOff: false },
  { code: '02', stage: 'Register', name: 'Create your Move Pass', does: '6 steps · each question has a type · Move Pass by SMS', doneWhen: 'Move Pass issued', n: 2418, setup: '/registration', setupLabel: 'Form & question types', canOff: false },
  { code: '03', stage: 'Play', name: 'Find your move', does: 'Pick a game from a fixed list → play offline at the booth → quiz → scan staff QR', doneWhen: 'Staff QR scanned', n: 1902, setup: '/journey/play', setupLabel: 'Game list & quiz', canOff: true },
  { code: '04', stage: 'Capture', name: 'Capture your move', does: 'Phase 1 · CAPTURES booth software: show QR → booth scans → photo → wait → download', doneWhen: 'First photo ready', n: 1650, setup: '/journey/capture', setupLabel: 'Booth & steps', canOff: true },
  { code: '05', stage: 'AI', name: 'Create your Nike world', does: 'Custom AI page: upload a photo → AI image + 6 s video', doneWhen: 'AI image saved', n: 1214, setup: '/journey/ai', setupLabel: 'Custom AI page', canOff: true },
  { code: '06', stage: 'Live Gallery', name: 'Live Gallery', does: 'In the Captures booth tab: pick a photo + consent → staff choose (B6)', doneWhen: 'Photo sent with consent', n: 612, setup: '/booths/live-gallery', setupLabel: 'Choose & export', canOff: true },
  { code: '07', stage: 'Game', name: 'Move & play', does: '4 game types: speed, reaction, memory, fun · result after each game', doneWhen: 'One game played', n: 1388, setup: '/journey/game', setupLabel: '4 game types', canOff: true },
  { code: '08', stage: 'Profile', name: 'Your Nike profile', does: 'Registration details (read-only) + results per quest + offers', doneWhen: 'Profile opened', n: 1104, setup: '/journey/profile', setupLabel: 'Profile', canOff: true },
];

/** J4 frames: key, label, kind, band colour, text colour, on by default. */
export const FRAMES: { key: string; label: string; kind: 'band' | 'border' | 'white' | 'none'; bg: string; fg: string; on: boolean }[] = [
  { key: 'f_half', label: 'Half 21K', kind: 'band', bg: '#DEFF4C', fg: '#111111', on: true },
  { key: 'f_mar', label: 'Marathon 42K', kind: 'band', bg: '#111111', fg: '#DEFF4C', on: true },
  { key: 'f_fun', label: 'Fun run', kind: 'band', bg: '#E7EDED', fg: '#111111', on: true },
  { key: 'f_speed', label: 'Speed', kind: 'border', bg: '#111111', fg: '#DEFF4C', on: true },
  { key: 'f_power', label: 'Power', kind: 'border', bg: '#5A5654', fg: '#FFFFFF', on: false },
  { key: 'f_energy', label: 'Energy', kind: 'border', bg: '#DEFF4C', fg: '#111111', on: true },
  { key: 'f_nike', label: 'Nike Move', kind: 'white', bg: '#FFFFFF', fg: '#111111', on: true },
  { key: 'f_none', label: 'No frame', kind: 'none', bg: '', fg: '', on: true },
];

/** J6 games: key, name, icon, type, Thai type, setting label, value, result, better. */
export const J_GAMES = [
  { key: 'gm_tap', name: 'Tap challenge', icon: 'bolt', type: 'Speed', th: 'ความเร็ว', lab: 'Length', val: '10 seconds', opts: ['10 seconds', '15 seconds', '20 seconds'], res: 'Taps in 10 s', better: 'Higher' },
  { key: 'gm_react', name: 'Reaction', icon: 'clock', type: 'Reaction', th: 'ความไว', lab: 'Rounds', val: '3 rounds', opts: ['3 rounds', '5 rounds'], res: 'Fastest time (ms)', better: 'Lower' },
  { key: 'gm_mem', name: 'Memory', icon: 'quiz', type: 'Memory', th: 'ความจำ', lab: 'Pairs', val: '6 pairs', opts: ['6 pairs', '8 pairs', '10 pairs'], res: 'Time to match all', better: 'Lower' },
  { key: 'gm_spin', name: 'Spin wheel', icon: 'game', type: 'Fun', th: 'เล่นสนุก', lab: 'Slices', val: '8 slices', opts: ['6 slices', '8 slices', '12 slices'], res: 'No score', better: '—' },
];

/** Booths & Media sub-tabs (B2, B5, Media gallery, B6, B7). */
export function boothTabs(a: (p?: string) => string): [string, string][] {
  return [['Assignment', a('/booths')], ['Capture sessions', a('/booths/sessions')], ['Media gallery', a('/reports/media')], ['Live Gallery', a('/booths/live-gallery')], ['Play Booth staff', a('/booths/play-staff')]];
}

/** B1 devices: name, id, type, status, serves, heartbeat, today, version. */
export const DEVICES = [
  ['K1 LED portal', 'LED-01', 'LED attract screen', 'Online', '01 Attract', '3 s ago', '—', '2.4.1'],
  ['B-06 Play Booth', '2 staff phones', 'Staff phones (B7)', 'Online', '03 Play', '5 s ago', '1,902 results', 'web'],
  ['B-04 Captures booth', 'SK-0412', 'Studio Kiosk · camera + printer', 'Online', '04 Capture', '2 s ago', '1,650 sessions', '4.8.0'],
  ['B-02 Spare kiosk', 'AI-0207', 'Kiosk · screen + camera', 'Spare', '—', '2 h ago', '—', '4.8.0'],
  ['K4 Game Booth', 'GK-0503', 'Game kiosk · touch screen', 'Online', '07 Game', '6 s ago', '2,140 plays', '1.3.2'],
  ['B-07 Register kiosk', 'TK-0701', 'Tablet kiosk', 'Spare', '—', '1 min ago', '—', 'web'],
  ['B-03 Roamer', 'RM-0301', 'Mobile booth · camera', 'Offline', '—', 'last seen 12:10', '—', '4.7.2'],
] as const;

/** B5 sessions: id, guest, stage, booth, frame / world, assets, status, time. */
export const SESSIONS = [
  ['CS-20261024-04811', 'Ton', '04', 'B-04', 'Half 21K', '4 photos · GIF', 'Ready', '14:51'],
  ['CS-20261024-04810', 'Nat', '05', 'Phone', 'Air World', 'Image · video', 'Processing', '14:51'],
  ['CS-20261024-04809', 'Gift', '04', 'B-04', 'Fun run', '4 photos · GIF', 'Ready', '14:48'],
  ['CS-20261024-04808', 'Mew', '05', 'Phone', 'City Runner', 'Image · video', 'Retried · time-out', '14:46'],
  ['CS-20261024-04807', 'Bow', '04', 'B-04', 'No frame', '4 photos', 'Ready', '14:44'],
  ['CS-20261024-04806', 'Fai', '05', 'Phone', 'City Runner', 'Image only', 'Ready', '14:31'],
  ['CS-20261024-04805', 'Pond', '04', 'B-04', 'Marathon 42K', '3 of 4 uploaded', 'Processing · upload', '14:29'],
  ['CS-20261024-03842', 'Best', '04', 'B-04', 'Half 21K', '4 photos · GIF', 'Ready', '14:15'],
] as const;

/** B4 console states: title, tone, what the screen says, what to do. */
export const CONSOLE_STATES: [string, 'warn' | 'muted' | 'blue', string, string][] = [
  ['Pass from another event', 'warn', 'This Move Pass is for a different event.', 'Ask the guest to open the Nike Move Bangkok pass. Nothing is recorded.'],
  ['Old QR · pass re-issued', 'warn', 'This QR was replaced at 14:20.', 'Ask the guest to refresh their pass page; the new QR works straight away.'],
  ['Same QR twice', 'muted', 'Already in this session — ignored.', 'Booth calls carry the session ID, so a double scan never makes a second session.'],
  ['No frame picked', 'blue', 'Using the suggested frame: Half 21K.', 'From the runner group. The guest can change it on their phone afterwards.'],
  ['Upload failed', 'warn', '2 of 4 photos waiting to upload.', 'Kept on the booth and retried every 30 s. The guest’s phone shows “กำลังส่งรูป”.'],
  ['Booth offline', 'warn', 'No network · sessions saved on this booth.', 'Keep shooting. Everything syncs when the booth is back; admins are told after 90 s.'],
  ['Printer out of paper', 'warn', 'Photos still go to phones.', 'Load paper; queued prints restart automatically.'],
  ['Guest hasn’t registered', 'blue', 'No Move Pass found.', 'Point them to the Register QR on the LED portal (K1) — it takes under a minute.'],
];

export type LgState = 'waiting' | 'approved' | 'hidden' | 'withdrawn';
/** B6 Live Gallery photos. kind: booth / upload / ai. */
export const LG_PHOTOS: { id: string; name: string; time: string; kind: 'booth' | 'upload' | 'ai'; source: string; band?: string; state: LgState; hiddenNote?: string; withdrawnNote?: string }[] = [
  { id: 'c1', name: 'Nattaya S.', time: '14:42', kind: 'booth', source: 'B-04 Captures booth', band: 'Half 21K', state: 'waiting' },
  { id: 'c2', name: 'Thanakorn P.', time: '14:41', kind: 'upload', source: 'Upload from phone', state: 'waiting' },
  { id: 'c3', name: 'Kamol T.', time: '14:39', kind: 'ai', source: 'AI page (phone)', band: 'City Runner', state: 'waiting' },
  { id: 'c4', name: 'Chanida P.', time: '14:37', kind: 'booth', source: 'B-04 Captures booth', band: 'Half 21K', state: 'waiting' },
  { id: 'c5', name: 'Siriporn T.', time: '14:31', kind: 'booth', source: 'B-04 Captures booth', band: 'Half 21K', state: 'approved' },
  { id: 'c6', name: 'Methinee R.', time: '14:28', kind: 'ai', source: 'AI page (phone)', band: 'City Runner', state: 'approved' },
  { id: 'c7', name: 'Worawit C.', time: '14:20', kind: 'upload', source: 'Upload from phone', state: 'hidden', hiddenNote: 'Hidden by Krit C. · not an event photo' },
  { id: 'c8', name: 'Arthit K.', time: '14:15', kind: 'booth', source: 'B-04 Captures booth', band: 'Half 21K', state: 'withdrawn', withdrawnNote: 'Guest withdrew consent 14:40 · removed from the list, can’t be restored' },
];
