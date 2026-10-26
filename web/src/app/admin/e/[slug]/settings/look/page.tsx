'use client';
/** E6 — Event look & link from the database (GET /api/admin/events?event=, saved with admin.event.save): direct link, public / private, name, colours and cover, where guests came from. Design: design/project/E6-EventLook.dc.html */
import { useCallback, useEffect, useState } from 'react';
import { sx } from '@/lib/sx';
import { useDemo } from '@/lib/demo';
import type { EventDetail } from '@/server/admin';
import { AdminShell, ae, Btn, Field, Icon, Note, PhonePreview, Section, Setting, Stats, TitleBlock, ToggleRow } from '@/components/admin/ui';
import { useSlug } from '@/app/admin/events/_kit';

const STAFF = 'Krit C.'; // until team sign-in (A2) is on the database
const SOURCE_LABEL: Record<string, string> = { link: 'Direct link / QR', booth: 'Booth QR at the venue', hub: 'CAPTURES ID events hub', claim: 'Claimed booth photos (H10)' };

export default function EventLook() {
  const slug = useSlug();
  const { act } = useDemo();
  const [ev, setEv] = useState<EventDetail | null>(null);
  const [name, setName] = useState('');
  const [copied, setCopied] = useState(false);
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    const r = await fetch(`/api/admin/events?event=${slug}`).then((x) => x.json()).catch(() => null);
    if (r?.ok) { setEv(r); setName(r.name); }
  }, [slug]);
  useEffect(() => { load(); }, [load]);

  const savePublic = async (v: boolean) => { const r = await act({ type: 'admin.event.save', slug, patch: { isPublic: v }, by: STAFF }); setMsg(r.ok ? (v ? 'Listed on the events hub' : 'Now private — link or QR only') : `Could not save: ${r.error}`); await load(); };
  const saveName = async () => { const r = await act({ type: 'admin.event.save', slug, patch: { name: name.trim() }, by: STAFF }); setMsg(r.ok ? 'Name saved' : `Could not save: ${r.error}`); await load(); };
  const link = `captures.id/e/${slug}`;
  const copy = () => { try { void navigator.clipboard?.writeText(`${window.location.origin}/e/${slug}`); } catch { /* ignore */ } setCopied(true); setTimeout(() => setCopied(false), 1500); };

  if (!ev) return <AdminShell crumbs={[['Event settings', ae('/settings', slug)], 'Look & link']} current="Event settings"><Note>Loading…</Note></AdminShell>;
  const look = ev.look;
  const total = Object.values(ev.sources).reduce((s, x) => s + x, 0);
  const sources = Object.entries(ev.sources).sort((a, b) => b[1] - a[1]).map(([k, v]) => [SOURCE_LABEL[k] ?? k, `${v}${total ? ` · ${Math.round((100 * v) / total)}%` : ''}`, total ? Math.round((100 * v) / total) : 0] as const);

  const preview = (
    <PhonePreview label="Guest preview" href={`/e/${slug}`}>
      <span style={{ fontSize: 11, color: '#5A5654' }}>CAPTURES ID · events hub (H1)</span>
      {ev.isPublic ? (
        <div style={sx('display: flex; flex-direction: column; border-radius: 16px; overflow: hidden; background: #FFFFFF')}>
          <div style={{ background: `url(${look.cover}) center / cover, ${look.bg}`, color: look.fg, padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 8, minHeight: 84, justifyContent: 'space-between' }}>
            <span style={sx('display: flex; justify-content: space-between; align-items: center')}>
              <span style={sx('font-size: 10px; font-weight: 700; letter-spacing: 0.06em')}>{look.mark === 'nike' ? 'NIKE' : (look.word ?? ev.brand.toUpperCase())}</span>
              <span style={{ fontSize: 9, background: look.accent, color: '#111111', padding: '2px 6px', borderRadius: 999 }}>{ev.status === 'live' ? 'กำลังจัด · วันนี้' : ev.status === 'ended' ? 'จบแล้ว' : 'เปิดลงทะเบียน'}</span>
            </span>
            <b style={sx('font-size: 15px; font-weight: 600; text-shadow: 0 1px 8px rgba(0,0,0,.4)')}>{name || ev.name}</b>
          </div>
          <span style={sx('padding: 8px 12px; font-size: 10px; color: #5A5654')}>{ev.dateTh} · {ev.placeTh}</span>
        </div>
      ) : (
        <div style={sx('border: 1px dashed #77726F; border-radius: 16px; padding: 12px; font-size: 11px; color: #5A5654; display: flex; gap: 6px; align-items: center')}>
          <Icon name="lock" size={14} />Private — not listed on the events hub. Only the link or QR opens it.
        </div>
      )}
      <span style={sx('font-size: 11px; color: #5A5654; padding-top: 6px')}>Landing (P1) · {link}</span>
      <div style={{ background: look.bg, color: look.fg, borderRadius: 16, padding: 12, display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={sx('font-size: 20px; font-weight: 600')}>Unlock your <span style={{ background: look.accent, color: '#111111', padding: '0 4px' }}>move</span></span>
        <span style={{ fontSize: 10, opacity: 0.8 }}>{ev.dateTh} · {ev.placeTh}</span>
      </div>
    </PhonePreview>
  );

  return (
    <AdminShell crumbs={[['Event settings', ae('/settings', slug)], 'Look & link']} current="Event settings"
      aside={<>{preview}<Stats title="Where guests came from" sub={`${total} joined · ${ev.name}`} rows={sources.length ? sources : [['No one has joined yet', '—']]} /></>}>
      <TitleBlock title="Event look & link"
        sub="How this event looks to guests and where they find it. CAPTURES ID pages (events hub, sign-in, My CAPTURES ID) keep the CAPTURES look; the event’s own pages use the look set here."
        right={msg ? <span style={{ fontSize: 13, color: msg.startsWith('Could') ? '#9B3B2F' : '#2F6B4F', alignSelf: 'center' }}>{msg}</span> : undefined} />
      <Section title="Direct link & who can join" num={1}>
        <div style={sx('display: flex; flex-wrap: wrap; gap: 10px; align-items: flex-end')}>
          <Field label="Direct link" value={link} mono />
          <Btn onClick={copy} icon={copied ? 'check' : 'link'}>{copied ? 'Copied' : 'Copy link'}</Btn>
          <Btn href={`/api/admin/link-qr?event=${slug}&download=1`} icon="download">Download QR (SVG)</Btn>
        </div>
        <ToggleRow label="List this event on the CAPTURES ID events hub" sub={ev.isPublic ? 'On = public: anyone can find it on the events hub' : 'Off = private: only people with the link or QR can find and join it'} on={ev.isPublic} onChange={savePublic} />
        <Note>Every event gets a link of its own the moment it is created. The link is the QR on posters and the LED portal (K1).</Note>
      </Section>
      <Section title="Brand" sub="The name guests see, and the colours and cover picture on key moments (hub card, landing, pass, booth screens). Platform pages are not affected." num={2}>
        <div style={sx('display: flex; flex-wrap: wrap; gap: 10px; align-items: flex-end')}>
          <Field key={ev.name} label="Name on the events hub" value={ev.name} onChange={setName} />
          <Btn kind="primary" icon="check" onClick={saveName} style={name.trim() && name.trim() !== ev.name ? undefined : { opacity: 0.45, cursor: 'default' }}>Save name</Btn>
        </div>
        <div style={sx('display: flex; flex-wrap: wrap; gap: 16px; align-items: center')}>
          <span style={{ width: 120, height: 68, borderRadius: 12, background: `url(${look.cover}) center / cover, ${look.bg}`, display: 'flex', alignItems: 'flex-end', padding: 6 }} aria-label="Cover picture">
            <span style={{ fontSize: 10, fontWeight: 700, color: look.accent, letterSpacing: '0.06em' }}>{look.mark === 'nike' ? 'NIKE' : look.word}</span>
          </span>
          <div style={sx('display: flex; flex-direction: column; gap: 4px')}>
            <span style={{ fontSize: 12, color: '#5A5654' }}>Colours</span>
            <div style={sx('display: flex; gap: 6px')}>
              {([['Background', look.bg], ['Text', look.fg], ['Accent', look.accent]] as [string, string][]).map(([nm, c]) => <span key={nm} title={`${nm} ${c}`} aria-label={`${nm} ${c}`} style={{ width: 40, height: 40, background: c, border: '1px solid #E4E1DA', borderRadius: 10 }} />)}
            </div>
          </div>
          <Setting label="Mark" sub={look.mark === 'nike' ? 'Nike swoosh (sample brand)' : `Word mark “${look.word ?? ev.brand}”`} />
        </div>
        <Note>Colours, mark and cover are set when the event is created (E2). Changing them per event is a later step — ask the CAPTURES team.</Note>
      </Section>
    </AdminShell>
  );
}
