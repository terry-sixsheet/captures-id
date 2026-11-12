/** GET /api/admin/members — everyone with a CAPTURES ID, with the events they joined (A1, CAPTURES staff only). */
import { NextResponse } from 'next/server';
import { gate } from '@/server/staff';
import { membersList } from '@/server/admin2';

export const dynamic = 'force-dynamic';

export async function GET() {
  const g = await gate(null, true); if (g instanceof NextResponse) return g;
  return NextResponse.json({ ok: true, ...(await membersList()) });
}
