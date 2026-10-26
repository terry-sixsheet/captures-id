'use client';
/** W1 — Points: rules for this event. Design: design/project/W1-PointRules.dc.html */
import { AdminShell, ae, Btn, Chip, Field, Note, PhonePreview, Section, Setting, SoftCard, Stats, Table, TitleBlock, ToggleRow } from '@/components/admin/ui';
import { POINT_TABS } from '@/data/admin-points';

const EARN: [string, string, string, string, string][] = [
  ['04', 'Capture', '20', 'Per booth session · max 3', 'CAPTURES booth API · session complete'],
  ['03', 'Play', '15', 'Once', 'Guest scans the staff QR (B7)'],
  ['07', 'Game', '5', 'Per game · max 25', 'Server-timed result'],
];

export default function PointRules() {
  return (
    <AdminShell crumbs={[['Points & coupons', ae('/points')], 'Point rules']} current="Points & coupons" subtabs={POINT_TABS} currentTab={ae('/points')}
      aside={<>
        <PhonePreview label="Guest preview (C1)" href="/e/nike-move-bkk/points">
          <span style={{ fontSize: 11, color: '#5A5654' }}>C1 · แต้มและคูปอง</span>
          <div style={{ background: '#111111', color: '#FFFFFF', borderRadius: 16, padding: 12 }}>
            <span style={{ fontSize: 10, color: '#BDBDBD' }}>แต้มของงานนี้</span>
            <b style={{ display: 'block', fontSize: 28, fontWeight: 600 }}>70 <span style={{ fontSize: 12 }}>แต้ม</span></b>
          </div>
          {[['ตู้ CAPTURES · B-04', 20], ['07 Game · 3 เกม', 15], ['03 Play · ผลจากบูธ', 15]].map(([t, p]) => (
            <SoftCard key={t as string} style={{ flexDirection: 'row', justifyContent: 'space-between', fontSize: 11 }}><span>{t}</span><b>+{p}</b></SoftCard>
          ))}
        </PhonePreview>
        <Stats title="Points today" rows={[['Points given', '168,420'], ['Guests with points', '2,310 · 96%', 96], ['From the CAPTURES booth', '33,000 · 20%', 20], ['Average per guest', '73'], ['Spent on coupons', '51,230 · 30%', 30]]} />
      </>}>
      <TitleBlock title="Points — rules for this event"
        sub="Points belong to Nike Move Bangkok only — they never move to another event or brand. Guests earn them automatically when a stage is done and spend them on coupons (W2). Off by default for new events."
        right={<Chip kind="ok">On for this event</Chip>} />
      <Section title="Points for this event" num={1}>
        <ToggleRow label="Turn on points and coupons" sub="Guests see “แต้มและคูปอง” in their Profile tab (C1)" />
        <Setting label="Coupons can be redeemed until" sub="Unused points expire then"><Chip kind="ink">30 Nov 2026</Chip></Setting>
        <Setting label="Most points one guest can earn" sub="Stops farming; staff can still adjust"><Chip kind="ink">150</Chip></Setting>
      </Section>
      <Section title="Earn rules — Captures photos, Play and Game only" sub="No other stage gives points (Register, AI, Live Gallery and Profile earn nothing). Points are given only on success and stay in this event." num={2}>
        <Table cols="36px 120px 80px 1.1fr 1.6fr" head={['', 'Stage', 'Points', 'Limit', 'Comes in when']} highlight={3}
          rows={EARN.map(([c, n, p, lim, how]) => [<span key="c" style={{ color: '#5A5654' }}>{c}</span>, <b key="n">{n}</b>, <Field key="p" label="" value={p} mono wide={false} />, lim, <span key="h" style={{ color: '#5A5654' }}>{how}</span>])} />
      </Section>
      <Section title="CAPTURES booth → points" sub="The booth never sends points itself; it reports a finished session and the system adds the points." num={3}>
        <Setting label="Trigger" sub="Booth API: session complete (first photo ready)"><Chip kind="ink">Booth API</Chip></Setting>
        <Setting label="Same session reported twice" sub="Points are added once — keyed on the session ID"><Chip kind="ink">Once per session</Chip></Setting>
        <Setting label="Booth offline" sub="Points arrive when the booth syncs; the guest sees them then"><Chip kind="muted">Delayed, not lost</Chip></Setting>
        <ToggleRow label="Extra points for a print" sub="Off: printing is free and earns nothing extra" initial={false} />
        <Setting label="Phone number typed at the booth" sub="Points are held for that number and arrive when the owner claims with an SMS code (H10); dropped after 7 days"><Chip kind="ink">Held until claimed</Chip></Setting>
        <Note>Shown to the guest on the Captures booth tab (“+20 แต้ม จากตู้ CAPTURES”) and in the points history (C1).</Note>
      </Section>
      <Section title="Corrections" num={4}>
        <Setting label="Add or remove points by hand" sub="Event Admin only · needs a reason · written to the audit log"><Btn>Adjust a guest</Btn></Setting>
        <Setting label="Guest leaves the event" sub="Points and unused coupons are removed with the rest of the event data"><Chip kind="muted">Removed</Chip></Setting>
      </Section>
    </AdminShell>
  );
}
