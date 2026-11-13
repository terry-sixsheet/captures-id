/**
 * Events set up in the CAPTURES booth software, each with its own frames — MOCK until the booth API is connected (13 Nov 2026).
 * Capture setup (J4) links a CAPTURES ID event to one of these (Event.journey.boothEvent); the guest's Captures booth tab (P6)
 * shows that booth event's name and its frames (the ones J4 left on), plus "no frame".
 * When the booth API exists, this list comes from the booth software instead of this file.
 */
export type BoothFrame = { key: string; label: string; labelEn: string; bg: string; fg: string };
export type BoothEvent = { id: string; name: string; frames: BoothFrame[] };

export const NO_FRAME: BoothFrame = { key: 'none', label: 'ไม่มีกรอบ', labelEn: 'No frame', bg: '', fg: '' };

export const BOOTH_EVENTS: BoothEvent[] = [
  { id: 'CB-2026-1024', name: 'NIKE MOVE BKK · 24 OCT', frames: [
    { key: 'half', label: 'Half 21K', labelEn: 'Half 21K', bg: '#DEFF4C', fg: '#111111' },
    { key: 'speed', label: 'Speed', labelEn: 'Speed', bg: '#111111', fg: '#DEFF4C' },
    { key: 'move', label: 'Nike Move', labelEn: 'Nike Move', bg: '#FFFFFF', fg: '#111111' },
  ] },
  { id: 'CB-2026-1114', name: 'TRAILHEAD EXPO · BITEC', frames: [
    { key: 'forest', label: 'Forest', labelEn: 'Forest', bg: '#2E3B2A', fg: '#F2EAD3' },
    { key: 'summit', label: 'Summit', labelEn: 'Summit', bg: '#E8D9B5', fg: '#2E3B2A' },
  ] },
  { id: 'CB-2026-1017', name: 'KINETIC NIGHT RUN', frames: [
    { key: 'night', label: 'Night Run', labelEn: 'Night Run', bg: '#1F2A44', fg: '#FF8A4C' },
  ] },
];

/** The sample events' links (written by the seed, as an event team would in J4). */
export const SAMPLE_BOOTH_LINKS: Record<string, string> = { 'nike-move-bkk': 'CB-2026-1024', 'trailhead-2026': 'CB-2026-1114', 'kinetic-night-run': 'CB-2026-1017' };

export const boothEventOf = (id?: string | null) => BOOTH_EVENTS.find((b) => b.id === id) ?? null;

/** The frames a guest can pick: the linked booth event's frames that J4 left on, then "no frame". */
export function boothFramesOf(j: { boothEvent?: string; frames?: string[] } | undefined | null): BoothFrame[] {
  const be = boothEventOf(j?.boothEvent);
  const list = be ? be.frames.filter((f) => !j?.frames || j.frames.includes(f.key)) : [];
  return [...list, NO_FRAME];
}

/** A frame's name from any booth event (for reports and exports). */
export const frameName = (key: string) => (key === 'none' ? NO_FRAME.labelEn : BOOTH_EVENTS.flatMap((b) => b.frames).find((f) => f.key === key)?.labelEn ?? key);
