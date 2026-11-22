/**
 * An event's link (Krit, 22 Nov 2026): a listed event opens at /e/<slug>; a private one (not on the events hub) also needs its secret key,
 * /e/<slug>?k=<key> — guessing the event's name is not enough. The browser keeps the key per event, so the event's other pages keep working.
 */
export const eventPath = (slug: string, isPublic: boolean, key?: string | null) => `/e/${slug}${!isPublic && key ? `?k=${key}` : ''}`;

const STORE = (slug: string) => `cid_k:${slug}`;

/** The key for this event in this browser: from the address (?k=…, then remembered) or remembered from before. */
export function linkKeyFor(slug: string): string {
  if (typeof window === 'undefined') return '';
  const fromUrl = new URLSearchParams(window.location.search).get('k') ?? '';
  try {
    if (/^[A-Z0-9]{6,16}$/.test(fromUrl)) { window.localStorage.setItem(STORE(slug), fromUrl); return fromUrl; }
    return window.localStorage.getItem(STORE(slug)) ?? '';
  } catch {
    return fromUrl;
  }
}
