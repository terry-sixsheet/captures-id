'use client';
/** E4 — Event settings: status, basics, language & links, guest media, data, danger zone. Design: design/project/E4-EventSettings.dc.html */
import { useState } from 'react';
import { sx } from '@/lib/sx';
import { AdminShell, ae, Btn, Chip, Field, Note, Section, Setting, TitleBlock, ToggleRow } from '@/components/admin/ui';
import { eventBySlug } from '@/data/sample';
import { Status, useSlug } from '@/app/admin/events/_kit';

const LOG: [string, string, string][] = [
  ['14:20', 'AI page: time-out 8 s → 10 s', 'Krit C.'], ['13:05', 'Live Gallery: export settings', 'Fah J.'], ['12:40', 'Coupon “Nike Run Club tee” stock 100 → 120', 'Ploy A.'],
  ['11:00', 'Status → Live', 'System'], ['Thu 22 Oct', 'Journey: 8 stages, order saved', 'Ploy A.'],
];

export default function EventSettings() {
  const slug = useSlug();
  const ev = eventBySlug(slug);
  const [ended, setEnded] = useState(false);
  const log: [string, string, string][] = ended ? [['Now', 'Status → Completed', 'Krit C.'], ...LOG] : LOG;

  return (
    <AdminShell crumbs={['Event settings']} current="Event settings"
      aside={<Section title="Change log" sub="This event">{log.map(([t, d, w]) => <Setting key={t + d} label={t} sub={d}><Chip kind="muted">{w}</Chip></Setting>)}</Section>}>
      <TitleBlock title="Event settings" sub={ev.name} />
      <Section title="Status" num={1}>
        {ended
          ? <Setting label="Completed" sub="Booths stopped; guests keep their photos and profile page until 24 Jan 2027"><Status text="Completed" /></Setting>
          : <Setting label="Live" sub="Registration and booths are open until 21:00"><Status text="Live" /></Setting>}
        <div style={sx('display: flex; flex-wrap: wrap; gap: 8px')}>
          <Btn onClick={() => setEnded(!ended)}>{ended ? 'Undo — back to Live' : 'End event now'}</Btn>
          <Btn href="/admin/events/status">See status rules (E5)</Btn>
        </div>
      </Section>
      <Section title="Basics" num={2}>
        <div style={sx('display: flex; flex-wrap: wrap; gap: 10px')}><Field label="Event name" value={ev.name} /><Field label="Capacity" value="3,000" /></div>
        <div style={sx('display: flex; flex-wrap: wrap; gap: 10px')}><Field label="Date" value={ev.dateEn} /><Field label="Open" value="11:00 – 21:00 (ICT)" /><Field label="Venue" value="ลานกิจกรรมสยามสแควร์" /></div>
      </Section>
      <Section title="Language, brand, links" num={3}>
        <Setting label="Language" sub="Thai and English · guests switch in the header"><Chip kind="ink">TH · EN</Chip></Setting>
        <Setting label="Look" sub="Nike black / white / Volt on key moments"><Btn href={ae('/settings/look', slug)}>Event look & link (E6)</Btn></Setting>
        <Setting label="Direct link" sub="Public · listed on the CAPTURES ID events hub"><span style={sx('font-variant-numeric: tabular-nums; font-size: 13px')}>captures.id/e/{slug}</span></Setting>
      </Section>
      <Section title="Guest media" num={4}>
        <ToggleRow label="Guests can download their photos and videos" sub="From the Captures booth tab; originals kept until 24 Jan 2027" />
        <ToggleRow label="Small event mark on downloads" sub={`Bottom corner, ${ev.name}`} />
        <Note>Social sharing was removed from the journey; guests share by saving their own files.</Note>
      </Section>
      <Section title="Data & consent" num={5}>
        <Setting label="Consents" sub="Share with Nike v3.0 · marketing v2.1 · Live Gallery v1.0 (CAPTURES ID privacy is platform-wide)"><Btn href="/admin/settings/consent">Consent & privacy</Btn></Setting>
        <Setting label="Delete event data on" sub="Photos, profiles, stage activity"><Chip kind="ink">24 Jan 2027</Chip></Setting>
      </Section>
      <Section title="Danger zone" sub="Event Admin only · logged" num={6}>
        <div style={sx('display: flex; flex-wrap: wrap; gap: 8px')}>
          <Btn>Archive event</Btn>
          <button type="button" style={sx('height: 40px; padding: 0 16px; background: #FFFFFF; color: #9B3B2F; border: 1px solid #9B3B2F; border-radius: 999px; font-weight: 500; font-size: 14px; cursor: pointer')}>Delete all event data…</button>
        </div>
      </Section>
    </AdminShell>
  );
}
