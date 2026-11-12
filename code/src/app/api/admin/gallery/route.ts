/** GET /api/admin/gallery?event=<slug> — photos sent to the Live Gallery with their review state (B6). Approve / hide go through POST /api/act (admin.gallery.set). */
import { NextResponse } from 'next/server';
import { gate } from '@/server/staff';
import { galleryOf } from '@/server/admin';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const slug = new URL(req.url).searchParams.get('event') ?? '';
  const g = await gate(slug); if (g instanceof NextResponse) return g;
  const data = await galleryOf(slug);
  if (!data) return NextResponse.json({ ok: false, error: 'event' }, { status: 404 });
  return NextResponse.json({ ok: true, ...data });
}
