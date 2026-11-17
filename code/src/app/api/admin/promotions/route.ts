/** GET /api/admin/promotions?event=<slug> — Set up → Promotions: the list with views / taps, the questions it can target, and (no names) the answers of guests who agreed to marketing for the "matches N guests" count. */
import { NextResponse } from 'next/server';
import { gate } from '@/server/staff';
import { promoAdmin } from '@/server/promotions';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const slug = new URL(req.url).searchParams.get('event') ?? '';
  const g = await gate(slug); if (g instanceof NextResponse) return g;
  const data = await promoAdmin(slug);
  if (!data) return NextResponse.json({ ok: false, error: 'event' }, { status: 404 });
  return NextResponse.json({ ok: true, ...data });
}
