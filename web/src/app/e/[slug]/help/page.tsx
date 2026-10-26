'use client';
/** P8 — Help: recover the Move Pass with an SMS code + FAQ. Design: design/project/P8-Help.dc.html */
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { BackHeader, Btn, Main, Phone, TabBar, ev } from '@/components/guest/ui';
import { maskPhone } from '@/data/event-screens';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';
import { OtpField, useSlug } from '../pass/_kit';

const FAQ: [string, string][] = [
  ['Move Pass ใช้ที่ไหนได้บ้าง?', 'ทุกบูธในงาน สแกนครั้งเดียว บูธจำคุณได้ ไม่ต้องกรอกซ้ำ'],
  ['ถ่ายรูปหรือ AI ไม่สำเร็จ ทำยังไง?', 'ลองใหม่ได้ฟรีทันที ไม่ต้องลงทะเบียนใหม่'],
  ['ดูสรุปสิ่งที่เล่นได้ที่ไหน?', 'แท็บโปรไฟล์ — มีทุกสเตจ คะแนนเกม คำตอบ Quiz และแต้มของงาน'],
];

export default function Help() {
  const { t, lang } = useLang();
  const slug = useSlug();
  const router = useRouter();
  const { demo } = useDemo();
  const [code, setCode] = useState('4829');
  const [left, setLeft] = useState(42);
  const [resent, setResent] = useState(false);

  useEffect(() => {
    if (left <= 0) return;
    const id = window.setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
  }, [left]);

  const resend = () => { setLeft(60); setCode(''); setResent(true); };

  return (
    <Phone>
      <BackHeader href={ev('/pass', slug)} eyebrow={t('ช่วยเหลือ')} />
      <Main pad="18px 20px 24px" gap={14}>
        <div style={sx('display: flex; flex-direction: column; gap: 4px')}>
          <h1 style={sx('margin: 0; font-weight: 500; font-size: 26px')}>{t('กู้คืน Move Pass')}</h1>
          <span style={sx('font-size: 14px; color: var(--muted)')}>
            {t('เราส่งรหัส 6 หลักทาง SMS ไปที่', 'We sent a 6-digit code by SMS to')} <b style={sx('font-variant-numeric: tabular-nums; color: var(--fg)')}>{maskPhone(demo.member.phone)}</b>{lang === 'th' ? ' ' : ''}
            {t('แล้ว ลิงก์เดิมจะหมดอายุ แต่ทุกอย่างที่คุณเล่นและถ่ายยังอยู่ครบ', '. Your old link will expire, but everything you played and shot is still there')}
          </span>
        </div>
        <OtpField value={code} onChange={setCode} label={t('รหัส 6 หลักจาก SMS')} />
        <div style={sx('display: flex; justify-content: space-between; align-items: center; gap: 8px; font-size: 13px; color: var(--muted); min-height: 44px')}>
          <span>{resent ? t('ส่งรหัสใหม่แล้ว', 'New code sent') : t('ไม่ได้รับรหัส?')}</span>
          {left > 0 ? (
            <span>{t('ส่งอีกครั้งได้ใน')} <b style={sx('font-variant-numeric: tabular-nums; color: var(--fg)')}>0:{String(left).padStart(2, '0')}</b></span>
          ) : (
            <button type="button" onClick={resend} style={sx('min-height: 44px; background: none; border: 0; color: var(--fg); font-weight: 600; text-decoration: underline; cursor: pointer; padding: 0')}>{t('ส่งรหัสอีกครั้ง', 'Send the code again')}</button>
          )}
        </div>
        <Btn onClick={() => router.push(ev('/pass', slug))} disabled={code.length < 6} style={{ flex: 'none' }}>{t('ยืนยันรหัส · เปิด Move Pass')}</Btn>
        <section style={sx('display: flex; flex-direction: column; padding-top: 4px')}>
          <span style={sx('font-size: 14px; color: var(--muted); font-weight: 500; padding-bottom: 4px')}>{t('คำถามที่พบบ่อย')}</span>
          {FAQ.map(([q, a]) => (
            <details key={q} open style={sx('padding: 10px 0; border-top: 1px solid var(--line)')}>
              <summary style={sx('font-size: 14px; font-weight: 600; cursor: pointer; min-height: 24px; list-style: none')}>{t(q)}</summary>
              <span style={sx('font-size: 13px; color: var(--muted)')}>{t(a)}</span>
            </details>
          ))}
        </section>
        <span style={sx('margin-top: auto; font-size: 13px; color: var(--faint); text-align: center')}>{t('ยังติดปัญหา? ติดต่อเจ้าหน้าที่ที่ Register Booth ได้ตลอดงาน')}</span>
      </Main>
      <TabBar active="pass" slug={slug} />
    </Phone>
  );
}
