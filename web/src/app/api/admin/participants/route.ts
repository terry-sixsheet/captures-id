/** GET /api/admin/participants?event=<slug> — every participation of the event (R3); &id=<participationId> — one guest's 360 (R4). */
import { NextResponse } from 'next/server';
import { participantDetail, participantsOf } from '@/server/admin';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const slug = q.get('event') ?? '';
  const id = q.get('id');
  const data = id ? await participantDetail(slug, id) : await participantsOf(slug);
  if (!data) return NextResponse.json({ ok: false, error: id ? 'participant' : 'event' }, { status: 404 });
  return NextResponse.json({ ok: true, ...data });
}
