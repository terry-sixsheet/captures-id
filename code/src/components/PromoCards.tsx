/**
 * "สำหรับคุณ" — the promotions one guest sees (1 featured + up to 2 cards), as in the archived M1 design.
 * Used by the guest Profile tab and by the admin preview in Set up → Promotions, so both look the same.
 * Colours fall back to CAPTURES soft UI when the event theme variables are not there (admin side).
 */
import type { CSSProperties } from 'react';
import { Icon } from './guest/ui';
import { sx } from '@/lib/sx';

export type PromoCardItem = { id: string; placement: 'featured' | 'card'; title: string; line: string; label: string; image: string; url: string };

function Pic({ src, size, dark }: { src: string; size: number; dark: boolean }) {
  if (src) return <img src={src} alt="" width={size} height={size} style={{ width: size, height: size, objectFit: 'cover', borderRadius: 12, flex: 'none', background: '#F5F4EF' }} />;
  return (
    <span style={{ width: size, height: size, borderRadius: 12, flex: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: dark ? '#DEFF4C' : 'var(--accent-soft, #EFF8C6)', color: '#231F20' }}>
      <Icon name="bag" size={Math.round(size * 0.45)} />
    </span>
  );
}

/** onOpen: called when a guest taps one (the link opens in a new tab). preview: links do not open (admin). */
export function PromoCards({ items, from, onOpen, preview, style }: { items: PromoCardItem[]; from: string; onOpen?: (id: string) => void; preview?: boolean; style?: CSSProperties }) {
  const featured = items.filter((x) => x.placement === 'featured');
  const cards = items.filter((x) => x.placement !== 'featured');
  const link = (x: PromoCardItem) => (preview ? {} : { href: x.url, target: '_blank', rel: 'noopener noreferrer', onClick: () => onOpen?.(x.id) });
  return (
    <div style={sx('display: flex; flex-direction: column; gap: 8px', style)}>
      {featured.map((x) => (
        <a key={x.id} {...link(x)} data-promo={x.id}
          style={sx('display: flex; gap: 12px; align-items: center; padding: 14px; border-radius: 20px; background: #231F20; color: #FFFFFF; text-decoration: none; min-height: 56px')}>
          <Pic src={x.image} size={52} dark />
          <span style={sx('flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px')}>
            {x.label && <span style={sx('font-size: 12px; color: #DEFF4C')}>{x.label}</span>}
            <b style={sx('font-size: 17px; font-weight: 600; line-height: 1.25')}>{x.title}</b>
            {x.line && <span style={sx('font-size: 13px; color: #D9D6D0; line-height: 1.35')}>{x.line}</span>}
          </span>
          <Icon name="ext" size={16} />
        </a>
      ))}
      {cards.length > 0 && (
        <div style={sx(`display: grid; grid-template-columns: repeat(${cards.length > 1 ? 2 : 1}, minmax(0, 1fr)); gap: 8px`)}>
          {cards.map((x) => (
            <a key={x.id} {...link(x)} data-promo={x.id}
              style={sx('display: flex; flex-direction: column; gap: 6px; padding: 12px; border-radius: 16px; background: var(--surface-2, #FFFFFF); border: 1px solid var(--line, #E4E1DA); color: var(--fg, #231F20); text-decoration: none; min-height: 56px; min-width: 0')}>
              <Pic src={x.image} size={36} dark={false} />
              {x.label && <span style={sx('font-size: 11px; color: var(--muted, #77726F)')}>{x.label}</span>}
              <b style={sx('font-size: 14px; font-weight: 600; line-height: 1.3; overflow-wrap: anywhere')}>{x.title}</b>
              {x.line && <span style={sx('font-size: 12px; color: var(--muted, #77726F); line-height: 1.35; overflow-wrap: anywhere')}>{x.line}</span>}
            </a>
          ))}
        </div>
      )}
      <span style={sx('font-size: 11px; color: var(--muted, #77726F)')}>{from}</span>
    </div>
  );
}
