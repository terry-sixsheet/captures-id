/** GET /api/admin/missions?event=<slug> — Set up → Play missions: the list, players per result and each result's QR link (staff of this event only: the links are the prints). */
import { NextResponse } from 'next/server';
import { gate } from '@/server/staff';
import { missionAdmin } from '@/server/missions';

export const dynamic = 'force-dynamic';

const originOf = (req: Request) => process.env.APP_ORIGIN || new URL(req.url).origin;

export async function GET(req: Request) {
  const slug = new URL(req.url).searchParams.get('event') ?? '';
  const g = await gate(slug); if (g instanceof NextResponse) return g;
  try {
    const data = await missionAdmin(slug, originOf(req));
    if (!data) return NextResponse.json({ ok: false, error: 'event' }, { status: 404 });
    return NextResponse.json({ ok: true, ...data });
  } catch (e) {
    return NextResponse.json({ ok: false, error: (e as Error).message === 'PLAY_QR_SECRET is not set' ? 'PLAY_QR_SECRET is not set on the server' : 'error' }, { status: 500 });
  }
}
