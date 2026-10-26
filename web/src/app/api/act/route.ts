/** POST /api/act — run one action (lib/actions.ts) and return the result plus the new state. */
import { NextResponse } from 'next/server';
import type { Action } from '@/lib/actions';
import { run } from '@/server/actions';
import { currentMemberId } from '@/server/session';
import { buildState } from '@/server/state';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  let action: Action;
  try { action = (await req.json()) as Action; } catch { return NextResponse.json({ ok: false, error: 'bad request' }, { status: 400 }); }
  try {
    const result = await run(action);
    const state = await buildState(await currentMemberId());
    return NextResponse.json({ ...result, state });
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    console.error('act', action.type, message);
    return NextResponse.json({ ok: false, error: message, state: await buildState(await currentMemberId()) }, { status: 400 });
  }
}
