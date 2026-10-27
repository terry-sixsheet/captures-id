/**
 * GET /api/admin/export?event=<slug>&kind=guests|activity|media|gallery|redemptions|consents[&only=all|marketing|display]
 * — a CSV download (D3, W3, B6). Consent-checked (marketing / display filters) and written to the audit log.
 * GET …&log=1 — the last exports of this event instead of a file.
 */
import { NextResponse } from 'next/server';
import { gate } from '@/server/staff';
import { db } from '@/server/db';
import { exportCsv, exportLog, EXPORT_KINDS, type ExportKind, type ExportOnly } from '@/server/admin2';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const slug = q.get('event') ?? '';
  const g = await gate(slug); if (g instanceof NextResponse) return g;
  if (q.get('log')) return NextResponse.json({ ok: true, log: await exportLog(slug), kinds: EXPORT_KINDS });
  const kind = q.get('kind') as ExportKind;
  const only = (q.get('only') ?? 'all') as ExportOnly;
  if (!EXPORT_KINDS.some((k) => k.kind === kind) || !['all', 'marketing', 'display'].includes(only)) return NextResponse.json({ ok: false, error: 'kind' }, { status: 400 });
  const out = await exportCsv(slug, kind, only);
  if (!out) return NextResponse.json({ ok: false, error: 'event' }, { status: 404 });
  const title = EXPORT_KINDS.find((k) => k.kind === kind)!.title;
  await db.auditLog.create({ data: { actor: g.name, action: 'admin.export', detail: { slug, kind, only, rows: out.rows, what: `Export: ${title}${only === 'all' ? '' : ` (${only} consent only)`} · ${out.rows} row${out.rows === 1 ? '' : 's'}` } } });
  return new NextResponse(out.csv, { headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': `attachment; filename="${out.filename}"`, 'cache-control': 'no-store' } });
}
