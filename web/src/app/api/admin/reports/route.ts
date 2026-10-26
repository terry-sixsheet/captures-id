/** GET /api/admin/reports?event=<slug> — the event's counts from the database (D1 dashboard, E3 overview, W1 points stats). */
import { NextResponse } from 'next/server';
import { reportsOf } from '@/server/admin';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const slug = new URL(req.url).searchParams.get('event') ?? '';
  const data = await reportsOf(slug);
  if (!data) return NextResponse.json({ ok: false, error: 'event' }, { status: 404 });
  return NextResponse.json({ ok: true, ...data });
}
