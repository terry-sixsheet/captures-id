/**
 * Guest actions (Krit, 14 Nov 2026): simple links the event team sets up — follow on Facebook, add the LINE OA, etc.
 * Saved in the event's config (Event.journey.actions, Set up → Guest actions); guests see them on the event's Profile tab.
 * A tap is recorded once per guest (participation prefs.actions) for the reports. No points: a plain link cannot be verified.
 */
export type ActionKind = 'facebook' | 'instagram' | 'line' | 'tiktok' | 'youtube' | 'web';
export type GuestAction = { id: string; kind: ActionKind; th: string; en: string; url: string; on: boolean };

export const ACTION_KINDS: { kind: ActionKind; name: string; badge: string; bg: string; fg: string; th: string; en: string }[] = [
  { kind: 'facebook', name: 'Facebook', badge: 'f', bg: '#1877F2', fg: '#FFFFFF', th: 'กดไลก์เพจ Facebook', en: 'Like our Facebook page' },
  { kind: 'instagram', name: 'Instagram', badge: 'IG', bg: '#E1306C', fg: '#FFFFFF', th: 'ติดตาม Instagram', en: 'Follow us on Instagram' },
  { kind: 'line', name: 'LINE OA', badge: 'L', bg: '#06C755', fg: '#FFFFFF', th: 'เพิ่มเพื่อน LINE OA', en: 'Add our LINE OA' },
  { kind: 'tiktok', name: 'TikTok', badge: 'TT', bg: '#111111', fg: '#FFFFFF', th: 'ติดตาม TikTok', en: 'Follow us on TikTok' },
  { kind: 'youtube', name: 'YouTube', badge: '▶', bg: '#FF0000', fg: '#FFFFFF', th: 'กดติดตาม YouTube', en: 'Subscribe on YouTube' },
  { kind: 'web', name: 'Website', badge: 'W', bg: '#231F20', fg: '#DEFF4C', th: 'ดูเว็บไซต์', en: 'Visit our website' },
];
export const actionKind = (k: string) => ACTION_KINDS.find((x) => x.kind === k) ?? ACTION_KINDS[ACTION_KINDS.length - 1];

/** The actions guests see: the ones switched on, in the saved order. */
export const actionsOf = (j: { actions?: GuestAction[] } | null | undefined): GuestAction[] => (j?.actions ?? []).filter((a) => a.on);

/** A link a guest may open: http(s) only. */
export const validActionUrl = (u: string) => /^https?:\/\/[^\s]+\.[^\s]+/i.test(u.trim());

/** Sample links for Nike (written by the seed, as the event team would in Set up → Guest actions). */
export const SAMPLE_ACTIONS: Record<string, GuestAction[]> = {
  'nike-move-bkk': [
    { id: 'fb', kind: 'facebook', th: 'กดไลก์เพจ Nike Thailand', en: 'Like Nike Thailand on Facebook', url: 'https://www.facebook.com/nike', on: true },
    { id: 'ig', kind: 'instagram', th: 'ติดตาม @nike', en: 'Follow @nike on Instagram', url: 'https://www.instagram.com/nike', on: true },
    { id: 'line', kind: 'line', th: 'เพิ่มเพื่อน LINE OA Nike', en: 'Add Nike on LINE', url: 'https://line.me/R/ti/p/@nike', on: true },
  ],
};
