'use client';
/** E4 — Event settings from the database (GET /api/admin/events?event=, saved with admin.event.save): status, basics, language & links, guest media, data, danger zone. Design: design/project/E4-EventSettings.dc.html */
import { useCallback, useEffect, useState } from 'react';
import { sx } from '@/lib/sx';
import { useDemo } from '@/lib/demo';
import type { EventPatch } from '@/lib/actions';
import type { EventDetail } from '@/server/admin';
import { AdminShell, Btn, Chip, Note, Section, Setting, TitleBlock, ToggleRow } from '@/components/admin/ui';
import { COVERS, LOOKS } from '@/data/admin-events';
import { Status, useSlug } from '@/app/admin/events/_kit';
import { eventPath } from '@/lib/event-link';

const STATUS_SUB: Record<string, string> = { draft: 'Nothing is public yet. Finish setup, then publish.', open: 'Registration is open; booths wait for the start time.', live: 'Registration and booths are open', ended: 'Booths stopped; guests keep their photos and profile page until the delete date' };

function Input({ label, value, onChange, mono }: { label: string; value: string; onChange: (v: string) => void; mono?: boolean }) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1, minWidth: 0 }}>
      <span style={{ fontSize: 12, color: '#5A5654' }}>{label}</span>
      <input type="text" value={value} onChange={(e) => onChange(e.target.value)}
        style={sx(`height: 42px; padding: 0 12px; border: 1px solid #E4E1DA; border-radius: 14px; background: #F5F4EF; font-size: 13px; min-width: 0${mono ? '; font-variant-numeric: tabular-nums' : ''}`)} />
    </label>
  );
}

/** Pick an image (PNG, JPEG or WebP, up to 5 MB) and store it; the look uses it after "Save look". */
function UploadButton({ slug, kind, label, onDone, onError }: { slug: string; kind: 'cover' | 'logo'; label: string; onDone: (url: string) => void; onError: (m: string) => void }) {
  const [busy, setBusy] = useState(false);
  const pick = async (f: File | undefined) => {
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) { onError('Could not upload: too big (max 5 MB)'); return; }
    setBusy(true);
    const r = await fetch(`/api/admin/upload?event=${slug}&kind=${kind}`, { method: 'POST', body: f }).then((x) => x.json()).catch(() => ({ ok: false, error: 'network' }));
    setBusy(false);
    if (r.ok) onDone(r.url); else onError(`Could not upload: ${r.error}`);
  };
  return (
    <label style={sx('display: inline-flex; align-items: center; gap: 6px; height: 42px; padding: 0 14px; border: 1px solid #E4E1DA; border-radius: 999px; background: #FFFFFF; font-size: 13px; font-weight: 500; cursor: pointer')}>
      {busy ? 'Uploading…' : label}
      <input type="file" accept="image/png,image/jpeg,image/webp" aria-label={label} onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ''; }} style={{ display: 'none' }} />
    </label>
  );
}

export default function EventSettings() {
  const slug = useSlug();
  const { act } = useDemo();
  const [ev, setEv] = useState<EventDetail | null>(null);
  const [draft, setDraft] = useState<EventPatch>({});
  const [msg, setMsg] = useState('');
  const [purge, setPurge] = useState<string | null>(null); // the typed event name, while the danger box is open
  const [look, setLook] = useState<Record<string, string> | null>(null); // look being edited (null = as saved)
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    const r = await fetch(`/api/admin/events?event=${slug}`).then((x) => x.json()).catch(() => null);
    if (r?.ok) setEv(r);
  }, [slug]);
  useEffect(() => { load(); }, [load]);

  const save = async (patch: EventPatch, what: string) => {
    const r = await act({ type: 'admin.event.save', slug, patch });
    setMsg(r.ok ? `${what} saved` : `Could not save: ${r.error}`);
    if (r.ok) { setDraft({}); await load(); }
  };
  const field = <K extends keyof EventPatch>(k: K) => (draft[k] ?? ev?.[k as keyof EventDetail] ?? '') as string;
  const set = (k: keyof EventPatch) => (v: string) => { setMsg(''); setDraft((d) => ({ ...d, [k]: v })); };
  const dirty = Object.keys(draft).length > 0;

  if (!ev) return <AdminShell crumbs={['Event settings & theme']}><Note>Loading…</Note></AdminShell>;
  const ended = ev.status === 'ended';

  return (
    <AdminShell crumbs={['Event settings & theme']}
      aside={<Section title="Change log" sub="This event · from the audit log">
        {ev.log.length ? ev.log.map((l, i) => <Setting key={i} label={l.time} sub={l.what}><Chip kind="muted">{l.who}</Chip></Setting>) : <Note>No changes logged yet. Saving settings, point rules or a Live Gallery review writes a line here.</Note>}
      </Section>}>
      <TitleBlock title="Event settings & theme" sub={ev.name} right={msg ? <span style={{ fontSize: 13, color: msg.startsWith('Could') ? '#9B3B2F' : '#2F6B4F', alignSelf: 'center' }}>{msg}</span> : undefined} />
      <Section title="Status" num={1}>
        <Setting label={ev.statusWord} sub={STATUS_SUB[ev.status] ?? ''}><Status text={ev.statusWord} /></Setting>
        <div style={sx('display: flex; flex-wrap: wrap; gap: 8px')}>
          {ev.status === 'draft' && <Btn kind="primary" onClick={() => save({ status: 'open' }, 'Status')}>Publish — open registration</Btn>}
          {ev.status === 'open' && <Btn kind="primary" onClick={() => save({ status: 'live' }, 'Status')}>Go live</Btn>}
          {ev.status === 'live' && <Btn onClick={() => save({ status: 'ended' }, 'Status')}>End event now</Btn>}
          {ended && <Btn onClick={() => save({ status: 'live' }, 'Status')}>Undo — back to Live</Btn>}
        </div>
      </Section>
      <Section title="Basics" num={2}>
        <div style={sx('display: flex; flex-wrap: wrap; gap: 10px')}><Input label="Event name" value={field('name')} onChange={set('name')} /></div>
        <div style={sx('display: flex; flex-wrap: wrap; gap: 10px')}><Input label="Date (English)" value={field('dateEn')} onChange={set('dateEn')} /><Input label="Date (Thai)" value={field('dateTh')} onChange={set('dateTh')} /></div>
        <div style={sx('display: flex; flex-wrap: wrap; gap: 10px')}><Input label="Venue (English)" value={field('placeEn')} onChange={set('placeEn')} /><Input label="Venue (Thai)" value={field('placeTh')} onChange={set('placeTh')} /></div>
        <div style={sx('display: flex; flex-wrap: wrap; gap: 10px')}><Input label="Pass name" value={field('passName')} onChange={set('passName')} /><Input label="Pass number prefix" value={field('passPrefix')} onChange={set('passPrefix')} mono /></div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Btn kind="primary" icon="check" onClick={() => save(draft, 'Basics')} style={dirty ? undefined : { opacity: 0.45, cursor: 'default' }}>Save changes</Btn>
          {dirty && <Btn onClick={() => { setDraft({}); setMsg(''); }}>Cancel</Btn>}
        </div>
      </Section>
      <Section title="Link & theme" num={3} sub="Where guests find the event, and its theme: colours, cover picture and brand word on its own pages (landing, pass, booth screens). CAPTURES ID pages keep the CAPTURES look.">
        <div style={sx('display: flex; flex-wrap: wrap; gap: 8px; align-items: center')}>
          <span data-testid="event-link" style={sx('flex: 1 1 220px; min-height: 42px; display: flex; align-items: center; padding: 0 12px; border-radius: 14px; background: #F5F4EF; font-size: 13px; font-variant-numeric: tabular-nums; word-break: break-all')}>captures.id{eventPath(slug, ev.isPublic, ev.linkKey)}</span>
          <Btn icon={copied ? 'check' : 'link'} onClick={() => { try { void navigator.clipboard?.writeText(`${window.location.origin}${eventPath(slug, ev.isPublic, ev.linkKey)}`); } catch { /* ignore */ } setCopied(true); setTimeout(() => setCopied(false), 1500); }}>{copied ? 'Copied' : 'Copy link'}</Btn>
          <Btn href={`/api/admin/link-qr?event=${slug}&download=1`} icon="download">QR (SVG)</Btn>
        </div>
        <ToggleRow label="List on the CAPTURES ID events hub" sub={ev.isPublic ? 'Public — anyone can find it' : 'Private — only the secret link or its QR opens it; guessing the event name is not enough'} on={ev.isPublic} onChange={(v) => save({ isPublic: v }, v ? 'Listed on the events hub —' : 'Private, with a secret link —')} />
        {!ev.isPublic && ev.linkKey && (
          <Setting label="Secret link" sub="Share it only with the guests you invite. A new link stops the old one at once (guests who already joined keep their pass).">
            <Btn onClick={async () => { if (!window.confirm('Make a new secret link? The old link and its QR stop working.')) return; const r = await act({ type: 'admin.event.newLinkKey', slug }); setMsg(r.ok ? 'New secret link made — copy it again and update the QR' : `Could not make a new link: ${r.error}`); if (r.ok) await load(); }}>New secret link</Btn>
          </Setting>
        )}
        {(() => {
          const L = { ...(ev.look as Record<string, string>), ...(look ?? {}) };
          const setL = (k: string, v: string) => { setMsg(''); setLook({ ...(look ?? {}), [k]: v }); };
          return (
            <div style={sx('display: flex; flex-wrap: wrap; gap: 20px; align-items: flex-start; padding-top: 6px; border-top: 1px solid #E4E1DA')}>
              <span aria-label="Look preview" style={{ width: 168, height: 96, flex: 'none', borderRadius: 14, background: `${L.cover ? `url(${L.cover}) center / cover, ` : ''}${L.bg}`, color: L.fg, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 10 }}>
                {L.mark === 'image' && L.logo ? <img src={L.logo} alt="Logo" style={{ height: 22, maxWidth: 90, objectFit: 'contain', alignSelf: 'flex-start' }} />
                  : <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.06em', color: L.accent }}>{L.mark === 'nike' ? 'NIKE' : (L.word || ev.brand).toUpperCase()}</span>}
                <b style={{ fontSize: 13, fontWeight: 600, textShadow: '0 1px 6px rgba(0,0,0,.4)' }}>{ev.name}</b>
              </span>
              <div style={sx('flex: 1 1 320px; display: flex; flex-direction: column; gap: 10px')}>
                <div role="group" aria-label="Start from a look" style={sx('display: flex; flex-wrap: wrap; gap: 6px')}>
                  {LOOKS.map((p) => <Btn key={p.key} onClick={() => { setMsg(''); setLook({ bg: p.look.bg, fg: p.look.fg, accent: p.look.accent, cover: p.look.cover }); }}>{p.name}</Btn>)}
                </div>
                <div style={sx('display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-end')}>
                  {([['bg', 'Background'], ['fg', 'Text'], ['accent', 'Accent']] as const).map(([k, label]) => (
                    <label key={k} style={sx('display: flex; flex-direction: column; gap: 4px; font-size: 12px; color: #5A5654')}>{label}
                      <input type="color" aria-label={`${label} colour`} value={L[k] ?? '#000000'} onChange={(e) => setL(k, e.target.value.toUpperCase())} style={sx('width: 56px; height: 40px; border: 1px solid #E4E1DA; border-radius: 10px; background: #FFFFFF; padding: 2px; cursor: pointer')} />
                    </label>
                  ))}
                  <label style={sx('display: flex; flex-direction: column; gap: 4px; font-size: 12px; color: #5A5654')}>Logo
                    <select aria-label="Logo" value={L.mark ?? 'word'} onChange={(e) => setL('mark', e.target.value)} style={sx('height: 42px; padding: 0 10px; border: 1px solid #E4E1DA; border-radius: 14px; background: #F5F4EF; font-size: 13px')}>
                      <option value="word">Brand word</option>
                      <option value="image" disabled={!L.logo}>Uploaded logo{L.logo ? '' : ' (upload first)'}</option>
                      <option value="nike">Nike swoosh</option>
                    </select>
                  </label>
                  {L.mark === 'word' && <Input label="Word mark" value={L.word ?? ''} onChange={(v) => setL('word', v)} />}
                  <label style={sx('display: flex; flex-direction: column; gap: 4px; font-size: 12px; color: #5A5654')}>Cover picture
                    <select aria-label="Cover picture" value={L.cover ?? ''} onChange={(e) => setL('cover', e.target.value)} style={sx('height: 42px; padding: 0 10px; border: 1px solid #E4E1DA; border-radius: 14px; background: #F5F4EF; font-size: 13px')}>
                      <option value="">No picture</option>
                      {COVERS.map(([src, name]) => <option key={src} value={src}>{name}</option>)}
                      {L.cover && !COVERS.some(([src]) => src === L.cover) && <option value={L.cover}>Uploaded picture</option>}
                    </select>
                  </label>
                  <UploadButton slug={slug} kind="cover" label="Upload cover" onDone={(url) => setL('cover', url)} onError={setMsg} />
                  <UploadButton slug={slug} kind="logo" label="Upload logo" onDone={(url) => { setMsg(''); setLook({ ...(look ?? {}), logo: url, mark: 'image' }); }} onError={setMsg} />
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <Btn kind="primary" icon="check" onClick={async () => { await save({ look: L }, 'Look'); setLook(null); }} style={look ? undefined : { opacity: 0.45, cursor: 'default' }}>Save look</Btn>
                  {look && <Btn onClick={() => { setLook(null); setMsg(''); }}>Cancel</Btn>}
                </div>
              </div>
            </div>
          );
        })()}
      </Section>
      <Section title="Data & consent" num={4}>
        <div style={sx('display: flex; flex-wrap: wrap; gap: 10px')}>
          <Input label="Share-with-brand consent version" value={field('shareVersion')} onChange={set('shareVersion')} mono />
          <Input label="Marketing consent version" value={field('mktVersion')} onChange={set('mktVersion')} mono />
          <Input label="Delete event data on (YYYY-MM-DD, empty = keep)" value={(draft.retentionUntil ?? ev.retentionUntil ?? '') as string} onChange={(v) => { setMsg(''); setDraft((d) => ({ ...d, retentionUntil: v.trim() || null })); }} mono />
        </div>
        <Note>A new consent version asks guests again next time; what they agreed to before stays recorded. Photos, profiles and stage activity are deleted on the date above.</Note>
        <div style={{ display: 'flex', gap: 8 }}>
          <Btn kind="primary" icon="check" onClick={() => save(draft, 'Data & consent')} style={dirty ? undefined : { opacity: 0.45, cursor: 'default' }}>Save changes</Btn>
          {dirty && <Btn onClick={() => { setDraft({}); setMsg(''); }}>Cancel</Btn>}
        </div>
      </Section>
      <Section title="Danger zone" sub="Logged · cannot be undone" num={5}>
        {ev.registered === 0 && (
          <Setting label="Delete this event" sub="Only while no guest has joined. CAPTURES staff only.">
            <button type="button" onClick={async () => { if (!window.confirm(`Delete “${ev.name}”? This cannot be undone.`)) return; const r = await act({ type: 'admin.event.delete', slug }); if (r.ok) window.location.href = '/admin/events'; else setMsg(`Could not delete: ${r.error}`); }}
              style={sx('height: 40px; padding: 0 16px; background: #FFFFFF; color: #9B3B2F; border: 1px solid #9B3B2F; border-radius: 999px; font-weight: 500; font-size: 14px; cursor: pointer')}>Delete event</button>
          </Setting>
        )}
        {ev.registered > 0 && (purge === null ? (
          <div>
            <button type="button" onClick={() => setPurge('')} style={sx('height: 40px; padding: 0 16px; background: #FFFFFF; color: #9B3B2F; border: 1px solid #9B3B2F; border-radius: 999px; font-weight: 500; font-size: 14px; cursor: pointer')}>Delete all event data…</button>
          </div>
        ) : (
          <div style={sx('display: flex; flex-direction: column; gap: 10px; padding: 14px; background: #FBF1E2; border-radius: 16px')}>
            <span style={{ fontSize: 13, lineHeight: '18px' }}>Removes every guest record of <b>{ev.name}</b>: {ev.registered} participation{ev.registered === 1 ? '' : 's'} with their answers, consents, stage results, photos, points and coupon codes. CAPTURES IDs, the event itself, its point rules and coupon list stay. Type the event name to confirm.</span>
            <div style={sx('display: flex; flex-wrap: wrap; gap: 10px; align-items: flex-end')}>
              <Input label="Event name" value={purge} onChange={setPurge} />
              <button type="button" disabled={purge.trim() !== ev.name} onClick={async () => { const r = await act({ type: 'admin.event.purge', slug, confirm: purge }); setMsg(r.ok ? `Deleted ${r.removed ?? 0} guest record${r.removed === 1 ? '' : 's'}` : `Could not delete: ${r.error}`); setPurge(null); await load(); }}
                style={sx(`height: 42px; padding: 0 16px; background: #9B3B2F; color: #FFFFFF; border: 0; border-radius: 999px; font-weight: 600; font-size: 14px; cursor: pointer${purge.trim() !== ev.name ? '; opacity: .45' : ''}`)}>Delete everything</button>
              <Btn onClick={() => setPurge(null)}>Cancel</Btn>
            </div>
          </div>
        ))}
      </Section>
    </AdminShell>
  );
}
