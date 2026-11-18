/** GET /api/admin/missions/qr?event=<slug>&mission=<id>&result=<id> — one result's QR as a PNG file to print (staff of this event only). */
import { NextResponse } from 'next/server';
import QRCode from 'qrcode';
import { gate } from '@/server/staff';
import { missionAdmin } from '@/server/missions';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const slug = q.get('event') ?? '';
  const g = await gate(slug); if (g instanceof NextResponse) return g;
  const data = await missionAdmin(slug, process.env.APP_ORIGIN || new URL(req.url).origin);
  const m = data?.missions.find((x) => x.id === q.get('mission'));
  const r = m?.results.find((x) => x.id === q.get('result'));
  if (!m || !r) return NextResponse.json({ ok: false, error: 'not found' }, { status: 404 });
  const png = await QRCode.toBuffer(r.url, { type: 'png', width: 1024, margin: 2, errorCorrectionLevel: 'M', color: { dark: '#231F20', light: '#FFFFFF' } });
  const name = `${slug}-${(m.nameEn || 'mission').replace(/[^a-z0-9]+/gi, '-')}-${(r.labelEn || `result-${r.points}`).replace(/[^a-z0-9]+/gi, '-')}-v${m.qrVersion}.png`.toLowerCase();
  return new NextResponse(new Uint8Array(png), { headers: { 'content-type': 'image/png', 'content-disposition': `attachment; filename="${name}"`, 'cache-control': 'no-store' } });
}
