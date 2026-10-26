'use client';
/** R2 — 02 Register: Move Pass, SMS messages and rules (duplicate, lost pass). Design: design/project/R2-RegistrationSettings.dc.html */
import { useState } from 'react';
import { sx } from '@/lib/sx';
import { AdminShell, ae, Btn, Chip, Field, PhonePreview, QR, Section, Select, Setting, Stats, TitleBlock, ToggleRow } from '@/components/admin/ui';
import { regTabs } from '@/data/admin-events';
import { useSlug } from '@/app/admin/events/_kit';

const TEMPLATES: [string, string, string, string[]][] = [
  ['Move Pass ready', 'Nike: Move Pass ของ {nickname} พร้อมแล้ว ✓ เปิดบัตร: {link}', '58 / 70 · 1 SMS', ['{nickname}', '{link}']],
  ['Sent again (duplicate)', 'Nike: นี่คือ Move Pass เดิมของ {nickname} — เปิดบัตร: {link}', '55 / 70 · 1 SMS', ['{nickname}', '{link}']],
  ['Recovery code', 'รหัส {code} ใช้กู้คืน Move Pass ภายใน 5 นาที — ห้ามบอกใคร', '50 / 70 · 1 SMS', ['{code}']],
];

export default function RegistrationSettings() {
  const slug = useSlug();
  const [save, setSave] = useState(true);
  const [bright, setBright] = useState(true);
  const [msg, setMsg] = useState(TEMPLATES[0][1]);
  const [saved, setSaved] = useState(false);
  const sms = msg.replace('{nickname}', 'Best').replace('{link}', 'nike.mv/03842');

  return (
    <AdminShell crumbs={[['Registration', ae('/registration', slug)], 'Move Pass & messages']} current="Registration" subtabs={regTabs()} currentTab={ae('/registration/pass')}
      right={<><Btn href={`/e/${slug}/pass`} icon="eye">Preview as guest</Btn><Btn kind="primary" icon="check" onClick={() => setSaved(true)}>{saved ? 'Saved' : 'Save'}</Btn></>}
      aside={<>
        <PhonePreview label="Guest preview (SMS → P3)" href={`/e/${slug}/pass`}>
          <span style={sx('font-size: 10px; color: #5A5654; align-self: center')}>SMS · Nike</span>
          <div style={sx('align-self: flex-start; max-width: 88%; background: #FFFFFF; border-radius: 16px 16px 16px 4px; padding: 10px 12px; font-size: 12px; white-space: pre-wrap; word-break: break-word')}>{sms}</div>
          <div style={sx('background: #111111; color: #FFFFFF; border-radius: 18px; padding: 12px; display: flex; flex-direction: column; align-items: center; gap: 8px')}>
            <span style={sx('align-self: stretch; display: flex; justify-content: space-between; font-size: 11px')}><b style={{ fontWeight: 600 }}>Move Pass</b><span style={{ color: '#CEFF00' }}>● พร้อมใช้</span></span>
            <QR size={96} pad={6} label="Move Pass QR (sample)" />
            <b style={sx('font-size: 15px; font-weight: 600')}>#NMV-03842</b>
            <span style={{ fontSize: 10, color: '#BDBDBD' }}>Best · Half · โซน B</span>
            <span style={{ display: 'flex', gap: 6 }}>
              {save && <span style={sx('height: 26px; padding: 0 12px; border-radius: 999px; background: #CEFF00; color: #111111; font-size: 11px; display: inline-flex; align-items: center')}>บันทึกบัตร</span>}
              {bright && <span style={sx('height: 26px; padding: 0 12px; border-radius: 999px; border: 1px solid #5A5654; color: #FFFFFF; font-size: 11px; display: inline-flex; align-items: center')}>เพิ่มความสว่าง</span>}
            </span>
          </div>
        </PhonePreview>
        <Stats title="Messages today" rows={[['SMS sent', '2,486'], ['Delivered', '99.2%', 99], ['Duplicates resent', '68'], ['Recovery codes', '41'], ['Email passes', '146']]} />
      </>}>
      <TitleBlock title="02 Register — Move Pass & messages" sub="The pass guests get, the SMS that brings it, and what happens on a duplicate or a lost phone." />
      <Section title="Move Pass" sub="One pass per guest for this event; the Member ID stays the same across events." num={1}>
        <div style={sx('display: flex; flex-wrap: wrap; gap: 10px')}>
          <Field label="Pass number" value="#NMV-·····" mono hint="Prefix + 5 digits, e.g. #NMV-03842" />
          <Select label="Shows on the pass" value="Nickname · group · start zone" options={['Nickname · group · start zone', 'Nickname only', 'Nickname · group']} />
        </div>
        <Setting label="QR code" sub="Signed, works only at this event, no personal data inside"><Chip kind="ink">Signed token</Chip></Setting>
        <Setting label="Re-issue" sub="Makes a new QR and link; the old ones stop working"><Chip kind="ink">Rotates token</Chip></Setting>
        <ToggleRow label="Show “บันทึกบัตร” (save the pass to the phone)" on={save} onChange={setSave} />
        <ToggleRow label="Show “เพิ่มความสว่าง” (brighter screen for scanning)" on={bright} onChange={setBright} />
      </Section>
      <Section title="Messages" sub="SMS is the default. Thai SMS fits 70 characters; longer messages cost two." num={2}>
        <div style={sx('display: flex; flex-wrap: wrap; gap: 10px')}>
          <Field label="SMS sender name" value="Nike" hint="Approved by the SMS gateway" />
          <Select label="Cost" value="฿0.90 per SMS" />
        </div>
        {TEMPLATES.map(([name, text, count, vars], i) => (
          <div key={name} style={sx('border-top: 1px solid #E4E1DA; padding: 12px 0; display: flex; flex-direction: column; gap: 8px')}>
            <div style={sx('display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px')}>
              <b style={{ fontSize: 14, fontWeight: 600 }}>{name}</b>
              <span style={{ display: 'flex', gap: 6 }}><Chip kind="ink">SMS</Chip><Chip kind="muted">{count}</Chip></span>
            </div>
            <textarea aria-label={`${name} message`} defaultValue={text} rows={2} onChange={i === 0 ? (e) => setMsg(e.target.value) : undefined}
              style={sx('min-height: 42px; padding: 9px 12px; border: 1px solid #E4E1DA; border-radius: 14px; background: #FFFFFF; font-size: 13px; line-height: 19px; resize: vertical; font-family: inherit')} />
            <div style={sx('display: flex; flex-wrap: wrap; gap: 6px; align-items: center')}>
              <span style={{ fontSize: 12, color: '#5A5654' }}>Fills in:</span>{vars.map((v) => <Chip key={v} kind="blue">{v}</Chip>)}
            </div>
          </div>
        ))}
        <ToggleRow label="Email versions for guests who chose email" sub="Same wording, with the pass QR as an image" />
      </Section>
      <Section title="Rules" num={3}>
        <Setting label="Same phone registers again" sub="No second record — the same pass is sent again"><Chip kind="ink">Resend existing pass</Chip></Setting>
        <Setting label="Lost the pass" sub="P8 Help: 6-digit SMS code, expires in 5 minutes, resend after 60 s"><Chip kind="ink">SMS code</Chip></Setting>
        <Setting label="Registration window" sub="Sat 24 Oct 2026"><Chip kind="ink">11:00 – 21:00</Chip></Setting>
        <ToggleRow label="Open pre-registration from Tue 20 Oct" sub="Guests get the pass early; booths open at 11:00" />
        <ToggleRow label="Kiosk mode at the Register Booth" sub="A shared tablet that resets after each guest" initial={false} />
      </Section>
    </AdminShell>
  );
}
