/** GET /api/admin/media?event=<slug> — every photo, GIF, AI image and video of the event with who / where / Live Gallery state (D2). */
import { NextResponse } from 'next/server';
import { gate } from '@/server/staff';
import { mediaOf } from '@/server/admin2';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const slug = new URL(req.url).searchParams.get('event') ?? '';
  const g = await gate(slug); if (g instanceof NextResponse) return g;
  const data = await mediaOf(slug);
  if (!data) return NextResponse.json({ ok: false, error: 'event' }, { status: 404 });
  return NextResponse.json({ ok: true, ...data });
}
