'use client';
/** B6 — Live Gallery review from the database (GET /api/admin/gallery): approve / hide / restore guest photos (admin.gallery.set → Media.liveGallery, logged), filter, export the slideshow list. Design: design/project/B6-LiveGallery.dc.html */
import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { sx } from '@/lib/sx';
import { useDemo } from '@/lib/demo';
import { AdminShell, BORDER, Btn, Icon, INK, LINE, MUTED, TitleBlock } from '@/components/admin/ui';
import { boothTabs, useAe, type LgState } from '@/data/admin-journey';

type Filter = 'all' | LgState;
type Item = { id: string; name: string; time: string; kind: 'booth' | 'upload' | 'ai'; source: string; band?: string; photo: number; state: LgState; consentVersion: string; hiddenNote?: string };
const MEDIA = { booth: '#F2F8D9', upload: '#3D3D44', ai: '#2F3550' };
const TAG = { booth: ['Booth', '#FFFFFF', INK], upload: ['Upload', '#FFF1D6', '#9A5B00'], ai: ['AI', '#E3EAFF', '#1F4FD6'] } as const;
const STAFF = 'Krit C.'; // until team sign-in (A2) is on the database

export default function LiveGallery() {
  const a = useAe();
  const { slug } = useParams<{ slug: string }>();
  const { act } = useDemo();
  const [items, setItems] = useState<Item[] | null>(null);
  const [filter, setFilter] = useState<Filter>('all');
  const [exp, setExp] = useState<{ at: string; n: number; by: string } | null>(null);
  const [csv, setCsv] = useState(false);
  const [changes, setChanges] = useState(0); // approvals / hides since the last export (this browser)

  const load = useCallback(async () => {
    const r = await fetch(`/api/admin/gallery?event=${slug}`).then((x) => x.json()).catch(() => null);
    if (r?.ok) setItems(r.items);
  }, [slug]);
  useEffect(() => { load(); }, [load]);

  const list = items ?? [];
  const count = (v: LgState) => list.filter((x) => x.state === v).length;
  const n = { all: list.length, waiting: count('waiting'), approved: count('approved'), hidden: count('hidden'), withdrawn: count('withdrawn') };
  const total = n.approved;
  const set = async (id: string, v: 'approved' | 'hidden') => { await act({ type: 'admin.gallery.set', slug, mediaId: id, state: v, by: STAFF }); setChanges((c) => c + 1); await load(); };
  const approveAll = async () => { if (!n.waiting) return; await act({ type: 'admin.gallery.approveAll', slug, by: STAFF }); setChanges((c) => c + n.waiting); await load(); };
  const doExport = () => { setExp({ at: 'just now', n: total, by: STAFF }); setChanges(0); }; // the ZIP itself is made by the projector export (not built yet) — sample
  const dirty = changes > 0 || (!exp && n.approved > 0);
  const exported = !!exp && !dirty;

  const fbtn = (id: Filter, label: string, c: number) => {
    const on = filter === id;
    return (
      <button key={id} type="button" role="tab" aria-selected={on} onClick={() => setFilter(id)}
        style={sx(`height: 40px; padding: 0 14px; border-radius: 999px; font-weight: 600; font-size: 13px; display: inline-flex; align-items: center; gap: 8px; cursor: pointer; ${on ? `background: ${INK}; color: #FFFFFF; border: 1px solid ${INK}` : `background: #FFFFFF; color: ${INK}; border: 1px solid ${BORDER}`}`)}>
        {label}<span style={{ fontSize: 11, padding: '1px 6px', borderRadius: 6, background: on ? '#FFFFFF' : '#F5F4EF', color: INK, fontVariantNumeric: 'tabular-nums' }}>{c}</span>
      </button>
    );
  };
  const hideBtn = (id: string) => (
    <button type="button" onClick={() => set(id, 'hidden')} aria-label="Hide from the list" title="Hide from the list"
      style={sx(`width: 40px; height: 40px; border-radius: 999px; background: #FFFFFF; border: 1px solid ${BORDER}; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; flex: none; position: relative`)}>
      <Icon name="eye" size={16} /><span style={sx('position: absolute; width: 18px; height: 2px; background: #231F20; transform: rotate(-45deg)')} />
    </button>
  );

  return (
    <AdminShell crumbs={[['Booths & Media', a('/booths')], 'Live Gallery']} current="Booths & Media" subtabs={boothTabs(a)} currentTab={a('/booths/live-gallery')}
      right={<span style={sx('display: inline-flex; align-items: center; gap: 6px; color: #5A5654')}><Icon name="lock" size={13} />Approve, hide and export are logged · Event Admin, Organizer</span>}
      aside={
        <section aria-label="Slideshow list" style={sx('background: #FFFFFF; border-radius: 24px; display: flex; flex-direction: column; overflow: hidden')}>
          <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 4, borderBottom: `1px solid ${LINE}` }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: MUTED }}>Slideshow list</span>
            <div style={sx('display: flex; align-items: baseline; gap: 8px')}><span style={sx('font-size: 44px; line-height: 48px; font-weight: 500; letter-spacing: -0.02em; font-variant-numeric: tabular-nums')}>{total}</span><span style={{ fontSize: 14, color: MUTED }}>photos on the list</span></div>
            <span style={{ fontSize: 13, color: MUTED }}>{exp ? `Last export ${exp.at} · ${exp.n} photos · ${exp.by}` : 'Not exported yet'}</span>
          </div>
          <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 8, borderBottom: `1px solid ${LINE}` }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: MUTED }}>What the screen shows</span>
            <div style={sx('height: 140px; background: #231F20; border-radius: 14px; padding: 12px; display: flex; gap: 8px; align-items: center; justify-content: center; overflow: hidden')}>
              <span style={sx('width: 66px; height: 88px; background: #F2F8D9; opacity: .5; flex: none; border-radius: 6px')} />
              <span style={sx('width: 87px; height: 116px; background: #3D3D44; position: relative; flex: none; border-radius: 6px; overflow: hidden')}>
                <span style={sx('position: absolute; left: 0; right: 0; bottom: 0; padding: 2px 0; background: #DEFF4C; text-align: center; font-size: 9px; font-weight: 600; color: #231F20')}>{list.find((x) => x.state === 'approved')?.name ?? '—'}</span>
              </span>
              <span style={sx('width: 66px; height: 88px; background: #2F3550; opacity: .5; flex: none; border-radius: 6px')} />
            </div>
            <span style={{ fontSize: 12, color: MUTED }}>Sample only — the projector software draws the real slideshow.</span>
          </div>
          <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 0, borderBottom: `1px solid ${LINE}` }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: MUTED, paddingBottom: 6 }}>Export settings</span>
            {[['Name under photo', 'Nickname'], ['Seconds per photo', '8 s'], ['Order', 'Newest approved first'], ['AI photos', 'Included'], ['Format', 'ZIP · photos + order.csv']].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, padding: '8px 0', borderTop: `1px solid ${LINE}`, fontSize: 13 }}><span style={{ color: MUTED }}>{k}</span><b style={{ fontWeight: 600, textAlign: 'right' }}>{v}</b></div>
            ))}
          </div>
          <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 8, borderBottom: `1px solid ${LINE}` }}>
            <Btn kind="primary" icon={exported ? 'check' : 'download'} onClick={doExport} style={{ height: 44 }}>{exported ? 'Exported · ZIP ready' : 'Export for projector'}</Btn>
            <Btn icon={csv ? 'check' : undefined} onClick={() => setCsv(true)}>{csv ? 'order.csv downloaded' : 'Download order.csv only'}</Btn>
            <span style={{ fontSize: 12, color: MUTED, lineHeight: '17px' }}>Each export checks display consent again — withdrawn photos are left out and listed in removed.csv.</span>
          </div>
          <div style={sx('padding: 16px 20px; display: flex; flex-direction: column; gap: 8px; background: #F5F4EF; font-size: 12px; color: #5A5654; line-height: 17px')}>
            <b style={{ color: INK, fontWeight: 600 }}>Rules</b>
            <span>Only photos sent with display consent reach this page.</span>
            <span>Uploads from phones need a look before you approve them.</span>
            <span>A guest can withdraw at any time; the photo leaves the list at once and can’t be restored.</span>
            <span>Every approve, hide and export is written to the audit log.</span>
          </div>
        </section>
      }>
      <TitleBlock title="Live Gallery"
        sub={<>Guests send a photo with <b style={{ color: INK }}>display consent</b> (Captures booth tab). Approve it to add it to the slideshow list, hide it to take it off. The projector runs outside CAPTURES ID — export the list to it.</>}
        right={<Btn kind="primary" icon="check" onClick={approveAll} style={n.waiting ? undefined : { opacity: 0.45, cursor: 'default' }}>Approve all waiting</Btn>} />
      {dirty && (
        <div role="status" style={sx('display: flex; flex-wrap: wrap; align-items: center; gap: 12px; padding: 12px 14px; background: #F3E6D8; border-radius: 16px; color: #5C3A00; font-size: 13px')}>
          <span style={{ color: '#8A5A17', display: 'inline-flex' }}><Icon name="warn" size={18} /></span>
          <span style={{ flex: 1, minWidth: 220 }}><b>The projector is out of date.</b> {exp
            ? `${changes} change${changes === 1 ? '' : 's'} since the last export — export again so the projector shows the current list.`
            : `${n.approved} on the list and not exported yet${n.withdrawn ? ` · ${n.withdrawn} withdrawn by guests` : ''} — export so the projector shows the current list.`}</span>
          <Btn icon="download" onClick={doExport}>Export now</Btn>
        </div>
      )}
      <div style={sx('display: flex; flex-wrap: wrap; gap: 8px; align-items: center')}>
        <div role="tablist" aria-label="Filter by status" style={sx('display: flex; flex-wrap: wrap; gap: 8px')}>
          {fbtn('all', 'All', n.all)}{fbtn('waiting', 'Waiting', n.waiting)}{fbtn('approved', 'On the list', n.approved)}{fbtn('hidden', 'Hidden', n.hidden)}{fbtn('withdrawn', 'Withdrawn', n.withdrawn)}
        </div>
        <span style={{ marginLeft: 'auto', fontSize: 12, color: MUTED }}>Newest first · from the database</span>
      </div>
      {items === null && <span style={{ fontSize: 13, color: MUTED }}>Loading…</span>}
      {items !== null && list.filter((p) => filter === 'all' || p.state === filter).length === 0 && (
        <span style={{ fontSize: 13, color: MUTED }}>{list.length ? 'Nothing in this filter.' : 'No photos sent to the Live Gallery yet — guests pick a photo and tick display consent on their Captures booth tab (P6).'}</span>
      )}
      <div style={sx('display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 12px')}>
        {list.filter((p) => filter === 'all' || p.state === filter).map((p) => {
          const v = p.state;
          const dim = v === 'hidden' || v === 'withdrawn' ? 0.35 : 1;
          const [tag, tbg, tfg] = TAG[p.kind];
          return (
            <article key={p.id} aria-label={`Live Gallery photo, ${p.name}, ${p.time}`}
              style={{ display: 'flex', flexDirection: 'column', background: '#FFFFFF', border: `1px solid ${v === 'waiting' ? INK : LINE}`, borderRadius: 20, overflow: 'hidden', minWidth: 0 }}>
              <div style={{ position: 'relative', aspectRatio: '3 / 4', background: MEDIA[p.kind], opacity: dim }}>
                <span style={sx('position: absolute; left: 50%; top: 34%; transform: translateX(-50%); color: #8A8A94')}><Icon name="users" size={30} sw={1.6} /></span>
                {p.band && <span style={sx('position: absolute; left: 0; right: 0; bottom: 0; height: 22%; background: #DEFF4C; color: #231F20; display: flex; align-items: center; justify-content: center; font-size: 10px; font-weight: 600')}>{p.band}</span>}
                <span style={{ position: 'absolute', left: 8, top: 8, fontSize: 10, fontWeight: 600, background: tbg, color: tfg, padding: '2px 6px', borderRadius: 6 }}>{tag}{p.photo ? ` · ${p.photo}` : ''}</span>
              </div>
              <div style={sx('padding: 10px 12px 12px; display: flex; flex-direction: column; gap: 6px; font-size: 13px; flex: 1')}>
                <div style={sx('display: flex; justify-content: space-between; align-items: baseline; gap: 8px')}><b style={{ fontSize: 14, fontWeight: 600 }}>{p.name}</b><span style={{ fontSize: 12, color: MUTED, fontVariantNumeric: 'tabular-nums' }}>{p.time}</span></div>
                <span style={{ color: MUTED, fontSize: 12 }}>{p.source}</span>
                <span style={sx('display: inline-flex; align-items: center; gap: 6px; font-size: 12px; color: #2F6B4F')}><Icon name="check" size={13} sw={3} />Display consent {p.consentVersion}</span>
                <div style={sx('margin-top: auto; padding-top: 6px; display: flex; flex-direction: column; gap: 6px')}>
                  {v === 'waiting' && <>
                    {p.kind === 'upload' && <span style={sx('display: inline-flex; gap: 6px; font-size: 12px; color: #8A5A17; font-weight: 600')}><Icon name="warn" size={13} />Uploaded — check the content</span>}
                    <div style={sx('display: flex; gap: 6px; align-items: center')}>
                      <Btn kind="primary" icon="check" onClick={() => set(p.id, 'approved')} style={{ flex: 1, padding: '0 10px' }}>Approve</Btn>{hideBtn(p.id)}
                    </div>
                  </>}
                  {v === 'approved' && (
                    <div style={sx('display: flex; gap: 6px; align-items: center')}>
                      <span style={sx('flex: 1; height: 40px; border-radius: 12px; background: #F2F8D9; display: inline-flex; align-items: center; gap: 6px; padding: 0 10px; font-size: 12px; font-weight: 600')}><Icon name="screen" size={14} />On the list</span>{hideBtn(p.id)}
                    </div>
                  )}
                  {v === 'hidden' && <>
                    <span style={{ fontSize: 12, color: MUTED }}>{p.hiddenNote ?? 'Hidden'}</span>
                    <Btn icon="refresh" onClick={() => set(p.id, 'approved')}>Restore to list</Btn>
                  </>}
                  {v === 'withdrawn' && (
                    <span style={sx('display: flex; flex-direction: column; gap: 2px; padding: 8px 10px; background: #F3E6D8; color: #9B3B2F; border-radius: 12px; font-size: 12px; line-height: 16px')}>
                      <b style={{ fontWeight: 600 }}>Withdrawn by guest</b>{p.hiddenNote ?? 'Consent withdrawn · removed from the list, can’t be restored'}
                    </span>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
      <span style={{ fontSize: 12, color: MUTED }}>Only the nickname is shown to staff and on the screen. Full name and phone stay in the participant record.</span>
    </AdminShell>
  );
}
