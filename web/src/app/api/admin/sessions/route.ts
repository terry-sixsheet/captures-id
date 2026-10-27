/** GET /api/admin/sessions?event=<slug> — booth sessions (04) and AI results (05) of the event, newest first (B5). */
import { NextResponse } from 'next/server';
import { gate } from '@/server/staff';
import { sessionsOf } from '@/server/admin';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const slug = new URL(req.url).searchParams.get('event') ?? '';
  const g = await gate(slug); if (g instanceof NextResponse) return g;
  const data = await sessionsOf(slug);
  if (!data) return NextResponse.json({ ok: false, error: 'event' }, { status: 404 });
  return NextResponse.json({ ok: true, ...data });
}
