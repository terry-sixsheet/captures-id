/** GET /api/admin/team — everyone who can sign in to the admin side (A3, CAPTURES staff only). */
import { NextResponse } from 'next/server';
import { gate } from '@/server/staff';
import { teamList } from '@/server/admin2';

export const dynamic = 'force-dynamic';

export async function GET() {
  const g = await gate(null, true); if (g instanceof NextResponse) return g;
  return NextResponse.json({ ok: true, ...(await teamList()) });
}
