'use client';
/** Play missions → Print all QR: one card per result (mission, result, points, QR) to print or save as PDF and stick on the merchandise. Staff only (the API checks). */
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { RealQR } from '@/components/guest/RealQR';
import { sx } from '@/lib/sx';

type Data = { missions: { id: string; nameTh: string; nameEn: string; on: boolean; qrVersion: number; results: { id: string; labelTh: string; labelEn: string; points: number; url: string }[] }[] };

export default function PrintMissionQr() {
  const { slug } = useParams<{ slug: string }>();
  const [data, setData] = useState<Data | null>(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    fetch(`/api/admin/missions?event=${slug}`).then((r) => r.json()).then((r) => { if (r.ok) setData(r); else setErr(r.error === 'staff sign-in needed' ? 'Sign in to the admin side first.' : String(r.error)); }).catch(() => setErr('network'));
  }, [slug]);
  const cards = (data?.missions ?? []).flatMap((m) => m.results.map((r) => ({ m, r })));

  return (
    <div style={sx('min-height: 100vh; background: #F5F4EF; color: #231F20; padding: 24px')}>
      <style>{'@media print { .noprint { display: none !important } body, div { background: #FFFFFF !important } .card { break-inside: avoid; border-color: #999 !important } @page { margin: 12mm } }'}</style>
      <div className="noprint" style={sx('display: flex; gap: 12px; align-items: center; flex-wrap: wrap; margin-bottom: 20px')}>
        <Link href={`/admin/e/${slug}/missions`} style={sx('color: #5A5654; font-size: 14px')}>← Play missions</Link>
        <h1 style={sx('margin: 0; font-size: 22px; font-weight: 600; flex: 1')}>Print all QR · {slug}</h1>
        <button type="button" onClick={() => window.print()} disabled={!cards.length}
          style={sx('height: 42px; padding: 0 20px; border-radius: 999px; border: 0; background: #231F20; color: #FFFFFF; font-size: 14px; font-weight: 600; cursor: pointer')}>Print / save as PDF</button>
      </div>
      {err && <p role="alert">{err}</p>}
      {!data && !err && <p>Loading…</p>}
      {data && !cards.length && <p>No missions yet.</p>}
      <div style={sx('display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 14px')}>
        {cards.map(({ m, r }) => (
          <div key={r.id} className="card" style={sx('background: #FFFFFF; border: 1px solid #E4E1DA; border-radius: 16px; padding: 14px; display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center')}>
            <span style={sx('font-size: 12px; color: #5A5654')}>{m.nameTh}{m.nameEn && m.nameEn !== m.nameTh ? ` · ${m.nameEn}` : ''}{m.on ? '' : ' · (off)'}</span>
            <b style={sx('font-size: 18px; font-weight: 600; line-height: 1.2')}>{r.labelTh}</b>
            {r.labelEn && <span style={sx('font-size: 13px; color: #5A5654')}>{r.labelEn}</span>}
            <RealQR value={r.url} size={190} label={`QR: ${m.nameEn || m.nameTh} — ${r.labelEn || r.labelTh}`} />
            <b style={sx('font-size: 20px; font-weight: 700')}>+{r.points} แต้ม · points</b>
            <span style={sx('font-size: 11px; color: #77726F')}>สแกนด้วยมือถือเพื่อรับผล · Scan to get your result · QR set {m.qrVersion}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
