/**
 * Sending SMS and email (15 Nov 2026) — one door for every message the platform sends:
 *   sign-in codes for guests (SMS) and for the team (email), and team invites (email).
 *
 *   MESSAGING=mock (set in code/.env for local testing) — nothing leaves this computer: every code is DEV_OTP_CODE (123456) and every message is written to the
 *                              outbox table only (see GET /api/admin/outbox, CAPTURES staff). The code is also shown on screen.
 *   MESSAGING unset / live   — real providers, chosen by SMS_PROVIDER / EMAIL_PROVIDER. None is connected yet: they fail with
 *                              "not configured" until a Thai SMS provider and an email service are picked (add a driver below).
 *
 * The outbox never stores a code, only what kind of message went to which (masked) address and whether it was sent.
 */
import { randomInt } from 'crypto';
import { db } from './db';

export type Channel = 'sms' | 'email';
type Driver = { name: string; send: (to: string, subject: string, text: string) => Promise<void> };

export const isMock = () => process.env.MESSAGING === 'mock'; // must be set on purpose; unset = live (safe default for a real server)
const DEV_CODE = process.env.DEV_OTP_CODE ?? '123456';

/** A new 6-digit code: always the dev code in mock mode, crypto-random otherwise. */
export const newCode = () => (isMock() ? DEV_CODE : String(randomInt(0, 1_000_000)).padStart(6, '0'));
/** In mock mode the dev code also signs in without asking first (handy for the test scripts); never in live mode. */
export const devShortcut = (code: string) => isMock() && code === DEV_CODE;

const notConfigured = (what: string): Driver => ({ name: `${what}:none`, send: async () => { throw new Error(`${what} provider not configured`); } });
const mockDriver = (channel: Channel): Driver => ({ name: `mock-${channel}`, send: async (to, subject) => { console.log(`[mock ${channel}] to ${mask(channel, to)} · ${subject}`); } });

/** The driver for a channel. Add real ones here (e.g. a Thai SMS gateway, an email API) and pick them with SMS_PROVIDER / EMAIL_PROVIDER. */
function driver(channel: Channel): Driver {
  if (isMock()) return mockDriver(channel);
  const pick = channel === 'sms' ? process.env.SMS_PROVIDER : process.env.EMAIL_PROVIDER;
  switch (pick) {
    default: return notConfigured(channel === 'sms' ? `SMS (${pick ?? 'unset'})` : `email (${pick ?? 'unset'})`);
  }
}

export const mask = (channel: Channel, to: string) => {
  if (channel === 'sms') { const d = to.replace(/\D/g, ''); return d.length >= 7 ? `${d.slice(0, 3)}-•••-${d.slice(-4)}` : '•••'; }
  const [u, dom] = to.split('@'); return `${(u ?? '').slice(0, 2)}•••@${dom ?? ''}`;
};

/** Send one message; it is written to the outbox (without its text) whether it worked or not. */
export async function send(channel: Channel, to: string, kind: string, subject: string, text: string): Promise<{ ok: boolean; error?: string }> {
  const d = driver(channel);
  let status = 'sent', error: string | undefined;
  try { await d.send(to, subject, text); } catch (e) { status = 'failed'; error = String((e as Error).message ?? e); }
  await db.outboxMessage.create({ data: { channel, to: mask(channel, to), kind, provider: d.name, status, error: error ?? '' } });
  return status === 'sent' ? { ok: true } : { ok: false, error };
}

/** The sign-in code message (SMS for guests, email for the team). */
export const sendCode = (channel: Channel, to: string, code: string, purpose: string) =>
  send(channel, to, `code:${purpose}`, 'CAPTURES ID code', channel === 'sms'
    ? `CAPTURES ID: รหัสของคุณคือ ${code} (ใช้ได้ 10 นาที) · Your code is ${code}`
    : `Your CAPTURES ID sign-in code is ${code}. It works for 10 minutes. If you did not ask for it, ignore this email.`);

/** Team invite (Users → Team): who added them and where to sign in. */
export const sendInvite = (email: string, name: string, by: string, where: string, signInUrl: string) =>
  send('email', email, 'invite', 'You are on the CAPTURES ID team', `Hi ${name}, ${by} added you to CAPTURES ID (${where}). Sign in with this email at ${signInUrl} — we send you a code, no password.`);
