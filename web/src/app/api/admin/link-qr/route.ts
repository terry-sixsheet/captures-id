/** GET /api/admin/link-qr?event=<slug> — the event's direct link as a real QR (SVG) for posters and the LED portal (J2, E6); &download=1 sends it as a file. */
import { NextResponse } from 'next/server';
import { gate } from '@/server/staff';
import { toString as qrSvg } from 'qrcode';
import { db } from '@/server/db';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const slug = url.searchParams.get('event') ?? '';
  const g = await gate(slug); if (g instanceof NextResponse) return g;
  const event = await db.event.findUnique({ where: { slug } });
  if (!event) return NextResponse.json({ ok: false, error: 'event' }, { status: 404 });
  const link = `${url.origin}/e/${slug}`;
  const svg = await qrSvg(link, { type: 'svg', errorCorrectionLevel: 'M', margin: 1, color: { dark: '#231F20', light: '#FFFFFF' } });
  if (url.searchParams.get('download')) return new NextResponse(svg, { headers: { 'content-type': 'image/svg+xml', 'content-disposition': `attachment; filename="${slug}-qr.svg"` } });
  return NextResponse.json({ ok: true, link, svg });
}
