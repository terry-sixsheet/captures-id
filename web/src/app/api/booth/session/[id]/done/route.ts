/** POST /api/booth/session/<sessionId>/done — the round is finished: points once per session (never twice, even if re-sent). */
import { NextResponse } from 'next/server';
import { done } from '@/server/booth';

export const dynamic = 'force-dynamic';

export async function POST(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const r = await done(id);
  return NextResponse.json(r, { status: r.ok ? 200 : 404 });
}
