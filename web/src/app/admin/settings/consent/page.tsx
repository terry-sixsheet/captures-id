'use client';
/** S2 — Settings: consent & privacy (platform notice + this event's consents, versioned). Design: design/project/S2-ConsentPrivacy.dc.html */
import { useState } from 'react';
import { AdminShell, Btn, Chip, PhonePreview, Section, Setting, SoftCard, Stats, TitleBlock, ToggleRow } from '@/components/admin/ui';
import { sx } from '@/lib/sx';

type Consent = { id: string; title: string; version: string; need: string; text: string; bullets: string[]; status: string; history: string[]; locked?: boolean };
const CONSENTS: Consent[] = [
  { id: 'cid', title: 'CAPTURES ID privacy notice', version: 'v1.0', need: 'Platform · once at sign-up', locked: true,
    text: 'CAPTURES ID เก็บข้อมูลกลาง (ชื่อเล่น เบอร์ อีเมล ปีเกิด เพศ) เพื่อให้คุณใช้บัญชีเดียวเข้าได้หลายงาน · แต่ละงานจะขอแยกว่าจะแชร์อะไร · ลบบัญชีได้ทุกเมื่อ',
    bullets: ['Owned by CAPTURES; read-only here. Brands can’t change it.', 'Deleting a CAPTURES ID removes the common profile and leaves every event.'], status: 'Accepted · 12,840 members',
    history: ['v1.0 · 1 Oct 2026 · first version'] },
  { id: 'share', title: 'Share with Nike', version: 'v3.0', need: 'Required to join this event',
    text: 'ใช้ข้อมูลเพื่อจัดกิจกรรมนี้ ส่งรูป และสรุปสิ่งที่คุณเล่น · ข้อมูลเก็บถึง 24 ม.ค. 2570 แล้วลบอัตโนมัติ',
    bullets: ['Asked at registration step 6. Nike receives the common fields chosen in R1 + this event’s answers and results — never other events.', 'Withdrawing = leaving the event (delete request). QR codes carry no personal data.'],
    status: 'Given · 2,418', history: ['v3.0 · 20 Oct 2026 · added the delete date', 'v2.0 · 12 Oct 2026 · photos added', 'v1.0 · 5 Oct 2026 · first version'] },
  { id: 'mkt', title: 'Marketing', version: 'v2.1', need: 'Optional',
    text: 'รับข่าวสารและข้อเสนอจาก Nike ทาง SMS / LINE · ปิดได้ทุกเมื่อ',
    bullets: ['Gates marketing messages from the brand (SMS, LINE, email).', 'Channels: SMS, LINE (when connected), email. Withdrawing stops messages at once.'],
    status: 'Given · 1,624 · 67%', history: ['v2.1 · 22 Oct 2026 · offers in the Profile tab', 'v2.0 · 12 Oct 2026 · LINE added', 'v1.0 · 5 Oct 2026 · first version'] },
  { id: 'lg', title: 'Live Gallery display', version: 'v1.0', need: 'Optional · per photo',
    text: 'ยินยอมให้แสดงรูปนี้บนจอ Live Gallery · คนในงานจะเห็นรูปนี้บนจอใหญ่ · ไม่แสดงชื่อเต็มหรือเบอร์ · ถอนได้ทุกเมื่อ',
    bullets: ['Asked each time a guest sends a photo (stage 06). Staff check photos before they show (B6).', 'Withdrawing takes the photo off the list at once; the next export leaves it out.'],
    status: 'Given · 612 photos', history: ['v1.0 · 23 Oct 2026 · first version'] },
];

const bump = (v: string) => { const [maj, min] = v.slice(1).split('.').map(Number); return `v${maj}.${min + 1}`; };

function ConsentCard({ c, onSave }: { c: Consent; onSave: (text: string) => void }) {
  const [editing, setEditing] = useState(false);
  const [showHist, setShowHist] = useState(false);
  const [draft, setDraft] = useState(c.text);
  return (
    <section style={sx('background: #FFFFFF; border-radius: 24px; padding: 20px 22px; display: flex; flex-direction: column; gap: 10px')}>
      <div style={sx('display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap')}>
        <div style={sx('display: flex; align-items: center; gap: 8px; flex-wrap: wrap')}>
          <h2 style={sx('margin: 0; font-size: 17px; font-weight: 500')}>{c.title}</h2><Chip kind="ink">{c.version}</Chip><Chip kind="muted">{c.need}</Chip>
        </div>
        <Chip kind="ok">{c.status}</Chip>
      </div>
      {editing ? (
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={{ fontSize: 12, color: '#5A5654' }}>Wording (Thai) — saving makes {bump(c.version)}</span>
          <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={3} style={sx('padding: 10px 12px; border: 1px solid #231F20; border-radius: 14px; font-size: 13px; line-height: 20px; font-family: inherit; resize: vertical')} />
        </label>
      ) : (
        <div style={sx('padding: 10px 12px; border: 1px solid #E4E1DA; border-radius: 14px; font-size: 13px; line-height: 20px; background: #FFFFFF')}>{c.text}</div>
      )}
      {c.bullets.map((b) => <span key={b} style={{ fontSize: 12, color: '#5A5654', lineHeight: '17px' }}>• {b}</span>)}
      {showHist && (
        <div style={sx('background: #F5F4EF; border-radius: 14px; padding: 10px 12px; display: flex; flex-direction: column; gap: 4px; font-size: 12px')}>
          {c.history.map((h) => <span key={h}>{h}</span>)}
        </div>
      )}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {c.locked ? <Chip kind="muted">Read-only — owned by CAPTURES</Chip>
          : editing ? <><Btn kind="primary" icon="check" onClick={() => { onSave(draft); setEditing(false); }}>Save as {bump(c.version)}</Btn><Btn onClick={() => { setDraft(c.text); setEditing(false); }}>Cancel</Btn></>
          : <Btn icon="pencil" onClick={() => setEditing(true)}>Edit wording</Btn>}
        <Btn onClick={() => setShowHist((v) => !v)}>{showHist ? 'Hide history' : 'Version history'}</Btn>
      </div>
    </section>
  );
}

export default function ConsentPrivacy() {
  const [consents, setConsents] = useState<Consent[]>(CONSENTS);
  const [saved, setSaved] = useState(false);
  const save = (id: string, text: string) => {
    setSaved(false);
    setConsents((cs) => cs.map((c) => {
      if (c.id !== id || text === c.text) return c;
      const v = bump(c.version);
      return { ...c, text, version: v, history: [`${v} · today · wording changed (not saved yet)`, ...c.history] };
    }));
  };
  const share = consents.find((c) => c.id === 'share')!, mkt = consents.find((c) => c.id === 'mkt')!, lg = consents.find((c) => c.id === 'lg')!;

  return (
    <AdminShell nav="settings" current="Consent & privacy" crumbs={[['Settings', '/admin/settings/team'], 'Consent & privacy']}
      right={<><Btn icon="eye" href="/e/nike-move-bkk/privacy">Preview as guest</Btn><Btn kind="primary" icon="check" onClick={() => setSaved(true)}>{saved ? 'Saved' : 'Save'}</Btn></>}
      aside={<>
        <PhonePreview label="Guest preview (P5)" href="/e/nike-move-bkk/privacy">
          <b style={{ fontSize: 18, fontWeight: 500 }}>ข้อมูลของคุณใช้ทำอะไรบ้าง</b>
          <SoftCard><b style={{ fontSize: 12, fontWeight: 600 }}>แชร์ข้อมูลให้ Nike {share.version}</b><span style={{ fontSize: 10, color: '#5A5654' }}>จำเป็นสำหรับงานนี้ · เก็บถึง 24 ม.ค. 2570</span></SoftCard>
          {([['รับข่าวสารและข้อเสนอจาก Nike', `${mkt.version} · ไม่บังคับ`, true], ['แสดงรูปบนจอ Live Gallery', `${lg.version} · ไม่บังคับ`, false]] as const).map(([t, s, on]) => (
            <SoftCard key={t} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <span style={{ display: 'flex', flexDirection: 'column' }}><b style={{ fontSize: 12, fontWeight: 600 }}>{t}</b><span style={{ fontSize: 10, color: '#5A5654' }}>{s}</span></span>
              <span style={{ width: 32, height: 18, borderRadius: 9, background: on ? '#231F20' : '#E4E1DA', flex: 'none' }} />
            </SoftCard>
          ))}
          <SoftCard><b style={{ fontSize: 12, fontWeight: 600 }}>ขอสำเนาหรือขอลบข้อมูล</b><span style={{ fontSize: 10, color: '#5A5654' }}>ตอบกลับภายใน 30 วัน</span></SoftCard>
        </PhonePreview>
        <Stats title="Consents today" rows={[['Share with Nike v3.0', '2,418 · 100%', 100], ['Joined with an existing CAPTURES ID', '412 · 17%', 17], ['Marketing v2.1', '1,624 · 67%', 67], ['Marketing withdrawn', '23'], ['Live Gallery photos sent', '612'], ['Display consent withdrawn', '9']]} />
      </>}>
      <TitleBlock title="Consent & privacy"
        sub="Two layers. CAPTURES ID asks its own privacy notice once per person (the same for every event). This event asks its own consents for Nike. Each is versioned; new wording makes a new version and guests are asked again next time." />
      {consents.map((c) => <ConsentCard key={c.id + c.version} c={c} onSave={(t) => save(c.id, t)} />)}
      <Section title="Keeping and deleting data">
        <Setting label="Event data and photos" sub="Deleted automatically after this date"><Chip kind="ink">24 Jan 2027 · 24 ม.ค. 2570</Chip></Setting>
        <Setting label="Consent records" sub="Kept as proof of consent, without photos"><Chip kind="ink">5 years</Chip></Setting>
        <Setting label="Copy or delete requests" sub="From the guest’s privacy page (P5); answer within 30 days"><Chip kind="warn">2 open</Chip></Setting>
        <Setting label="Across events" sub="The common profile belongs to CAPTURES ID and is reused by every event; event data never crosses events"><Chip kind="ink">Fixed rule</Chip></Setting>
        <ToggleRow label="Ask again after a new version" sub="Guests confirm the new wording next time they open their pass" />
      </Section>
    </AdminShell>
  );
}
