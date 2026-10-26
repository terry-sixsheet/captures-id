'use client';
/** J2 — 01 Attract: static pages made of blocks (landing P1, LED portal K1). Design: design/project/J2-AttractSetup.dc.html */
import Link from 'next/link';
import { useState } from 'react';
import { sx } from '@/lib/sx';
import { AdminShell, Btn, Caps, Chip, Field, LINE, MUTED, PhonePreview, QR, Section, Select, Setting, SoftCard, TitleBlock, Toggle, ToggleRow } from '@/components/admin/ui';
import { useAe } from '@/data/admin-journey';
import { Always, Grip, SaveBar, SoftBtn } from '../_kit';

const BLOCKS: { k: string | null; t: string; sub: string; fields: [string, string][] }[] = [
  { k: 'hero', t: 'Hero', sub: 'Campaign line, highlighted word, date & place', fields: [['Campaign line', 'Unlock your move'], ['Highlighted word', 'move'], ['Date & place', 'Nike Move Bangkok · ส. 24 ต.ค. 2569 · สยามสแควร์']] },
  { k: 'how', t: 'How it works', sub: '3 short items with an icon', fields: [['1', 'รับ Move Pass · ไม่ถึง 1 นาที'], ['2', 'เล่น · ถ่าย · AI · 7 บูธในงาน'], ['3', 'โปรไฟล์ของคุณ · สรุปที่เล่น']] },
  { k: null, t: 'Buttons', sub: 'Always on — join and open my pass', fields: [['Main', 'Start your move'], ['Second', 'มี CAPTURES ID แล้ว? เข้าสู่ระบบ']] },
  { k: 'logos', t: 'Partner logos', sub: 'A row of logos', fields: [] },
  { k: 'faq', t: 'FAQ', sub: 'Questions and answers', fields: [] },
];

export default function AttractSetup() {
  const a = useAe();
  const [on, setOn] = useState<Record<string, boolean>>({ hero: true, how: true, logos: false, faq: false, led_count: true, led_qr: true });
  const [added, setAdded] = useState<string[]>([]);
  const tg = (k: string) => (v: boolean) => setOn({ ...on, [k]: v });

  return (
    <AdminShell crumbs={[['Journey', a('/journey')], 'Attract']} current="Journey" stage="01" right={<SaveBar preview="/e/nike-move-bkk" />}
      aside={<>
        <PhonePreview label="Landing preview (P1)" href="/e/nike-move-bkk">
          {on.hero ? (
            <div style={sx('background: #111111; color: #FFFFFF; border-radius: 18px; padding: 14px; display: flex; flex-direction: column; gap: 8px')}>
              <span style={{ fontSize: 10, color: '#BDBDBD' }}>Nike Move Bangkok · ส. 24 ต.ค. 2569 · สยามสแควร์</span>
              <span style={sx('font-size: 24px; font-weight: 600; line-height: 1.1')}>Unlock your <span style={sx('background: #CEFF00; color: #111111; padding: 0 4px')}>move</span></span>
              <span style={{ fontSize: 11, color: '#D4D4D4' }}>บัตรเดียว เล่นได้ทุกบูธ — ไม่ต้องกรอกซ้ำ</span>
            </div>
          ) : (
            <div style={sx('background: #E7EDED; border-radius: 18px; padding: 14px; display: flex; flex-direction: column; gap: 6px')}>
              <span style={sx('font-size: 24px; font-weight: 500; line-height: 1.1')}>Unlock your move</span><span style={{ fontSize: 11, color: '#5A5654' }}>Hero block off — plain title only</span>
            </div>
          )}
          {on.how && (
            <div style={sx('display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px')}>
              {[['รับ Move Pass', 'ไม่ถึง 1 นาที'], ['เล่น · ถ่าย · AI', '7 บูธในงาน'], ['โปรไฟล์ของคุณ', 'สรุปที่เล่น']].map(([t, s]) => (
                <SoftCard key={t} style={{ padding: 8 }}><b style={sx('font-size: 11px; font-weight: 600')}>{t}</b><span style={{ fontSize: 10, color: '#5A5654' }}>{s}</span></SoftCard>
              ))}
            </div>
          )}
          <SoftBtn>Start your move</SoftBtn>
          <SoftBtn dark={false}>มี CAPTURES ID แล้ว? เข้าสู่ระบบ</SoftBtn>
          {on.logos && <div style={sx('display: flex; gap: 6px; justify-content: center')}>{['Nike', 'Gatorade', 'CAPTURES'].map((l) => <span key={l} style={sx('font-size: 10px; padding: 4px 8px; background: #FFFFFF; border-radius: 8px; color: #5A5654')}>{l}</span>)}</div>}
          {on.faq && <SoftCard><b style={{ fontSize: 11, fontWeight: 600 }}>คำถามที่พบบ่อย</b><span style={{ fontSize: 10, color: '#5A5654' }}>ต้องจ่ายเงินไหม? · ลืม Move Pass ทำยังไง?</span></SoftCard>}
          {added.map((b, i) => <SoftCard key={i}><span style={{ fontSize: 10, color: '#5A5654' }}>{b} block (new)</span></SoftCard>)}
        </PhonePreview>
        <div style={sx('display: flex; flex-direction: column; gap: 8px')}>
          <span style={{ display: 'flex', justifyContent: 'space-between' }}><Caps>LED preview (K1)</Caps><Link href="/booth/attract" style={{ fontSize: 12, color: MUTED }}>Open →</Link></span>
          <div style={sx('width: 200px; height: 356px; align-self: center; background: #111111; color: #FFFFFF; border: 6px solid #F2F8D9; border-radius: 14px; padding: 16px; display: flex; flex-direction: column; gap: 10px')}>
            <span style={sx('font-size: 26px; font-weight: 600; line-height: 1.05; margin-top: 30px')}>How do you move?</span>
            {on.led_count && <span style={{ fontSize: 13, color: '#CEFF00' }}>2,418 moves today</span>}
            {on.led_qr && <span style={sx('margin-top: auto; display: flex; align-items: center; gap: 8px')}><QR size={56} pad={4} label="Register QR (sample)" /><span style={{ fontSize: 11, color: '#D4D4D4' }}>Scan to get your Move Pass</span></span>}
          </div>
        </div>
      </>}>
      <TitleBlock title="01 Attract — static pages (made of blocks)"
        sub="Static pages hold content only — no rules, no calculation, no data collected. Each page is a list of blocks: turn a block on or off, drag to reorder, edit its text. The look (logo, colours) comes from Event look & link (E6)."
        right={<Chip kind="ink">Static · blocks</Chip>} />
      <Section title="Static pages in this event" sub="Same block editor for every page." num={1}>
        {[['Landing (P1)', 'Hero · how it works · buttons', 'Editing below'], ['LED portal (K1)', 'Headline · live count · register QR', 'Section 3'], ['Move Pass card (P3)', 'Logo · group · zone · QR', '3 blocks'],
          ['Help (P8)', 'FAQ · recover my pass', '2 blocks'], ['Privacy text (P5)', 'Text from Consent & privacy (S2)', '1 block']].map(([t, s, n]) => (
          <Setting key={t} label={t} sub={s}><Chip kind={n.startsWith('Editing') ? 'ink' : 'muted'}>{n}</Chip></Setting>
        ))}
        <Btn href={a('/settings/look')} icon="ext">Event look & link (E6)</Btn>
      </Section>
      <Section title="Landing blocks (P1)" sub="Copy in Thai first; English is optional." num={2}>
        {BLOCKS.map((b) => {
          const v = b.k ? on[b.k] : true;
          return (
            <div key={b.t} style={{ padding: '10px 0', borderTop: `1px solid ${LINE}`, display: 'flex', flexDirection: 'column', gap: 8, opacity: v ? 1 : 0.45 }}>
              <div style={sx('display: flex; align-items: center; gap: 10px')}>
                <Grip />
                <span style={sx('flex: 1; display: flex; flex-direction: column; gap: 2px')}><b style={{ fontSize: 14, fontWeight: 600 }}>{b.t}</b><span style={{ fontSize: 12, color: MUTED }}>{b.sub}</span></span>
                {b.k ? <Toggle on={v} onChange={tg(b.k)} label={`${b.t} block`} /> : <Always />}
              </div>
              {b.fields.length > 0 && <div style={sx('display: flex; flex-wrap: wrap; gap: 10px; padding-left: 26px')}>{b.fields.map(([l, val]) => <Field key={l} label={l} value={val} />)}</div>}
            </div>
          );
        })}
        <div style={sx('display: flex; gap: 8px; flex-wrap: wrap')}>
          {['Text', 'Image', 'Video', 'Logos', 'FAQ', 'Countdown'].map((b) => <Btn key={b} icon="plus" onClick={() => setAdded([...added, b])}>{b}</Btn>)}
        </div>
      </Section>
      <Section title="LED portal at the entrance (K1)" sub="Blocks: headline, live count, register QR." num={3}>
        <div style={sx('display: flex; flex-wrap: wrap; gap: 10px')}><Field label="Headline" value="How do you move?" /><Select label="Loop length" value="20 seconds" options={['10 seconds', '20 seconds', '30 seconds']} /></div>
        <ToggleRow label="Show live count" sub="“2,418 moves today” — updates every minute" on={on.led_count} onChange={tg('led_count')} />
        <ToggleRow label="Show the register QR" sub="Guests scan it with their phone camera" on={on.led_qr} onChange={tg('led_qr')} />
      </Section>
      <Section title="Share the landing" sub="The event’s direct link is set in E6." num={4}>
        <div style={sx('display: flex; gap: 14px; align-items: center; flex-wrap: wrap')}>
          <QR size={84} label="Landing QR (sample)" />
          <div style={sx('display: flex; flex-direction: column; gap: 8px; flex: 1; min-width: 240px')}>
            <Field label="Direct link" value="captures.id/e/nike-move-bkk" mono />
            <div style={sx('display: flex; gap: 8px; flex-wrap: wrap')}><Btn icon="up">Download poster QR</Btn><CopyBtn /></div>
          </div>
        </div>
      </Section>
    </AdminShell>
  );
}

function CopyBtn() {
  const [done, setDone] = useState(false);
  return <Btn icon={done ? 'check' : 'link'} onClick={() => { try { navigator.clipboard?.writeText('https://captures.id/e/nike-move-bkk'); } catch { /* ignore */ } setDone(true); }}>{done ? 'Link copied' : 'Copy link'}</Btn>;
}
