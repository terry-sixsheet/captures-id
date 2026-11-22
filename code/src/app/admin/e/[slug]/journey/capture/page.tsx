'use client';
/**
 * J4 — 04 Capture: everything about the booth in one place — the Captures Booth event ID (typed by the event team, 20 Nov 2026), frames,
 * AI photos and Live Gallery (saved to Event.journey; the Captures booth tab P6 and the booth follow), how photos come back.
 * Design: design/project/J4-CaptureSetup.dc.html
 */
import { useEffect, useState } from 'react';
import { sx } from '@/lib/sx';
import { useDemo } from '@/lib/demo';
import { AdminShell, Btn, Chip, ComingSoon, LINE, Note, Section, Setting, Stats, TitleBlock, Toggle, ToggleRow } from '@/components/admin/ui';
import { useAe } from '@/data/admin-journey';
import { BOOTH_EVENTS, boothEventOf } from '@/data/booth-events';
import { useSlug } from '@/app/admin/events/_kit';
import { FrameMock } from '@/components/FrameMock';
import type { Reports } from '@/server/admin';
import { BOOTH_ID_MAX } from '@/data/booth-events';

type Cloud = { mode: 'mock' | 'live' | 'off'; boothEventId: string | null; open: number; done: number; lastChecked: string | null;
  cloudEvent: { id: string; name: string; frames: { key: string; label: string }[]; kiosks: { code: string; online: boolean }[] } | null; lookupError: string | null };
const MODE: Record<Cloud['mode'], string> = { mock: 'Pretend Captures Booth (mock data)', live: 'Captures Booth API', off: 'Photos are not pulled (BOOTH_CLOUD is off)' };
const clock = (iso: string | null) => (iso ? new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '—');

const n = (x: number) => x.toLocaleString('en-US');

export default function CaptureSetup() {
  const a = useAe();
  const slug = useSlug();
  const { demo, act } = useDemo();
  const p2 = demo.phase2;
  const j = demo.journey[slug] ?? {};
  const booth = boothEventOf(j.boothEvent); // the event in the CAPTURES booth software (mock list until the booth API)
  const on = (k: string) => !j.frames || j.frames.includes(k);
  const extraOn = (k: 'ai' | 'gallery') => !(j.captureOff ?? []).includes(k);
  const [msg, setMsg] = useState('');
  const [r, setR] = useState<Reports | null>(null);
  useEffect(() => { fetch(`/api/admin/reports?event=${slug}`).then((x) => x.json()).then((x) => { if (x.ok) setR(x); }).catch(() => {}); }, [slug]);
  const [cloud, setCloud] = useState<Cloud | null>(null);
  const loadCloud = () => fetch(`/api/admin/booth-cloud?event=${slug}`).then((x) => x.json()).then((x) => { if (x.ok) setCloud(x); }).catch(() => {});
  useEffect(() => { loadCloud(); }, [slug]); // eslint-disable-line react-hooks/exhaustive-deps
  const [idDraft, setIdDraft] = useState<string | null>(null); // the Captures Booth event ID being typed (null = as saved)
  const idNow = idDraft ?? j.boothEvent ?? '';
  const idDirty = idDraft !== null && idDraft.trim() !== (j.boothEvent ?? '');
  const [idErr, setIdErr] = useState(''); // shown under the field, not only in the top bar
  const rule = (demo.pointRules[slug] ?? []).find((x) => x.stage === '04');

  const save = async (patch: Partial<typeof j>) => { const res = await act({ type: 'admin.journey.save', slug, journey: { ...j, ...patch } }); setMsg(res.ok ? 'Saved — guests see it right away' : `Could not save: ${res.error}`); };
  const toggleFrame = (k: string, v: boolean) => { const cur = (booth?.frames ?? []).map((f) => f.key).filter(on); save({ frames: v ? [...cur, k] : cur.filter((x) => x !== k) }); };
  const linkBooth = async (id: string) => {
    const res = await act({ type: 'admin.journey.save', slug, journey: { stagesOff: j.stagesOff, captureOff: j.captureOff, boothEvent: id.trim() || null, frames: null } });
    setMsg(res.ok ? (id.trim() ? 'Saved — guests get the Captures Booth QR right away' : 'Unlinked — guests get the old booth QR') : `Could not save: ${res.error}`);
    setIdErr(res.ok ? '' : `Could not save: ${res.error}`);
    if (res.ok) { setIdDraft(null); loadCloud(); }
  };
  const checkNow = async () => { const res = await act({ type: 'admin.boothCloud.pull', slug }); setMsg(res.ok ? `Checked — ${res.pulled ?? 0} session${res.pulled === 1 ? '' : 's'} came back with photos` : `Could not check: ${res.error}`); loadCloud(); };
  const toggleExtra = (k: 'ai' | 'gallery', v: boolean) => save({ captureOff: v ? (j.captureOff ?? []).filter((c) => c !== k) : [...(j.captureOff ?? []), k] });

  return (
    <AdminShell crumbs={['Capture setup']}
      right={<><Btn href={`/e/${slug}/captures`} icon="eye">Preview as guest</Btn>{msg && <span style={{ fontSize: 13, color: msg.startsWith('Could') ? '#9B3B2F' : '#2F6B4F', alignSelf: 'center' }}>{msg}</span>}</>}
      aside={<Stats title="Capture so far" sub={r ? `${n(r.registered)} registered` : '…'} rows={r ? [['Stage done (first photo ready)', n(r.perStage['04'])], ['Booth sessions', n(r.sessions.done)], ['Photos', n(r.media.photos)], ...(p2 ? [['AI images', n(r.media.ai)] as const] : []), ['Waiting to be claimed by phone', n(r.sessions.held)], ...(p2 ? [['Sent to the Live Gallery', n(r.liveGallery.sent + r.liveGallery.approved + r.liveGallery.hidden)] as const] : [])] : [['Stage done', '…']]} />}>
      <TitleBlock title={p2 ? '04 Capture — photos, AI & Live Gallery' : '04 Capture — booth photos'}
        sub={p2 ? 'One booth, one tab for guests: they show their QR, the CAPTURES booth takes the photos and makes the AI image, and everything lands in the Captures booth tab. From there they can send a photo to the Live Gallery.'
          : 'One booth, one tab for guests: they show their QR, the CAPTURES booth takes the photos, and the photos land in the Captures booth tab.'} />
      <Section title="Captures Booth" sub="Type the event ID the Captures Booth gave you. Then each guest’s booth QR carries this ID, their customer ID for this event and a session ID we make; after the shoot we pull the photos from the Captures Booth by that session ID. Empty = not linked." num={1}>
        <div style={sx('display: flex; gap: 10px; align-items: flex-end; flex-wrap: wrap')}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: '1 1 320px', minWidth: 0 }}>
            <span style={{ fontSize: 12, color: '#5A5654' }}>Captures Booth event ID</span>
            <input type="text" aria-label="Captures Booth event ID" value={idNow} maxLength={BOOTH_ID_MAX} list="booth-samples" spellCheck={false} placeholder="e.g. 6f1c2a9e-…"
              onChange={(e) => { setMsg(''); setIdErr(''); setIdDraft(e.target.value); }}
              style={sx(`height: 42px; padding: 0 12px; border: 1px solid ${LINE}; border-radius: 14px; background: #FFFFFF; font-size: 14px; min-width: 0; font-family: ui-monospace, Consolas, monospace`)} />
            {idErr && <span role="alert" style={{ fontSize: 13, color: '#9B3B2F' }}>{idErr}</span>}
            <datalist id="booth-samples">{BOOTH_EVENTS.map((b) => <option key={b.id} value={b.id}>{`Sample · ${b.name}`}</option>)}</datalist>
          </label>
          <Btn kind="primary" icon="check" onClick={() => { if (idDirty) linkBooth(idNow); }} style={idDirty ? undefined : { opacity: 0.45, cursor: 'default' }}>Save ID</Btn>
          {idDraft !== null && <Btn onClick={() => { setIdDraft(null); setMsg(''); }}>Cancel</Btn>}
          {j.boothEvent && idDraft === null && <Btn onClick={() => { if (window.confirm('Unlink this event from the Captures Booth? Guests get the old booth QR.')) linkBooth(''); }}>Unlink</Btn>}
        </div>
        <div style={sx('display: flex; gap: 8px; align-items: center; flex-wrap: wrap')}>
          {j.boothEvent ? <Chip kind="ok">Linked to the Captures Booth</Chip> : <Chip kind="muted">Not linked</Chip>}
          {cloud && <Chip kind="muted">{MODE[cloud.mode]}</Chip>}
          {j.boothEvent && cloud?.boothEventId === j.boothEvent && (cloud.cloudEvent ? <Chip kind="ink">{cloud.cloudEvent.name || cloud.cloudEvent.id}</Chip>
            : cloud.lookupError ? <Chip kind="warn">Could not ask the Captures Booth: {cloud.lookupError}</Chip>
            : <Chip kind="warn">Not found in the Captures Booth — check the ID</Chip>)}
        </div>
        {j.boothEvent && cloud?.cloudEvent && (
          <span data-testid="booth-kiosks" style={sx('font-size: 13px; color: #5A5654')}>
            {cloud.cloudEvent.frames.length} frame{cloud.cloudEvent.frames.length === 1 ? '' : 's'} · kiosks: {cloud.cloudEvent.kiosks.length ? cloud.cloudEvent.kiosks.map((k) => `${k.code} (${k.online ? 'online' : 'offline'})`).join(' · ') : 'none bound yet'}
          </span>
        )}
        {j.boothEvent && cloud && (
          <Setting label={`Sessions waiting for photos: ${n(cloud.open)} · finished: ${n(cloud.done)}`} sub={`Last asked the Captures Booth at ${clock(cloud.lastChecked)}. A guest’s page also asks for their own session (at most every 10 seconds).`}>
            <Btn onClick={checkNow}>Check now</Btn>
          </Setting>
        )}
      </Section>
      <Section title="Frames guests can pick" sub={booth?.frames.length ? `From ${booth.name}. Turn a frame off to hide it from guests; guests can always take a photo with no frame. The booth gets the guest’s pick from the QR.` : booth ? 'The frames will come from the Captures Booth API (not connected yet). Until then guests take photos with no frame.' : 'Type the Captures Booth event ID first — its frames show here.'} num={2}>
        {booth && <div style={sx('display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px')}>
          {booth.frames.map((f) => (
            <div key={f.key} style={{ border: `1px solid ${LINE}`, borderRadius: 16, padding: 8, display: 'flex', gap: 10, alignItems: 'center', opacity: on(f.key) ? 1 : 0.45 }}>
              <FrameMock f={f} width={64} text={{ brand: demo.events.find((x) => x.slug === slug)?.brand }} />
              <div style={sx('flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 8px; align-items: flex-start')}><b style={{ fontSize: 13, fontWeight: 600 }}>{f.label}</b><Toggle on={on(f.key)} onChange={(v) => toggleFrame(f.key, v)} label={`${f.label} frame`} /></div>
            </div>
          ))}
        </div>}
      </Section>
      {!p2 && <ComingSoon num={3} title="AI photos" sub="The booth makes an AI image + 6-second video in the same session, and they land with the guest’s photos." />}
      {!p2 && <ComingSoon num={4} title="Live Gallery" sub="Guests pick a photo, tick display consent and send it; staff choose what goes on the big screen." />}
      {p2 && <Section title="AI photos" sub="The booth is the AI photobooth: it makes an AI image + 6-second video in the same session, and they land with the guest’s photos." num={3}>
        <ToggleRow label="Make AI photos at the booth" sub={extraOn('ai') ? 'On · the booth offers AI and guests get the AI image and video' : 'Off · photos only'} on={extraOn('ai')} onChange={(v) => toggleExtra('ai', v)} />
        <Note>AI adds no extra points. The AI provider and this event’s style are still open.</Note>
      </Section>}
      {p2 && <Section title="Live Gallery" sub="Under the photos guests can pick one, tick display consent and send it. Staff then choose in Live Gallery review." num={4}>
        <ToggleRow label="Let guests send a photo to the Live Gallery" sub={extraOn('gallery') ? 'On · shows in the Captures booth tab' : 'Off · hidden from guests from now on'} on={extraOn('gallery')} onChange={(v) => toggleExtra('gallery', v)} />
        <Btn href={a('/booths/live-gallery')} icon="ext">Open Live Gallery review (B6)</Btn>
      </Section>}
      {j.boothEvent ? (
        <Section title="How photos come back" sub="Linked to the Captures Booth: we make the session ID, the Captures Booth keeps it, and we pull the result by it — a repeat never makes a second session." num={5}>
          <Setting label="1 · Guest’s booth QR" sub="Captures Booth event ID + customer ID (this event only, no personal data) + session ID + frame · the format is temporary until the API spec is agreed"><Chip kind="ink">CAPID1|event|customer|session|frame</Chip></Setting>
          <Setting label="2 · After the shoot" sub={`We ask the Captures Booth by session ID → photos land in the guest’s Captures booth tab${rule ? ` · +${rule.points} points${rule.cap ? ` (max ${rule.cap} sessions)` : ''}` : ''}`}><Chip kind="muted">Pull by session ID</Chip></Setting>
          <Setting label="3 · Next round" sub="The guest’s QR changes to a new session ID"><Chip kind="muted">New QR</Chip></Setting>
          <Btn href={a('/reports/media')} icon="ext">Media gallery</Btn>
        </Section>
      ) : (
      <Section title="What the booth reports" sub="The CAPTURES booth software calls the booth API; each call carries the session ID, so a repeat never makes a second session." num={5}>
        <Setting label="1 · Identify" sub="Pass QR or a typed phone number → nickname + frame back to the booth"><Chip kind="ink">POST /api/booth/identify</Chip></Setting>
        <Setting label="2 · Photos" sub={p2 ? 'Each photo, GIF, AI image and video with its index and file link' : 'Each photo and GIF with its index and file link'}><Chip kind="ink">…/session/‹id›/media</Chip></Setting>
        <Setting label="3 · Done" sub={`First photo ready → 04 Capture done${rule ? ` · +${rule.points} points${rule.cap ? ` (max ${rule.cap} sessions)` : ''}` : ''}`}><Chip kind="ink">…/session/‹id›/done</Chip></Setting>
        <Setting label="Typed phone number" sub="Photos and points wait for that number until its owner claims them with an SMS code (H10); dropped after 7 days"><Chip kind="muted">Held 7 days</Chip></Setting>
        <Btn href={a('/reports/media')} icon="ext">Media gallery</Btn>
      </Section>
      )}
    </AdminShell>
  );
}
