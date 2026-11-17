'use client';
/**
 * Set up → Promotions (Krit, 17 Nov 2026; design: archived M1 board): the brand's offers guests see under "สำหรับคุณ" in the Profile tab.
 * Only guests with marketing consent; each sees at most 1 featured + 2 cards that fit their registration answers; list order = priority.
 * First version: the event team publishes directly (no approval step). Rules: src/data/promotions.ts.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import { AdminShell, Btn, Chip, Note, PhonePreview, Section, Stats, TitleBlock } from '@/components/admin/ui';
import { PromoCards } from '@/components/PromoCards';
import type { FormQuestion, Answers } from '@/data/form';
import { dayEnd, dayStart, matches, pickFor, shownStatus, STATUS_WORD, validPromoUrl, type PromoInput, type PromoShownStatus } from '@/data/promotions';
import { useDemo } from '@/lib/demo';
import { sx } from '@/lib/sx';

const INPUT = 'height: 40px; padding: 0 12px; border: 1px solid #E4E1DA; border-radius: 12px; background: #F5F4EF; font-size: 13px; min-width: 0; width: 100%; box-sizing: border-box';
const LBL = 'display: flex; flex-direction: column; gap: 4px; font-size: 12px; color: #5A5654; min-width: 0';
const SMALL_BTN = 'min-height: 36px; min-width: 36px; padding: 0 10px; border: 1px solid #E4E1DA; border-radius: 10px; background: #FFFFFF; cursor: pointer; font-size: 13px';
const STATUS_CHIP: Record<PromoShownStatus, 'volt' | 'line' | 'muted' | 'ok' | 'warn'> = { live: 'volt', scheduled: 'line', paused: 'muted', draft: 'muted', ended: 'muted' };

type Row = PromoInput & { shown: PromoShownStatus; views: number; taps: number; viewers: number; tappers: number };
type Data = { promos: Row[]; questions: FormQuestion[]; pool: Answers[]; registered: number; consenting: number; mktVersion: string };

const blank = (): PromoInput => ({ id: `new-${Date.now().toString(36)}`, titleTh: '', titleEn: '', lineTh: '', lineEn: '', labelTh: '', labelEn: '', image: '', url: 'https://', placement: 'card', audience: {}, status: 'draft', start: '', end: '' });
const strip = (p: PromoInput): PromoInput => ({ id: p.id, titleTh: p.titleTh, titleEn: p.titleEn, lineTh: p.lineTh, lineEn: p.lineEn, labelTh: p.labelTh, labelEn: p.labelEn, image: p.image, url: p.url, placement: p.placement, audience: p.audience, status: p.status, start: p.start, end: p.end });
const statusOf = (p: PromoInput) => shownStatus({ status: p.status, startAt: dayStart(p.start), endAt: dayEnd(p.end) });

function UploadPic({ slug, onDone, onError }: { slug: string; onDone: (url: string) => void; onError: (m: string) => void }) {
  const [busy, setBusy] = useState(false);
  const pick = async (f: File | undefined) => {
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) { onError('Could not upload: too big (max 5 MB)'); return; }
    setBusy(true);
    const r = await fetch(`/api/admin/upload?event=${slug}&kind=promo`, { method: 'POST', body: f }).then((x) => x.json()).catch(() => ({ ok: false, error: 'network' }));
    setBusy(false);
    if (r.ok) onDone(r.url); else onError(`Could not upload: ${r.error}`);
  };
  return (
    <label style={sx('display: inline-flex; align-items: center; gap: 6px; height: 40px; padding: 0 14px; border: 1px solid #E4E1DA; border-radius: 999px; background: #FFFFFF; font-size: 13px; font-weight: 500; cursor: pointer')}>
      {busy ? 'Uploading…' : 'Upload picture'}
      <input type="file" accept="image/png,image/jpeg,image/webp" aria-label="Upload promotion picture" onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ''; }} style={{ display: 'none' }} />
    </label>
  );
}

export default function Promotions() {
  const { slug } = useParams<{ slug: string }>();
  const { demo, act } = useDemo();
  const brand = demo.events.find((e) => e.slug === slug)?.brand ?? 'the brand';
  const [data, setData] = useState<Data | null>(null);
  const [list, setList] = useState<PromoInput[]>([]);
  const [sel, setSel] = useState<string | null>(null);
  const [msg, setMsg] = useState('');

  const load = useCallback(() => fetch(`/api/admin/promotions?event=${slug}`).then((r) => r.json()).then((r: Data & { ok: boolean }) => {
    if (!r.ok) return;
    setData(r); setList(r.promos.map(strip));
    setSel((s) => (s && r.promos.some((p) => p.id === s) ? s : r.promos[0]?.id ?? null));
  }).catch(() => {}), [slug]);
  useEffect(() => { void load(); }, [load]);

  const savedJson = JSON.stringify((data?.promos ?? []).map(strip));
  const changed = JSON.stringify(list) !== savedJson;
  const stats = useMemo(() => Object.fromEntries((data?.promos ?? []).map((p) => [p.id, p])), [data]);
  const cur = list.find((p) => p.id === sel) ?? null;
  const set = (id: string, patch: Partial<PromoInput>) => setList((l) => l.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const move = (i: number, d: number) => setList((l) => { const n = [...l]; const j = i + d; if (j < 0 || j >= n.length) return l; [n[i], n[j]] = [n[j], n[i]]; return n; });
  const qs = data?.questions ?? [];
  const pool = data?.pool ?? [];
  const matchCount = (p: PromoInput) => pool.filter((a) => matches(p.audience, a)).length;
  const who = (p: PromoInput) => {
    const bits = Object.entries(p.audience).filter(([, k]) => k.length).map(([qid, keys]) => { const q = qs.find((x) => x.id === qid); return keys.map((k) => q?.options.find((o) => o.key === k)?.en ?? k).join(' / '); });
    return bits.length ? bits : ['Everyone'];
  };
  const toggleAnswer = (p: PromoInput, qid: string, key: string) => {
    const now = p.audience[qid] ?? [];
    const next = now.includes(key) ? now.filter((k) => k !== key) : [...now, key];
    const audience = { ...p.audience, [qid]: next };
    if (!next.length) delete audience[qid];
    set(p.id, { audience });
  };

  const problem = list.find((p) => !p.titleTh.trim()) ? 'Every promotion needs a Thai title'
    : list.find((p) => !validPromoUrl(p.url)) ? `The link must start with https:// (${list.find((p) => !validPromoUrl(p.url))?.titleTh || 'new promotion'})`
    : list.find((p) => p.start && p.end && p.end < p.start) ? 'An end date is before its start date' : '';
  const save = async () => {
    const r = await act({ type: 'admin.promos.save', slug, promos: list });
    setMsg(r.ok ? 'Saved — guests see it right away' : `Could not save: ${r.error}`);
    if (r.ok) await load();
  };

  // preview: what a guest who fits the selected promotion would see now (the selected one shown even while it is a draft)
  const sample: Answers = cur ? Object.fromEntries(Object.entries(cur.audience).map(([q, k]) => [q, k[0]])) : {};
  const previewList = list.map((p) => ({ ...p, status: p.id === cur?.id ? 'live' : p.status, startAt: p.id === cur?.id ? null : dayStart(p.start), endAt: p.id === cur?.id ? null : dayEnd(p.end) }));
  const preview = pickFor(previewList, sample).map((p) => ({ id: p.id, placement: p.placement, title: p.titleTh || 'ชื่อโปรโมชั่น', line: p.lineTh, label: p.labelTh, image: p.image, url: p.url }));
  const liveNow = list.filter((p) => statusOf(p) === 'live').length;
  const tot = (k: 'views' | 'taps') => (data?.promos ?? []).reduce((a, p) => a + p[k], 0);

  return (
    <AdminShell crumbs={['Promotions']}
      right={<><Btn href={`/e/${slug}/profile`} icon="eye">Preview as guest</Btn>{msg && <span role="status" style={{ fontSize: 13, color: msg.startsWith('Could') ? '#9B3B2F' : '#2F6B4F', alignSelf: 'center' }}>{msg}</span>}</>}
      aside={<>
        <Stats title="Promotions" sub={`Only guests who agreed to news from ${brand} (marketing consent ${data?.mktVersion ?? ''})`} rows={[
          ['Can see promotions', `${data?.consenting ?? 0} of ${data?.registered ?? 0} guests`, data?.registered ? Math.round(((data?.consenting ?? 0) / data.registered) * 100) : 0],
          ['Live now', String(liveNow)],
          ['Views', String(tot('views'))],
          ['Taps', `${tot('taps')}${tot('views') ? ` · ${Math.round((tot('taps') / tot('views')) * 100)}%` : ''}`],
        ]} />
        <PhonePreview label={cur ? `Guest preview · fits “${cur.titleTh || 'new'}”` : 'Guest preview'} href={`/e/${slug}/profile`}>
          <span style={sx('display: flex; justify-content: space-between; font-size: 14px; font-weight: 600')}>สำหรับคุณ</span>
          {preview.length ? <PromoCards items={preview} from={`จาก ${brand}`} preview /> : <Note>No promotion fits this guest yet.</Note>}
        </PhonePreview>
      </>}>
      <TitleBlock title="Promotions"
        sub={<>Offers guests see under <b>สำหรับคุณ</b> in the event’s Profile tab — only guests who agreed to news from {brand}; withdrawing consent hides them at once. No points. Each guest sees at most <b>1 featured</b> and <b>2 cards</b> that fit their registration answers; when more fit, the higher one in this list wins.</>} />

      <Section title="Promotions guests can see" sub="In priority order. Pick one to edit it." num={1}>
        {list.length === 0 && <Note>No promotions yet — add one below.</Note>}
        {list.map((p, i) => {
          const st = statusOf(p); const s = stats[p.id];
          const on = p.id === sel;
          return (
            <div key={p.id} style={sx(`display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 10px; align-items: center; padding: 10px 12px; border-radius: 16px; border: ${on ? '2px solid #231F20' : '1px solid #E4E1DA'}`)}>
              <button type="button" onClick={() => setSel(p.id)} aria-pressed={on} style={sx('all: unset; cursor: pointer; display: flex; flex-direction: column; gap: 6px; min-width: 0')}>
                <span style={sx('display: flex; gap: 8px; align-items: center; flex-wrap: wrap')}>
                  <b style={sx('font-size: 14px; font-weight: 600')}>{p.titleTh || 'New promotion'}</b>
                  <Chip kind="muted">{p.placement === 'featured' ? 'Featured' : 'Card'}</Chip>
                  <Chip kind={STATUS_CHIP[st]}>{STATUS_WORD[st]}</Chip>
                </span>
                <span style={sx('display: flex; gap: 6px; flex-wrap: wrap; font-size: 12px; color: #5A5654')}>
                  {who(p).map((w) => <Chip key={w} kind="line">{w}</Chip>)}
                  <span>{matchCount(p) === 1 ? '1 guest fits' : `${matchCount(p)} guests fit`} · {s ? `${s.views} view${s.views === 1 ? '' : 's'} · ${s.taps} tap${s.taps === 1 ? '' : 's'}` : 'not saved yet'}</span>
                </span>
              </button>
              <span style={sx('display: flex; gap: 6px')}>
                <button type="button" onClick={() => move(i, -1)} aria-label={`Move ${p.titleTh || 'promotion'} up`} style={sx(SMALL_BTN)}>↑</button>
                <button type="button" onClick={() => move(i, 1)} aria-label={`Move ${p.titleTh || 'promotion'} down`} style={sx(SMALL_BTN)}>↓</button>
              </span>
            </div>
          );
        })}
        <div style={sx('display: flex; gap: 8px; flex-wrap: wrap')}>
          <Btn icon="plus" onClick={() => { const b = blank(); setList((l) => [...l, b]); setSel(b.id); }}>New promotion</Btn>
        </div>
      </Section>

      {cur && (
        <Section title={`Edit · ${cur.titleTh || 'new promotion'}`} sub="Changes reach guests when you press Save promotions." num={2}>
          <div style={sx('display: grid; grid-template-columns: 1fr 1fr; gap: 10px')}>
            <label style={sx(LBL)}>Title (Thai)<input value={cur.titleTh} maxLength={60} onChange={(e) => set(cur.id, { titleTh: e.target.value })} style={sx(INPUT)} /></label>
            <label style={sx(LBL)}>Title (English)<input value={cur.titleEn} maxLength={60} onChange={(e) => set(cur.id, { titleEn: e.target.value })} style={sx(INPUT)} /></label>
            <label style={sx(LBL)}>Line (Thai)<input value={cur.lineTh} maxLength={120} onChange={(e) => set(cur.id, { lineTh: e.target.value })} style={sx(INPUT)} /></label>
            <label style={sx(LBL)}>Line (English)<input value={cur.lineEn} maxLength={120} onChange={(e) => set(cur.id, { lineEn: e.target.value })} style={sx(INPUT)} /></label>
            <label style={sx(LBL)}>Small label (Thai)<input value={cur.labelTh} maxLength={40} onChange={(e) => set(cur.id, { labelTh: e.target.value })} style={sx(INPUT)} /></label>
            <label style={sx(LBL)}>Small label (English)<input value={cur.labelEn} maxLength={40} onChange={(e) => set(cur.id, { labelEn: e.target.value })} style={sx(INPUT)} /></label>
          </div>
          <label style={sx(LBL)}>Link — opens outside CAPTURES ID; campaign tags (utm) are added for you
            <input value={cur.url} onChange={(e) => set(cur.id, { url: e.target.value })} placeholder="https://" style={sx(`${INPUT}; font-family: Consolas, monospace`)} />
          </label>
          <div style={sx('display: flex; gap: 16px; flex-wrap: wrap; align-items: flex-end')}>
            <div style={sx(LBL)}>Placement
              <div role="radiogroup" aria-label="Placement" style={sx('display: inline-flex; border: 1px solid #E4E1DA; border-radius: 12px; overflow: hidden')}>
                {(['featured', 'card'] as const).map((k) => (
                  <button key={k} type="button" role="radio" aria-checked={cur.placement === k} onClick={() => set(cur.id, { placement: k })}
                    style={sx(`height: 40px; padding: 0 16px; border: 0; cursor: pointer; font-size: 13px; font-weight: 600; ${cur.placement === k ? 'background: #231F20; color: #FFFFFF' : 'background: #FFFFFF; color: #231F20'}`)}>{k === 'featured' ? 'Featured' : 'Card'}</button>
                ))}
              </div>
            </div>
            <div style={sx(LBL)}>Picture
              <div style={sx('display: flex; gap: 8px; align-items: center')}>
                {cur.image && <img src={cur.image} alt="" width={40} height={40} style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 10 }} />}
                <UploadPic slug={slug} onDone={(url) => { set(cur.id, { image: url }); setMsg('Picture uploaded — press Save promotions'); }} onError={setMsg} />
                {cur.image && <button type="button" onClick={() => set(cur.id, { image: '' })} style={sx(SMALL_BTN)}>Remove</button>}
              </div>
            </div>
          </div>

          <div style={sx('display: flex; flex-direction: column; gap: 8px; padding-top: 6px; border-top: 1px solid #E4E1DA')}>
            <b style={sx('font-size: 14px; font-weight: 600; padding-top: 8px')}>Who sees it</b>
            {qs.length === 0 && <Note>This event’s registration has no choice questions — the promotion goes to everyone with marketing consent.</Note>}
            {qs.map((q) => (
              <div key={q.id} style={sx('display: flex; flex-direction: column; gap: 6px')}>
                <span style={sx('font-size: 12px; color: #5A5654')}>{q.en || q.th} <span style={{ color: '#77726F' }}>(from Registration)</span></span>
                <div style={sx('display: flex; gap: 6px; flex-wrap: wrap')}>
                  {q.options.map((o) => {
                    const on = (cur.audience[q.id] ?? []).includes(o.key);
                    return (
                      <button key={o.key} type="button" aria-pressed={on} onClick={() => toggleAnswer(cur, q.id, o.key)}
                        style={sx(`min-height: 36px; padding: 0 14px; border-radius: 999px; cursor: pointer; font-size: 13px; font-weight: 600; ${on ? 'background: #231F20; color: #FFFFFF; border: 1px solid #231F20' : 'background: #FFFFFF; color: #231F20; border: 1px solid #E4E1DA'}`)}>{o.en || o.th}</button>
                    );
                  })}
                </div>
              </div>
            ))}
            <div style={sx('display: flex; justify-content: space-between; align-items: baseline; gap: 8px; flex-wrap: wrap')}>
              <span style={sx('font-size: 12px; color: #5A5654')}>Nothing picked in a row = everyone in that row.</span>
              <span style={sx('font-size: 13px')}><b style={sx('font-size: 22px; font-weight: 600')}>{matchCount(cur)}</b> {matchCount(cur) === 1 ? 'guest with consent fits' : 'guests with consent fit'}</span>
            </div>
          </div>

          <div style={sx('display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; padding-top: 6px; border-top: 1px solid #E4E1DA')}>
            <label style={sx(`${LBL}; padding-top: 8px`)}>Status
              <select value={cur.status} onChange={(e) => set(cur.id, { status: e.target.value as PromoInput['status'] })} style={sx(INPUT)}>
                <option value="draft">Draft — not shown</option><option value="live">Live</option><option value="paused">Paused</option>
              </select>
            </label>
            <label style={sx(`${LBL}; padding-top: 8px`)}>Starts (optional)<input type="date" value={cur.start} onChange={(e) => set(cur.id, { start: e.target.value })} style={sx(INPUT)} /></label>
            <label style={sx(`${LBL}; padding-top: 8px`)}>Ends (optional)<input type="date" value={cur.end} onChange={(e) => set(cur.id, { end: e.target.value })} style={sx(INPUT)} /></label>
          </div>
          <Note>Shown as <b>{STATUS_WORD[statusOf(cur)]}</b>{statusOf(cur) === 'scheduled' ? ' — goes live on its start date' : statusOf(cur) === 'ended' ? ' — its end date has passed' : ''}. Dates are Bangkok time.</Note>
          <div>
            <button type="button" onClick={() => { setList((l) => l.filter((x) => x.id !== cur.id)); setSel(list.find((x) => x.id !== cur.id)?.id ?? null); }}
              style={sx('min-height: 36px; padding: 0 12px; border: 1px solid #E4E1DA; border-radius: 10px; background: #FFFFFF; color: #9B3B2F; cursor: pointer; font-size: 13px')}>Remove this promotion</button>
          </div>
        </Section>
      )}

      {problem && <Note icon="warn">{problem}</Note>}
      <div style={sx('display: flex; gap: 8px')}>
        <button type="button" onClick={save} disabled={!changed || !!problem}
          style={sx(`height: 42px; padding: 0 20px; border-radius: 999px; border: 0; font-size: 14px; font-weight: 600; cursor: ${changed && !problem ? 'pointer' : 'not-allowed'}; background: ${changed && !problem ? '#231F20' : '#E4E1DA'}; color: ${changed && !problem ? '#FFFFFF' : '#77726F'}`)}>Save promotions</button>
        {changed && <Btn onClick={() => { setList(JSON.parse(savedJson)); setMsg(''); }}>Undo changes</Btn>}
      </div>
      <Note>Removing a promotion also removes its view and tap counts. Views count at most once per guest every 30 minutes.</Note>
    </AdminShell>
  );
}
