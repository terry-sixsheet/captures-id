/** POST /api/booth/identify  { boothCode, event, sessionId, token | phone, frame? } — the booth scanned a pass (or the guest typed a number). */
import { NextResponse } from 'next/server';
import { identify, type IdentifyIn } from '@/server/booth';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as IdentifyIn | null;
  if (!body?.boothCode || !body.event || !body.sessionId) return NextResponse.json({ ok: false, error: 'boothCode, event and sessionId are required' }, { status: 400 });
  const r = await identify(body);
  return NextResponse.json(r, { status: r.ok ? 200 : 404 });
}
