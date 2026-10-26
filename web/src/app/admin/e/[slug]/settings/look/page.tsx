'use client';
/** E6 — Event look & link from the database (GET /api/admin/events?event=, saved with admin.event.save): direct link, public / private, brand, where the look is used; guest preview updates live. Design: design/project/E6-EventLook.dc.html */
import { useCallback, useEffect, useState } from 'react';
import { sx } from '@/lib/sx';
import { useDemo } from '@/lib/demo';
import type { EventDetail } from '@/server/admin';
import { AdminShell, ae, Btn, Chip, Field, Icon, Note, PhonePreview, Section, Select, Setting, Stats, TitleBlock, ToggleRow } from '@/components/admin/ui';
import { useSlug } from '@/app/admin/events/_kit';

const STAFF = 'Krit C.'; // until team sign-in (A2) is on the database
const USES: [string, string][] = [['l_hub', 'Event card on the events hub (H1)'], ['l_hero', 'Landing hero (P1)'], ['l_pass', 'Pass card (P3)'], ['l_type', 'Move Type result (03 Play)'], ['l_booth', 'Booth screens (K1, K4)']];
const SOURCE_LABEL: Record<string, string> = { link: 'Direct link / QR', booth: 'Booth QR at the venue', hub: 'CAPTURES ID events hub', claim: 'Claimed booth photos (H10)' };

export default function EventLook() {
  const slug = useSlug();
  const { act } = useDemo();
  const [ev, setEv] = useState<EventDetail | null>(null);
  const [on, setOn] = useState<Record<string, boolean>>({ invite: false, l_hub: true, l_hero: true, l_pass: true, l_type: true, l_booth: true }); // where-used switches are not in the database yet
  const [name, setName] = useState('');
  const [line, setLine] = useState('บัตรเดียว เล่นได้ทุกบูธ'); // sample: the hub sub-line is not stored yet
  const [copied, setCopied] = useState(false);
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    const r = await fetch(`/api/admin/events?event=${slug}`).then((x) => x.json()).catch(() => null);
    if (r?.ok) { setEv(r); setName(r.name); }
  }, [slug]);
  useEffect(() => { load(); }, [load]);

  const set = (k: string) => (v: boolean) => setOn((o) => ({ ...o, [k]: v }));
  const savePublic = async (v: boolean) => { const r = await act({ type: 'admin.event.save', slug, patch: { isPublic: v }, by: STAFF }); setMsg(r.ok ? (v ? 'Listed on the events hub' : 'Now private — link or QR only') : `Could not save: ${r.error}`); await load(); };
  const saveName = async () => { const r = await act({ type: 'admin.event.save', slug, patch: { name: name.trim() }, by: STAFF }); setMsg(r.ok ? 'Name saved' : `Could not save: ${r.error}`); await load(); };
  const link = `captures.id/e/${slug}`;
  const copy = () => { try { void navigator.clipboard?.writeText(`https://${link}`); } catch { /* ignore */ } setCopied(true); setTimeout(() => setCopied(false), 1500); };

  if (!ev) return <AdminShell crumbs={[['Event settings', ae('/settings', slug)], 'Look & link']} current="Event settings"><Note>Loading…</Note></AdminShell>;
  const look = ev.look;
  const total = Object.values(ev.sources).reduce((s, x) => s + x, 0);
  const sources = Object.entries(ev.sources).sort((a, b) => b[1] - a[1]).map(([k, v]) => [SOURCE_LABEL[k] ?? k, `${v}${total ? ` · ${Math.round((100 * v) / total)}%` : ''}`, total ? Math.round((100 * v) / total) : 0] as const);
  const brandHub = on.l_hub;

  const preview = (
    <PhonePreview label="Guest preview">
      <span style={{ fontSize: 11, color: '#5A5654' }}>CAPTURES ID · events hub (H1)</span>
      {ev.isPublic ? (
        <div style={sx('display: flex; flex-direction: column; border-radius: 16px; overflow: hidden; background: #FFFFFF')}>
          <div style={{ background: brandHub ? look.bg : '#FFFFFF', color: brandHub ? look.fg : '#231F20', padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 8, borderBottom: brandHub ? 0 : '1px solid #E4E1DA' }}>
            <span style={sx('display: flex; justify-content: space-between; align-items: center')}>
              <span style={sx('font-size: 10px; font-weight: 600')}>{brandHub ? (look.word ?? ev.brand.toUpperCase()) : ev.brand}</span>
              <span style={{ fontSize: 9, background: brandHub ? look.accent : '#F2F8D9', color: '#111111', padding: '2px 6px', borderRadius: 999 }}>{ev.status === 'live' ? 'กำลังจัด · วันนี้' : ev.status === 'ended' ? 'จบแล้ว' : 'เปิดลงทะเบียน'}</span>
            </span>
            <b style={sx('font-size: 15px; font-weight: 600')}>{name || ev.name}</b>
          </div>
          <span style={sx('padding: 8px 12px; font-size: 10px; color: #5A5654')}>{ev.dateTh} · {ev.placeTh}</span>
        </div>
      ) : (
        <div style={sx('border: 1px dashed #77726F; border-radius: 16px; padding: 12px; font-size: 11px; color: #5A5654; display: flex; gap: 6px; align-items: center')}>
          <Icon name="lock" size={14} />Private — not listed on the events hub. Only the link or QR opens it.
        </div>
      )}
      <span style={sx('font-size: 11px; color: #5A5654; padding-top: 6px')}>Landing (P1) · {link}</span>
      <div style={{ background: on.l_hero ? look.bg : '#FFFFFF', color: on.l_hero ? look.fg : '#231F20', borderRadius: 16, padding: 12, display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={sx('font-size: 20px; font-weight: 600')}>Unlock your <span style={{ background: on.l_hero ? look.accent : '#DEFF4C', color: '#111111', padding: '0 4px' }}>move</span></span>
        <span style={{ fontSize: 10, color: on.l_hero ? '#D4D4D4' : '#5A5654' }}>{line}</span>
        {on.invite && <span style={{ marginTop: 6, alignSelf: 'flex-start', fontSize: 10, padding: '3px 8px', borderRadius: 999, background: on.l_hero ? '#FFFFFF' : '#F5F4EF', color: '#231F20' }}>ใส่รหัสเชิญเพื่อเข้าร่วม</span>}
      </div>
    </PhonePreview>
  );

  return (
    <AdminShell crumbs={[['Event settings', ae('/settings', slug)], 'Look & link']} current="Event settings"
      aside={<>{preview}<Stats title="Where guests came from" sub={`${total} joined · ${ev.name}`} rows={sources.length ? sources : [['No one has joined yet', '—']]} /></>}>
      <TitleBlock title="Event look & link"
        sub="How this event looks to guests and where they find it. CAPTURES ID pages (events hub, sign-in, My CAPTURES ID) keep the CAPTURES look; the event’s own pages use the look set here. Static content is edited as blocks in J2."
        right={msg ? <span style={{ fontSize: 13, color: msg.startsWith('Could') ? '#9B3B2F' : '#2F6B4F', alignSelf: 'center' }}>{msg}</span> : undefined} />
      <Section title="Direct link & who can join" num={1}>
        <div style={sx('display: flex; flex-wrap: wrap; gap: 10px; align-items: flex-end')}>
          <Field label="Direct link" value={link} mono />
          <Btn onClick={copy} icon={copied ? 'check' : 'link'}>{copied ? 'Copied' : 'Copy link'}</Btn>
          <Btn icon="up">Download QR</Btn>
        </div>
        <ToggleRow label="List this event on the CAPTURES ID events hub" sub={ev.isPublic ? 'On = public: anyone can find it on the events hub' : 'Off = private: only people with the link or QR can find and join it'} on={ev.isPublic} onChange={savePublic} />
        <ToggleRow label="Ask for an invite code" sub={`For VIP or staff-only events · ${on.invite ? 'on' : 'off'} for ${ev.name}`} on={on.invite} onChange={set('invite')} />
        <Note>Every event gets a link of its own the moment it is created; changing the slug keeps the old link working.</Note>
      </Section>
      <Section title="Brand" sub="Swap these to white-label another event. Platform pages are not affected." num={2}>
        <div style={sx('display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-end')}>
          <div style={sx('display: flex; flex-direction: column; gap: 4px')}>
            <span style={{ fontSize: 12, color: '#5A5654' }}>Logo</span>
            <button type="button" style={sx('height: 42px; padding: 0 12px; border: 1px dashed #E4E1DA; border-radius: 12px; background: #FFFFFF; display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 600; cursor: pointer')}><Icon name="up" size={14} />{look.mark === 'nike' ? 'nike-swoosh.svg' : `${look.word ?? ev.brand} (word mark)`}</button>
          </div>
          <div style={sx('display: flex; flex-direction: column; gap: 4px')}>
            <span style={{ fontSize: 12, color: '#5A5654' }}>Colours</span>
            <div style={sx('display: flex; gap: 6px')}>
              {([['Background', look.bg], ['Text', look.fg], ['Accent', look.accent]] as [string, string][]).map(([nm, c]) => <span key={nm} title={`${nm} ${c}`} aria-label={`${nm} ${c}`} style={{ width: 40, height: 40, background: c, border: '1px solid #E4E1DA', borderRadius: 10 }} />)}
            </div>
          </div>
          <Select label="Headline font" value="Figtree (stand-in for the brand font)" options={['Figtree (stand-in for the brand font)', 'DM Sans']} />
        </div>
        <div style={sx('display: flex; flex-wrap: wrap; gap: 10px; align-items: flex-end')}>
          <Field key={ev.name} label="Name on the events hub" value={ev.name} onChange={setName} />
          <Field label="One line under it (TH)" value={line} onChange={setLine} />
          <Btn kind="primary" icon="check" onClick={saveName} style={name.trim() && name.trim() !== ev.name ? undefined : { opacity: 0.45, cursor: 'default' }}>Save name</Btn>
        </div>
        <div style={sx('display: flex; flex-wrap: wrap; gap: 10px; align-items: center')}>
          <span style={{ width: 120, height: 68, borderRadius: 12, background: `url(${look.cover}) center / cover, ${look.bg}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }} aria-label="Cover picture" />
          <Btn icon="up">Replace cover picture</Btn>
          <span style={{ fontSize: 12, color: '#5A5654' }}>{look.cover} · used on the hub card and the landing hero</span>
        </div>
      </Section>
      <Section title="Where the look is used" sub="Key moments only; everything else stays CAPTURES soft UI." num={3}>
        {USES.map(([k, l]) => <ToggleRow key={k} label={l} on={on[k]} onChange={set(k)} />)}
      </Section>
      <Section title="Language" num={4}>
        <Setting label="Guest pages" sub="Thai and English · guests switch language in the header (TH | EN)"><Chip kind="ink">TH · EN</Chip></Setting>
      </Section>
    </AdminShell>
  );
}
