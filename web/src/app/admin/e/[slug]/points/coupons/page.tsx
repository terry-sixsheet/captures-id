'use client';
/** W2 — Coupons for this event: a simple list to add, edit, turn off or remove coupons (27 Oct, Krit: "coupon งานง่ายๆ ในแต่ละ event").
 * The list is saved per event (data/coupons.ts) and is exactly what guests see in C1. Design: design/project/W2-Coupons.dc.html */
import { useState } from 'react';
import { useParams } from 'next/navigation';
import { AdminShell, ae, Btn, Chip, Field, Note, PhonePreview, Section, Stats, Table, TitleBlock, Toggle } from '@/components/admin/ui';
import { POINT_TABS } from '@/data/admin-points';
import { prefixFrom, redemptionsOf, useCoupons, type Coupon } from '@/data/coupons';
import { eventBySlug } from '@/data/sample';
import { useDemo } from '@/lib/demo';

type Draft = { th: string; en: string; cost: string; stock: string; perPerson: string; whereTh: string; whereEn: string };
const EMPTY: Draft = { th: '', en: '', cost: '50', stock: '100', perPerson: '1', whereTh: '', whereEn: '' };
const LINK = { all: 'unset', cursor: 'pointer', fontSize: 13, textDecoration: 'underline', minHeight: 44, display: 'inline-flex', alignItems: 'center' } as const;
const num = (s: string) => Math.max(0, Math.floor(Number(s.replace(/[^\d]/g, '')) || 0));

export default function Coupons() {
  const { slug } = useParams<{ slug: string }>();
  const event = eventBySlug(slug);
  const { demo } = useDemo();
  const { coupons, save } = useCoupons(slug);
  const [editing, setEditing] = useState<string | 'new' | null>(null);
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [formKey, setFormKey] = useState(0);
  const redeemed = (id: string) => redemptionsOf(demo, slug).filter((r) => r.couponId === id).length;

  const open = (c?: Coupon) => {
    setEditing(c ? c.id : 'new');
    setDraft(c ? { th: c.th, en: c.en, cost: String(c.cost), stock: String(c.stock), perPerson: String(c.perPerson), whereTh: c.whereTh, whereEn: c.whereEn } : EMPTY);
    setFormKey((k) => k + 1);
  };
  const set = (k: keyof Draft) => (v: string) => setDraft((d) => ({ ...d, [k]: v }));
  const ok = draft.th.trim() !== '' && num(draft.cost) > 0 && num(draft.stock) > 0;

  const submit = () => {
    if (!ok) return;
    const base = { th: draft.th.trim(), en: draft.en.trim() || draft.th.trim(), cost: num(draft.cost), perPerson: Math.max(1, num(draft.perPerson)), whereTh: draft.whereTh.trim(), whereEn: draft.whereEn.trim() || draft.whereTh.trim() };
    if (editing === 'new') {
      const stock = num(draft.stock);
      save([...coupons, { ...base, id: `cp-${Date.now().toString(36)}`, stock, left: stock, on: true, icon: 'gift', prefix: prefixFrom(base.en) }]);
    } else {
      // Changing the stock keeps what was already given out: left = new stock − used so far.
      save(coupons.map((c) => (c.id === editing ? { ...c, ...base, stock: num(draft.stock), left: Math.max(0, num(draft.stock) - (c.stock - c.left)) } : c)));
    }
    setEditing(null);
  };
  const remove = (id: string) => { save(coupons.filter((c) => c.id !== id)); if (editing === id) setEditing(null); };
  const toggle = (id: string, on: boolean) => save(coupons.map((c) => (c.id === id ? { ...c, on } : c)));

  const shown = coupons.filter((c) => c.on);
  const lowest = [...shown].sort((a, b) => a.left / a.stock - b.left / b.stock)[0];

  return (
    <AdminShell crumbs={[['Points & coupons', ae('/points')], 'Coupons']} current="Points & coupons" subtabs={POINT_TABS} currentTab={ae('/points/coupons')}
      aside={<>
        <PhonePreview label="What guests see (C1)" href={`/e/${slug}/points`}>
          <span style={{ fontSize: 11, color: '#5A5654' }}>แลกคูปอง · {event.name}</span>
          {shown.map((x) => (
            <div key={x.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#FFFFFF', borderRadius: 14, padding: '8px 10px', gap: 8 }}>
              <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}><b style={{ fontSize: 12, fontWeight: 600 }}>{x.th}</b><span style={{ fontSize: 10, color: '#5A5654' }}>{x.cost} แต้ม · เหลือ {x.left}</span></span>
              <span style={{ fontSize: 10, background: x.left ? '#231F20' : '#E4E1DA', color: x.left ? '#FFFFFF' : '#5A5654', padding: '4px 10px', borderRadius: 999 }}>{x.left ? 'แลก' : 'หมด'}</span>
            </div>
          ))}
          {shown.length === 0 && <span style={{ fontSize: 11, color: '#5A5654' }}>งานนี้ยังไม่มีคูปองให้แลก</span>}
        </PhonePreview>
        <Stats title="Coupons" sub={`This event only · ${event.name}`}
          rows={[['Showing to guests', `${shown.length} of ${coupons.length}`], ['Left in stock', String(shown.reduce((s, c) => s + c.left, 0))], ['Lowest stock', lowest ? `${lowest.th} · ${lowest.left} left` : '—']]} />
      </>}>
      <TitleBlock title="Coupons — this event only"
        sub="Guests spend this event’s points on a coupon and get a one-time code. Coupons and points never move to another event."
        right={<Btn kind="primary" icon="plus" onClick={() => open()}>New coupon</Btn>} />

      {editing && (
        <Section key={formKey} title={editing === 'new' ? 'New coupon' : `Edit: ${draft.th || 'coupon'}`} sub="Guests see the change right away. Codes already given out keep working." num={1}>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Field label="Name (Thai) *" value={draft.th} onChange={set('th')} />
            <Field label="Name (English)" value={draft.en} onChange={set('en')} />
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Field label="Points *" value={draft.cost} onChange={set('cost')} mono />
            <Field label="How many *" value={draft.stock} onChange={set('stock')} mono />
            <Field label="Per guest" value={draft.perPerson} onChange={set('perPerson')} mono />
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Field label="Where to use (Thai)" value={draft.whereTh} onChange={set('whereTh')} />
            <Field label="Where to use (English)" value={draft.whereEn} onChange={set('whereEn')} />
          </div>
          <Note>Each redemption makes a one-time code (e.g. {prefixFrom(draft.en || draft.th || 'coupon')}7K2M-Q9). Staff check and mark it used in Redemptions &amp; code check.</Note>
          <div style={{ display: 'flex', gap: 8 }}>
            <Btn kind="primary" icon="check" onClick={submit} style={ok ? undefined : { opacity: 0.45, cursor: 'not-allowed' }}>{editing === 'new' ? 'Add coupon' : 'Save'}</Btn>
            <Btn onClick={() => setEditing(null)}>Cancel</Btn>
          </div>
          {!ok && <span style={{ fontSize: 12, color: '#5A5654' }}>Fill in the Thai name, points and how many.</span>}
        </Section>
      )}

      <Section title="Coupons in this event" sub="Turn one off to hide it from guests. Remove deletes it from the list; codes already given out stay valid." num={editing ? 2 : 1}>
        {coupons.length === 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-start', fontSize: 14, color: '#5A5654' }}>
            No coupons yet. Add the first one — guests will see it on their Points page.
            <Btn kind="primary" icon="plus" onClick={() => open()}>New coupon</Btn>
          </div>
        ) : (
          <Table cols="48px minmax(0, 1fr) 56px 84px 64px 74px 112px" head={['On', 'Coupon', 'Points', 'Left', 'Per guest', 'Redeemed', '']}
            rows={coupons.map((x) => [
              <Toggle key="t" on={x.on} onChange={(v) => toggle(x.id, v)} label={`Show ${x.en} to guests`} />,
              <span key="n" style={{ display: 'flex', flexDirection: 'column', opacity: x.on ? 1 : 0.45 }}><b style={{ fontWeight: 600, fontSize: 14 }}>{x.th}</b><span style={{ fontSize: 12, color: '#5A5654' }}>{x.en}</span></span>,
              <span key="c" style={{ fontVariantNumeric: 'tabular-nums' }}>{x.cost}</span>,
              x.left === 0 ? <Chip key="l" kind="warn">Gone · {x.stock}</Chip> : <span key="l" style={{ fontVariantNumeric: 'tabular-nums' }}>{x.left} / {x.stock}</span>,
              <span key="p" style={{ fontVariantNumeric: 'tabular-nums' }}>{x.perPerson}</span>,
              <span key="r" style={{ fontVariantNumeric: 'tabular-nums' }}>{x.stock - x.left || redeemed(x.id)}</span>,
              <span key="a" style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => open(x)} style={LINK}>Edit</button>
                <button type="button" onClick={() => remove(x.id)} style={LINK}>Remove</button>
              </span>,
            ])} />
        )}
      </Section>
    </AdminShell>
  );
}
