/** GET /api/state — the signed-in guest's state (or the signed-out shape), straight from the database. */
import { NextResponse } from 'next/server';
import { currentMemberId } from '@/server/session';
import { buildState } from '@/server/state';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const also = (q.get('event') ?? '').slice(0, 60); // the event page this browser is on (opened by its link)
  const key = (q.get('k') ?? '').slice(0, 16); // a private event's secret key from its link
  return NextResponse.json(await buildState(await currentMemberId(), also, key), { headers: { 'cache-control': 'no-store' } });
}
