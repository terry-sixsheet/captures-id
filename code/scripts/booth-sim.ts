/**
 * Booth simulator — plays a CAPTURES booth for one guest through the real booth API (identify → photos + GIF → done),
 * so the guest's Captures booth tab, result pages, points and the admin's Booth sessions fill up like after a real booth.
 * The photo files are empty links (no file storage yet), so the app shows the frame mock artwork.
 *
 * usage (from code/):  npx tsx scripts/booth-sim.ts <event-slug> <nickname or phone> [sessions=1] [frame-key]
 *   e.g.  npx tsx scripts/booth-sim.ts nike-move-bkk Ter 2
 *         npx tsx scripts/booth-sim.ts trailhead-2026 0831112656 1 summit
 * Needs the app running (APP_URL, default http://localhost:3000) and the local database.
 */
import { PrismaClient } from '@prisma/client';
import { boothEventOf } from '../src/data/booth-events';

const BASE = process.env.APP_URL ?? 'http://localhost:3000';
const [slug, who, nArg, frameArg] = process.argv.slice(2);
if (!slug || !who) { console.log('usage: npx tsx scripts/booth-sim.ts <event-slug> <nickname or phone> [sessions=1] [frame-key]'); process.exit(1); }

const db = new PrismaClient();
const post = async (path: string, body: unknown) => {
  const r = await fetch(BASE + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  return r.json() as Promise<Record<string, unknown>>;
};

(async () => {
  const digits = who.replace(/\D/g, '');
  const member = await db.member.findFirst({ where: digits.length >= 9 ? { phone: digits } : { nickname: who } });
  if (!member) throw new Error(`no CAPTURES ID for "${who}"`);
  const event = await db.event.findUnique({ where: { slug } });
  if (!event) throw new Error(`no event "${slug}"`);
  const p = await db.eventParticipation.findUnique({ where: { memberId_eventId: { memberId: member.id, eventId: event.id } } });
  if (!p) throw new Error(`${member.nickname} has not joined ${slug}`);
  const frames = boothEventOf((event.journey as { boothEvent?: string } | null)?.boothEvent)?.frames.map((f) => f.key) ?? ['none'];
  const n = Number(nArg ?? 1);
  for (let i = 0; i < n; i++) {
    const frame = frameArg ?? frames[i % frames.length];
    const sessionId = `sim-${slug}-${member.id.slice(-6)}-${Date.now()}-${i}`;
    const id = await post('/api/booth/identify', { boothCode: 'B-04', event: slug, sessionId, token: p.passToken, frame });
    if (!id.ok) throw new Error(`identify: ${JSON.stringify(id)}`);
    for (let k = 1; k <= 4; k++) await post(`/api/booth/session/${sessionId}/media`, { kind: 'photo', index: k });
    await post(`/api/booth/session/${sessionId}/media`, { kind: 'gif', index: 1 });
    const done = await post(`/api/booth/session/${sessionId}/done`, {});
    console.log(`${member.nickname} · ${slug} · session ${i + 1}: frame ${frame} · 4 photos + GIF · +${done.points ?? 0} points`);
  }
  await db.$disconnect();
})().catch(async (e) => { console.error(String(e)); await db.$disconnect(); process.exit(1); });
