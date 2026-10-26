'use client';
/** W3 — Redemptions & code check (staff at a pickup point). Design: design/project/W3-Redemptions.dc.html */
import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { AdminShell, ae, Btn, Chip, Field, Note, PhonePreview, QR, Section, Setting, Stats, Table, TitleBlock } from '@/components/admin/ui';
import { POINT_TABS } from '@/data/admin-points';
import { useDemo } from '@/lib/demo';
import { sx } from '@/lib/sx';

type Row = { time: string; guest: string; coupon: string; code: string; cost: number; used: boolean; by: string };
type Stats = { issued: number; used: number; unused: number };

const STAFF = 'Fah J. · Register Booth'; // until team sign-in (A2) is on the database
const norm = (s: string) => s.trim().toUpperCase();

export default function Redemptions() {
  const { slug } = useParams<{ slug: string }>();
  const { act } = useDemo();
  const [rows, setRows] = useState<Row[]>([]);
  const [stats, setStats] = useState<Stats>({ issued: 0, used: 0, unused: 0 });
  const [code, setCode] = useState('');
  const [checked, setChecked] = useState<string | null>(null);
  const [fk, setFk] = useState(0); // remount the code field when a row fills it

  // Every code given out in this event, from the database (all guests, not just this browser's).
  const load = useCallback(async () => {
    const r = await fetch(`/api/admin/redemptions?event=${slug}`).then((x) => x.json()).catch(() => null);
    if (r?.ok) { setRows(r.rows); setStats(r.stats); }
  }, [slug]);
  useEffect(() => { load(); }, [load]);
  const all = rows;
  const hit = checked ? all.find((r) => norm(r.code) === norm(checked)) : undefined;

  const markUsed = async (c: string) => { await act({ type: 'code.used', code: c, by: STAFF }); await load(); };

  return (
    <AdminShell crumbs={[['Points & coupons', ae('/points')], 'Redemptions & code check']} current="Points & coupons" subtabs={POINT_TABS} currentTab={ae('/points/redemptions')}
      aside={<>
        <PhonePreview label="Guest preview (C3)" href={`/e/${slug}/points/code`}>
          <span style={{ fontSize: 11, color: '#5A5654' }}>C3 · คูปองของฉัน</span>
          <div style={sx('background: #FFFFFF; border-radius: 16px; padding: 12px; display: flex; flex-direction: column; align-items: center; gap: 8px')}>
            <span style={{ fontSize: 10, color: '#5A5654' }}>โค้ดของคุณ</span>
            <b style={{ fontSize: 18, fontWeight: 600, letterSpacing: '0.04em' }}>{all[0]?.code ?? 'NMV-····-····'}</b>
            <QR size={90} label="Coupon QR" />
            <span style={{ fontSize: 10, color: '#5A5654' }}>ยังไม่ใช้ · หมดอายุ 30 พ.ย. 2569</span>
          </div>
        </PhonePreview>
        <Stats title="Codes" rows={[['Issued', String(stats.issued)], ['Used', `${stats.used}${stats.issued ? ` · ${Math.round(100 * stats.used / stats.issued)}%` : ''}`, stats.issued ? Math.round(100 * stats.used / stats.issued) : 0], ['Unused', String(stats.unused)], ['Expired', '0']]} />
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
      <Section title="Redeemed" sub={`${all.length} · newest first`} num={2}>
        <Table cols="60px 80px minmax(0, 1.4fr) 1.3fr 90px 1.3fr" head={['Time', 'Guest', 'Coupon', 'Code', 'Status', 'Used by']} highlight={hit ? all.indexOf(hit) : undefined}
          rows={all.map((r) => [
            <span key="t" style={{ color: '#5A5654', fontVariantNumeric: 'tabular-nums' }}>{r.time}</span>,
            <b key="g">{r.guest}</b>,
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
