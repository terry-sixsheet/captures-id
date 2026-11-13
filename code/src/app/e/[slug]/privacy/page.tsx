'use client';
/** P5 — Privacy & consent for this event (PDPA), switches bound to the guest's choices. Brand, consent versions, shared fields and the deletion date come from the event's config (13 Nov 2026). Design: design/project/P5-Privacy.dc.html */
import Link from 'next/link';
import type { ReactNode } from 'react';
import { BackHeader, Btn, Card, Chip, Icon, Main, Note, Phone, TabBar, ev } from '@/components/guest/ui';
import { sharedFields } from '@/components/guest/ProfileAsk';
import { profileAskOf } from '@/data/form';
import { eventBySlug, passNameOf, showDate } from '@/data/sample';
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
  const { t, lang } = useLang();
  const slug = useSlug();
  const { demo, act } = useDemo();
  const e = eventBySlug(slug);
  const brand = e.brand;
  const pass = passNameOf(e);
  const gets = sharedFields(profileAskOf(demo.journey[slug])); // nickname + phone + what this event asks for (R1)
  const keep = showDate(e.retention, lang);
  const j = demo.joined[slug];
  const lg = demo.liveGallery;

  const setMarketing = (v: boolean) => { if (j) act({ type: 'consent.set', slug, kind: 'brand_marketing', on: v }); };
  // Turning Live Gallery off takes the photo off the screen straight away (the server clears it).
  const setGallery = (v: boolean) => { if (j) act({ type: 'consent.set', slug, kind: 'display', on: v }); };

  return (
    <Phone>
      <BackHeader href={ev(j ? '/pass' : '/register', slug)} eyebrow={t('ความเป็นส่วนตัว (PDPA)')} />
      <Main pad="12px 20px 16px" gap={10}>
        <h1 style={sx('margin: 0; font-weight: 500; font-size: 26px')}>{t('ข้อมูลของคุณ')}<br />{t('ใช้ทำอะไรบ้าง')}</h1>
        <Card pad="14px" gap={10}>
          <div style={sx('display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap')}>
            <span style={sx('font-size: 15px; font-weight: 600')}>{t(`แชร์ข้อมูลให้ ${brand}`, `Share with ${brand}`)}{e.shareVer ? ` · ${e.shareVer}` : ''}</span>
            <Chip>{t('จำเป็นสำหรับงานนี้')}</Chip>
          </div>
          <Fact icon="pass"><b>{t(`${brand} เห็น:`, `${brand} sees:`)}</b> {t(`${gets.th} คำตอบของงานนี้ และรูปจากตู้ — ไม่เห็นงานอื่นของคุณ`, `Your ${gets.en}, your answers and booth photos at this event — never your other events`)}</Fact>
          <Fact icon="check"><b>{t('ใช้เพื่อ:')}</b> {t('ให้ทุกบูธจำคุณได้ ส่งรูป และสรุปสิ่งที่คุณเล่น')}</Fact>
          <Fact icon="lock"><b>{t('QR ไม่มีข้อมูลส่วนตัว')}</b> {t('ใช้ได้เฉพาะงานนี้')}</Fact>
          {keep && <Fact icon="clock"><b>{t(`เก็บถึง ${keep}`, `Kept until ${keep}`)}</b> {t('แล้วลบอัตโนมัติ')}</Fact>}
        </Card>
        <Card pad="14px" gap={12}>
          <SwitchRow title={t(`รับข่าวสารและข้อเสนอจาก ${brand}`, `News and offers from ${brand}`)} on={!!j?.marketing} onChange={setMarketing} disabled={!j}
            sub={<>{e.mktVer ? `${e.mktVer} · ` : ''}{t('ไม่บังคับ · ปิดได้ทุกเมื่อ', 'Optional · turn off any time')}</>} />
          {demo.phase2 && <div style={sx('border-top: 1px solid var(--line)')} />}
          {demo.phase2 && <SwitchRow title={t('แสดงรูปบนจอ Live Gallery')} on={lg.consent} onChange={setGallery} disabled={!j}
            sub={<>{t('เฉพาะรูปที่คุณเลือกส่ง · v1.0 · ไม่บังคับ')}<br />{t('ปิดเมื่อไหร่ รูปจะออกจากจอทันที')}</>} />}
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
          {j ? <Btn href={ev('/pass', slug)}>{t(`กลับไปที่ ${pass}`, `Back to my ${pass}`)}</Btn> : <Btn href={ev('/register', slug)}>{t('เข้าร่วมงาน', 'Join this event')}</Btn>}
        </div>
      </Main>
      <TabBar active="pass" slug={slug} />
    </Phone>
  );
}
