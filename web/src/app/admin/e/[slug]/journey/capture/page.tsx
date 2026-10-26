'use client';
/** J4 — 04 Capture: guest steps, frames, booth software, phone-number option, Live Gallery. Design: design/project/J4-CaptureSetup.dc.html */
import { useState } from 'react';
import { sx } from '@/lib/sx';
import { AdminShell, Btn, Caps, Chip, LINE, MUTED, Note, PhonePreview, QR, Section, Select, Setting, Stats, TitleBlock, Toggle, ToggleRow } from '@/components/admin/ui';
import { FRAMES, useAe } from '@/data/admin-journey';
import { FrameArt, SaveBar } from '../_kit';

const ink = (rows: [string, string, string][]) => rows.map(([a, b, c]) => <Setting key={a} label={a} sub={b}><Chip kind="ink">{c}</Chip></Setting>);

export default function CaptureSetup() {
  const a = useAe();
  const [on, setOn] = useState<Record<string, boolean>>({ ...Object.fromEntries(FRAMES.map((f) => [f.key, f.on])), gif: true, print: true, queue: true, lg: true, phone_entry: true });
  const tg = (k: string) => (v: boolean) => setOn({ ...on, [k]: v });
  const [uploads, setUploads] = useState(0);

  return (
    <AdminShell crumbs={[['Journey', a('/journey')], 'Capture']} current="Journey" stage="04" right={<SaveBar preview="/e/nike-move-bkk/captures" />}
      aside={<>
        <PhonePreview label="Guest preview (P6)" href="/e/nike-move-bkk/captures">
          <div style={sx('display: flex; justify-content: space-between; align-items: center; gap: 6px')}><b style={sx('font-size: 15px; font-weight: 600')}>เลือกกรอบรูป</b>
            <span style={sx('font-size: 10px; background: #DEFF4C; padding: 3px 8px; border-radius: 999px')}>แนะนำจากกลุ่ม Half</span></div>
          <div style={sx('display: flex; flex-wrap: wrap; gap: 8px')}>
            {FRAMES.filter((f) => on[f.key]).map((f) => (
              <span key={f.key} style={sx('display: flex; width: 60px; flex-direction: column; gap: 4px')}><FrameArt kind={f.kind} bg={f.bg} fg={f.fg} label={f.label} /><span style={sx('font-size: 10px; text-align: center')}>{f.label}</span></span>
            ))}
          </div>
          <div style={sx('background: #231F20; color: #FFFFFF; border-radius: 16px; padding: 10px; display: flex; align-items: center; gap: 10px')}>
            <QR size={46} pad={3} label="Captures QR (sample)" />
            <span style={sx('display: flex; flex-direction: column; font-size: 11px')}><b>กรอบ Half 21K พร้อมแล้ว</b>{on.queue && <span style={{ color: '#E4E1DA' }}>Captures booth B-04 · คิว 4 นาที</span>}</span>
          </div>
          <div style={sx('display: flex; gap: 4px')}>
            {['แสดง QR', 'ตู้สแกน', 'ถ่ายรูป', 'รอรูป', 'ดาวน์โหลด'].map((t, i) => (
              <span key={t} style={sx('flex: 1; display: flex; flex-direction: column; align-items: center; gap: 3px; font-size: 9px; color: #5A5654')}>
                <span style={{ width: 18, height: 18, borderRadius: 999, background: i === 0 ? '#231F20' : '#E4E1DA', color: '#FFFFFF', fontSize: 9, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</span>{t}
              </span>
            ))}
          </div>
          {on.lg && <div style={sx('background: #FFFFFF; border-radius: 14px; padding: 8px 10px; display: flex; flex-direction: column; gap: 2px')}><b style={sx('font-size: 11px; font-weight: 600')}>ส่งรูปขึ้น Live Gallery</b><span style={{ fontSize: 10, color: '#5A5654' }}>เลือกรูป · ติ๊กยินยอม · ทีมงานเลือกขึ้นจอ</span></div>}
        </PhonePreview>
        <div style={sx('display: flex; flex-direction: column; gap: 8px')}>
          <Caps>At the booth (CAPTURES booth software)</Caps>
          <div style={sx('display: flex; gap: 10px; justify-content: center')}>
            <div style={sx('width: 150px; height: 266px; background: #231F20; border-radius: 14px; padding: 12px; display: flex; flex-direction: column; gap: 8px; color: #FFFFFF')}>
              <b style={sx('font-size: 13px; font-weight: 600')}>เริ่มถ่ายรูป</b><span style={{ fontSize: 9, color: '#D4D4D4' }}>เลือก 1 ทาง</span>
              <div style={sx('background: #FFFFFF; color: #231F20; border-radius: 10px; padding: 8px; display: flex; flex-direction: column; align-items: center; gap: 4px')}>
                <QR size={52} label="Booth QR (sample)" /><span style={sx('font-size: 9px; font-weight: 600')}>สแกน Move Pass</span><span style={{ fontSize: 8, color: '#5A5654' }}>ไม่ต้องแตะจอ</span>
              </div>
              {on.phone_entry && <div style={sx('border: 1px solid #5A5654; border-radius: 10px; padding: 8px; display: flex; flex-direction: column; gap: 2px')}><span style={sx('font-size: 9px; font-weight: 600')}>ไม่มีบัตร? ใส่เบอร์มือถือ</span><span style={{ fontSize: 8, color: '#D4D4D4' }}>รับรูป + แต้มทาง SMS</span></div>}
            </div>
            {on.phone_entry && (
              <div style={sx('width: 150px; height: 266px; background: #231F20; border-radius: 14px; padding: 12px; display: flex; flex-direction: column; gap: 6px; color: #FFFFFF')}>
                <b style={sx('font-size: 12px; font-weight: 600')}>ใส่เบอร์มือถือ</b>
                <span style={sx('background: #FFFFFF; color: #231F20; border-radius: 8px; padding: 6px; font-size: 12px; text-align: center; font-variant-numeric: tabular-nums')}>081-234-4821</span>
                <div style={sx('display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px')}>{'123456789·0⌫'.split('').map((k, i) => <span key={i} style={sx('height: 22px; border-radius: 6px; background: #3A3637; font-size: 10px; display: flex; align-items: center; justify-content: center')}>{k}</span>)}</div>
                <span style={sx('font-size: 8px; color: #D4D4D4; line-height: 1.3')}>รูปและแต้มจะส่งเป็นลิงก์ SMS ไปที่เบอร์นี้ · เปิดได้หลังใส่รหัสเท่านั้น</span>
              </div>
            )}
          </div>
        </div>
        <Stats title="Capture today" rows={[['Stage done (first photo ready)', '1,650'], ['Photos', '6,600'], ['Prints', '1,412'], ['Half 21K frame', '46%', 46], ['Speed frame', '22%', 22], ['Nike Move frame', '18%', 18], ['No frame', '14%', 14]]} />
      </>}>
      <TitleBlock title="04 Capture — booth, guest steps & Live Gallery"
        sub="Guests use the Captures booth tab: they show their QR, the CAPTURES booth scans it, takes the photos, and the photos come back to the phone to download. The same tab lets them send a photo to Live Gallery (06)." />
      <Section title="Steps the guest sees (Captures booth tab)" sub="A 5-step tracker at the top of the tab. Each step moves on by itself when the booth software reports it." num={1}>
        {ink([['1 · Show QR', 'Guest opens the Captures QR on the phone and shows it at the booth', 'Guest'],
          ['2 · Booth scans', 'The booth software reads the QR and greets the guest by nickname · or the guest types a phone number (section 5)', 'Scan callback'],
          ['3 · Photo taken', '4 shots with the guest’s frame + GIF', 'Shoot callback'], ['4 · Wait for photos', 'Uploading; usually under 30 seconds', 'Upload callback'],
          ['5 · Download', 'Photos + GIF on the phone · download one or all', 'First photo ready']])}
        <Note>If the phone is offline the tracker catches up when it reconnects; photos are never lost because they are linked to the session ID.</Note>
      </Section>
      <Section title="Frames library" sub="Turn off a frame to hide it from guests. Upload PNG 1200 × 1600 with a transparent middle." num={2}>
        <div style={sx('display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px')}>
          {FRAMES.map((f) => (
            <div key={f.key} style={{ border: `1px solid ${LINE}`, borderRadius: 16, padding: 8, display: 'flex', gap: 10, alignItems: 'center', opacity: on[f.key] ? 1 : 0.45 }}>
              <FrameArt kind={f.kind} bg={f.bg} fg={f.fg} label={f.label} w={60} />
              <div style={sx('flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 8px; align-items: flex-start')}><b style={{ fontSize: 13, fontWeight: 600 }}>{f.label}</b><Toggle on={on[f.key]} onChange={tg(f.key)} label={`${f.label} frame`} /></div>
            </div>
          ))}
          {Array.from({ length: uploads }, (_, i) => (
            <div key={`u${i}`} style={{ border: `1px dashed ${LINE}`, borderRadius: 16, padding: 8, display: 'flex', gap: 10, alignItems: 'center' }}>
              <FrameArt kind="none" bg="" fg="" label="" w={60} /><span style={{ fontSize: 12, color: MUTED }}>New frame {i + 1} · checking…</span>
            </div>
          ))}
        </div>
        <Btn icon="up" onClick={() => setUploads(uploads + 1)}>Upload a frame</Btn>
      </Section>
      <Section title="Suggest a frame" sub="Shown as “แนะนำจากกลุ่ม …” on the guest’s phone. Guests can always pick another frame or none." num={3}>
        {ink([['Runner group: Marathon', 'From 02 Register (42K)', 'Marathon 42K'], ['Runner group: Half', 'From 02 Register (21K)', 'Half 21K'], ['Runner group: Fun run', 'From 02 Register (10K or 5K)', 'Fun run'],
          ['No group yet', 'Use the Move Type from 03 Play', 'Speed / Power / Energy'], ['Nothing known', 'Before Register or Play', 'Nike Move']])}
      </Section>
      <Section title="Captures booth" num={4}>
        <div style={sx('display: flex; flex-wrap: wrap; gap: 10px')}><Select label="Booth" value="B-04 Captures booth · Studio Kiosk" options={['B-04 Captures booth · Studio Kiosk', 'B-02 Spare kiosk']} /><Select label="Shots per session" value="4 shots" options={['3 shots', '4 shots', '6 shots']} /></div>
        <ToggleRow label="Make a GIF from the shots" on={on.gif} onChange={tg('gif')} />
        <ToggleRow label="Print one copy" sub="Print tray next to the booth" on={on.print} onChange={tg('print')} />
        <ToggleRow label="Show queue time on the guest’s phone" sub="“คิว 4 นาที” under the QR" on={on.queue} onChange={tg('queue')} />
        <div style={{ paddingTop: 10, borderTop: `1px solid ${LINE}`, display: 'flex', flexDirection: 'column', gap: 4 }}>
          <b style={{ fontSize: 14, fontWeight: 600 }}>CAPTURES booth software</b>
          <span style={{ fontSize: 12, color: MUTED }}>The booth app talks to CAPTURES ID through the booth connector (S3). Proposed — API details are still an open decision.</span>
        </div>
        <div style={sx('display: flex; flex-wrap: wrap; gap: 10px')}><Select label="Booth app mode" value="Event mode · booth app 4.8" /><Select label="Pairing" value="Paired with code NMV-4F7Q" /></div>
        {ink([['1 · Scan', 'Booth app reads the Captures QR and asks who this is', 'Guest + frame'], ['2 · Shoot', 'Booth app shoots 4 shots with the guest’s frame, makes the GIF', 'Session ID'],
          ['3 · Upload', 'Each photo is sent with the session ID; a repeat never duplicates', 'Safe to retry'], ['4 · Done', 'First photo ready → 04 Capture done; photos appear on the phone', 'Callback']])}
        <Note>Photos go to the guest’s Captures booth tab as soon as they are ready. The stage counts as done when the first photo is ready.</Note>
      </Section>
      <Section title="No Move Pass? Type a phone number at the booth" sub="For walk-ins: the guest types a phone number on the booth instead of scanning. Photos and points wait for that number until its owner claims them." num={5}>
        <ToggleRow label="Offer “ใส่เบอร์มือถือ” on the booth start screen" sub="The booth sends the number through the booth API; scanning stays the main, touchless way" on={on.phone_entry} onChange={tg('phone_entry')} />
        <div style={{ opacity: on.phone_entry ? 1 : 0.45 }}>
          <Setting label="How the owner gets them" sub="SMS with a link → SMS code → into their CAPTURES ID (new number: quick sign-up + share with Nike) (H10)"><Chip kind="ink">SMS link + code</Chip></Setting>
          <Setting label="Until claimed" sub="Photos stay locked; points are held, not spendable; nothing shows on any screen"><Chip kind="ink">Held 7 days</Chip></Setting>
          <Setting label="Not claimed in 7 days" sub="Photos deleted, points dropped"><Chip kind="muted">Deleted</Chip></Setting>
          <Setting label="Same number" sub="At most 3 booth sessions a day, like the points cap"><Chip kind="ink">3 a day</Chip></Setting>
        </div>
        <Note>Typing someone else’s number never shows them the photos or moves points — only the phone’s owner can claim. One SMS per session (cost to confirm).</Note>
      </Section>
      <Section title="Live Gallery from the same tab (06)" sub="Under the photos guests can pick one, tick display consent and send it. Staff then choose again in the back office." num={6}>
        <ToggleRow label="Let guests send a photo to Live Gallery" sub="Display consent v1.0 is asked per photo (wording in Consent & privacy)" on={on.lg} onChange={tg('lg')} />
        <Setting label="Photos per guest" sub="Guests can send more than one"><Chip kind="ink">Up to 3</Chip></Setting>
        <Setting label="Who decides what is shown" sub="Staff approve, hide and export for the event screen"><Chip kind="ink">Staff · B6</Chip></Setting>
        <Btn href={a('/booths/live-gallery')} icon="ext">Open Live Gallery review (B6)</Btn>
      </Section>
    </AdminShell>
  );
}
