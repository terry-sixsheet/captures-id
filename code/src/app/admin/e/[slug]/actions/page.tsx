'use client';
/**
 * Set up → Guest actions (Krit, 14 Nov 2026): simple links guests can open — like the Facebook page, add the LINE OA, follow on Instagram…
 * Saved in the event's config (Event.journey.actions); guests see the ones switched on in the event's Profile tab, in this order.
 * Taps are counted once per guest. No points: a plain link cannot be verified.
 */
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { AdminShell, Btn, Chip, Note, Section, Stats, TitleBlock, Toggle } from '@/components/admin/ui';
import { ACTION_KINDS, actionKind, validActionUrl, type ActionKind, type GuestAction } from '@/data/actions';
import { ActionBadge } from '@/components/ActionBadge';
import { useDemo } from '@/lib/demo';
import { sx } from '@/lib/sx';

const INPUT = 'height: 40px; padding: 0 12px; border: 1px solid #E4E1DA; border-radius: 12px; background: #F5F4EF; font-size: 13px; min-width: 0; width: 100%; box-sizing: border-box';
const LBL = 'display: flex; flex-direction: column; gap: 4px; font-size: 12px; color: #5A5654; min-width: 0';

export default function GuestActions() {
  const { slug } = useParams<{ slug: string }>();
  const { demo, act } = useDemo();
  const saved = demo.journey[slug]?.actions ?? [];
  const [list, setList] = useState<GuestAction[]>(saved);
  const [msg, setMsg] = useState('');
  const [taps, setTaps] = useState<Record<string, number>>({});
  const [joined, setJoined] = useState(0);
  const savedJson = JSON.stringify(saved);
  useEffect(() => { setList(JSON.parse(savedJson)); }, [savedJson]);
  useEffect(() => {
    fetch(`/api/admin/reports?event=${slug}`).then((r) => r.json()).then((r) => {
      if (!r.ok) return;
      setJoined(r.registered ?? 0);
      setTaps(Object.fromEntries((r.actions ?? []).map((x: { id: string; taps: number }) => [x.id, x.taps])));
    }).catch(() => {});
  }, [slug]);

  const changed = JSON.stringify(list) !== savedJson;
  const set = (i: number, patch: Partial<GuestAction>) => setList((l) => l.map((x, k) => (k === i ? { ...x, ...patch } : x)));
  const move = (i: number, d: number) => setList((l) => { const n = [...l]; const j = i + d; if (j < 0 || j >= n.length) return l; [n[i], n[j]] = [n[j], n[i]]; return n; });
  const add = (kind: ActionKind) => {
    const k = actionKind(kind);
    setList((l) => [...l, { id: `${kind}-${Date.now().toString(36)}`, kind, th: k.th, en: k.en, url: 'https://', on: true }]);
  };
  const problem = list.find((x) => !x.th.trim() && !x.en.trim()) ? 'Every action needs a label' : list.find((x) => !validActionUrl(x.url)) ? 'Every link must start with https://' : '';
  const save = async () => {
    const r = await act({ type: 'admin.actions.save', slug, actions: list });
    setMsg(r.ok ? 'Saved — guests see it right away' : `Could not save: ${r.error}`);
  };

  return (
    <AdminShell crumbs={['Guest actions']}
      right={<><Btn href={`/e/${slug}/profile`} icon="eye">Preview as guest</Btn>{msg && <span style={{ fontSize: 13, color: msg.startsWith('Could') ? '#9B3B2F' : '#2F6B4F', alignSelf: 'center' }}>{msg}</span>}</>}
      aside={<Stats title="Taps so far" sub={`${joined} guests with a pass · once per guest`} rows={list.filter((x) => x.on).map((x) => [x.en || x.th, String(taps[x.id] ?? 0)] as const)} />}>
      <TitleBlock title="Guest actions" sub="Simple links guests can open from the event’s Profile tab — like your page, add your LINE OA, follow you. No points: a link alone cannot show the guest really followed." />
      <Section title="Links guests see" sub="In this order. Turn one off to hide it. Up to 8." num={1}>
        {list.length === 0 && <Note>No actions yet — add one below.</Note>}
        {list.map((x, i) => (
          <div key={x.id} style={sx('display: grid; grid-template-columns: auto 1fr; gap: 12px; padding: 12px 0; border-top: 1px solid #E4E1DA; align-items: start')}>
            <ActionBadge kind={x.kind} size={36} />
            <div style={sx('display: flex; flex-direction: column; gap: 8px; min-width: 0')}>
              <div style={sx('display: grid; grid-template-columns: 150px 1fr 1fr; gap: 8px')}>
                <label style={sx(LBL)}>Type
                  <select value={x.kind} onChange={(e) => set(i, { kind: e.target.value as ActionKind })} style={sx(INPUT)}>{ACTION_KINDS.map((k) => <option key={k.kind} value={k.kind}>{k.name}</option>)}</select>
                </label>
                <label style={sx(LBL)}>Label (Thai)<input value={x.th} onChange={(e) => set(i, { th: e.target.value })} style={sx(INPUT)} /></label>
                <label style={sx(LBL)}>Label (English)<input value={x.en} onChange={(e) => set(i, { en: e.target.value })} style={sx(INPUT)} /></label>
              </div>
              <label style={sx(LBL)}>Link<input value={x.url} onChange={(e) => set(i, { url: e.target.value })} placeholder="https://" style={sx(`${INPUT}; font-family: Consolas, monospace`)} /></label>
              <div style={sx('display: flex; gap: 10px; align-items: center; flex-wrap: wrap; font-size: 13px')}>
                <Toggle on={x.on} onChange={(v) => set(i, { on: v })} label={`Show ${x.en || x.th}`} />
                <span style={{ color: '#5A5654' }}>{x.on ? 'Showing to guests' : 'Hidden'}</span>
                <Chip kind="muted">{taps[x.id] ?? 0} tap{(taps[x.id] ?? 0) === 1 ? '' : 's'}</Chip>
                <span style={{ flex: 1 }} />
                <button type="button" onClick={() => move(i, -1)} aria-label="Move up" style={sx('min-height: 36px; min-width: 36px; border: 1px solid #E4E1DA; border-radius: 10px; background: #FFFFFF; cursor: pointer')}>↑</button>
                <button type="button" onClick={() => move(i, 1)} aria-label="Move down" style={sx('min-height: 36px; min-width: 36px; border: 1px solid #E4E1DA; border-radius: 10px; background: #FFFFFF; cursor: pointer')}>↓</button>
                <button type="button" onClick={() => setList((l) => l.filter((_, k) => k !== i))} style={sx('min-height: 36px; padding: 0 12px; border: 1px solid #E4E1DA; border-radius: 10px; background: #FFFFFF; color: #9B3B2F; cursor: pointer')}>Remove</button>
              </div>
            </div>
          </div>
        ))}
        {list.length < 8 && (
          <div style={sx('display: flex; gap: 8px; flex-wrap: wrap; padding-top: 6px')}>
            {ACTION_KINDS.map((k) => (
              <button key={k.kind} type="button" onClick={() => add(k.kind)} style={sx('display: inline-flex; align-items: center; gap: 8px; min-height: 40px; padding: 0 12px 0 6px; border: 1px solid #E4E1DA; border-radius: 999px; background: #FFFFFF; cursor: pointer; font-size: 13px')}>
                <ActionBadge kind={k.kind} size={28} />+ {k.name}
              </button>
            ))}
          </div>
        )}
        {problem && <Note icon="warn">{problem}</Note>}
        <div style={sx('display: flex; gap: 8px; padding-top: 6px')}>
          <button type="button" onClick={save} disabled={!changed || !!problem}
            style={sx(`height: 40px; padding: 0 18px; border-radius: 999px; border: 0; font-size: 14px; font-weight: 600; cursor: ${changed && !problem ? 'pointer' : 'not-allowed'}; background: ${changed && !problem ? '#231F20' : '#E4E1DA'}; color: ${changed && !problem ? '#FFFFFF' : '#77726F'}`)}>Save actions</button>
          {changed && <Btn onClick={() => setList(JSON.parse(savedJson))}>Undo changes</Btn>}
        </div>
      </Section>
    </AdminShell>
  );
}
