/**
 * POST /api/admin/upload?event=<slug>&kind=cover|logo|promo — an image for this event's look (Event settings & theme) or a promotion.
 * Body: the image bytes (any content-type; the bytes decide). Staff of this event only. Returns { ok, url }; saving it into the look is a
 * separate admin.event.save, so an upload never changes what guests see until the team presses "Save look". Logged.
 */
import { NextResponse } from 'next/server';
import { gate } from '@/server/staff';
import { db } from '@/server/db';
import { MAX_BYTES, saveImage } from '@/server/storage';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const q = new URL(req.url).searchParams;
  const slug = q.get('event') ?? '';
  const kind = q.get('kind') ?? '';
  const g = await gate(slug); if (g instanceof NextResponse) return g;
  if (!['cover', 'logo', 'promo', 'mission'].includes(kind)) return NextResponse.json({ ok: false, error: 'kind' }, { status: 400 });
  const len = Number(req.headers.get('content-length') ?? 0);
  if (len > MAX_BYTES) return NextResponse.json({ ok: false, error: 'too big (max 5 MB)' }, { status: 413 });
  const bytes = Buffer.from(await req.arrayBuffer());
  const r = await saveImage(slug, bytes);
  if (!r.ok) return NextResponse.json(r, { status: 400 });
  await db.auditLog.create({ data: { actor: g.name, action: 'admin.upload', detail: { slug, kind, url: r.url, bytes: bytes.length, what: `Uploaded a ${kind} picture` } } });
  return NextResponse.json({ ok: true, url: r.url });
}
