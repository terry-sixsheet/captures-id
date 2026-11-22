'use client';
/** Small building blocks shared by the stage setup (J2–J6) and booth (B5–B7) admin pages. Ported from design/tools/stages.py + admin2.py. */
import type { CSSProperties, ReactNode } from 'react';
import { sx } from '@/lib/sx';
import { Chip, Icon, MUTED } from '@/components/admin/ui';

/** Lock + "Always" (stages / blocks that can't be turned off). */
export function Always() {
  return <span title="Always on" style={sx(`display: inline-flex; align-items: center; gap: 4px; font-size: 12px; color: ${MUTED}`)}><Icon name="lock" size={13} />Always</span>;
}

/** Status word → chip tone (admin2.status). */
export function Status({ text }: { text: string }) {
  const tone = ({ 'On screen': 'ok', Online: 'ok', Ready: 'ok', Active: 'ok', Done: 'ok', Approved: 'ok', Live: 'volt', Waiting: 'warn', Busy: 'warn', Processing: 'blue',
    Hidden: 'muted', Withdrawn: 'warn', Offline: 'warn', Retried: 'blue', Spare: 'muted', Draft: 'muted', Published: 'blue', Completed: 'muted' } as Record<string, string>)[text.split(' ·')[0]] ?? 'line';
  return <Chip kind={tone as 'ok'}>{text}</Chip>;
}

/** Row of KPI tiles. */
export function Kpis({ items, big = 24 }: { items: [string, ReactNode, string][]; big?: number }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(150px, 1fr))`, gap: 8 }}>
      {items.map(([k, v, s]) => (
        <div key={k} style={sx('background: #FFFFFF; border-radius: 20px; padding: 12px 14px; display: flex; flex-direction: column; gap: 2px')}>
          <span style={sx(`font-size: 12px; font-weight: 600; color: ${MUTED}`)}>{k}</span>
          <span style={{ fontSize: big, fontWeight: 500, letterSpacing: '-0.02em', lineHeight: 1.15, fontVariantNumeric: 'tabular-nums' }}>{v}</span>
          <span style={{ fontSize: 12, color: MUTED }}>{s}</span>
        </div>
      ))}
    </div>
  );
}

export const dim = (on: boolean): CSSProperties => (on ? {} : { opacity: 0.45 });
