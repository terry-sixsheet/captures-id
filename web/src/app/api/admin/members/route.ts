/** GET /api/admin/members — everyone with a CAPTURES ID, with the events they joined (A1, CAPTURES staff only — no team sign-in yet). */
import { NextResponse } from 'next/server';
import { membersList } from '@/server/admin2';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({ ok: true, ...(await membersList()) });
}
