/** GET /api/admin/media?event=<slug> — every photo, GIF, AI image and video of the event with who / where / Live Gallery state (D2). */
import { NextResponse } from 'next/server';
import { mediaOf } from '@/server/admin2';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const slug = new URL(req.url).searchParams.get('event') ?? '';
  const data = await mediaOf(slug);
  if (!data) return NextResponse.json({ ok: false, error: 'event' }, { status: 404 });
  return NextResponse.json({ ok: true, ...data });
}
