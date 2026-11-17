/**
 * Team sign-in (A2): cookie cid_staff (12 hours), separate from the guest's cid_session, so one browser can be both.
 * CAPTURES staff open every event and Users (A1, A3); an event team member opens only the events in Staff.events.
 * Every admin API route and admin action asks here first (`gate`, `staffFor`).
 */
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import type { Staff } from '@prisma/client';
import { db } from './db';
import { token } from './session';

const COOKIE = 'cid_staff';
const HOURS = 12;

export type StaffInfo = Pick<Staff, 'id' | 'email' | 'name' | 'role' | 'events'>;

export async function currentStaff(): Promise<StaffInfo | null> {
  const jar = await cookies();
  const t = jar.get(COOKIE)?.value;
  if (!t) return null;
  const s = await db.staffSession.findUnique({ where: { token: t }, include: { staff: true } });
  if (!s || s.expiresAt < new Date()) return null;
  const { id, email, name, role, events } = s.staff;
  return { id, email, name, role, events };
}

export async function staffSignIn(staffId: string) {
  const t = token();
  await db.staffSession.create({ data: { token: t, staffId, expiresAt: new Date(Date.now() + HOURS * 3600 * 1000) } });
  const jar = await cookies();
  jar.set(COOKIE, t, { httpOnly: true, secure: process.env.COOKIE_SECURE === 'on', sameSite: 'lax', path: '/', maxAge: HOURS * 3600 });
}

export async function staffSignOut() {
  const jar = await cookies();
  const t = jar.get(COOKIE)?.value;
  if (t) await db.staffSession.deleteMany({ where: { token: t } });
  jar.delete(COOKIE);
}

export const isCaptures = (s: StaffInfo) => s.role === 'captures';
export const canOpen = (s: StaffInfo, slug: string) => isCaptures(s) || s.events.includes(slug);

/** For an admin action: the signed-in staff member allowed on this event (and CAPTURES-only actions), or why not. */
export async function staffFor(slug: string | null, capturesOnly = false): Promise<{ staff: StaffInfo } | { error: string }> {
  const s = await currentStaff();
  if (!s) return { error: 'staff sign-in needed' };
  if (capturesOnly && !isCaptures(s)) return { error: 'CAPTURES staff only' };
  if (slug && !canOpen(s, slug)) return { error: 'not your event' };
  return { staff: s };
}

/** For an admin API route: the staff member, or a 401 / 403 response to return as is. */
export async function gate(slug: string | null, capturesOnly = false): Promise<StaffInfo | NextResponse> {
  const r = await staffFor(slug, capturesOnly);
  if ('staff' in r) return r.staff;
  return NextResponse.json({ ok: false, error: r.error }, { status: r.error === 'staff sign-in needed' ? 401 : 403 });
}
