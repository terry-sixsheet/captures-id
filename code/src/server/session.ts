/** Cookies: cid_session (signed-in member, 30 days) and cid_ticket (a phone verified by SMS code, 15 minutes). */
import { randomBytes } from 'crypto';
import { cookies } from 'next/headers';
import { db } from './db';

const SESSION = 'cid_session';
const TICKET = 'cid_ticket';
const DAY = 24 * 60 * 60 * 1000;

export const token = (bytes = 24) => randomBytes(bytes).toString('base64url');

export async function currentMemberId(): Promise<string | null> {
  const jar = await cookies();
  const t = jar.get(SESSION)?.value;
  if (!t) return null;
  const s = await db.session.findUnique({ where: { token: t } });
  if (!s || s.expiresAt < new Date()) return null;
  return s.memberId;
}

export async function signIn(memberId: string) {
  const t = token();
  await db.session.create({ data: { token: t, memberId, expiresAt: new Date(Date.now() + 30 * DAY) } });
  const jar = await cookies();
  jar.set(SESSION, t, { httpOnly: true, secure: process.env.COOKIE_SECURE === 'on', sameSite: 'lax', path: '/', maxAge: 30 * DAY / 1000 });
}

export async function signOut() {
  const jar = await cookies();
  const t = jar.get(SESSION)?.value;
  if (t) await db.session.deleteMany({ where: { token: t } });
  jar.delete(SESSION);
}

/** A verified SMS code becomes a ticket cookie (the OtpCode id), so the next step can trust the phone number. */
export async function setTicket(otpId: string) {
  const jar = await cookies();
  jar.set(TICKET, otpId, { httpOnly: true, secure: process.env.COOKIE_SECURE === 'on', sameSite: 'lax', path: '/', maxAge: 15 * 60 });
}

/** The phone number this browser just verified, for the given purpose — or null. */
export async function ticketPhone(purpose: string): Promise<string | null> {
  const jar = await cookies();
  const id = jar.get(TICKET)?.value;
  if (!id) return null;
  const otp = await db.otpCode.findUnique({ where: { id } });
  if (!otp || otp.purpose !== purpose || !otp.usedAt || otp.createdAt < new Date(Date.now() - 15 * 60 * 1000)) return null;
  return otp.phone;
}

export async function clearTicket() {
  const jar = await cookies();
  jar.delete(TICKET);
}
