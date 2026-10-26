'use client';
/** Small building blocks shared by the Journey (J1–J7) and Booths & Media (B1–B7) admin pages. Ported from design/tools/stages.py + admin2.py. */
import { useState, type CSSProperties, type ReactNode } from 'react';
import { sx } from '@/lib/sx';
import { Btn, Chip, Icon, INK, LINE, MUTED, MUTED2, VOLT } from '@/components/admin/ui';

/** Dark square with the stage code (01–08). */
export function StageCode({ code, dim }: { code: string; dim?: boolean }) {
  return (
    <span style={sx(`width: 34px; height: 34px; border-radius: 10px; background: ${INK}; color: ${VOLT}; display: flex; align-items: center; justify-content: center; font-variant-numeric: tabular-nums; font-size: 13px; font-weight: 600; flex: none`, { opacity: dim ? 0.45 : 1 })}>{code}</span>
  );
}

/** Lock + "Always" (stages / blocks that can't be turned off). */
export function Always() {
  return <span title="Always on" style={sx(`display: inline-flex; align-items: center; gap: 4px; font-size: 12px; color: ${MUTED}`)}><Icon name="lock" size={13} />Always</span>;
}

export function Grip() {
  return <span aria-hidden="true" style={{ color: MUTED2, cursor: 'grab', display: 'inline-flex' }}><Icon name="grip" size={16} sw={3} /></span>;
}

/** Pill button drawn inside the guest phone preview (not a real control). */
export function SoftBtn({ children, dark = true }: { children: ReactNode; dark?: boolean }) {
  const st = dark ? 'background: #231F20; color: #FFFFFF' : 'background: transparent; color: #231F20; border: 1px solid #E4E1DA';
  return <span style={sx(`height: 36px; border-radius: 999px; ${st}; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 500; text-align: center; padding: 0 10px`)}>{children}</span>;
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

/** "Preview as guest" + "Save" (header right of the J2–J7 setups). Save shows a short confirmation. */
export function SaveBar({ preview, label = 'Preview as guest', saveLabel = 'Save' }: { preview: string; label?: string; saveLabel?: string }) {
  const [saved, setSaved] = useState(false);
  return (
    <>
      <Btn href={preview} icon="eye">{label}</Btn>
      <Btn kind="primary" icon="check" onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 1800); }}>{saved ? 'Saved' : saveLabel}</Btn>
    </>
  );
}

/** Frame mock (J4 frames library / guest frame picker). */
export function FrameArt({ kind, bg, fg, label, w }: { kind: string; bg: string; fg: string; label: string; w?: number }) {
  let deco: ReactNode = null; let ring = '';
  if (kind === 'band') deco = <span style={sx(`position: absolute; left: 0; right: 0; bottom: 0; height: 24%; background: ${bg}; color: ${fg}; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 600; text-align: center; line-height: 1`)}>{label}</span>;
  else if (kind === 'border') { deco = <span style={sx(`position: absolute; left: 5px; right: 5px; bottom: 5px; padding: 2px 0; background: ${bg}; color: ${fg}; text-align: center; font-size: 11px; font-weight: 600`)}>{label}</span>; ring = `inset 0 0 0 5px ${bg}`; }
  else if (kind === 'white') { deco = <span style={sx('position: absolute; left: 0; right: 0; bottom: 0; height: 22%; background: #FFFFFF; color: #111111; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 600')}>{label}</span>; ring = 'inset 0 0 0 5px #FFFFFF'; }
  return (
    <span style={{ width: w, aspectRatio: '3 / 4', position: 'relative', display: 'block', background: '#D8D4CB', overflow: 'hidden', borderRadius: 6, boxShadow: ring || undefined, flex: 'none' }}>
      <span style={{ position: 'absolute', left: '50%', top: '30%', transform: 'translateX(-50%)', color: '#5A5654' }}><Icon name="users" size={20} sw={1.8} /></span>
      {deco}
    </span>
  );
}

/** Header row of a grid "table" (small caps-like labels). */
export function GridHead({ cols, labels, style }: { cols: string; labels: string[]; style?: CSSProperties }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: cols, gap: 10, fontSize: 11, fontWeight: 600, color: MUTED, ...style }}>
      {labels.map((l, i) => <span key={i} style={i === labels.length - 1 && l === 'On' ? { textAlign: 'right' } : undefined}>{l}</span>)}
    </div>
  );
}

export const ROW_TOP = `padding: 10px 0; border-top: 1px solid ${LINE}`;
export const dim = (on: boolean): CSSProperties => (on ? {} : { opacity: 0.45 });
