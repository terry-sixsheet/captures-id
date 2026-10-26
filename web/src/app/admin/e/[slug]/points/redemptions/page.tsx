'use client';
/** W3 — Redemptions & code check (staff at a pickup point). Design: design/project/W3-Redemptions.dc.html */
import { useState } from 'react';
import { useParams } from 'next/navigation';
import { AdminShell, ae, Btn, Chip, Field, Note, PhonePreview, QR, Section, Setting, Stats, Table, TitleBlock } from '@/components/admin/ui';
import { POINT_TABS } from '@/data/admin-points';
import { couponsOf, redemptionsOf } from '@/data/coupons';
import { useDemo } from '@/lib/demo';
import { sx } from '@/lib/sx';

type Row = { time: string; guest: string; coupon: string; code: string; cost: number; used: boolean; by: string; fromDemo?: boolean };

const START: Row[] = [
  { time: '14:52', guest: 'Best', coupon: 'ลด 20% Nike Store สยาม', code: 'NMV20-7K2M-Q9', cost: 80, used: false, by: '—' },
  { time: '14:49', guest: 'Nat', coupon: 'ถุงผ้า Nike Move', code: 'NMV-TOTE-3H8D', cost: 50, used: false, by: '—' },
  { time: '14:47', guest: 'Pond', coupon: 'Gatorade 1 ขวด', code: 'NMV-GTRD-5R2V', cost: 30, used: true, by: 'Beam S. · Play Booth · 14:51' },
  { time: '14:40', guest: 'Fai', coupon: 'ลด 20% Nike Store สยาม', code: 'NMV20-1X7N-B4', cost: 80, used: true, by: 'Nike Store (CSV)' },
  { time: '14:33', guest: 'Mew', coupon: 'เสื้อ Nike Run Club', code: 'NMV-TEE-8L3F', cost: 150, used: false, by: '—' },
];
const STAFF = 'Fah J. · Register Booth';
const now = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
const norm = (s: string) => s.trim().toUpperCase();

export default function Redemptions() {
  const { slug } = useParams<{ slug: string }>();
  const { demo, update } = useDemo();
  const [rows, setRows] = useState<Row[]>(START);
  const [code, setCode] = useState('NMV-TOTE-3H8D');
  const [checked, setChecked] = useState<string | null>('NMV-TOTE-3H8D');
  const [fk, setFk] = useState(0); // remount the code field when a row fills it

  // Codes the guest redeemed in this browser (C2) show on top, so the whole loop can be clicked through.
  const demoRows: Row[] = redemptionsOf(demo, slug).map((r) => {
    const cp = couponsOf(demo, slug).find((x) => x.id === r.couponId);
    return { time: r.at, guest: demo.member.nickname, coupon: r.th ?? cp?.th ?? r.couponId, code: r.code, cost: r.cost ?? cp?.cost ?? 0, used: r.used, by: r.used ? STAFF : '—', fromDemo: true };
  }).reverse();
  const all = [...demoRows, ...rows];
  const hit = checked ? all.find((r) => norm(r.code) === norm(checked)) : undefined;

  const markUsed = (c: string) => {
    const t = now();
    if (demoRows.some((r) => norm(r.code) === norm(c))) update((d) => ({ redemptions: d.redemptions.map((r) => (norm(r.code) === norm(c) ? { ...r, used: true } : r)) }));
    setRows((rs) => rs.map((r) => (norm(r.code) === norm(c) ? { ...r, used: true, by: `${STAFF} · ${t}` } : r)));
  };

  return (
    <AdminShell crumbs={[['Points & coupons', ae('/points')], 'Redemptions & code check']} current="Points & coupons" subtabs={POINT_TABS} currentTab={ae('/points/redemptions')}
      aside={<>
        <PhonePreview label="Guest preview (C3)" href={`/e/${slug}/points/code`}>
          <span style={{ fontSize: 11, color: '#5A5654' }}>C3 · คูปองของฉัน</span>
          <div style={sx('background: #FFFFFF; border-radius: 16px; padding: 12px; display: flex; flex-direction: column; align-items: center; gap: 8px')}>
            <span style={{ fontSize: 10, color: '#5A5654' }}>โค้ดของคุณ</span>
            <b style={{ fontSize: 18, fontWeight: 600, letterSpacing: '0.04em' }}>NMV20-7K2M-Q9</b>
            <QR size={90} label="Coupon QR" />
            <span style={{ fontSize: 10, color: '#5A5654' }}>ยังไม่ใช้ · หมดอายุ 30 พ.ย. 2569</span>
          </div>
        </PhonePreview>
        <Stats title="Codes" rows={[['Issued', '918'], ['Used', '604 · 66%', 66], ['Unused', '314'], ['Expired', '0']]} />
      </>}>
      <TitleBlock title="Redemptions & code check"
        sub="Every coupon a guest redeemed, and a quick check for staff at a pickup point. Marking a code used is logged."
        right={<Btn icon="up">Export CSV</Btn>} />
      <Section title="Check a code" sub="Type or scan the guest’s code (QR on their coupon page, C3)." num={1}>
        <form onSubmit={(e) => { e.preventDefault(); setChecked(code); }} style={{ display: 'flex', gap: 10, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <Field key={fk} label="Code" value={code} mono onChange={(v) => { setCode(v); setChecked(null); }} />
          <button type="submit" style={sx('height: 42px; padding: 0 20px; background: #231F20; color: #FFFFFF; border: 1px solid #231F20; border-radius: 999px; font-weight: 500; font-size: 14px; cursor: pointer')}>Check</button>
        </form>
        {checked && hit && !hit.used && (
          <div style={sx('background: #F2F8D9; border-radius: 16px; padding: 14px 16px; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px')}>
            <span style={sx('display: flex; flex-direction: column; gap: 2px')}>
              <b style={{ fontSize: 15 }}>{hit.coupon} · valid</b>
              <span style={{ fontSize: 13, color: '#5A5654' }}>{hit.guest} · redeemed {hit.time} · {hit.cost} points · not used yet</span>
            </span>
            <Btn kind="primary" icon="check" onClick={() => markUsed(hit.code)}>Mark as used</Btn>
          </div>
        )}
        {checked && hit && hit.used && (
          <div role="status" style={sx('background: #FBF1E2; border-radius: 16px; padding: 14px 16px; display: flex; flex-direction: column; gap: 2px')}>
            <b style={{ fontSize: 15 }}>{hit.coupon} · already used</b>
            <span style={{ fontSize: 13, color: '#5A5654' }}>Used{hit.by !== '—' ? ` by ${hit.by}` : ''} · can’t be used again</span>
          </div>
        )}
        {checked && !hit && (
          <div role="status" style={sx('background: #F5F4EF; border-radius: 16px; padding: 14px 16px; display: flex; flex-direction: column; gap: 2px')}>
            <b style={{ fontSize: 15 }}>Code not found</b>
            <span style={{ fontSize: 13, color: '#5A5654' }}>“{checked}” isn’t a code from Nike Move Bangkok. Check the letters, or ask the guest to open their coupon (C3).</span>
          </div>
        )}
        <Note>A used, expired or unknown code shows why in plain words — e.g. “Used at 14:49 by Fah J.” — and can’t be used again.</Note>
      </Section>
      <Section title="Redeemed today" sub={`${918 + demoRows.length} · newest first`} num={2}>
        <Table cols="60px 80px minmax(0, 1.4fr) 1.3fr 90px 1.3fr" head={['Time', 'Guest', 'Coupon', 'Code', 'Status', 'Used by']} highlight={hit ? all.indexOf(hit) : undefined}
          rows={all.map((r) => [
            <span key="t" style={{ color: '#5A5654', fontVariantNumeric: 'tabular-nums' }}>{r.time}</span>,
            <b key="g">{r.guest}{r.fromDemo && <span style={{ fontSize: 11, color: '#5A5654', fontWeight: 400 }}> · demo</span>}</b>,
            r.coupon,
            <button key="c" type="button" onClick={() => { setCode(r.code); setChecked(r.code); setFk((k) => k + 1); }} title="Check this code"
              style={{ all: 'unset', cursor: 'pointer', fontSize: 12, fontVariantNumeric: 'tabular-nums', textDecoration: 'underline', textDecorationColor: '#E4E1DA' }}>{r.code}</button>,
            <Chip key="s" kind={r.used ? 'ok' : 'warn'}>{r.used ? 'Used' : 'Issued'}</Chip>,
            <span key="b" style={{ color: '#5A5654' }}>{r.by}</span>,
          ])} />
      </Section>
      <Section title="Store codes" sub="Codes Nike checks at its own till." num={3}>
        <Setting label="How we learn a store code was used" sub="Nike sends a daily CSV of used codes (or an API later)"><Chip kind="warn">Open — agree with Nike</Chip></Setting>
        <Setting label="Report to the brand" sub="Redeemed and used per coupon, every day at 09:00"><Chip kind="ink">Daily</Chip></Setting>
      </Section>
    </AdminShell>
  );
}
