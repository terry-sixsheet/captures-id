'use client';
/** Home page: one screen as a small link (code + title). Dark = admin side. */
import Link from 'next/link';
import { GROUPS } from '@/data/screens';
import { sx } from '@/lib/sx';

export const ALL_SCREENS = GROUPS.flatMap((g) => g.screens);
export const BY_CODE = Object.fromEntries(ALL_SCREENS.map((s) => [s.code, s]));
/** "03 Play — quiz" → "quiz": the stage is already in the row. */
const short = (t: string) => t.replace(/^\d\d [A-Za-z ]+ — /, '');

export function ScreenChip({ code, dark }: { code: string; dark?: boolean }) {
  const s = BY_CODE[code];
  if (!s) return null;
  return (
    <Link href={s.route} title={s.title} style={sx(`display: inline-flex; align-items: baseline; gap: 6px; min-height: 36px; padding: 7px 10px; border-radius: 12px; text-decoration: none; font-size: 13px; line-height: 1.3; ${dark ? 'background: #231F20; color: #FFFFFF' : 'background: var(--bg); color: var(--fg); border: 1px solid var(--line)'}`)}>
      <b style={{ fontVariantNumeric: 'tabular-nums', color: dark ? '#DEFF4C' : 'var(--fg)' }}>{s.code}</b><span>{short(s.title)}</span>
    </Link>
  );
}
