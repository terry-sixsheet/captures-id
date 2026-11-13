/**
 * GET /api/admin/export?event=<slug>&kind=guests|activity|media|gallery|redemptions|consents[&only=all|marketing|display]
 * — a CSV download (D3, W3, B6). Consent-checked (marketing / display filters) and written to the audit log.
 * GET …&log=1 — the last exports of this event instead of a file.
 */
import { NextResponse } from 'next/server';
import { gate } from '@/server/staff';
import { db } from '@/server/db';
import { exportCsv, exportLog, EXPORT_KINDS as ALL_KINDS, type ExportKind, type ExportOnly } from '@/server/admin2';
import { phase2On } from '@/server/phase';

/** In the MVP there is no Live Gallery list to export. */
const MVP_SUB: Partial<Record<ExportKind, string>> = { guests: 'One row per guest: pass, answers, stages done, points, consents', media: 'Photos and GIFs, with booth, session and frame' };
const kindsNow = () => ALL_KINDS.filter((k) => phase2On() || k.kind !== 'gallery').map((k) => (phase2On() ? k : { ...k, sub: MVP_SUB[k.kind] ?? k.sub }));
export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const slug = q.get('event') ?? '';
  const g = await gate(slug); if (g instanceof NextResponse) return g;
  if (q.get('log')) return NextResponse.json({ ok: true, log: await exportLog(slug), kinds: kindsNow() });
  const kind = q.get('kind') as ExportKind;
  const only = (q.get('only') ?? 'all') as ExportOnly;
  if (!kindsNow().some((k) => k.kind === kind) || !['all', 'marketing', 'display'].includes(only)) return NextResponse.json({ ok: false, error: 'kind' }, { status: 400 });
  const out = await exportCsv(slug, kind, only);
  if (!out) return NextResponse.json({ ok: false, error: 'event' }, { status: 404 });
  const title = kindsNow().find((k) => k.kind === kind)!.title;
  await db.auditLog.create({ data: { actor: g.name, action: 'admin.export', detail: { slug, kind, only, rows: out.rows, what: `Export: ${title}${only === 'all' ? '' : ` (${only} consent only)`} · ${out.rows} row${out.rows === 1 ? '' : 's'}` } } });
  return new NextResponse(out.csv, { headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': `attachment; filename="${out.filename}"`, 'cache-control': 'no-store' } });
}
