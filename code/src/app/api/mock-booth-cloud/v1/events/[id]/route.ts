/** GET /api/mock-booth-cloud/v1/events/<id> — the pretend Captures Booth API (draft partner API): one event, its frames and kiosks. Local testing only. */
import { NextResponse } from 'next/server';
import { mockApiOn, mockEvent } from '@/server/boothcloud';
import { keyOk } from '../../../_key';

export const dynamic = 'force-dynamic';

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!mockApiOn()) return NextResponse.json({ error: 'not found' }, { status: 404 });
  if (!keyOk(req)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const e = mockEvent((await ctx.params).id);
  return e ? NextResponse.json(e) : NextResponse.json({ error: 'EVENT_NOT_FOUND' }, { status: 404 });
}
