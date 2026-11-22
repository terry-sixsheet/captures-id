/**
 * MOCK Captures Booth data (20 Nov 2026) — the events set up in the Captures Booth, each with its frames and kiosks. The pretend
 * Captures Booth API (server/boothcloud.ts + /api/mock-booth-cloud/v1/*) answers from this list until the real API is connected.
 * Demo IDs: the CB-2026-… samples (linked by the seed) and one real-looking UUID (a3f5c2d1-…, not linked to any event).
 * Capture setup (J4) links a CAPTURES ID event to one of these (Event.journey.boothEvent); the guest's Captures booth tab (P6)
 * shows that booth event's name and its frames (the ones J4 left on), plus "no frame".
 * A frame has a layout (how the printed/digital output is laid out — drawn by src/components/FrameMock.tsx) and its colours.
 * When the booth API exists, this list (and the real frame artwork) comes from the booth software instead of this file.
 */
export type FrameLayout = 'strip' | 'grid9' | 'album' | 'idcard' | 'pass' | 'plain';
export type BoothFrame = {
  key: string; label: string; labelEn: string;
  /** paper / band colour and ink colour (also used for the small band on simple tiles) */
  bg: string; fg: string;
  layout: FrameLayout;
  /** the big words printed on the frame */
  title: string;
  accent: string;
};
export type BoothEvent = { id: string; name: string; frames: BoothFrame[]; /** kiosk codes bound to it (mock) */ kiosks?: string[] };

export const NO_FRAME: BoothFrame = { key: 'none', label: 'ไม่มีกรอบ', labelEn: 'No frame', bg: '', fg: '', layout: 'plain', title: '', accent: '#DEFF4C' };

export const BOOTH_EVENTS: BoothEvent[] = [
  { id: 'CB-2026-1024', name: 'NIKE MOVE BKK · 24 OCT', kiosks: ['SX-0012', 'SX-0013'], frames: [
    { key: 'half', label: 'Half 21K', labelEn: 'Half 21K', bg: '#DEFF4C', fg: '#111111', layout: 'strip', title: 'HALF 21K', accent: '#111111' },
    { key: 'speed', label: 'Speed', labelEn: 'Speed', bg: '#1C8BC8', fg: '#FFFFFF', layout: 'grid9', title: 'SPEED MODE', accent: '#111111' },
    { key: 'move', label: 'Nike Move', labelEn: 'Nike Move', bg: '#111111', fg: '#FFFFFF', layout: 'album', title: 'UNLOCK YOUR MOVE', accent: '#CEFF00' },
  ] },
  { id: 'CB-2026-1114', name: 'TRAILHEAD EXPO · BITEC', kiosks: ['SX-0021'], frames: [
    { key: 'forest', label: 'Expedition pass', labelEn: 'Expedition pass', bg: '#F4EFE2', fg: '#2E3B2A', layout: 'pass', title: 'EXPEDITION PASS', accent: '#C9824A' },
    { key: 'summit', label: 'Check-in card', labelEn: 'Check-in card', bg: '#F3EFD6', fg: '#2E3B2A', layout: 'idcard', title: 'CHECK IN CARD', accent: '#E86A5C' },
  ] },
  { id: 'CB-2026-1017', name: 'KINETIC NIGHT RUN', kiosks: ['SX-0031'], frames: [
    { key: 'night', label: 'Night run', labelEn: 'Night run', bg: '#1F2A44', fg: '#FFFFFF', layout: 'grid9', title: 'NIGHT RUN', accent: '#FF8A4C' },
  ] },
  { id: 'a3f5c2d1-7b4e-4c9a-9e21-5d8f0b6c1a42', name: 'CAPTURES POP-UP · SIAM PARAGON', kiosks: ['SX-0040', 'SX-0041'], frames: [
    { key: 'popup', label: 'Pop-up strip', labelEn: 'Pop-up strip', bg: '#F2E8FF', fg: '#2B1D47', layout: 'strip', title: 'CAPTURES POP-UP', accent: '#7A4CF0' },
    { key: 'polaroid', label: 'Polaroid', labelEn: 'Polaroid', bg: '#FFFFFF', fg: '#231F20', layout: 'album', title: 'SIAM PARAGON', accent: '#FF5C8A' },
  ] },
];

/** The sample events' links (written by the seed, as an event team would in J4). */
export const SAMPLE_BOOTH_LINKS: Record<string, string> = { 'nike-move-bkk': 'CB-2026-1024', 'trailhead-2026': 'CB-2026-1114', 'kinetic-night-run': 'CB-2026-1017' };

/**
 * The Captures Booth event linked in Capture setup (J4). Since 20 Nov 2026 the event team types the ID the Captures Booth gave them
 * (any ID, e.g. a UUID); one of the sample IDs above also brings its sample frames. An unknown ID = linked, no frames until the booth API.
 */
export const boothEventOf = (id?: string | null): BoothEvent | null => (!id ? null : BOOTH_EVENTS.find((b) => b.id === id) ?? { id, name: '', frames: [] });

/** A Captures Booth event ID as typed in Capture setup: letters, digits and . _ : - (no spaces or |), up to 200 characters. */
export const BOOTH_ID_MAX = 200;
export function cleanBoothEventId(raw: unknown): string | null {
  const v = typeof raw === 'string' ? raw.trim() : '';
  return v.length >= 1 && v.length <= BOOTH_ID_MAX && /^[A-Za-z0-9][A-Za-z0-9._:-]*$/.test(v) ? v : null;
}

/** The frames a guest can pick: the linked booth event's frames that J4 left on, then "no frame". */
export function boothFramesOf(j: { boothEvent?: string; frames?: string[] } | undefined | null): BoothFrame[] {
  const be = boothEventOf(j?.boothEvent);
  const list = be ? be.frames.filter((f) => !j?.frames || j.frames.includes(f.key)) : [];
  return [...list, NO_FRAME];
}

/** Any frame by key, from every booth event (for past sessions whose frame was later switched off). */
export const frameByKey = (key: string): BoothFrame => (key === 'none' ? NO_FRAME : BOOTH_EVENTS.flatMap((b) => b.frames).find((f) => f.key === key) ?? { ...NO_FRAME, key, label: key, labelEn: key });

/** A frame's name from any booth event (for reports and exports). */
export const frameName = (key: string) => frameByKey(key).labelEn;
