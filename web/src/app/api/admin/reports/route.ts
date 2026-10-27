/** GET /api/admin/reports?event=<slug> — the event's counts from the database (D1 dashboard, E3 overview, W1 points stats); &extra=1 adds the latest activity, booths seen and the setup checklist (E3). */
import { NextResponse } from 'next/server';
import { gate } from '@/server/staff';
import { reportsOf } from '@/server/admin';
import { boothsOf, checklistOf, recentActivity } from '@/server/admin2';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const slug = q.get('event') ?? '';
  const g = await gate(slug); if (g instanceof NextResponse) return g;
  const data = await reportsOf(slug);
  if (!data) return NextResponse.json({ ok: false, error: 'event' }, { status: 404 });
  if (!q.get('extra')) return NextResponse.json({ ok: true, ...data });
  const [recent, booths, checklist] = await Promise.all([recentActivity(slug), boothsOf(slug), checklistOf(slug)]);
  return NextResponse.json({ ok: true, ...data, recent, booths, checklist });
}
