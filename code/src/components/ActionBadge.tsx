/** The small coloured badge for a kind of guest-action link (Facebook, IG, LINE…) — the same in admin and on the guest side. */
import { actionKind } from '@/data/actions';

export function ActionBadge({ kind, size = 32 }: { kind: string; size?: number }) {
  const k = actionKind(kind);
  return (
    <span aria-hidden="true" style={{ width: size, height: size, borderRadius: size / 3.2, background: k.bg, color: k.fg, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: Math.max(11, k.badge.length > 2 ? size * 0.3 : size * 0.42), flex: 'none', fontFamily: 'Arial, sans-serif' }}>
      {k.badge}
    </span>
  );
}
