'use client';
/**
 * Sign-in code helpers for the guest screens that ask for an SMS code (H2 sign-in, P2 register, H6 change phone, H8 delete, H10 claim).
 * Server rules (13 Nov 2026): asking again within a minute gives back the same code; a few new codes per number per hour;
 * 5 wrong tries kill a code ("locked" → send a new one).
 */
import { useEffect, useState } from 'react';
import { Note } from '@/components/guest/ui';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';

/** When the next code may be sent (ms since epoch), from an auth.request answer. */
export const resendAt = (resendIn?: number) => Date.now() + (resendIn ?? 60) * 1000;

/** The problem with a code, in words — or nothing. `codeText` replaces the plain "wrong code" line where a screen needs its own. */
export function CodeProblem({ error, codeText }: { error: string; codeText?: string }) {
  const { t } = useLang();
  if (!error) return null;
  const text = error === 'locked' ? t('ใส่รหัสผิดหลายครั้งแล้ว — ขอรหัสใหม่', 'Too many wrong tries — ask for a new code')
    : error === 'too_many' ? t('ขอรหัสให้เบอร์นี้หลายครั้งเกินไป ลองใหม่ภายใน 1 ชั่วโมง', 'Too many codes for this number — try again within the hour')
    : error === 'phone' ? t('เบอร์มือถือไม่ถูกต้อง', 'That phone number does not look right')
    : error === 'taken' ? t('เบอร์นี้มี CAPTURES ID อยู่แล้ว ใช้เบอร์อื่น', 'That number already has a CAPTURES ID — use another one')
    : codeText ?? t('รหัสไม่ถูกต้อง ลองอีกครั้ง', 'That code is not right — try again');
  return <Note icon="warn">{text}</Note>;
}

/** Seconds left until `at`, ticking every second. */
export function useSecondsLeft(at: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [at]);
  return Math.max(0, Math.ceil((at - now) / 1000));
}
export const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** "Resend in 0:42", then a "send a new code" link when the minute is over. */
export function ResendCode({ at, onResend }: { at: number; onResend: () => void }) {
  const { t } = useLang();
  const left = useSecondsLeft(at);
  if (left > 0) return <span>{t(`ส่งใหม่ได้ใน ${mmss(left)}`, `Resend in ${mmss(left)}`)}</span>;
  return (
    <button type="button" onClick={onResend}
      style={sx('background: none; border: 0; padding: 0; color: var(--fg); font: inherit; font-weight: 600; text-decoration: underline; cursor: pointer')}>
      {t('ส่งรหัสใหม่', 'Send a new code')}
    </button>
  );
}
