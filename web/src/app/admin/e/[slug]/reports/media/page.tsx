'use client';
/** D2 — Reports: media gallery from the database (GET /api/admin/media) — every photo, GIF, AI image and video, with details. Design: design/project/D2-MediaGallery.dc.html */
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { AdminShell, ae, Btn, Chip, Note, Section, Setting, TitleBlock } from '@/components/admin/ui';
import { REPORT_TABS } from '@/data/admin-results';
import { MiniMedia, Status } from '../kit';
import { sx } from '@/lib/sx';

type Item = { id: string; kind: string; index: number; stage: string; booth: string; frame: string; sessionId: string; guest: string; participationId: string | null; passNo: string | null; gallery: string; time: string; url: string };
type FilterKey = 'stage' | 'kind' | 'gallery' | 'guest';
const KIND_LABEL: Record<string, string> = { photo: 'Photo', gif: 'GIF', ai: 'AI', video: 'Video' };
const BAND: Record<string, [string, string, string]> = { 'Half 21K': ['#DEFF4C', '#111111', 'HALF 21K'], Speed: ['#111111', '#DEFF4C', 'SPEED'], 'Nike Move': ['#FFFFFF', '#111111', 'NIKE MOVE'] };
const tile = (m: Item) => ({ bg: m.kind === 'photo' ? '#F2F8D9' : m.kind === 'gif' ? '#3D3D44' : '#1F2A44', band: m.kind === 'photo' ? BAND[m.frame] : undefined, ai: m.kind === 'ai' || m.kind === 'video' });
const n = (x: number) => x.toLocaleString('en-US');

export default function MediaGallery() {
  const { slug } = useParams<{ slug: string }>();
  const [items, setItems] = useState<Item[] | null>(null);
  const [counts, setCounts] = useState({ total: 0, photos: 0, gifs: 0, ai: 0, videos: 0 });
  const [retention, setRetention] = useState<string | null>(null);
  const [f, setF] = useState<Record<FilterKey, string>>({ stage: 'All', kind: 'All', gallery: 'Any', guest: 'Any' });
  const [sel, setSel] = useState<string | null>(null);
  useEffect(() => { fetch(`/api/admin/media?event=${slug}`).then((r) => r.json()).then((r) => { if (r.ok) { setItems(r.items); setCounts(r.counts); setRetention(r.retentionUntil); } else setItems([]); }).catch(() => setItems([])); }, [slug]);

  const all = items ?? [];
  const FILTERS: [FilterKey, string, string[]][] = [
    ['stage', 'Stage', ['All', '04 Capture', '05 AI']],
    ['kind', 'Type', ['All', 'photo', 'gif', 'ai', 'video']],
    ['gallery', 'Live Gallery', ['Any', 'On screen', 'Waiting', 'Hidden']],
    ['guest', 'Guest', ['Any', ...Array.from(new Set(all.map((t) => t.guest)))]],
  ];
  const shown = all.filter((m) => (f.stage === 'All' || m.stage === f.stage) && (f.kind === 'All' || m.kind === f.kind) && (f.gallery === 'Any' || m.gallery === f.gallery) && (f.guest === 'Any' || m.guest === f.guest));
  const t = all.find((x) => x.id === sel) ?? shown[0] ?? null;

  return (
    <AdminShell crumbs={[['Reports', ae('/reports', slug)], 'Media gallery']} current="Reports" subtabs={REPORT_TABS(slug)} currentTab={ae('/reports/media', slug)}
      aside={t ? (
        <section aria-label="Selected media" style={sx('background: #FFFFFF; border: 1px solid #231F20; border-radius: 24px; display: flex; flex-direction: column; overflow: hidden')}>
          <div style={sx('padding: 14px; display: flex; gap: 12px; align-items: flex-start')}>
            <span style={{ width: 110, flex: 'none' }}><MiniMedia t={tile(t)} label={KIND_LABEL[t.kind] ?? t.kind} /></span>
            <div style={sx('display: flex; flex-direction: column; gap: 4px; min-width: 0')}>
              <b style={{ fontSize: 13, fontVariantNumeric: 'tabular-nums', wordBreak: 'break-all' }}>{t.sessionId !== '—' ? `${t.sessionId} · ${t.kind} ${t.index}` : t.id}</b>
              <span style={{ fontSize: 12, color: '#5A5654' }}>{t.time}</span>
              <span style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}><Chip>{t.stage}</Chip>{t.frame !== '—' && <Chip>{t.frame} frame</Chip>}</span>
            </div>
          </div>
          <div style={sx('padding: 0 14px 14px; display: flex; flex-direction: column')}>
            <Setting label="Guest" sub={t.passNo ?? 'No pass yet'}>{t.participationId ? <Link href={ae(`/participants/${t.participationId}`, slug)} style={{ fontWeight: 600, color: '#231F20' }}>{t.guest}</Link> : <b>{t.guest}</b>}</Setting>
            <Setting label="Booth · session" sub={t.sessionId}><Chip>{t.booth}</Chip></Setting>
            <Setting label="Live Gallery" sub={t.gallery === '—' ? 'Not sent' : 'Sent with display consent'}>{t.gallery === '—' ? <span style={{ color: '#77726F' }}>—</span> : <Status>{t.gallery}</Status>}</Setting>
            <Setting label="File" sub={t.url ? t.url : 'No file yet — the booth software uploads files in Phase 1'}>{t.url ? <Btn href={t.url}>Open</Btn> : <Chip kind="muted">None</Chip>}</Setting>
            {retention && <Setting label="Deleted on" sub="Event delete date (E4)"><Chip kind="ink">{retention}</Chip></Setting>}
            {t.gallery !== '—' && <div style={{ paddingTop: 10 }}><Btn href={ae('/booths/live-gallery', slug)}>Review in Live Gallery (B6)</Btn></div>}
          </div>
        </section>
      ) : undefined}>
      <TitleBlock title="Media gallery" sub={<><b style={{ color: '#231F20' }}>{n(counts.total)}</b> assets · {n(counts.photos)} photos · {n(counts.gifs)} GIFs · {n(counts.ai)} AI images · {n(counts.videos)} videos · newest first</>} />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {FILTERS.map(([k, label, opts]) => {
          const on = f[k] !== 'All' && f[k] !== 'Any';
          return (
            <label key={k} style={{ height: 40, padding: '0 6px 0 12px', background: '#FFFFFF', border: `1px solid ${on ? '#231F20' : '#E4E1DA'}`, borderRadius: 999, display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
              <span style={{ color: '#5A5654' }}>{label}</span>
              <select value={f[k]} onChange={(e) => setF((x) => ({ ...x, [k]: e.target.value }))} style={{ border: 0, background: 'transparent', fontWeight: 600, fontSize: 13, color: '#231F20', cursor: 'pointer' }}>
                {opts.map((o) => <option key={o} value={o}>{KIND_LABEL[o] ?? o}</option>)}
              </select>
            </label>
          );
        })}
      </div>
      <div style={sx('display: grid; grid-template-columns: repeat(auto-fill, minmax(104px, 1fr)); gap: 10px')}>
        {shown.map((x) => (
          <button key={x.id} type="button" onClick={() => setSel(x.id)} aria-pressed={x.id === t?.id} aria-label={`${KIND_LABEL[x.kind] ?? x.kind} · ${x.guest} · ${x.frame}`}
            style={{ all: 'unset', cursor: 'pointer', display: 'block', borderRadius: 14, outline: x.id === t?.id ? '3px solid #231F20' : 'none', outlineOffset: 2 }}>
            <MiniMedia t={tile(x)} label={`${KIND_LABEL[x.kind] ?? x.kind}${x.kind === 'photo' ? ` ${x.index}` : ''}`} />
          </button>
        ))}
      </div>
      {items === null && <Note>Loading…</Note>}
      {items !== null && shown.length === 0 && <Note>{all.length ? 'Nothing matches these filters.' : 'No media yet — photos arrive when the CAPTURES booth reports a session.'}</Note>}
      <Note>Showing {shown.length} of {n(counts.total)}. Photos are not used in ads: marketing consent covers messages and offers, not photos.</Note>
    </AdminShell>
  );
}
