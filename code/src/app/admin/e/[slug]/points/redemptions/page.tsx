'use client';
/** W3 — Coupon check: every code given out + a quick check for staff at a pickup point (back on 21 Nov 2026, Krit). Design: design/project/W3-Redemptions.dc.html */
import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { AdminShell, Btn, Chip, Field, Note, Section, Stats, Table, TitleBlock } from '@/components/admin/ui';
import { useDemo } from '@/lib/demo';
import { sx } from '@/lib/sx';

type Row = { time: string; guest: string; coupon: string; code: string; cost: number; used: boolean; by: string };
type Stats = { issued: number; used: number; unused: number };

const norm = (s: string) => s.replace(/[\s-]/g, '').toUpperCase(); // case, spaces and dashes don't matter

export default function Redemptions() {
  const { slug } = useParams<{ slug: string }>();
  const { act } = useDemo();
  const [rows, setRows] = useState<Row[]>([]);
  const [stats, setStats] = useState<Stats>({ issued: 0, used: 0, unused: 0 });
  const [code, setCode] = useState('');
  const [checked, setChecked] = useState<string | null>(null);
  const [fk, setFk] = useState(0); // remount the code field when a row fills it
  const [show, setShow] = useState<'all' | 'issued' | 'used'>('all');
  const [limit, setLimit] = useState(20); // newest first; staff rarely need more than the latest codes

  // Every code given out in this event, from the database (all guests, not just this browser's).
  const load = useCallback(async () => {
    const r = await fetch(`/api/admin/redemptions?event=${slug}`).then((x) => x.json()).catch(() => null);
    if (r?.ok) { setRows(r.rows); setStats(r.stats); }
  }, [slug]);
  useEffect(() => { load(); }, [load]);
  const all = rows;
  const hit = checked ? all.find((r) => norm(r.code) === norm(checked)) : undefined;
  const listed = all.filter((r) => show === 'all' || (show === 'used' ? r.used : !r.used));
  const shown = listed.slice(0, limit);

  const [msg, setMsg] = useState('');
  const markUsed = async (c: string) => { const r = await act({ type: 'code.used', code: c }); setMsg(r.ok ? `${c} marked as used` : `Could not mark it used: ${r.error}`); await load(); };

  return (
    <AdminShell crumbs={['Coupon check']}
      aside={<Stats title="Codes" rows={[['Issued', String(stats.issued)], ['Used', `${stats.used}${stats.issued ? ` · ${Math.round(100 * stats.used / stats.issued)}%` : ''}`, stats.issued ? Math.round(100 * stats.used / stats.issued) : 0], ['Unused', String(stats.unused)], ['Expired', '0']]} />}>
      <TitleBlock title="Coupon check"
        sub="Every coupon a guest redeemed, and a quick check for staff at a pickup point. Marking a code used is logged and the guest sees “Used” right away."
        right={<>{msg && <span role="status" style={{ fontSize: 13, color: msg.startsWith('Could') ? '#9B3B2F' : '#2F6B4F', alignSelf: 'center' }}>{msg}</span>}<Btn icon="download" href={`/api/admin/export?event=${slug}&kind=redemptions`}>Export CSV</Btn></>} />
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
            <span style={{ fontSize: 13, color: '#5A5654' }}>“{checked}” isn’t a code from this event. Check the letters, or ask the guest to open their coupon (C3).</span>
          </div>
        )}
        <Note>A used or unknown code shows why in plain words — e.g. “Used by Fah J. · 14:49” — and can’t be used again.</Note>
      </Section>
      <Section title="Redeemed" sub={`${all.length} codes · newest first`} num={2}>
        <div role="group" aria-label="Show" style={sx('display: flex; gap: 6px; flex-wrap: wrap')}>
          {([['all', `All ${all.length}`], ['issued', `Not used ${all.filter((r) => !r.used).length}`], ['used', `Used ${all.filter((r) => r.used).length}`]] as const).map(([k, label]) => (
            <button key={k} type="button" aria-pressed={show === k} onClick={() => { setShow(k); setLimit(20); }}
              style={sx(`height: 34px; padding: 0 14px; border-radius: 999px; font-size: 13px; font-weight: 500; cursor: pointer; ${show === k ? 'background: #231F20; color: #FFFFFF; border: 1px solid #231F20' : 'background: #FFFFFF; color: #231F20; border: 1px solid #E4E1DA'}`)}>{label}</button>
          ))}
        </div>
        <Table cols="60px 80px minmax(0, 1.4fr) 1.3fr 90px 1.3fr" head={['Time', 'Guest', 'Coupon', 'Code', 'Status', 'Used by']} highlight={hit && shown.includes(hit) ? shown.indexOf(hit) : undefined}
          rows={shown.map((r) => [
            <span key="t" style={{ color: '#5A5654', fontVariantNumeric: 'tabular-nums' }}>{r.time}</span>,
            <b key="g">{r.guest}</b>,
            r.coupon,
            <button key="c" type="button" onClick={() => { setCode(r.code); setChecked(r.code); setFk((k) => k + 1); }} title="Check this code"
              style={{ all: 'unset', cursor: 'pointer', fontSize: 12, fontVariantNumeric: 'tabular-nums', textDecoration: 'underline', textDecorationColor: '#E4E1DA' }}>{r.code}</button>,
            <Chip key="s" kind={r.used ? 'ok' : 'warn'}>{r.used ? 'Used' : 'Issued'}</Chip>,
            <span key="b" style={{ color: '#5A5654' }}>{r.by}</span>,
          ])} />
        {listed.length > shown.length && <Btn onClick={() => setLimit((x) => x + 50)}>Show more ({listed.length - shown.length})</Btn>}
      </Section>
    </AdminShell>
  );
}
