'use client';
/** B1 — Booth registry (organization): every device, status, which event stage it serves. Design: design/project/B1-BoothRegistry.dc.html
 * Sample devices: pairing and heartbeats need the booth software (Phase 1) — there is no device table yet. Sessions per booth live in B5 (database). */
import Link from 'next/link';
import { useState } from 'react';
import { sx } from '@/lib/sx';
import { AdminShell, ae, Btn, Chip, MUTED, MUTED2, QR, Section, Setting, Table, TitleBlock } from '@/components/admin/ui';
import { DEVICES } from '@/data/admin-journey';
import { Status } from '../e/[slug]/journey/_kit';

const TYPES = [['LED attract screen', 'Loops the campaign at the entrance; register QR (J2)', '01 Attract'], ['Staff phones', 'Record a game score and show the result QR (B7)', '03 Play'],
  ['Captures booth', 'Scans the guest’s Captures QR, shoots with their frame, prints (B3)', '04 Capture'], ['AI booth', 'Picks a world and makes the AI image + video (J5)', '05 AI'],
  ['Game kiosk', 'Tap challenge on a big screen; shows best and last score (J6)', '07 Game'], ['Tablet kiosk', 'Shared registration at the Register Booth (R2)', '02 Register']];

export default function BoothRegistry() {
  const [code, setCode] = useState('NMV-4F7Q');
  const newCode = () => {
    const c = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    setCode('NMV-' + Array.from({ length: 4 }, () => c[Math.floor(Math.random() * c.length)]).join(''));
  };
  return (
    <AdminShell crumbs={['Booths']} nav="org" rail="Booths"
      aside={<>
        <Section title="Pair a new booth" sub="Type this code on the booth">
          <div style={sx('display: flex; gap: 14px; align-items: center')}>
            <QR size={88} label="Pairing QR (sample)" />
            <div style={sx('display: flex; flex-direction: column; gap: 4px')}>
              <b aria-live="polite" style={sx('font-variant-numeric: tabular-nums; font-size: 24px; font-weight: 600; letter-spacing: 0.06em')}>{code}</b>
              <span style={{ fontSize: 12, color: MUTED }}>Works once · expires in 10 min</span>
            </div>
          </div>
        </Section>
        <Section title="Health">
          <Setting label="Online" sub="Heartbeat within 30 s" />
          <Setting label="Offline" sub="No heartbeat for 90 s → booth staff and Event Admins are told" />
          <Setting label="While offline" sub="Sessions are kept on the booth and sync when it is back; nothing is lost" />
        </Section>
      </>}>
      <TitleBlock title="Booth registry" sub="Every device Nike Thailand owns, across events. Assign them to an event’s stages in Booths & Media."
        right={<Btn kind="primary" icon="plus" onClick={newCode}>Pair a booth</Btn>} />
      <section style={sx('background: #FFFFFF; border-radius: 24px; padding: 16px 18px')}>
        <Table cols="minmax(0, 1.4fr) minmax(0, 1.4fr) 90px minmax(0, 1.7fr) 104px 104px 56px" head={['Booth', 'Type', 'Status', 'Serves', 'Heartbeat', 'Today', 'Version']}
          rows={DEVICES.map(([n, i, t, s, st, hb, tdy, v]) => [
            <span key="n" style={{ display: 'flex', flexDirection: 'column' }}><b style={{ fontSize: 14, fontWeight: 600 }}>{n}</b><span style={{ fontSize: 11, color: MUTED, fontVariantNumeric: 'tabular-nums' }}>{i}</span></span>,
            <span key="t" style={{ color: MUTED }}>{t}</span>, <Status key="s" text={s} />,
            st !== '—' ? <Link key="e" href={ae('/booths')} style={{ textDecoration: 'none' }}><Chip>{`Nike Move Bangkok · ${st}`}</Chip></Link> : <span key="e" style={{ color: MUTED2 }}>Not assigned</span>,
            <span key="h" style={{ fontSize: 12, fontVariantNumeric: 'tabular-nums' }}>{hb}</span>, <span key="d" style={{ fontSize: 12 }}>{tdy}</span>,
            <span key="v" style={{ fontSize: 12, color: MUTED, fontVariantNumeric: 'tabular-nums' }}>{v}</span>,
          ])} />
      </section>
      <Section title="Booth types" sub="What each type does on the journey">
        {TYPES.map(([a, b, c]) => <Setting key={a} label={a} sub={b}><Chip kind="ink">{c}</Chip></Setting>)}
      </Section>
    </AdminShell>
  );
}
