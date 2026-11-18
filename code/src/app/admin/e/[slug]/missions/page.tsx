'use client';
/**
 * Set up → Play missions (Krit, 18 Nov 2026): offline games at the event. Each mission has results with points; each result has a printed QR
 * (stuck on the merchandise). The guest plays, gets the QR of their result, scans it in the Mission tab and gets the points — once per mission.
 * Export: a PNG per result, or "Print all QR" (a print sheet). "New QR codes" makes the old prints stop working.
 */
import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { AdminShell, Btn, Chip, Note, Section, Stats, TitleBlock, Toggle } from '@/components/admin/ui';
import type { MissionInput } from '@/data/missions';
import { useDemo } from '@/lib/demo';
import { sx } from '@/lib/sx';

const INPUT = 'height: 40px; padding: 0 12px; border: 1px solid #E4E1DA; border-radius: 12px; background: #F5F4EF; font-size: 13px; min-width: 0; width: 100%; box-sizing: border-box';
const AREA = 'min-height: 64px; padding: 10px 12px; border: 1px solid #E4E1DA; border-radius: 12px; background: #F5F4EF; font-size: 13px; width: 100%; box-sizing: border-box; font-family: inherit; resize: vertical';
const LBL = 'display: flex; flex-direction: column; gap: 4px; font-size: 12px; color: #5A5654; min-width: 0';
const SMALL = 'min-height: 36px; min-width: 36px; padding: 0 10px; border: 1px solid #E4E1DA; border-radius: 10px; background: #FFFFFF; cursor: pointer; font-size: 13px; color: #231F20; text-decoration: none; display: inline-flex; align-items: center; gap: 6px';

type Res = MissionInput['results'][number] & { claims?: number; url?: string };
type Row = Omit<MissionInput, 'results'> & { results: Res[]; qrVersion?: number; players?: number };
type Data = { registered: number; pointsGiven: number; missions: Row[] };

const strip = (m: Row): MissionInput => ({ id: m.id, nameTh: m.nameTh, nameEn: m.nameEn, howTh: m.howTh, howEn: m.howEn, whereTh: m.whereTh, whereEn: m.whereEn, image: m.image, on: m.on,
  results: m.results.map((r) => ({ id: r.id, labelTh: r.labelTh, labelEn: r.labelEn, points: r.points })) });
const uid = (p: string) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
const blank = (): MissionInput => ({ id: uid('new'), nameTh: '', nameEn: '', howTh: '', howEn: '', whereTh: '', whereEn: '', image: '', on: true,
  results: [{ id: uid('newr'), labelTh: 'ชนะ', labelEn: 'Win', points: 30 }, { id: uid('newr'), labelTh: 'ร่วมสนุก', labelEn: 'Took part', points: 10 }] });

function UploadPic({ slug, onDone, onError }: { slug: string; onDone: (url: string) => void; onError: (m: string) => void }) {
  const [busy, setBusy] = useState(false);
  const pick = async (f: File | undefined) => {
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) { onError('Could not upload: too big (max 5 MB)'); return; }
    setBusy(true);
    const r = await fetch(`/api/admin/upload?event=${slug}&kind=mission`, { method: 'POST', body: f }).then((x) => x.json()).catch(() => ({ ok: false, error: 'network' }));
    setBusy(false);
    if (r.ok) onDone(r.url); else onError(`Could not upload: ${r.error}`);
  };
  return (
    <label style={sx('display: inline-flex; align-items: center; gap: 6px; height: 40px; padding: 0 14px; border: 1px solid #E4E1DA; border-radius: 999px; background: #FFFFFF; font-size: 13px; font-weight: 500; cursor: pointer')}>
      {busy ? 'Uploading…' : 'Upload picture'}
      <input type="file" accept="image/png,image/jpeg,image/webp" aria-label="Upload mission picture" onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ''; }} style={{ display: 'none' }} />
    </label>
  );
}

export default function PlayMissions() {
  const { slug } = useParams<{ slug: string }>();
  const { act } = useDemo();
  const [data, setData] = useState<Data | null>(null);
  const [list, setList] = useState<MissionInput[]>([]);
  const [open, setOpen] = useState<string | null>(null);
  const [msg, setMsg] = useState('');

  const load = useCallback(() => fetch(`/api/admin/missions?event=${slug}`).then((r) => r.json()).then((r: Data & { ok: boolean; error?: string }) => {
    if (!r.ok) { setMsg(`Could not load: ${r.error}`); return; }
    setData(r); setList(r.missions.map(strip));
  }).catch(() => {}), [slug]);
  useEffect(() => { void load(); }, [load]);

  const savedJson = JSON.stringify((data?.missions ?? []).map(strip));
  const changed = JSON.stringify(list) !== savedJson;
  const saved = (id: string) => data?.missions.find((m) => m.id === id);
  const set = (id: string, patch: Partial<MissionInput>) => setList((l) => l.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const setRes = (id: string, k: number, patch: Partial<MissionInput['results'][number]>) => setList((l) => l.map((x) => (x.id === id ? { ...x, results: x.results.map((r, j) => (j === k ? { ...r, ...patch } : r)) } : x)));
  const move = (i: number, d: number) => setList((l) => { const n = [...l]; const j = i + d; if (j < 0 || j >= n.length) return l; [n[i], n[j]] = [n[j], n[i]]; return n; });

  const problem = list.find((m) => !m.nameTh.trim()) ? 'Every mission needs a Thai name'
    : list.find((m) => !m.results.length) ? 'Every mission needs at least one result'
    : list.find((m) => m.results.some((r) => !r.labelTh.trim())) ? 'Every result needs a Thai name'
    : list.find((m) => m.results.some((r) => !Number.isInteger(r.points) || r.points < 0)) ? 'Points must be whole numbers, 0 or more' : '';
  const save = async () => {
    const r = await act({ type: 'admin.missions.save', slug, missions: list });
    setMsg(r.ok ? 'Saved — guests see it right away' : `Could not save: ${r.error}`);
    if (r.ok) await load();
  };
  const resetQr = async (m: MissionInput) => {
    if (!window.confirm(`Make new QR codes for “${m.nameTh}”? The QR codes you printed for it stop working — print the new ones.`)) return;
    const r = await act({ type: 'admin.missions.resetQr', slug, id: m.id });
    setMsg(r.ok ? `New QR codes for ${m.nameTh} — print them again` : `Could not reset: ${r.error}`);
    if (r.ok) await load();
  };
  const totalPlayers = (data?.missions ?? []).reduce((a, m) => a + (m.players ?? 0), 0);

  return (
    <AdminShell crumbs={['Play missions']}
      right={<><Btn href={`/admin/e/${slug}/missions/print`} icon="print">Print all QR</Btn><Btn href={`/e/${slug}/missions`} icon="eye">Preview as guest</Btn>{msg && <span role="status" style={{ fontSize: 13, color: msg.startsWith('Could') ? '#9B3B2F' : '#2F6B4F', alignSelf: 'center' }}>{msg}</span>}</>}
      aside={<Stats title="Play missions" sub="Results scanned by guests" rows={[
        ['Missions on', String(list.filter((m) => m.on).length)],
        ['Results scanned', String(totalPlayers)],
        ['Points given', String(data?.pointsGiven ?? 0)],
        ['Guests with a pass', String(data?.registered ?? 0)],
      ]} />}>
      <TitleBlock title="Play missions"
        sub={<>Offline games at the event. Guests see them in the <b>Mission</b> tab with how to play and the points for each result. After playing, staff hand over the printed QR of the result (on the merchandise); the guest scans it and gets the points. <b>One result per guest per mission</b> — the first scan counts.</>} />

      <Section title="Missions" sub="In the order guests see them. Open one to edit it, download its QR codes or make new ones." num={1}>
        {list.length === 0 && <Note>No missions yet — add one below.</Note>}
        {list.map((m, i) => {
          const sv = saved(m.id);
          const isOpen = open === m.id;
          return (
            <div key={m.id} style={sx(`display: flex; flex-direction: column; gap: 12px; padding: 12px 14px; border-radius: 16px; border: ${isOpen ? '2px solid #231F20' : '1px solid #E4E1DA'}`)}>
              <div style={sx('display: flex; gap: 10px; align-items: center; flex-wrap: wrap')}>
                {m.image ? <img src={m.image} alt="" width={40} height={40} style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 10 }} /> : <span style={sx('width: 40px; height: 40px; border-radius: 10px; background: #EFF8C6; display: inline-flex; align-items: center; justify-content: center; font-weight: 700')}>{i + 1}</span>}
                <button type="button" onClick={() => setOpen(isOpen ? null : m.id)} aria-expanded={isOpen} style={sx('all: unset; cursor: pointer; flex: 1; min-width: 160px; display: flex; flex-direction: column; gap: 4px')}>
                  <b style={sx('font-size: 15px; font-weight: 600')}>{m.nameTh || 'New mission'}</b>
                  <span style={sx('font-size: 12px; color: #5A5654')}>{m.results.map((r) => `${r.labelEn || r.labelTh} +${r.points}`).join(' · ')}{sv ? ` · ${sv.players ?? 0} scanned` : ' · not saved yet'}</span>
                </button>
                <Chip kind={m.on ? 'volt' : 'muted'}>{m.on ? 'On' : 'Off'}</Chip>
                <Toggle on={m.on} onChange={(v) => set(m.id, { on: v })} label={`Show ${m.nameTh || 'mission'} to guests`} />
                <button type="button" onClick={() => move(i, -1)} aria-label={`Move ${m.nameTh || 'mission'} up`} style={sx(SMALL)}>↑</button>
                <button type="button" onClick={() => move(i, 1)} aria-label={`Move ${m.nameTh || 'mission'} down`} style={sx(SMALL)}>↓</button>
              </div>
              {isOpen && (
                <>
                  <div style={sx('display: grid; grid-template-columns: 1fr 1fr; gap: 10px')}>
                    <label style={sx(LBL)}>Name (Thai)<input value={m.nameTh} maxLength={60} onChange={(e) => set(m.id, { nameTh: e.target.value })} style={sx(INPUT)} /></label>
                    <label style={sx(LBL)}>Name (English)<input value={m.nameEn} maxLength={60} onChange={(e) => set(m.id, { nameEn: e.target.value })} style={sx(INPUT)} /></label>
                    <label style={sx(LBL)}>How to play (Thai)<textarea value={m.howTh} maxLength={300} onChange={(e) => set(m.id, { howTh: e.target.value })} style={sx(AREA)} /></label>
                    <label style={sx(LBL)}>How to play (English)<textarea value={m.howEn} maxLength={300} onChange={(e) => set(m.id, { howEn: e.target.value })} style={sx(AREA)} /></label>
                    <label style={sx(LBL)}>Where (Thai)<input value={m.whereTh} maxLength={80} onChange={(e) => set(m.id, { whereTh: e.target.value })} placeholder="โซน A · ข้างเวที" style={sx(INPUT)} /></label>
                    <label style={sx(LBL)}>Where (English)<input value={m.whereEn} maxLength={80} onChange={(e) => set(m.id, { whereEn: e.target.value })} placeholder="Zone A · next to the stage" style={sx(INPUT)} /></label>
                  </div>
                  <div style={sx('display: flex; gap: 8px; align-items: center; flex-wrap: wrap')}>
                    <span style={sx('font-size: 12px; color: #5A5654')}>Picture</span>
                    {m.image && <img src={m.image} alt="" width={40} height={40} style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 10 }} />}
                    <UploadPic slug={slug} onDone={(url) => { set(m.id, { image: url }); setMsg('Picture uploaded — press Save missions'); }} onError={setMsg} />
                    {m.image && <button type="button" onClick={() => set(m.id, { image: '' })} style={sx(SMALL)}>Remove</button>}
                  </div>

                  <div style={sx('display: flex; flex-direction: column; gap: 8px; border-top: 1px solid #E4E1DA; padding-top: 10px')}>
                    <b style={sx('font-size: 14px; font-weight: 600')}>Results and points <span style={{ fontWeight: 400, color: '#77726F', fontSize: 12 }}>· each result has its own QR</span></b>
                    {m.results.map((r, k) => {
                      const sr = sv?.results.find((x) => x.id === r.id);
                      const unchanged = sr && sv && JSON.stringify(strip(sv)) === JSON.stringify(m);
                      return (
                        <div key={r.id} style={sx('display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) 90px auto; gap: 8px; align-items: end')}>
                          <label style={sx(LBL)}>Result (Thai)<input value={r.labelTh} maxLength={40} onChange={(e) => setRes(m.id, k, { labelTh: e.target.value })} style={sx(INPUT)} /></label>
                          <label style={sx(LBL)}>Result (English)<input value={r.labelEn} maxLength={40} onChange={(e) => setRes(m.id, k, { labelEn: e.target.value })} style={sx(INPUT)} /></label>
                          <label style={sx(LBL)}>Points<input type="number" min={0} step={1} value={r.points} onChange={(e) => setRes(m.id, k, { points: Math.max(0, Math.round(Number(e.target.value) || 0)) })} style={sx(INPUT)} /></label>
                          <span style={sx('display: flex; gap: 6px; align-items: center; min-height: 40px')}>
                            {unchanged && sr ? <a href={`/api/admin/missions/qr?event=${slug}&mission=${m.id}&result=${r.id}`} style={sx(SMALL)} aria-label={`Download QR for ${r.labelEn || r.labelTh}`}>QR ↓</a> : <span style={sx('font-size: 12px; color: #77726F')}>save for QR</span>}
                            <span style={sx('font-size: 12px; color: #5A5654; white-space: nowrap')}>{sr?.claims ?? 0} got it</span>
                            <button type="button" disabled={(sr?.claims ?? 0) > 0} title={(sr?.claims ?? 0) > 0 ? 'Guests already have this result' : 'Remove'} aria-label={`Remove result ${r.labelTh}`}
                              onClick={() => set(m.id, { results: m.results.filter((_, j) => j !== k) })} style={sx(`${SMALL}; color: #9B3B2F; opacity: ${(sr?.claims ?? 0) > 0 ? 0.4 : 1}`)}>✕</button>
                          </span>
                        </div>
                      );
                    })}
                    {m.results.length < 8 && <div><Btn icon="plus" onClick={() => set(m.id, { results: [...m.results, { id: uid('newr'), labelTh: '', labelEn: '', points: 10 }] })}>Add result</Btn></div>}
                  </div>

                  <div style={sx('display: flex; gap: 8px; flex-wrap: wrap; align-items: center; border-top: 1px solid #E4E1DA; padding-top: 10px')}>
                    {sv && <span style={sx('font-size: 12px; color: #5A5654')}>QR set {sv.qrVersion}</span>}
                    {sv && <button type="button" onClick={() => resetQr(m)} style={sx(SMALL)}>New QR codes…</button>}
                    <span style={{ flex: 1 }} />
                    <button type="button" disabled={(sv?.players ?? 0) > 0} title={(sv?.players ?? 0) > 0 ? 'Guests already have results — switch it off instead' : ''}
                      onClick={() => { setList((l) => l.filter((x) => x.id !== m.id)); setOpen(null); }} style={sx(`${SMALL}; color: #9B3B2F; opacity: ${(sv?.players ?? 0) > 0 ? 0.4 : 1}`)}>Remove mission</button>
                  </div>
                </>
              )}
            </div>
          );
        })}
        <div><Btn icon="plus" onClick={() => { const b = blank(); setList((l) => [...l, b]); setOpen(b.id); }}>New mission</Btn></div>
      </Section>

      {problem && <Note icon="warn">{problem}</Note>}
      <div style={sx('display: flex; gap: 8px')}>
        <button type="button" onClick={save} disabled={!changed || !!problem}
          style={sx(`height: 42px; padding: 0 20px; border-radius: 999px; border: 0; font-size: 14px; font-weight: 600; cursor: ${changed && !problem ? 'pointer' : 'not-allowed'}; background: ${changed && !problem ? '#231F20' : '#E4E1DA'}; color: ${changed && !problem ? '#FFFFFF' : '#77726F'}`)}>Save missions</button>
        {changed && <Btn onClick={() => { setList(JSON.parse(savedJson)); setMsg(''); }}>Undo changes</Btn>}
      </div>
      <Note>The QR codes carry no personal data and cannot be made up. Anyone holding a printed QR can scan it, so hand it over after the game. A guest gets one result per mission; points come in once.</Note>
    </AdminShell>
  );
}
