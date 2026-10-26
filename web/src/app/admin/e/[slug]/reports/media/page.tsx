'use client';
/** D2 — Reports: media gallery (every photo, GIF, AI image and video, with details). Design: design/project/D2-MediaGallery.dc.html */
import Link from 'next/link';
import { useState } from 'react';
import { useParams } from 'next/navigation';
import { AdminShell, ae, Btn, Chip, Note, Section, Setting, TitleBlock } from '@/components/admin/ui';
import { REPORT_TABS, TILES, type Tile } from '@/data/admin-results';
import { MiniMedia, Status } from '../kit';
import { sx } from '@/lib/sx';

type FilterKey = 'stage' | 'frame' | 'type' | 'gallery' | 'guest';
const FILTERS: [FilterKey, string, string[]][] = [
  ['stage', 'Stage', ['All', '04 Capture', '05 AI']],
  ['frame', 'Frame', ['All', ...Array.from(new Set(TILES.map((t) => t.frame)))]],
  ['type', 'Type', ['All', 'Photo', 'GIF', 'AI', 'Video', 'Upload']],
  ['gallery', 'Live Gallery', ['Any', 'On screen', 'Waiting', 'Hidden']],
  ['guest', 'Guest', ['Any', ...Array.from(new Set(TILES.map((t) => t.guest)))]],
];
const FIELD: Record<FilterKey, (t: Tile) => string> = { stage: (t) => t.stage, frame: (t) => t.frame, type: (t) => t.type, gallery: (t) => t.gallery, guest: (t) => t.guest };

export default function MediaGallery() {
  const { slug } = useParams<{ slug: string }>();
  const [f, setF] = useState<Record<FilterKey, string>>({ stage: 'All', frame: 'All', type: 'All', gallery: 'Any', guest: 'Any' });
  const [sel, setSel] = useState(TILES[0].id);
  const [hidden, setHidden] = useState<Record<string, boolean>>({});
  const [msg, setMsg] = useState('');
  const shown = TILES.filter((t) => (Object.keys(f) as FilterKey[]).every((k) => f[k] === 'All' || f[k] === 'Any' || FIELD[k](t) === f[k]));
  const t = TILES.find((x) => x.id === sel) ?? TILES[0];
  const session = t.id.replace(/^(MA|AI|AV|UP)-/, 'CS-').replace(/-[^-]+$/, '-1');
  const gallery = hidden[t.id] ? 'Hidden' : t.gallery;

  return (
    <AdminShell crumbs={[['Reports', ae('/reports', slug)], 'Media gallery']} current="Reports" subtabs={REPORT_TABS(slug)} currentTab={ae('/reports/media', slug)}
      aside={<>
        <section aria-label="Selected media" style={sx('background: #FFFFFF; border: 1px solid #231F20; border-radius: 24px; display: flex; flex-direction: column; overflow: hidden')}>
          <div style={sx('padding: 14px; display: flex; gap: 12px; align-items: flex-start')}>
            <span style={{ width: 110, flex: 'none' }}><MiniMedia t={t} label={t.type} /></span>
            <div style={sx('display: flex; flex-direction: column; gap: 4px; min-width: 0')}>
              <b style={{ fontSize: 13, fontVariantNumeric: 'tabular-nums', wordBreak: 'break-all' }}>{t.id}</b>
              <span style={{ fontSize: 12, color: '#5A5654' }}>{t.type === 'Video' ? '1080 × 1920 · MP4 · 6 s · 3.2 MB' : t.type === 'GIF' ? '1080 × 1440 · GIF · 2.8 MB' : '4000 × 5333 · JPEG · 4.1 MB'} · 14:15:41</span>
              <span style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}><Chip kind="ok">Ready</Chip><Chip>{t.frame}{t.stage === '04 Capture' ? ' frame' : ''}</Chip>{t.id === TILES[0].id && <Chip kind="volt">Picked shot</Chip>}</span>
            </div>
          </div>
          <div style={sx('padding: 0 14px 14px; display: flex; flex-direction: column')}>
            <Setting label="Guest" sub={t.guest === 'Best' ? 'Member ID CAP-7K2M-Q9X4' : 'Member ID CAP-••••'}>
              {t.guest === 'Best' ? <Link href={ae('/participants/best', slug)} style={{ fontWeight: 600, color: '#231F20' }}>Best</Link> : <b>{t.guest}</b>}
            </Setting>
            <Setting label="Stage · booth" sub={`Session ${session}`}><Chip>{t.stage.slice(0, 2)} · {t.stage === '04 Capture' ? 'B-04' : 'phone'}</Chip></Setting>
            <Setting label={t.stage === '05 AI' ? 'AI world' : 'Frame'} sub={t.stage === '05 AI' ? 'Picked on the AI page' : 'Picked on the phone (suggested from the runner group)'}><Chip>{t.frame}</Chip></Setting>
            {t.stage === '04 Capture' && <Setting label="Used for" sub="05 AI source photo · Live Gallery photo"><Chip kind="blue">AI · Live Gallery</Chip></Setting>}
            <Setting label="Live Gallery" sub={gallery === '—' ? 'Not sent' : 'Display consent v1.0 · 14:24 · approved 14:28'}>{gallery === '—' ? <span style={{ color: '#77726F' }}>—</span> : <Status>{gallery}</Status>}</Setting>
            {t.type === 'Photo' && <Setting label="Printed" sub="1 copy · 14:16"><Chip kind="muted">1</Chip></Setting>}
            <Setting label="Deleted on" sub="Event retention (S2)"><Chip kind="ink">24 Jan 2027</Chip></Setting>
            <div style={sx('display: flex; gap: 8px; flex-wrap: wrap; padding-top: 10px')}>
              <Btn kind="primary" icon="up" onClick={() => setMsg(`Download of ${t.id} logged · Krit C. · ${new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`)}>Download (logged)</Btn>
              <Btn onClick={() => setMsg(`Sent again to ${t.guest}’s Captures booth tab.`)}>Resend to guest</Btn>
              <Btn onClick={() => setHidden((h) => ({ ...h, [t.id]: !h[t.id] }))}>{hidden[t.id] ? 'Show again' : 'Hide'}</Btn>
            </div>
            {msg && <div style={{ paddingTop: 8 }}><Note icon="check">{msg}</Note></div>}
          </div>
        </section>
        <Section title="Marketing reuse"><Note>Photos are not used in ads. Reuse needs a separate ask — marketing consent v2.1 covers messages and offers, not photos.</Note></Section>
      </>}>
      <TitleBlock title="Media gallery" sub={<><b style={{ color: '#231F20' }}>10,584</b> assets · 6,600 photos · 1,650 GIFs · 1,214 AI images · 1,120 AI videos · newest first</>} />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {FILTERS.map(([k, label, opts]) => {
          const on = f[k] !== 'All' && f[k] !== 'Any';
          return (
            <label key={k} style={{ height: 40, padding: '0 6px 0 12px', background: '#FFFFFF', border: `1px solid ${on ? '#231F20' : '#E4E1DA'}`, borderRadius: 999, display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
              <span style={{ color: '#5A5654' }}>{label}</span>
              <select value={f[k]} onChange={(e) => setF((x) => ({ ...x, [k]: e.target.value }))} style={{ border: 0, background: 'transparent', fontWeight: 600, fontSize: 13, color: '#231F20', cursor: 'pointer' }}>
                {opts.map((o) => <option key={o}>{o}</option>)}
              </select>
            </label>
          );
        })}
      </div>
      <div style={sx('display: grid; grid-template-columns: repeat(auto-fill, minmax(104px, 1fr)); gap: 10px')}>
        {shown.map((x) => (
          <button key={x.id} type="button" onClick={() => { setSel(x.id); setMsg(''); }} aria-pressed={x.id === sel} aria-label={`${x.type} · ${x.guest} · ${x.frame}`}
            style={{ all: 'unset', cursor: 'pointer', display: 'block', borderRadius: 14, outline: x.id === sel ? '3px solid #231F20' : 'none', outlineOffset: 2, opacity: hidden[x.id] ? 0.35 : 1 }}>
            <MiniMedia t={x} label={x.type} />
          </button>
        ))}
      </div>
      {shown.length === 0 && <Note>Nothing matches these filters.</Note>}
      <Note>Showing {shown.length} of 6,600 · thumbnails are blurred for roles without media access (S1). Downloads are logged.</Note>
    </AdminShell>
  );
}
