/** GET /api/admin/me — who is signed in to the admin side (name, role, events they may open), or 401. */
import { NextResponse } from 'next/server';
import { gate } from '@/server/staff';

export const dynamic = 'force-dynamic';

export async function GET() {
  const g = await gate(null); if (g instanceof NextResponse) return g;
  return NextResponse.json({ ok: true, staff: { name: g.name, email: g.email, role: g.role, events: g.events } });
}
