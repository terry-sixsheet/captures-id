/** POST /api/booth/session/<sessionId>/media  { kind: photo|gif|ai|video, index, url? } — one file; sending it twice changes nothing. */
import { NextResponse } from 'next/server';
import { addMedia } from '@/server/booth';

export const dynamic = 'force-dynamic';

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const body = (await req.json().catch(() => null)) as { kind?: string; index?: number; url?: string } | null;
  if (!body?.kind) return NextResponse.json({ ok: false, error: 'kind is required' }, { status: 400 });
  const r = await addMedia(id, body.kind, Number(body.index ?? 1), body.url ?? '');
  return NextResponse.json(r, { status: r.ok ? 200 : 404 });
}
