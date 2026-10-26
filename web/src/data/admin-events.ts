/**
 * Sample data for the admin event screens (A1, E1–E6, R1–R4). Same story as the designs:
 * Nike Move Bangkok, Sat 24 Oct 2026, Siam Square. Ported from design/tools/admin2.py + stages.py. Numbers are illustrative.
 */
import { ae } from '@/components/admin/ui';

export const REG = 2418;

/** Stage funnel today: code, stage, count (01 counts landing opens). */
export const FUNNEL: [string, string, number][] = [
  ['01', 'Attract', 6980], ['02', 'Register', 2418], ['03', 'Play', 1902], ['04', 'Capture', 1650],
  ['05', 'AI', 1214], ['06', 'Live Gallery', 612], ['07', 'Game', 1388], ['08', 'Profile', 1104],
];
export const funnelPct = (n: number) => Math.round((Math.min(n, REG) / REG) * 100);

/** Registration sub-tabs (R1 · R2 · R3 · D1). */
export const regTabs = (slug?: string): [string, string][] => [
  ['Form & runner groups', ae('/registration', slug)], ['Move Pass & messages', ae('/registration/pass', slug)],
  ['Participants', ae('/participants', slug)], ['Registration report', ae('/reports', slug)],
];

// ------------------------------------------------------------------ E1 events list
export const ORG_EVENTS: { name: string; status: string; when: string; where: string; guests: string; journey: string; href?: string }[] = [
  { name: 'Nike Move Bangkok', status: 'Live', when: 'Sat 24 Oct 2026 · 11:00–21:00', where: 'Siam Square', guests: '2,418 registered', journey: '8 stages · 5 booths', href: ae() },
  { name: 'Nike Run Club Night — Lumpini', status: 'Published', when: 'Fri 7 Nov 2026 · 18:00–21:00', where: 'Lumpini Park', guests: '412 pre-registered', journey: '6 stages · 3 booths' },
  { name: 'Nike Pop-up — Chiang Mai', status: 'Draft', when: 'Sat 28 Nov 2026', where: 'Nimman, Chiang Mai', guests: 'Setup 3 of 6', journey: '8 stages · not assigned' },
  { name: 'Nike Move — test run', status: 'Completed', when: 'Sun 18 Oct 2026', where: 'CAPTURES studio', guests: '86 registered', journey: 'Data kept until 18 Apr 2027' },
];

export const TEMPLATES: [string, string, string][] = [
  ['Nike Move — 8 stages', 'Attract → Register → Play → Capture → AI → Live Gallery → Game → Profile', '8'],
  ['Run club night', 'Register, Capture, Live Gallery, Profile', '4'],
  ['Pop-up store', 'Register, Capture, AI, Profile', '4'],
];

// ------------------------------------------------------------------ E3 overview
export const CHECKLIST: ['ok' | 'warn', string, string][] = [
  ['ok', 'Landing & LED portal', ae('/journey/attract')], ['ok', 'Registration form & runner groups', ae('/registration')],
  ['ok', 'Move Pass SMS', ae('/registration/pass')], ['ok', 'Stage setups 03–08', ae('/journey')],
  ['ok', 'Three consents', '/admin/settings/consent'], ['ok', 'Team & shift codes', '/admin/settings/team'],
  ['warn', 'LINE OA not connected — follow switch hidden', '/admin/settings/integrations'], ['warn', 'AI provider not chosen — sample output', ae('/journey/ai')],
];
export const FEED: [string, string, string][] = [
  ['14:52', 'Ton played Tap challenge · 6,980', '07 Game'], ['14:51', '4 Live Gallery photos waiting for review', '06 Live Gallery'],
  ['14:47', 'Jane got a Move Pass by email', '02 Register'], ['14:44', 'AI queue is 3 · about 4 min', '05 AI'],
  ['14:40', 'Art withdrew display consent · photo removed from the list', '06 Live Gallery'], ['14:38', 'Best tapped “Nike Pegasus 41”', '08 Profile'],
  ['14:36', 'Pond opened their profile · finished all 8 stages', '08 Profile'],
];
export const EVENT_BOOTHS: [string, string, string][] = [
  ['K1 LED portal', '01 Attract', 'Online'], ['B-06 Play Booth', '03 Play', 'Online'], ['B-04 Captures booth', '04 Capture', 'Online'],
  ['AI page (phones)', '05 AI · 3 in queue', 'Busy'], ['K4 Game Booth', '07 Game', 'Online'],
];

// ------------------------------------------------------------------ R3 / R4 participants
export type Person = { id: string; nick: string; contact: string; group: 'Marathon' | 'Half' | 'Fun run'; zone: string; type: string; done: number; gallery: string; marketing: boolean; last: string };
export const PEOPLE: Person[] = ([
  ['Best', '081-•••-4821', 'Half', 'B', 'Speed', 7, 'On screen', true, '14:38 · tapped Pegasus offer'],
  ['Nat', '089-•••-1172', 'Fun run', 'C', 'Energy', 5, 'Waiting', true, '14:42 · sent a photo'],
  ['Pond', '086-•••-5530', 'Marathon', 'A', 'Power', 8, 'On screen', false, '14:40 · saved profile'],
  ['Fai', '092-•••-0418', 'Half', 'B', 'Speed', 3, '—', true, '14:31 · AI image saved'],
  ['Bow', '081-•••-7765', 'Fun run', 'C', 'Energy', 6, 'Hidden', true, '14:29 · played Memory'],
  ['Mew', '083-•••-2290', 'Half', 'B', 'Power', 2, '—', false, '14:12 · Play result saved'],
  ['Art', '095-•••-3001', 'Marathon', 'A', 'Speed', 8, 'Withdrawn', true, '14:40 · withdrew display consent'],
  ['Jane', 'jane@•••.com', 'Fun run', 'C', '—', 1, '—', true, '14:47 · got Move Pass'],
  ['Gift', '080-•••-6614', 'Half', 'B', 'Energy', 4, '—', true, '14:35 · first photo ready'],
  ['Ton', '082-•••-9930', 'Fun run', 'C', 'Speed', 6, 'On screen', false, '14:44 · played Tap challenge'],
] as const).map(([nick, contact, group, zone, type, done, gallery, marketing, last]) => ({ id: nick.toLowerCase(), nick, contact, group, zone, type, done, gallery, marketing, last }));

export const TIMELINE: [string, string, string, string][] = [
  ['01', 'Attract', '13:58', 'Opened the landing page from the LED QR'], ['02', 'Register', '14:02', 'Move Pass #NMV-03842 by SMS · Half · zone B'],
  ['03', 'Play', '14:09', 'Touch Reaction 32 hits · quiz 4/4 · Move Type Speed · staff QR by Beam S.'],
  ['04', 'Capture', '14:15', '4 photos · Half 21K frame · 1 print · B-04'], ['05', 'AI', '14:20', 'City Runner · image + 6 s video · 1 recreate'],
  ['06', 'Live Gallery', '14:24', 'Sent photo 3 · display consent v1.0 · approved 14:28 · on screen'],
  ['07', 'Game', '14:34', 'Tap challenge 8,420 (speed) · Reaction 241 ms (reaction)'], ['08', 'Profile', '14:36', 'Opened the Profile page · registration details + 6 quest results'],
];

// ------------------------------------------------------------------ A1 members (platform)
export type Member = { nick: string; cid: string; phone: string; events: string[]; since: string; email?: string; birth?: string; gender?: string };
export const MEMBERS: Member[] = [
  { nick: 'Best', cid: 'CAP-7K2M-Q9X4', phone: '081-•••-4821', events: ['Nike Move Bangkok', 'Kinetic Night Run'], since: '17 Oct 2026', email: 'best.k@example.com', birth: '2541' },
  { nick: 'Nattaya', cid: 'CAP-3H8D-L2W7', phone: '086-•••-1190', events: ['Kinetic Night Run', 'Sunrise Yoga Fest'], since: '28 Sep 2026', email: 'nattaya.s@example.com', gender: 'Female' },
  { nick: 'Nat', cid: 'CAP-9P4Q-T6M1', phone: '089-•••-1172', events: ['Nike Move Bangkok'], since: '24 Oct 2026' },
  { nick: 'Pond', cid: 'CAP-5R2V-K8J3', phone: '086-•••-5530', events: ['Nike Move Bangkok', 'Court Kings 3x3'], since: '12 Sep 2026', birth: '2538' },
  { nick: 'Fai', cid: 'CAP-1X7N-B4C9', phone: '092-•••-0418', events: ['Nike Move Bangkok'], since: '24 Oct 2026', email: 'fai@example.com' },
  { nick: 'Ton', cid: 'CAP-8L3F-W5Z2', phone: '084-•••-7765', events: ['Trailhead Expo 2026'], since: '22 Oct 2026' },
];
/** Event facts shown in the A1 aside: date · status. */
export const MEMBER_EVENTS: Record<string, { date: string; status: string; consent: string }> = {
  'Nike Move Bangkok': { date: '24 Oct', status: 'Live', consent: 'share v3.0 ✓ · marketing v2.1 ✓' },
  'Kinetic Night Run': { date: '17 Oct', status: 'Completed', consent: 'share v2.0 ✓ · marketing ✗' },
  'Sunrise Yoga Fest': { date: '27 Sep', status: 'Completed', consent: 'share v1.0 ✓ · marketing ✓' },
  'Court Kings 3x3': { date: '12 Sep', status: 'Completed', consent: 'share v1.2 ✓ · marketing ✗' },
  'Trailhead Expo 2026': { date: '14 Nov', status: 'Published', consent: 'share v1.0 ✓ · marketing ✓' },
};
