/** GET /api/admin/events — every event with live counts (E1); ?event=<slug> — one event with its point rules and change log (E4, E6, W1). */
import { NextResponse } from 'next/server';
import { eventDetail, eventsList } from '@/server/admin';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const slug = new URL(req.url).searchParams.get('event');
  if (!slug) return NextResponse.json({ ok: true, events: await eventsList() });
  const data = await eventDetail(slug);
  if (!data) return NextResponse.json({ ok: false, error: 'event' }, { status: 404 });
  return NextResponse.json({ ok: true, ...data });
}
