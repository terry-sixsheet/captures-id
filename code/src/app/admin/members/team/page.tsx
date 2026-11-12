'use client';
/** A3 — Users · Team: everyone who can sign in to the admin side (GET /api/admin/team, saved with admin.staff.save / remove). CAPTURES staff only. */
import { useCallback, useEffect, useState } from 'react';
import { sx } from '@/lib/sx';
import { useDemo } from '@/lib/demo';
import { AdminShell, Btn, Chip, MUTED, Note, Section, Table, TitleBlock, useStaff } from '@/components/admin/ui';
import { USER_TABS } from '../tabs';

type Row = { id: string; email: string; name: string; role: string; events: string[]; since: string };
type Ev = { slug: string; name: string };
const EMPTY: Omit<Row, 'since'> = { id: '', email: '', name: '', role: 'event', events: [] };
const FIELD = 'height: 42px; padding: 0 12px; border: 1px solid #E4E1DA; border-radius: 14px; background: #F5F4EF; font-size: 13px; min-width: 0; width: 100%; box-sizing: border-box';
const LBL = 'display: flex; flex-direction: column; gap: 4px; font-size: 12px; color: #5A5654';
const REMOVE = 'height: 40px; padding: 0 16px; background: #FFFFFF; color: #9B3B2F; border: 1px solid #9B3B2F; border-radius: 999px; font-weight: 500; font-size: 14px; cursor: pointer';

export default function Team() {
  const { act } = useDemo();
  const me = useStaff();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [events, setEvents] = useState<Ev[]>([]);
  const [form, setForm] = useState(EMPTY);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const load = useCallback(async () => {
    const r = await fetch('/api/admin/team').then((x) => x.json()).catch(() => null);
    if (r?.ok) { setRows(r.rows); setEvents(r.events); } else setRows([]);
  }, []);
  useEffect(() => { load(); }, [load]);

  const set = (patch: Partial<typeof EMPTY>) => { setForm({ ...form, ...patch }); setMsg(null); };
  const save = async () => {
    const r = await act({ type: 'admin.staff.save', staff: { ...form, id: form.id || undefined } });
    setMsg(r.ok ? { ok: true, text: `${form.name.trim()} saved` } : { ok: false, text: r.error ?? 'Could not save' });
    if (r.ok) { setForm(EMPTY); await load(); }
  };
  const remove = async (s: Row) => {
    if (!window.confirm(`Remove ${s.name} from the team? They can no longer sign in.`)) return;
    const r = await act({ type: 'admin.staff.remove', id: s.id });
    setMsg(r.ok ? { ok: true, text: `${s.name} removed` } : { ok: false, text: r.error ?? 'Could not remove' });
    if (r.ok) { if (form.id === s.id) setForm(EMPTY); await load(); }
  };
  const evName = (slug: string) => events.find((e) => e.slug === slug)?.name ?? slug;

  const aside = (
    <Section title={form.id ? `Edit ${form.name || 'account'}` : 'Add someone'} sub="They sign in with this work email and a code. No invitation is sent yet, so tell them yourself.">
      <label style={sx(LBL)}>Name<input aria-label="Name" value={form.name} onChange={(e) => set({ name: e.target.value })} style={sx(FIELD)} /></label>
      <label style={sx(LBL)}>Work email<input aria-label="Work email" type="email" value={form.email} onChange={(e) => set({ email: e.target.value })} style={sx(FIELD)} /></label>
      <label style={sx(LBL)}>Access
        <select aria-label="Access" value={form.role} onChange={(e) => set({ role: e.target.value })} style={sx(FIELD)}>
          <option value="event">Event team — only the events below</option>
          <option value="captures">CAPTURES staff — every event and Users</option>
        </select>
      </label>
      {form.role === 'event' && (
        <div role="group" aria-label="Events" style={sx('display: flex; flex-direction: column; gap: 2px')}>
          {events.map((e) => (
            <label key={e.slug} style={sx('display: flex; align-items: center; gap: 10px; min-height: 40px; font-size: 13px; cursor: pointer')}>
              <input type="checkbox" checked={form.events.includes(e.slug)} onChange={(x) => set({ events: x.target.checked ? [...form.events, e.slug] : form.events.filter((v) => v !== e.slug) })} style={{ width: 18, height: 18, accentColor: '#231F20', flex: 'none' }} />{e.name}
            </label>
          ))}
        </div>
      )}
      <div style={sx('display: flex; flex-wrap: wrap; gap: 8px; align-items: center')}>
        <Btn kind="primary" icon="check" onClick={save}>{form.id ? 'Save changes' : 'Add to team'}</Btn>
        {form.id && <Btn onClick={() => { setForm(EMPTY); setMsg(null); }}>Cancel</Btn>}
      </div>
      {msg && <span role="status" style={{ fontSize: 13, color: msg.ok ? '#2F6B4F' : '#9B3B2F' }}>{msg.text}</span>}
    </Section>
  );

  return (
    <AdminShell nav="org" rail="Users" staffOnly crumbs={['Users']} subtabs={USER_TABS} currentTab="/admin/members/team" aside={aside}>
      <TitleBlock title="Users — team" sub="Everyone who can sign in to this admin side. CAPTURES staff open every event; an event team opens only its own events." right={<Chip kind="ink">CAPTURES staff only</Chip>} />
      <div style={sx('background: #FFFFFF; border-radius: 20px; padding: 14px 16px')}>
        <Table cols="minmax(0, 1.2fr) minmax(0, 1.2fr) 190px" head={['Person', 'Access', '']}
          rows={(rows ?? []).map((s) => [
            <span key="n" style={sx('display: flex; flex-direction: column; min-width: 0')}><b style={{ fontSize: 14, fontWeight: 600 }}>{s.name}{s.email === me?.email ? ' · you' : ''}</b><span style={{ fontSize: 12, color: MUTED, overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.email}</span></span>,
            <span key="a" style={{ fontSize: 13, color: MUTED }}>{s.role === 'captures' ? 'CAPTURES staff · every event' : s.events.map(evName).join(' · ') || 'No event'}</span>,
            <span key="b" style={sx('display: flex; gap: 8px; justify-content: flex-end')}>
              <Btn onClick={() => { setForm({ id: s.id, email: s.email, name: s.name, role: s.role, events: s.events }); setMsg(null); }}>Edit</Btn>
              {s.email !== me?.email && <button type="button" aria-label={`Remove ${s.name}`} onClick={() => remove(s)} style={sx(REMOVE)}>Remove</button>}
            </span>,
          ])} />
        {rows === null && <Note>Loading…</Note>}
      </div>
      <Note icon="lock">Every change here is logged. You cannot remove yourself or take away your own CAPTURES access, so the team always keeps one CAPTURES account.</Note>
    </AdminShell>
  );
}
