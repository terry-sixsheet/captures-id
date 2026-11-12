/**
 * B7 Play Booth staff phone. GET /api/admin/play-qr?event=<slug>&game=touch|movement&score=<n> — a signed result link for the QR
 * (one use, 2 minutes) and its QR as an SVG. GET …&check=<nonce> — has a guest scanned it yet (and who).
 */
import { NextResponse } from 'next/server';
import { gate } from '@/server/staff';
import { toString as qrSvg } from 'qrcode';
import { db } from '@/server/db';
import { PLAY_QR_SECONDS, signPlayQr } from '@/server/playqr';
import { phase2On } from '@/server/phase';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const q = url.searchParams;
  const slug = q.get('event') ?? '';
  const g = await gate(slug); if (g instanceof NextResponse) return g;
  if (!phase2On()) return NextResponse.json({ ok: false, error: 'Play is coming in phase 2' }, { status: 404 });
  const event = await db.event.findUnique({ where: { slug } });
  if (!event) return NextResponse.json({ ok: false, error: 'event' }, { status: 404 });

  const nonce = q.get('check');
  if (nonce) {
    const a = await db.questAttempt.findFirst({ where: { stage: '03', result: { path: ['nonce'], equals: nonce } }, include: { participation: { include: { member: true, consents: true } } } });
    if (!a) return NextResponse.json({ ok: true, used: false });
    const r = a.result as { type?: string; score?: number; answered?: number };
    const shared = a.participation.consents.find((c) => c.kind === 'share_with_brand')?.given;
    return NextResponse.json({ ok: true, used: true, nickname: shared ? a.participation.member.nickname : 'Guest', passNo: a.participation.passNo, type: r.type, score: r.score, answered: r.answered, at: a.at.toISOString() });
  }

  const game = q.get('game') === 'movement' ? 'movement' : 'touch';
  const score = Math.max(0, Math.min(999, Math.floor(Number(q.get('score')) || 0)));
  const { token, nonce: n, expiresAt } = signPlayQr(slug, game, score);
  const link = `${url.origin}/e/${slug}/play/result?r=${token}`;
  const svg = await qrSvg(link, { type: 'svg', errorCorrectionLevel: 'M', margin: 1, color: { dark: '#231F20', light: '#FFFFFF' } });
  return NextResponse.json({ ok: true, link, token, nonce: n, expiresAt, seconds: PLAY_QR_SECONDS, svg });
}
