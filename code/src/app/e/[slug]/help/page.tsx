'use client';
/** P8 — Help (13 Nov 2026: no fake SMS recovery — the pass lives in the guest's CAPTURES ID; pass name from Event settings). Design: design/project/P8-Help.dc.html */
import { BackHeader, Btn, Main, Phone, TabBar, ev } from '@/components/guest/ui';
import { eventBySlug, passNameOf } from '@/data/sample';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';
import { useSlug } from '../pass/_kit';

export default function Help() {
  const { t } = useLang();
  const slug = useSlug();
  const { demo } = useDemo();
  const pass = passNameOf(eventBySlug(slug));
  const joined = !!demo.joined[slug];
  const faq: [string, string][] = [
    [t(`${pass} ใช้ที่ไหนได้บ้าง?`, `Where does my ${pass} work?`), t('ทุกบูธในงาน สแกนครั้งเดียว บูธจำคุณได้ ไม่ต้องกรอกซ้ำ', 'At every booth at this event — one scan and the booth knows you')],
    [t('ถ่ายรูปไม่สำเร็จ ทำยังไง?', 'The photo did not work?'), t('ถ่ายใหม่ได้ทันที ไม่ต้องลงทะเบียนใหม่', 'Take it again right away — no need to register again')],
    [t('ดูรูปและแต้มได้ที่ไหน?', 'Where are my photos and points?'), t('แท็บ Captures booth และโปรไฟล์ของงานนี้', 'The Captures booth and Profile tabs of this event')],
  ];
  return (
    <Phone>
      <BackHeader href={ev('/pass', slug)} eyebrow={t('ช่วยเหลือ')} />
      <Main pad="18px 20px 24px" gap={14}>
        <h1 style={sx('margin: 0; font-weight: 500; font-size: 26px')}>{t(`หา ${pass} ไม่เจอ?`, `Can't find your ${pass}?`)}</h1>
        <span style={sx('font-size: 15px; color: var(--fg-2)')}>{t(`${pass} อยู่ใน CAPTURES ID ของคุณเสมอ — เข้าสู่ระบบด้วยเบอร์ที่ใช้ลงทะเบียน`, `Your ${pass} is always in your CAPTURES ID — sign in with the number you registered with`)}</span>
        {joined ? <Btn href={ev('/pass', slug)} style={{ flex: 'none' }}>{t(`เปิด ${pass}`, `Open my ${pass}`)}</Btn>
          : <Btn href="/id/me" style={{ flex: 'none' }}>{t('เข้าสู่ระบบ', 'Sign in')}</Btn>}
        <section style={sx('display: flex; flex-direction: column; padding-top: 4px')}>
          <span style={sx('font-size: 14px; color: var(--muted); font-weight: 500; padding-bottom: 4px')}>{t('คำถามที่พบบ่อย')}</span>
          {faq.map(([q, a]) => (
            <details key={q} open style={sx('padding: 10px 0; border-top: 1px solid var(--line)')}>
              <summary style={sx('font-size: 14px; font-weight: 600; cursor: pointer; min-height: 24px; list-style: none')}>{q}</summary>
              <span style={sx('font-size: 13px; color: var(--muted)')}>{a}</span>
            </details>
          ))}
        </section>
      </Main>
      <TabBar active="pass" slug={slug} />
    </Phone>
  );
}
