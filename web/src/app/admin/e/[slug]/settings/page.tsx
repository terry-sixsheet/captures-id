'use client';
/** E4 — Event settings from the database (GET /api/admin/events?event=, saved with admin.event.save): status, basics, language & links, guest media, data, danger zone. Design: design/project/E4-EventSettings.dc.html */
import { useCallback, useEffect, useState } from 'react';
import { sx } from '@/lib/sx';
import { useDemo } from '@/lib/demo';
import type { EventPatch } from '@/lib/actions';
import type { EventDetail } from '@/server/admin';
import { AdminShell, ae, Btn, Chip, Note, Section, Setting, TitleBlock, ToggleRow } from '@/components/admin/ui';
import { Status, useSlug } from '@/app/admin/events/_kit';

const STAFF = 'Krit C.'; // until team sign-in (A2) is on the database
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

export default function EventSettings() {
  const slug = useSlug();
  const { act } = useDemo();
  const [ev, setEv] = useState<EventDetail | null>(null);
  const [draft, setDraft] = useState<EventPatch>({});
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    const r = await fetch(`/api/admin/events?event=${slug}`).then((x) => x.json()).catch(() => null);
    if (r?.ok) setEv(r);
  }, [slug]);
  useEffect(() => { load(); }, [load]);

  const save = async (patch: EventPatch, what: string) => {
    const r = await act({ type: 'admin.event.save', slug, patch, by: STAFF });
    setMsg(r.ok ? `${what} saved` : `Could not save: ${r.error}`);
    if (r.ok) { setDraft({}); await load(); }
  };
  const field = <K extends keyof EventPatch>(k: K) => (draft[k] ?? ev?.[k as keyof EventDetail] ?? '') as string;
  const set = (k: keyof EventPatch) => (v: string) => { setMsg(''); setDraft((d) => ({ ...d, [k]: v })); };
  const dirty = Object.keys(draft).length > 0;

  if (!ev) return <AdminShell crumbs={['Event settings']} current="Event settings"><Note>Loading…</Note></AdminShell>;
  const ended = ev.status === 'ended';

  return (
    <AdminShell crumbs={['Event settings']} current="Event settings"
      aside={<Section title="Change log" sub="This event · from the audit log">
        {ev.log.length ? ev.log.map((l, i) => <Setting key={i} label={l.time} sub={l.what}><Chip kind="muted">{l.who}</Chip></Setting>) : <Note>No changes logged yet. Saving settings, point rules or a Live Gallery review writes a line here.</Note>}
      </Section>}>
      <TitleBlock title="Event settings" sub={ev.name} right={msg ? <span style={{ fontSize: 13, color: msg.startsWith('Could') ? '#9B3B2F' : '#2F6B4F', alignSelf: 'center' }}>{msg}</span> : undefined} />
      <Section title="Status" num={1}>
        <Setting label={ev.statusWord} sub={STATUS_SUB[ev.status] ?? ''}><Status text={ev.statusWord} /></Setting>
        <div style={sx('display: flex; flex-wrap: wrap; gap: 8px')}>
          {ev.status === 'draft' && <Btn kind="primary" onClick={() => save({ status: 'open' }, 'Status')}>Publish — open registration</Btn>}
          {ev.status === 'open' && <Btn kind="primary" onClick={() => save({ status: 'live' }, 'Status')}>Go live</Btn>}
          {ev.status === 'live' && <Btn onClick={() => save({ status: 'ended' }, 'Status')}>End event now</Btn>}
          {ended && <Btn onClick={() => save({ status: 'live' }, 'Status')}>Undo — back to Live</Btn>}
          <Btn href="/admin/events/status">See status rules (E5)</Btn>
        </div>
      </Section>
      <Section title="Basics" num={2}>
        <div style={sx('display: flex; flex-wrap: wrap; gap: 10px')}><Input label="Event name" value={field('name')} onChange={set('name')} /></div>
        <div style={sx('display: flex; flex-wrap: wrap; gap: 10px')}><Input label="Date (English)" value={field('dateEn')} onChange={set('dateEn')} /><Input label="Date (Thai)" value={field('dateTh')} onChange={set('dateTh')} /></div>
        <div style={sx('display: flex; flex-wrap: wrap; gap: 10px')}><Input label="Venue (English)" value={field('placeEn')} onChange={set('placeEn')} /><Input label="Venue (Thai)" value={field('placeTh')} onChange={set('placeTh')} /></div>
        <div style={sx('display: flex; flex-wrap: wrap; gap: 10px')}><Input label="Pass name" value={field('passName')} onChange={set('passName')} /><Input label="Pass number prefix" value={field('passPrefix')} onChange={set('passPrefix')} mono /></div>
        {/* sample: capacity and opening hours are not in the database yet */}
        <Note>Capacity 3,000 · open 11:00 – 21:00 (ICT) — sample values until these fields exist in the database.</Note>
        <div style={{ display: 'flex', gap: 8 }}>
          <Btn kind="primary" icon="check" onClick={() => save(draft, 'Basics')} style={dirty ? undefined : { opacity: 0.45, cursor: 'default' }}>Save changes</Btn>
          {dirty && <Btn onClick={() => { setDraft({}); setMsg(''); }}>Cancel</Btn>}
        </div>
      </Section>
      <Section title="Language, brand, links" num={3}>
        <Setting label="Language" sub="Thai and English · guests switch in the header"><Chip kind="ink">TH · EN</Chip></Setting>
        <Setting label="Look" sub={`${ev.brand} colours on key moments`}><Btn href={ae('/settings/look', slug)}>Event look & link (E6)</Btn></Setting>
        <Setting label="Direct link" sub={ev.isPublic ? 'Public · listed on the CAPTURES ID events hub' : 'Private · only the link or QR opens it'}><span style={sx('font-variant-numeric: tabular-nums; font-size: 13px')}>captures.id/e/{slug}</span></Setting>
      </Section>
      <Section title="Guest media" num={4}>
        <ToggleRow label="Guests can download their photos and videos" sub={`From the Captures booth tab${ev.retentionText ? `; originals kept until ${ev.retentionText}` : ''}`} />
        <ToggleRow label="Small event mark on downloads" sub={`Bottom corner, ${ev.name}`} />
        <Note>Social sharing was removed from the journey; guests share by saving their own files.</Note>
      </Section>
      <Section title="Data & consent" num={5}>
        <div style={sx('display: flex; flex-wrap: wrap; gap: 10px')}>
          <Input label="Share-with-brand consent version" value={field('shareVersion')} onChange={set('shareVersion')} mono />
          <Input label="Marketing consent version" value={field('mktVersion')} onChange={set('mktVersion')} mono />
          <Input label="Delete event data on (YYYY-MM-DD, empty = keep)" value={(draft.retentionUntil ?? ev.retentionUntil ?? '') as string} onChange={(v) => { setMsg(''); setDraft((d) => ({ ...d, retentionUntil: v.trim() || null })); }} mono />
        </div>
        <Setting label="Consents" sub={`Share with ${ev.brand} ${ev.shareVersion} · marketing ${ev.mktVersion} · Live Gallery v1.0 (CAPTURES ID privacy is platform-wide)`}><Btn href="/admin/settings/consent">Consent & privacy</Btn></Setting>
        <Setting label="Delete event data on" sub="Photos, profiles, stage activity"><Chip kind="ink">{ev.retentionText ?? 'Not set'}</Chip></Setting>
        <Note>A new consent version asks guests again the next time they open the event; what they agreed to before stays recorded with its version.</Note>
      </Section>
      <Section title="Danger zone" sub="Event Admin only · logged" num={6}>
        <div style={sx('display: flex; flex-wrap: wrap; gap: 8px')}>
          <Btn>Archive event</Btn>
          <button type="button" style={sx('height: 40px; padding: 0 16px; background: #FFFFFF; color: #9B3B2F; border: 1px solid #9B3B2F; border-radius: 999px; font-weight: 500; font-size: 14px; cursor: pointer')}>Delete all event data…</button>
        </div>
      </Section>
    </AdminShell>
  );
}
