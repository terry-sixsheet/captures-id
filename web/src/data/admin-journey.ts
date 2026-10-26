/**
 * Admin data for Journey (J1–J7) and Booths & Media (B5–B7): the fixed lists the setups switch on and off.
 * Counts come from the database (/api/admin/reports); nothing here is a number.
 */
import { useParams } from 'next/navigation';
import { ae, SLUG } from '@/components/admin/ui';

/** ae() bound to the current /admin/e/[slug] (falls back to nike-move-bkk). */
export function useAe() {
  const p = useParams<{ slug?: string }>();
  const slug = (p && typeof p.slug === 'string' && p.slug) || SLUG;
  return (path = '') => ae(path, slug);
}

/** J1 rows: code, stage, campaign name, what the guest does, done when, setup path, setup label, can be turned off (04 Capture and 08 Profile are tabs — always on). */
export const J_STAGES: { code: string; stage: string; name: string; does: string; doneWhen: string; setup: string; setupLabel: string; canOff: boolean }[] = [
  { code: '01', stage: 'Attract', name: 'Enter the Nike world', does: 'Landing page + LED portal (K1) · no logic', doneWhen: 'Event opened (joined)', setup: '/journey/attract', setupLabel: 'Landing & link', canOff: false },
  { code: '02', stage: 'Register', name: 'Create your Move Pass', does: '6 steps · CAPTURES ID sign-in + this event’s questions · pass by SMS', doneWhen: 'Pass issued', setup: '/registration', setupLabel: 'Form & pass', canOff: false },
  { code: '03', stage: 'Play', name: 'Find your move', does: 'Pick a booth game → play offline at the booth → quiz → scan the staff QR', doneWhen: 'Staff QR scanned', setup: '/journey/play', setupLabel: 'Booth games & quiz', canOff: true },
  { code: '04', stage: 'Capture', name: 'Capture your move', does: 'Phase 1 · CAPTURES booth: show QR → booth scans → photos → download', doneWhen: 'First photo ready', setup: '/journey/capture', setupLabel: 'Frames & Live Gallery', canOff: false },
  { code: '05', stage: 'AI', name: 'Create your Nike world', does: 'On the phone: upload a photo → AI image + 6 s video', doneWhen: 'AI image saved', setup: '/journey/ai', setupLabel: 'AI page', canOff: true },
  { code: '06', stage: 'Live Gallery', name: 'Live Gallery', does: 'In the Captures booth tab: pick a photo + consent → staff choose (B6)', doneWhen: 'Photo sent with consent', setup: '/booths/live-gallery', setupLabel: 'Review photos', canOff: true },
  { code: '07', stage: 'Game', name: 'Move & play', does: '4 game types: speed, reaction, memory, fun · result after each game', doneWhen: 'One game played', setup: '/journey/game', setupLabel: 'Games', canOff: true },
  { code: '08', stage: 'Profile', name: 'Your Nike profile', does: 'Registration details (read-only) + results per quest + points & coupons', doneWhen: 'Profile opened', setup: '/journey/profile', setupLabel: 'Profile', canOff: false },
];

/** J4 frames: key (= what the guest's P6 and the booth use), label, kind, band colour, text colour. */
export const FRAMES: { key: string; label: string; kind: 'band' | 'border' | 'white' | 'none'; bg: string; fg: string }[] = [
  { key: 'half', label: 'Half 21K', kind: 'band', bg: '#DEFF4C', fg: '#111111' },
  { key: 'speed', label: 'Speed', kind: 'border', bg: '#111111', fg: '#DEFF4C' },
  { key: 'move', label: 'Nike Move', kind: 'white', bg: '#FFFFFF', fg: '#111111' },
  { key: 'none', label: 'No frame', kind: 'none', bg: '', fg: '' },
];

/** J6 games: key (= the guest's T6 routes), name, icon, type, Thai type, result, better. */
export const J_GAMES = [
  { key: 'tap', name: 'Tap challenge', icon: 'bolt', type: 'Speed', th: 'ความเร็ว', res: 'Taps in 10 s', better: 'Higher' },
  { key: 'reaction', name: 'Reaction', icon: 'clock', type: 'Reaction', th: 'ความไว', res: 'Fastest time (ms)', better: 'Lower' },
  { key: 'memory', name: 'Memory', icon: 'quiz', type: 'Memory', th: 'ความจำ', res: 'Time to match all', better: 'Lower' },
  { key: 'spin', name: 'Spin wheel', icon: 'game', type: 'Fun', th: 'เล่นสนุก', res: 'No score', better: '—' },
];

/** Booths & Media sub-tabs (B5, D2, B6, B7). */
export function boothTabs(a: (p?: string) => string): [string, string][] {
  return [['Capture sessions', a('/booths/sessions')], ['Media gallery', a('/reports/media')], ['Live Gallery', a('/booths/live-gallery')], ['Play Booth staff', a('/booths/play-staff')]];
}

export type LgState = 'waiting' | 'approved' | 'hidden' | 'withdrawn';
