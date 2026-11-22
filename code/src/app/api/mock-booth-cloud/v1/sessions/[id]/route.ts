/** GET /api/mock-booth-cloud/v1/sessions/<sessionId>?event=<id> — the pretend Captures Booth API (draft partner API): a session's result. Local testing only. */
import { NextResponse } from 'next/server';
import { mockApiOn, mockSession } from '@/server/boothcloud';
import { keyOk } from '../../../_key';

export const dynamic = 'force-dynamic';

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!mockApiOn()) return NextResponse.json({ error: 'not found' }, { status: 404 });
  if (!keyOk(req)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const r = await mockSession((await ctx.params).id, new URL(req.url).searchParams.get('event') ?? undefined);
  return r ? NextResponse.json(r) : NextResponse.json({ error: 'SESSION_NOT_FOUND' }, { status: 404 });
}
