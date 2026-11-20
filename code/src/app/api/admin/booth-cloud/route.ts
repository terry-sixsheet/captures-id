/** GET /api/admin/booth-cloud?event=<slug> — Capture setup: the Captures Booth link of this event (ID, mode, open / finished sessions). Staff of this event only. */
import { NextResponse } from 'next/server';
import { gate } from '@/server/staff';
import { boothCloudStatus } from '@/server/boothcloud';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const slug = new URL(req.url).searchParams.get('event') ?? '';
  const g = await gate(slug); if (g instanceof NextResponse) return g;
  const data = await boothCloudStatus(slug);
  if (!data) return NextResponse.json({ ok: false, error: 'event' }, { status: 404 });
  return NextResponse.json({ ok: true, ...data });
}
