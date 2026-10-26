'use client';
/** Pieces for the overview documents (Main, IA), ported from design/tools/stages.py (doc_head, h2, box, lines, link_chip, flow_step). */
import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { GROUPS } from '@/data/screens';
import { sx } from '@/lib/sx';

const BY_DESIGN: Record<string, string> = Object.fromEntries(GROUPS.flatMap((g) => g.screens.map((s) => [s.design, s.route])));
/** Design file stem (e.g. 'J1-Journey') → app route; falls back to the home list. */
export const route = (stem: string) => BY_DESIGN[stem] ?? '/';

export function DocHead({ eyebrow, title, sub }: { eyebrow: string; title: string; sub: string }) {
  return (
    <div style={sx('display: flex; flex-direction: column; gap: 10px')}>
      <span style={sx('font-size: 12px; font-weight: 600; color: #5A5654')}>{eyebrow}</span>
      <h1 style={sx('margin: 0; font-size: clamp(34px, 5vw, 52px); line-height: 1; font-weight: 500; letter-spacing: -0.03em')}>{title}</h1>
      <p style={sx('margin: 0; font-size: 17px; line-height: 26px; color: #5A5654; max-width: 1080px')}>{sub}</p>
    </div>
  );
}

export function H2({ children, sub }: { children: ReactNode; sub?: string }) {
  return (
    <div style={sx('display: flex; align-items: baseline; gap: 14px; flex-wrap: wrap')}>
      <h2 style={sx('margin: 0; font-size: 24px; font-weight: 500; letter-spacing: -0.02em')}>{children}</h2>
      {sub && <span style={{ fontSize: 14, color: '#5A5654' }}>{sub}</span>}
    </div>
  );
}

export function Box({ title, children, dark, style }: { title: string; children: ReactNode; dark?: boolean; style?: CSSProperties }) {
  return (
    <div style={sx(`${dark ? 'background: #231F20; color: #FFFFFF' : 'background: #FFFFFF'}; border-radius: 24px; padding: 18px; display: flex; flex-direction: column; gap: 10px`, style)}>
      <b style={{ fontSize: 15, fontWeight: 600 }}>{title}</b>{children}
    </div>
  );
}

export function Lines({ items }: { items: ReactNode[] }) {
  return <>{items.map((t, i) => <span key={i} style={{ fontSize: 13, lineHeight: '18px', color: '#5A5654' }}>{t}</span>)}</>;
}

export function LinkChip({ stem, code, label, dark }: { stem: string; code: string; label: string; dark?: boolean }) {
  return (
    <Link href={route(stem)} style={sx(`display: inline-flex; align-items: center; gap: 6px; min-height: 30px; padding: 0 9px; ${dark ? 'background: #231F20; color: #FFFFFF; border: 1px solid #231F20' : 'background: #FFFFFF; color: #231F20; border: 1px solid #E4E1DA'}; border-radius: 8px; font-size: 12px; font-weight: 600; text-decoration: none; white-space: nowrap`)}>
      <span style={{ fontVariantNumeric: 'tabular-nums', fontSize: 11, color: dark ? '#DEFF4C' : '#4D6600', fontWeight: 700 }}>{code}</span>{label}
    </Link>
  );
}

export function FlowStep({ code, title, sub, stem, dark }: { code: string; title: string; sub: string; stem?: string; dark?: boolean }) {
  const cs: CSSProperties = { fontVariantNumeric: 'tabular-nums', fontSize: 11, fontWeight: 700, color: dark ? '#DEFF4C' : '#4D6600', textDecoration: 'none' };
  const inner = (
    <>
      <span style={cs}>{code}{stem ? ' →' : ''}</span>
      <b style={{ fontSize: 14, fontWeight: 600 }}>{title}</b>
      <span style={{ fontSize: 12, lineHeight: '17px', color: dark ? '#C9C9C4' : '#5A5654' }}>{sub}</span>
    </>
  );
  const st = sx(`${dark ? 'background: #231F20; color: #FFFFFF' : 'background: #FFFFFF; color: #231F20'}; border-radius: 16px; padding: 12px 14px; display: flex; flex-direction: column; gap: 3px; text-decoration: none`);
  return stem ? <Link href={route(stem)} style={st}>{inner}</Link> : <div style={st}>{inner}</div>;
}

/** (code, stage, guest screens, admin screens, done when) — stage → screens map used by Main and IA. */
export const JOURNEY_MAP: [string, string, [string, string, string][], [string, string, string][], string][] = [
  ['01', 'Attract', [['P1-Landing', 'P1', 'Landing'], ['K1-Attract', 'K1', 'LED']], [['J2-AttractSetup', 'J2', 'Landing & LED']], 'Landing opened'],
  ['02', 'Register', [['P2-Register', 'P2', 'Register'], ['P3-Pass', 'P3', 'Move Pass']], [['R1-FormBuilder', 'R1', 'Form'], ['R2-RegistrationSettings', 'R2', 'Pass & SMS']], 'Move Pass issued'],
  ['03', 'Play', [['T5a-Quiz-Intro', 'T5', 'Play'], ['T5c-Quiz-Result', 'T5c', 'Scan']], [['J3-PlaySetup', 'J3', 'Games & quiz'], ['B7-PlayBoothStaff', 'B7', 'Staff phone']], 'Staff QR scanned'],
  ['04', 'Capture', [['P6-Moments', 'P6', 'Captures booth']], [['J4-CaptureSetup', 'J4', 'Booth & steps'], ['B3-OperatorConsole', 'B3', 'Console']], 'First photo ready'],
  ['05', 'AI', [['T2a-AI-Detail', 'T2', 'AI'], ['T2c-AI-Confirm', 'T2c', 'Result']], [['J5-AISetup', 'J5', 'Custom AI page']], 'AI image saved'],
  ['06', 'Live Gallery', [['P6-Moments', 'P6', 'Captures tab']], [['B6-LiveGallery', 'B6', 'Choose & export']], 'Photo sent with consent'],
  ['07', 'Game', [['T6a-Game-Intro', 'T6', 'Games'], ['K4-Game', 'K4', 'Booth']], [['J6-GameSetup', 'J6', 'Games']], 'One game played'],
  ['08', 'Profile', [['P7-Rewards', 'P7', 'Profile']], [['J7-ProfileSetup', 'J7', 'Profile']], 'Profile opened'],
];
