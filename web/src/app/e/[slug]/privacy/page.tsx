'use client';
/** P5 — Privacy & consent for this event (PDPA), switches bound to the guest's choices. Design: design/project/P5-Privacy.dc.html */
import Link from 'next/link';
import type { ReactNode } from 'react';
import { BackHeader, Btn, Card, Chip, Icon, Main, Note, Phone, TabBar, ev } from '@/components/guest/ui';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';
import { Switch, useSlug } from '../pass/_kit';

function Fact({ icon, children }: { icon: string; children: ReactNode }) {
  return <div style={sx('display: flex; gap: 10px; align-items: flex-start; font-size: 14px; line-height: 1.5; color: var(--fg-2)')}><Icon name={icon} size={18} /><span>{children}</span></div>;
}

function SwitchRow({ title, sub, on, onChange, disabled }: { title: string; sub: ReactNode; on: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <div style={sx('display: flex; gap: 12px; align-items: flex-start')}>
      <span style={sx('flex: 1; display: flex; flex-direction: column; gap: 2px')}>
        <span style={sx('font-size: 15px; font-weight: 600')}>{title}</span>
        <span style={sx('font-size: 13px; color: var(--muted)')}>{sub}</span>
      </span>
      <Switch on={on} onChange={onChange} label={title} disabled={disabled} />
    </div>
  );
}

export default function Privacy() {
  const { t } = useLang();
  const slug = useSlug();
  const { demo, update } = useDemo();
  const j = demo.joined[slug];
  const lg = demo.liveGallery;

  const setMarketing = (v: boolean) => j && update((d) => ({ joined: { ...d.joined, [slug]: { ...d.joined[slug], marketing: v } } }));
  // Turning Live Gallery off takes the photo off the screen straight away.
  const setGallery = (v: boolean) => update((d) => ({ liveGallery: v ? { ...d.liveGallery, consent: true } : { ...d.liveGallery, consent: false, sent: false } }));

  return (
    <Phone>
      <BackHeader href={ev(j ? '/pass' : '/register', slug)} eyebrow={t('ความเป็นส่วนตัว (PDPA)')} />
      <Main pad="12px 20px 16px" gap={10}>
        <h1 style={sx('margin: 0; font-weight: 500; font-size: 26px')}>{t('ข้อมูลของคุณ')}<br />{t('ใช้ทำอะไรบ้าง')}</h1>
        <Card pad="14px" gap={10}>
          <div style={sx('display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap')}>
            <span style={sx('font-size: 15px; font-weight: 600')}>{t('แชร์ข้อมูลให้ Nike · v3.0')}</span>
            <Chip>{t('จำเป็นสำหรับงานนี้')}</Chip>
          </div>
          <Fact icon="pass"><b>{t('Nike เห็น:')}</b> {t('ชื่อเล่น เบอร์ (จาก CAPTURES ID) คำตอบของงานนี้ Move Type รูป/AI และคะแนนเกม — ไม่เห็นงานอื่นของคุณ')}</Fact>
          <Fact icon="check"><b>{t('ใช้เพื่อ:')}</b> {t('ให้ทุกบูธจำคุณได้ ส่งรูป และสรุปสิ่งที่คุณเล่น')}</Fact>
          <Fact icon="lock"><b>{t('QR ไม่มีข้อมูลส่วนตัว')}</b> {t('ใช้ได้เฉพาะงานนี้')}</Fact>
          <Fact icon="clock"><b>{t('เก็บถึง 24 ม.ค. 2570')}</b> {t('แล้วลบอัตโนมัติ')}</Fact>
        </Card>
        <Card pad="14px" gap={12}>
          <SwitchRow title={t('รับข่าวสารและข้อเสนอจาก Nike')} on={!!j?.marketing} onChange={setMarketing} disabled={!j}
            sub={<>{t('ทาง SMS / LINE · v2.1 · ไม่บังคับ')}<br />{t('ปิดได้ทุกเมื่อ')}</>} />
          <div style={sx('border-top: 1px solid var(--line)')} />
          <SwitchRow title={t('แสดงรูปบนจอ Live Gallery')} on={lg.consent} onChange={setGallery}
            sub={<>{t('เฉพาะรูปที่คุณเลือกส่ง · v1.0 · ไม่บังคับ')}<br />{t('ปิดเมื่อไหร่ รูปจะออกจากจอทันที')}</>} />
          {!j && <Note size={13}>{t('เข้าร่วมงานก่อน ถึงจะตั้งค่าข่าวสารของงานนี้ได้', 'Join the event first to set news for this event')}</Note>}
        </Card>
        <Link href={j ? `/id/me/events/${slug}` : '/id/me'} style={sx('background: var(--surface); border-radius: 24px; padding: 12px 16px; display: flex; align-items: center; gap: 12px; text-decoration: none; color: var(--fg); min-height: 56px')}>
          <span style={sx('flex: 1; display: flex; flex-direction: column')}>
            <span style={sx('font-size: 15px; font-weight: 600')}>{t('ขอสำเนาหรือขอลบข้อมูล')}</span>
            <span style={sx('font-size: 13px; color: var(--muted)')}>{t('ตอบกลับภายใน 30 วัน')}</span>
          </span>
          <Icon name="chev" size={18} />
        </Link>
        <div style={sx('margin-top: auto; display: flex; flex-direction: column; gap: 10px; padding-top: 6px')}>
          {j ? <Btn href={ev('/pass', slug)}>{t('กลับไปที่ Move Pass', 'Back to Move Pass')}</Btn> : <Btn href={ev('/register', slug)}>{t('กลับไปสร้าง Move Pass')}</Btn>}
        </div>
      </Main>
      <TabBar active="pass" slug={slug} />
    </Phone>
  );
}
