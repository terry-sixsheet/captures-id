'use client';
/** W1 — Points: rules for this event, read from and saved to PointRule (admin.pointRules.save); the guest's C1 and P6 read the same numbers. Design: design/project/W1-PointRules.dc.html */
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { AdminShell, ae, Btn, Chip, Note, PhonePreview, Section, Setting, SoftCard, Stats, Table, TitleBlock, ToggleRow } from '@/components/admin/ui';
import { POINT_TABS } from '@/data/admin-points';
import { eventBySlug } from '@/data/sample';
import { useDemo, type PointRule } from '@/lib/demo';
import type { PointRuleInput } from '@/lib/actions';
import type { Reports } from '@/server/admin';
import { sx } from '@/lib/sx';

const STAFF = 'Krit C.'; // until team sign-in (A2) is on the database
/** The three earn rules (27 Oct 2026): stage, name, limit kind, how the limit reads, when the points come in. */
const EARN: { stage: '04' | '03' | '07'; name: string; limitKind: 'per_session' | 'once' | 'per_game'; limit: (cap: number | null) => string; how: string; capLabel?: string }[] = [
  { stage: '04', name: 'Capture', limitKind: 'per_session', limit: (c) => `Per booth session${c ? ` · max ${c}` : ''}`, how: 'CAPTURES booth API · session complete', capLabel: 'Max sessions' },
  { stage: '03', name: 'Play', limitKind: 'once', limit: () => 'Once', how: 'Guest scans the staff QR (B7)' },
  { stage: '07', name: 'Game', limitKind: 'per_game', limit: (c) => `Per game${c ? ` · max ${c}` : ''}`, how: 'Server-timed result', capLabel: 'Max points' },
];
const DEFAULTS: Record<string, { points: number; cap: number | null }> = { '04': { points: 20, cap: 3 }, '03': { points: 15, cap: null }, '07': { points: 5, cap: 25 } };
const num = (s: string) => Math.max(0, Math.floor(Number(s.replace(/[^\d]/g, '')) || 0));
const n = (x: number) => x.toLocaleString('en-US');

function NumBox({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <input type="text" inputMode="numeric" aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}
      style={sx('width: 64px; height: 38px; padding: 0 10px; border: 1px solid #E4E1DA; border-radius: 12px; background: #F5F4EF; font-size: 13px; font-variant-numeric: tabular-nums; text-align: right')} />
  );
}

export default function PointRules() {
  const { slug } = useParams<{ slug: string }>();
  const event = eventBySlug(slug);
  const { demo, act } = useDemo();
  const saved: PointRule[] = demo.pointRules[slug] ?? [];
  const [draft, setDraft] = useState<Record<string, { points: string; cap: string }>>({});
  const [msg, setMsg] = useState('');
  const [r, setR] = useState<Reports | null>(null);
  useEffect(() => { fetch(`/api/admin/reports?event=${slug}`).then((x) => x.json()).then((x) => { if (x.ok) setR(x); }).catch(() => {}); }, [slug]);

  const current = (stage: string) => saved.find((x) => x.stage === stage) ?? { stage, ...DEFAULTS[stage], limitKind: EARN.find((e) => e.stage === stage)!.limitKind };
  const val = (stage: string) => draft[stage] ?? { points: String(current(stage).points), cap: current(stage).cap == null ? '' : String(current(stage).cap) };
  const setVal = (stage: string, k: 'points' | 'cap') => (v: string) => { setMsg(''); setDraft((d) => ({ ...d, [stage]: { ...val(stage), [k]: v } })); };
  const dirty = Object.keys(draft).length > 0;

  const save = async () => {
    const rules: PointRuleInput[] = EARN.map((e) => ({ stage: e.stage, points: num(val(e.stage).points), limitKind: e.limitKind, cap: e.limitKind === 'once' ? null : num(val(e.stage).cap) || null }));
    const res = await act({ type: 'admin.pointRules.save', slug, rules, by: STAFF });
    if (res.ok) { setDraft({}); setMsg('Saved — guests see the new numbers on their points page (C1) right away.'); } else setMsg(`Could not save: ${res.error}`);
  };
  const preview = EARN.map((e) => ({ ...e, points: num(val(e.stage).points), cap: num(val(e.stage).cap) || null }));

  return (
    <AdminShell crumbs={[['Points & coupons', ae('/points')], 'Point rules']} current="Points & coupons" subtabs={POINT_TABS} currentTab={ae('/points')}
      aside={<>
        <PhonePreview label="Guest preview (C1)" href={`/e/${slug}/points`}>
          <span style={{ fontSize: 11, color: '#5A5654' }}>C1 · แต้มและคูปอง</span>
          <div style={{ background: '#111111', color: '#FFFFFF', borderRadius: 16, padding: 12 }}>
            <span style={{ fontSize: 10, color: '#BDBDBD' }}>แต้มของงานนี้</span>
            <b style={{ display: 'block', fontSize: 28, fontWeight: 600 }}>{demo.points[slug] ?? 0} <span style={{ fontSize: 12 }}>แต้ม</span></b>
          </div>
          <span style={{ fontSize: 11, fontWeight: 600 }}>ทำอะไรได้แต้ม</span>
          {preview.map((e) => (
            <SoftCard key={e.stage} style={{ flexDirection: 'row', justifyContent: 'space-between', fontSize: 11 }}>
              <span>{e.stage === '04' ? 'ถ่ายรูปที่ตู้ CAPTURES' : e.stage === '03' ? 'เล่นที่ Play Booth' : 'เล่นเกม'}</span>
              <b>{e.stage === '04' ? `+${e.points} / รอบ${e.cap ? ` · สูงสุด ${e.cap} รอบ` : ''}` : e.stage === '03' ? `+${e.points}` : `+${e.points} / เกม${e.cap ? ` · สูงสุด ${e.cap}` : ''}`}</b>
            </SoftCard>
          ))}
        </PhonePreview>
        <Stats title="Points so far" sub={`This event only · ${event.name}`} rows={r ? [
          ['Points given', n(r.points.given)],
          ['Guests with points', `${n(r.points.guests)}${r.registered ? ` · ${Math.round((100 * r.points.guests) / r.registered)}%` : ''}`, r.registered ? Math.round((100 * r.points.guests) / r.registered) : 0],
          ['From the CAPTURES booth', `${n(r.points.fromBooth)}${r.points.given ? ` · ${Math.round((100 * r.points.fromBooth) / r.points.given)}%` : ''}`, r.points.given ? Math.round((100 * r.points.fromBooth) / r.points.given) : 0],
          ['Average per guest', n(r.points.average)],
          ['Spent on coupons', `${n(r.points.spent)}${r.points.given ? ` · ${Math.round((100 * r.points.spent) / r.points.given)}%` : ''}`, r.points.given ? Math.round((100 * r.points.spent) / r.points.given) : 0],
        ] : [['Points given', '…']]} />
      </>}>
      <TitleBlock title="Points — rules for this event"
        sub={`Points belong to ${event.name} only — they never move to another event or brand. Guests earn them automatically when a stage is done and spend them on coupons (W2). Off by default for new events.`}
        right={<Chip kind="ok">On for this event</Chip>} />
      <Section title="Points for this event" num={1}>
        <ToggleRow label="Turn on points and coupons" sub="Guests see “แต้มและคูปอง” in their Profile tab (C1)" />
        {/* sample: the redeem-until date and the per-guest ceiling are not in the database yet */}
        <Setting label="Coupons can be redeemed until" sub="Unused points expire then"><Chip kind="ink">30 Nov 2026</Chip></Setting>
        <Setting label="Most points one guest can earn" sub="Stops farming; staff can still adjust"><Chip kind="ink">150</Chip></Setting>
      </Section>
      <Section title="Earn rules — Captures photos, Play and Game only" sub="No other stage gives points (Register, AI, Live Gallery and Profile earn nothing). Points are given only on success and stay in this event. Change a number and save." num={2}>
        <Table cols="36px 110px 90px 1.3fr 1.5fr" head={['', 'Stage', 'Points', 'Limit', 'Comes in when']} highlight={3}
          rows={EARN.map((e) => [
            <span key="c" style={{ color: '#5A5654' }}>{e.stage}</span>, <b key="n">{e.name}</b>,
            <NumBox key="p" label={`${e.name} points`} value={val(e.stage).points} onChange={setVal(e.stage, 'points')} />,
            <span key="l" style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              {e.limitKind === 'once' ? 'Once' : <>{e.limitKind === 'per_session' ? 'Per booth session' : 'Per game'} · {e.capLabel?.toLowerCase()} <NumBox label={`${e.name} ${e.capLabel}`} value={val(e.stage).cap} onChange={setVal(e.stage, 'cap')} /></>}
            </span>,
            <span key="h" style={{ color: '#5A5654' }}>{e.how}</span>,
          ])} />
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <Btn kind="primary" icon="check" onClick={save} style={dirty ? undefined : { opacity: 0.45, cursor: 'default' }}>Save rules</Btn>
          {dirty && <Btn onClick={() => { setDraft({}); setMsg(''); }}>Cancel</Btn>}
          {msg && <span style={{ fontSize: 12, color: msg.startsWith('Saved') ? '#2F6B4F' : '#9B3B2F' }}>{msg}</span>}
        </div>
        <Note>Changes apply to points earned from now on; points already given stay as they are. An empty limit means no cap.</Note>
      </Section>
      <Section title="CAPTURES booth → points" sub="The booth never sends points itself; it reports a finished session and the system adds the points." num={3}>
        <Setting label="Trigger" sub="Booth API: session complete (first photo ready)"><Chip kind="ink">Booth API</Chip></Setting>
        <Setting label="Same session reported twice" sub="Points are added once — keyed on the session ID"><Chip kind="ink">Once per session</Chip></Setting>
        <Setting label="Booth offline" sub="Points arrive when the booth syncs; the guest sees them then"><Chip kind="muted">Delayed, not lost</Chip></Setting>
        <ToggleRow label="Extra points for a print" sub="Off: printing is free and earns nothing extra" initial={false} />
        <Setting label="Phone number typed at the booth" sub="Points are held for that number and arrive when the owner claims with an SMS code (H10); dropped after 7 days"><Chip kind="ink">Held until claimed</Chip></Setting>
        <Note>Shown to the guest on the Captures booth tab (“+{current('04').points} แต้ม จากตู้ CAPTURES”) and in the points history (C1).</Note>
      </Section>
      <Section title="Corrections" num={4}>
        <Setting label="Add or remove points by hand" sub="Event Admin only · needs a reason · written to the audit log"><Btn>Adjust a guest</Btn></Setting>
        <Setting label="Guest leaves the event" sub="Points and unused coupons are removed with the rest of the event data"><Chip kind="muted">Removed</Chip></Setting>
      </Section>
    </AdminShell>
  );
}
