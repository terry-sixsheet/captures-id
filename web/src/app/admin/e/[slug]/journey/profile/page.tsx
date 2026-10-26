'use client';
/** J7 — 08 Profile: registration details (read-only) + results per quest + offers. Design: design/project/J7-ProfileSetup.dc.html */
import { useState } from 'react';
import { sx } from '@/lib/sx';
import { AdminShell, Btn, Chip, Field, Icon, LINE, MUTED, MUTED2, PhonePreview, Section, Setting, SoftCard, Stats, TitleBlock, Toggle, ToggleRow } from '@/components/admin/ui';
import { useAe } from '@/data/admin-journey';
import { SaveBar } from '../_kit';

const REG_FIELDS = [['Nickname', 'Short text', 'Best'], ['Move Pass', 'Made by the system', '#NMV-03842'], ['Phone', 'Phone · masked', '081-•••-4821'],
  ['Distance + how often', 'Single choice × 2', 'Half 21K · 3–4 a week'], ['Runner group · zone', 'From distance', 'Half · Zone B'], ['Interests', 'Multiple choice', 'Running, Sneakers, Nike events']];
const QUEST_RESULTS = [['q03', '03 Play', 'Move Type % + booth score + quiz answers', 'Speed 75% · 32 hits'], ['q04', '04 Capture', 'Photo count + download link', '4 photos + GIF'],
  ['q05', '05 AI', 'AI image + video, download', 'City Runner'], ['q06', '06 Live Gallery', 'Sent / on screen', 'On screen'], ['q07', '07 Game', 'Best result per game type', 'Tap 8,420 · 241 ms']];
const COLS = '1.2fr 1fr 1.4fr';

export default function ProfileSetup() {
  const a = useAe();
  const [on, setOn] = useState<Record<string, boolean>>({ q03: true, q04: true, q05: true, q06: true, q07: true, p_offers: true, line: true });
  const tg = (k: string) => (v: boolean) => setOn({ ...on, [k]: v });

  return (
    <AdminShell crumbs={[['Journey', a('/journey')], 'Profile']} current="Journey" stage="08" right={<SaveBar preview="/e/nike-move-bkk/profile" />}
      aside={<>
        <PhonePreview label="Guest preview (P7)" href="/e/nike-move-bkk/profile">
          <b style={sx('font-size: 20px; font-weight: 500')}>โปรไฟล์ของฉัน</b>
          <SoftCard>
            <span style={sx('display: flex; justify-content: space-between; font-size: 12px')}><b style={{ fontWeight: 600 }}>ข้อมูลจากการลงทะเบียน</b><span style={{ color: '#5A5654' }}>แก้ไขไม่ได้</span></span>
            <span style={sx('font-size: 10px; color: #5A5654; line-height: 15px')}>Best · #NMV-03842 · 081-•••-4821<br />Half 21K · 3–4 ครั้ง/สัปดาห์ · โซน B<br />Running · Sneakers · Nike events</span>
          </SoftCard>
          <SoftCard>
            <b style={sx('font-size: 12px; font-weight: 600')}>ผลจากแต่ละ Quest</b>
            {QUEST_RESULTS.filter(([k]) => on[k]).map(([k, t, , ex]) => (
              <span key={k} style={sx('display: flex; justify-content: space-between; font-size: 10px; color: #5A5654')}><span>{t}</span><b style={{ color: '#231F20', fontWeight: 600 }}>{ex}</b></span>
            ))}
          </SoftCard>
          {on.p_offers && <div style={sx('background: #111111; color: #FFFFFF; border-radius: 14px; padding: 10px; display: flex; flex-direction: column')}><span style={{ fontSize: 10, color: '#BDBDBD' }}>สำหรับคุณ</span><b style={{ fontSize: 13 }}>Nike Pegasus 41</b></div>}
          {on.line && <span style={{ fontSize: 10, color: '#5A5654' }}>ติดตาม Nike ทาง LINE ●</span>}
        </PhonePreview>
        <Stats title="Profile today" rows={[['Stage done (profile opened)', '1,104'], ['LINE follows', '642'], ['Running', '62%', 62], ['Sneakers', '48%', 48], ['Nike events', '35%', 35]]} />
      </>}>
      <TitleBlock title="08 Profile — registration details + results per quest"
        sub="One page that is both the Profile tab and stage 08. Top: what the guest registered, read-only. Then one result card for each quest that is switched on. Then offers for guests who opted in. No questions on this page." />
      <Section title="Registration details (read-only)" sub="Taken from the answers in 02 Register (R1). Guests can’t edit them here; staff fix mistakes at the Register Booth (R4)." num={1}>
        <div style={{ display: 'grid', gridTemplateColumns: COLS, gap: 10, fontSize: 11, fontWeight: 600, color: MUTED }}><span>Field</span><span>Question type</span><span>Example</span></div>
        {REG_FIELDS.map(([f, t, v]) => (
          <div key={f} style={{ display: 'grid', gridTemplateColumns: COLS, gap: 10, alignItems: 'center', padding: '8px 0', borderTop: `1px solid ${LINE}` }}>
            <b style={sx('font-size: 14px; font-weight: 600; display: flex; align-items: center; gap: 6px')}><span style={{ color: MUTED2, display: 'inline-flex' }}><Icon name="lock" size={13} /></span>{f}</b>
            <span><Chip>{t}</Chip></span><span style={{ fontSize: 13 }}>{v}</span>
          </div>
        ))}
        <div style={sx('display: flex; gap: 10px; padding-top: 6px')}><Field label="Line under the card (TH)" value="ข้อมูลผิด? แจ้งทีมงานที่ Register Booth" /></div>
      </Section>
      <Section title="Results per quest" sub="A card shows only when that stage is on in Journey (J1). Before the guest plays it, the card says what to do." num={2}>
        {QUEST_RESULTS.map(([k, t, sub, ex]) => (
          <div key={k} style={{ padding: '10px 0', borderTop: `1px solid ${LINE}`, display: 'flex', alignItems: 'center', gap: 12, opacity: on[k] ? 1 : 0.45 }}>
            <span style={sx('flex: 1; display: flex; flex-direction: column; gap: 2px; min-width: 0')}><b style={{ fontSize: 14, fontWeight: 600 }}>{t}</b><span style={{ fontSize: 12, color: MUTED }}>{sub}</span></span>
            <Chip kind="muted">{ex}</Chip><Toggle on={on[k]} onChange={tg(k)} label={`${t} result card`} />
          </div>
        ))}
      </Section>
      <Section title="Finishing stage 08" num={3}>
        <Setting label="Counts as done" sub="When the guest opens the Profile page"><Chip kind="ink">Profile opened</Chip></Setting>
      </Section>
    </AdminShell>
  );
}
