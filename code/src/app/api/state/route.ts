/** GET /api/state — the signed-in guest's state (or the signed-out shape), straight from the database. */
import { NextResponse } from 'next/server';
import { currentMemberId } from '@/server/session';
import { buildState } from '@/server/state';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(await buildState(await currentMemberId()), { headers: { 'cache-control': 'no-store' } });
}
