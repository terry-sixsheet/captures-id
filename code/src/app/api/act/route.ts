/** POST /api/act — run one action (lib/actions.ts) and return the result plus the new state. */
import { NextResponse } from 'next/server';
import type { Action } from '@/lib/actions';
import { run } from '@/server/actions';
import { currentMemberId } from '@/server/session';
import { buildState } from '@/server/state';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const q = new URL(req.url).searchParams;
  const also = (q.get('event') ?? '').slice(0, 60);
  const key = (q.get('k') ?? '').slice(0, 16); // a private event's secret key from its link
  let action: Action;
  try { action = (await req.json()) as Action; } catch { return NextResponse.json({ ok: false, error: 'bad request' }, { status: 400 }); }
  try {
    const result = await run(action);
    const state = await buildState(await currentMemberId(), also, key);
    return NextResponse.json({ ...result, state });
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    console.error('act', action.type, message);
    const plain = /prisma|invalid `|database|ECONN|SQL/i.test(message) ? 'Something went wrong — try again' : message; // database details stay in the server log
    return NextResponse.json({ ok: false, error: plain, state: await buildState(await currentMemberId(), also, key) }, { status: 400 });
  }
}
