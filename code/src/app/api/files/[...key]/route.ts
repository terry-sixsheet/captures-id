/** GET /api/files/<folder>/<name> — a stored image (event covers and logos; booth photos later). Public, like the pages that show them; cached a year (names never change). */
import { NextResponse } from 'next/server';
import { readStored } from '@/server/storage';

export async function GET(_req: Request, ctx: { params: Promise<{ key: string[] }> }) {
  const { key } = await ctx.params;
  const f = await readStored(key);
  if (!f) return new NextResponse('Not found', { status: 404 });
  return new NextResponse(new Uint8Array(f.bytes), { headers: { 'content-type': f.mime, 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' } });
}
