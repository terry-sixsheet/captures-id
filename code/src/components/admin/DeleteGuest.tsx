'use client';
/**
 * Staff delete a guest (Krit, 14 Nov 2026) — typed confirmation, logged in the audit log.
 *   R4 (event teams too): take the guest out of this event — confirm with the pass number.
 *   A1 (CAPTURES staff): delete the whole CAPTURES ID — confirm with its member code.
 */
import { useState } from 'react';
import { useDemo } from '@/lib/demo';
import { sx } from '@/lib/sx';
import { Note, Section } from '@/components/admin/ui';

export function DeleteGuest({ kind, slug, id, code, after }: { kind: 'event' | 'id'; slug?: string; id: string; code: string; after: () => void }) {
  const { act } = useDemo();
  const [typed, setTyped] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const go = async () => {
    setBusy(true); setErr('');
    const r = kind === 'event'
      ? await act({ type: 'admin.participant.remove', slug: slug ?? '', id, confirm: typed })
      : await act({ type: 'admin.member.delete', id, confirm: typed });
    setBusy(false);
    if (r.ok) after(); else setErr(r.error ?? 'Could not delete');
  };
  const ok = typed.trim().replace(/^#/, '').toUpperCase() === code.replace(/^#/, '').toUpperCase();
  return (
    <Section title={kind === 'event' ? 'Remove from this event' : 'Delete this CAPTURES ID'}
      sub={kind === 'event'
        ? 'Their pass, answers, photos, points and coupons of this event are deleted. Their CAPTURES ID and other events stay. Logged · cannot be undone.'
        : 'The common profile and every event of this guest are deleted. Logged without personal data · cannot be undone.'}>
      <label style={sx('display: flex; flex-direction: column; gap: 6px; font-size: 13px')}>
        <span>Type <b style={{ fontVariantNumeric: 'tabular-nums' }}>{code}</b> to confirm</span>
        <input value={typed} onChange={(e) => setTyped(e.target.value)} aria-label={`Type ${code} to confirm`}
          style={sx('height: 42px; padding: 0 12px; border: 1px solid #E4E1DA; border-radius: 14px; background: #F5F4EF; font-size: 14px')} />
      </label>
      {err && <Note icon="warn">{err}</Note>}
      <div>
        <button type="button" onClick={go} disabled={!ok || busy}
          style={sx(`height: 40px; padding: 0 16px; border-radius: 999px; border: 0; font-size: 14px; font-weight: 500; cursor: ${ok ? 'pointer' : 'not-allowed'}; background: ${ok ? '#9B3B2F' : '#E4E1DA'}; color: ${ok ? '#FFFFFF' : '#77726F'}`)}>
          {kind === 'event' ? 'Remove guest from event' : 'Delete CAPTURES ID'}
        </button>
      </div>
    </Section>
  );
}
