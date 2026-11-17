/** GET /api/admin/outbox — the last 50 SMS / emails the platform sent (server/messaging.ts), newest first. CAPTURES staff only. No codes inside. */
import { NextResponse } from 'next/server';
import { gate } from '@/server/staff';
import { db } from '@/server/db';
import { isMock } from '@/server/messaging';

export const dynamic = 'force-dynamic';

export async function GET() {
  const g = await gate(null, true); if (g instanceof NextResponse) return g;
  const rows = await db.outboxMessage.findMany({ orderBy: { createdAt: 'desc' }, take: 50 });
  return NextResponse.json({ ok: true, mode: isMock() ? 'mock' : 'live', rows: rows.map((r) => ({ at: r.createdAt.toISOString(), channel: r.channel, to: r.to, kind: r.kind, provider: r.provider, status: r.status, error: r.error })) });
}
