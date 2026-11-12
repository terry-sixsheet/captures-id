'use client';
/** Small helpers shared by the admin event screens (A1, E1–E6, R1–R4). Ported from design/tools/admin2.py. */
import { useParams } from 'next/navigation';
import type { CSSProperties, ReactNode } from 'react';
import { sx } from '@/lib/sx';
import { Chip, Icon, SLUG } from '@/components/admin/ui';

/** The event slug from the URL (falls back to the sample event). */
export function useSlug() {
  const p = useParams<{ slug?: string }>();
  return (p?.slug as string) || SLUG;
}

const TONES: Record<string, 'ok' | 'volt' | 'warn' | 'blue' | 'muted' | 'line'> = {
  'On screen': 'ok', Online: 'ok', Ready: 'ok', Active: 'ok', Done: 'ok', Approved: 'ok', Live: 'volt', Waiting: 'warn', Busy: 'warn', Processing: 'blue',
  Hidden: 'muted', Withdrawn: 'warn', Offline: 'warn', Retried: 'blue', Spare: 'muted', Draft: 'muted', Published: 'blue', Completed: 'muted',
};
/** Status word as a chip with the design's tone (admin2.status). */
export function Status({ text }: { text: string }) {
  return <Chip kind={TONES[text.split(' ·')[0]] ?? 'line'}>{text}</Chip>;
}

/** KPI strip (admin2.kpis). */
export function Kpis({ items }: { items: [string, ReactNode, string][] }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(130px, 1fr))`, gap: 1, background: '#E4E1DA', borderRadius: 20, overflow: 'hidden' }}>
      {items.map(([k, v, s]) => (
        <div key={k} style={sx('background: #FFFFFF; padding: 12px 14px; display: flex; flex-direction: column; gap: 2px')}>
          <span style={sx('font-size: 12px; font-weight: 600; color: #5A5654')}>{k}</span>
          <span style={sx('font-size: 26px; font-weight: 500; letter-spacing: -0.02em; line-height: 1.1; font-variant-numeric: tabular-nums')}>{v}</span>
          <span style={{ fontSize: 12, color: '#5A5654' }}>{s}</span>
        </div>
      ))}
    </div>
  );
}

/** Dark square with a stage code (01–06). */
export function StageNum({ code, off }: { code: string; off?: boolean }) {
  return (
    <span style={{ width: 30, height: 30, background: off ? '#F5F4EF' : '#231F20', color: off ? '#5A5654' : '#DEFF4C', display: 'flex', alignItems: 'center', justifyContent: 'center', fontVariantNumeric: 'tabular-nums', fontSize: 12, fontWeight: 600, flex: 'none', borderRadius: 8 }}>{code}</span>
  );
}

/** Horizontal progress bar. */
export function Bar({ pct, color = '#231F20', track = '#F5F4EF', h = 10 }: { pct: number; color?: string; track?: string; h?: number }) {
  return <span style={{ height: h, background: track, display: 'flex', borderRadius: 999, overflow: 'hidden' }}><span style={{ width: `${pct}%`, background: color, borderRadius: 999 }} /></span>;
}

/** Media thumbnail placeholder (admin2.mini_media). */
export function MiniMedia({ label, bg = '#F2F8D9', band, ai }: { label: string; bg?: string; band?: [string, string, string]; ai?: boolean }) {
  return (
    <span style={{ position: 'relative', display: 'block', aspectRatio: '3 / 4', background: bg, overflow: 'hidden', borderRadius: 10 }}>
      <span style={sx('position: absolute; left: 8px; top: 8px; font-size: 9px; font-weight: 600; background: #FFFFFF; color: #231F20; padding: 2px 5px; border-radius: 4px')}>{label}</span>
      <span style={{ position: 'absolute', left: '50%', top: '38%', transform: 'translate(-50%, -50%)', color: ai ? '#DEFF4C' : '#8A8A94' }}><Icon name={ai ? 'ai' : 'users'} size={22} sw={1.8} /></span>
      {band && <span style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '22%', background: band[0], color: band[1], display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 600 }}>{band[2]}</span>}
    </span>
  );
}

/** Small table header row in the design's caps style. */
export function HeadRow({ cols, labels, style }: { cols: string; labels: ReactNode[]; style?: CSSProperties }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: cols, gap: 10, fontSize: 11, fontWeight: 600, color: '#5A5654', ...style }}>
      {labels.map((l, i) => <span key={i}>{l}</span>)}
    </div>
  );
}
