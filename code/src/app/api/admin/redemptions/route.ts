/** GET /api/admin/redemptions?event=<slug> — every coupon code given out in this event (W3), newest first, plus the counts for the side panel. */
import { NextResponse } from 'next/server';
import { gate } from '@/server/staff';
import { db } from '@/server/db';
import { hm } from '@/server/state';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const slug = new URL(req.url).searchParams.get('event') ?? '';
  const g = await gate(slug); if (g instanceof NextResponse) return g;
  const event = await db.event.findUnique({ where: { slug } });
  if (!event) return NextResponse.json({ ok: false, error: 'event' }, { status: 404 });
  const codes = await db.couponCode.findMany({
    where: { coupon: { eventId: event.id } },
    include: { coupon: true, participation: { include: { member: true, consents: true } }, redemption: true },
    orderBy: { issuedAt: 'desc' },
  });
  const rows = codes.map((c) => ({
    time: hm(c.issuedAt), guest: !c.participation ? 'Guest left the event' : c.participation.consents.find((x) => x.kind === 'share_with_brand')?.given ? c.participation.member.nickname : 'Guest', coupon: c.coupon.th, code: c.code,
    cost: c.redemption?.pointsSpent ?? c.coupon.cost, used: c.status === 'used', by: c.status === 'used' ? `${c.usedBy ?? 'staff'}${c.usedAt ? ' · ' + hm(c.usedAt) : ''}` : '—',
  }));
  const used = rows.filter((r) => r.used).length;
  return NextResponse.json({ ok: true, rows, stats: { issued: rows.length, used, unused: rows.length - used } });
}
