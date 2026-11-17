/** GET /api/state — the signed-in guest's state (or the signed-out shape), straight from the database. */
import { NextResponse } from 'next/server';
import { currentMemberId } from '@/server/session';
import { buildState } from '@/server/state';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const also = (new URL(req.url).searchParams.get('event') ?? '').slice(0, 60); // the event page this browser is on (opened by its link)
  return NextResponse.json(await buildState(await currentMemberId(), also), { headers: { 'cache-control': 'no-store' } });
}
