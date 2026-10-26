'use client';
/** Small pieces shared by the Reports screens (D1–D3), ported from design/tools/admin2.py (kpis, hbar, status, mini_media). */
import type { ReactNode } from 'react';
import { Chip, Icon } from '@/components/admin/ui';
import { sx } from '@/lib/sx';
import type { Tile } from '@/data/admin-results';

export function Kpis({ items }: { items: [string, string, string][] }) {
  return (
    <div style={sx('display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 1px; background: #E4E1DA; border: 1px solid #E4E1DA; border-radius: 20px; overflow: hidden')}>
      {items.map(([k, v, s]) => (
        <div key={k} style={sx('background: #FFFFFF; padding: 12px 14px; display: flex; flex-direction: column; gap: 2px')}>
          <span style={{ fontSize: 11, fontWeight: 600, color: '#5A5654' }}>{k}</span>
          <span style={{ fontSize: 26, fontWeight: 600, letterSpacing: '-0.03em', lineHeight: 1.1, fontVariantNumeric: 'tabular-nums' }}>{v}</span>
          <span style={{ fontSize: 12, color: '#5A5654' }}>{s}</span>
        </div>
      ))}
    </div>
  );
}

export function HBar({ label, value, pct, strong = true, sub, lw = 170, vw = 90 }: { label: ReactNode; value: string; pct: number; strong?: boolean; sub?: string; lw?: number; vw?: number }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `${lw}px minmax(0, 1fr) ${vw}px`, gap: 12, alignItems: 'center', padding: '6px 0' }}>
      <span style={{ fontSize: 13, lineHeight: '16px' }}><b style={{ fontWeight: 600 }}>{label}</b>{sub && <><br /><span style={{ color: '#5A5654', fontSize: 12 }}>{sub}</span></>}</span>
      <span style={{ height: 14, background: '#F5F4EF', display: 'flex', borderRadius: 999, overflow: 'hidden' }}><span style={{ width: `${pct}%`, background: strong ? '#231F20' : '#77726F', borderRadius: 999 }} /></span>
      <span style={{ fontSize: 13, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{value}</span>
    </div>
  );
}

const TONE: Record<string, 'ok' | 'warn' | 'blue' | 'muted' | 'volt' | 'line'> = {
  'On screen': 'ok', Online: 'ok', Ready: 'ok', Active: 'ok', Done: 'ok', Approved: 'ok', Live: 'volt', Waiting: 'warn', Busy: 'warn', Processing: 'blue',
  Hidden: 'muted', Withdrawn: 'warn', Offline: 'warn', Retried: 'blue', Spare: 'muted', Draft: 'muted', Published: 'blue', Completed: 'muted',
};
export function Status({ children }: { children: string }) { return <Chip kind={TONE[children.split(' ·')[0]] ?? 'line'}>{children}</Chip>; }

export function MiniMedia({ t, label }: { t: Pick<Tile, 'bg' | 'band' | 'ai'>; label: string }) {
  return (
    <span style={{ position: 'relative', display: 'block', aspectRatio: '3 / 4', background: t.bg, overflow: 'hidden', borderRadius: 14 }}>
      <span style={sx('position: absolute; left: 8px; top: 8px; font-size: 10px; font-weight: 600; background: #FFFFFF; color: #231F20; padding: 2px 6px; border-radius: 6px')}>{label}</span>
      <span style={{ position: 'absolute', left: '50%', top: '38%', transform: 'translate(-50%, -50%)', color: t.ai ? '#DEFF4C' : '#8A8A94' }}><Icon name={t.ai ? 'ai' : 'users'} size={22} sw={1.8} /></span>
      {t.band && <span style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '22%', background: t.band[0], color: t.band[1], display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700 }}>{t.band[2]}</span>}
    </span>
  );
}
