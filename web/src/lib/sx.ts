import type { CSSProperties } from 'react';

/**
 * sx('display: flex; gap: 8px') → React style object.
 * Lets screens reuse the inline CSS from the design files (design/project/*.dc.html) almost as-is.
 * Results are cached, so calling it inside render is cheap.
 */
const cache = new Map<string, CSSProperties>();

export function sx(css: string, extra?: CSSProperties): CSSProperties {
  let base = cache.get(css);
  if (!base) {
    const out: Record<string, string> = {};
    for (const part of css.split(';')) {
      const i = part.indexOf(':');
      if (i < 0) continue;
      const prop = part.slice(0, i).trim();
      const value = part.slice(i + 1).trim();
      if (!prop || !value) continue;
      const key = prop.startsWith('--') ? prop : prop.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
      out[key] = value;
    }
    base = out as CSSProperties;
    cache.set(css, base);
  }
  return extra ? { ...base, ...extra } : base;
}
