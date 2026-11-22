/**
 * POST /api/mock-booth-cloud/shoot  { qr } — local testing only (BOOTH_CLOUD=mock or DEMO_TOOLS=on): pretend the Captures Booth scanned this QR and finished a shoot.
 * The result waits "in the Captures Booth" until CAPTURES ID pulls it (the guest's next page load, or staff "Check now").
 * Goes away when the real Captures Booth API is connected.
 */
import { NextResponse } from 'next/server';
import { mockShoot } from '@/server/boothcloud';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { qr?: unknown } | null;
  if (typeof body?.qr !== 'string' || body.qr.length > 600) return NextResponse.json({ ok: false, error: 'qr is required' }, { status: 400 });
  const r = await mockShoot(body.qr);
  return NextResponse.json(r, { status: r.ok ? 200 : r.error === 'mock off' ? 404 : 409 });
}
