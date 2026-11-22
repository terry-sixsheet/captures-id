'use client';
/** C3 — My coupon code: code, copy, QR, status. Design: design/project/C3-CouponCode.dc.html */
import { useParams, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { BackHeader, Btn, Chip, H1, Icon, Main, Note, Phone, SuccessIcon, TabBar, ev } from '@/components/guest/ui';
import { RealQR } from '@/components/guest/RealQR';
import { useCoupons } from '@/data/coupons';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';

function CouponCode() {
  const { slug } = useParams<{ slug: string }>();
  const params = useSearchParams();
  const { t } = useLang();
  const { demo } = useDemo();
  const [copied, setCopied] = useState<'no' | 'yes' | 'fail'>('no');
  const code = params.get('code') ?? '';
  const r = demo.redemptions.find((x) => x.code === code);
  const { find } = useCoupons(slug);
  const live = find(r?.couponId);
  const c = r && (live ?? { th: r.th, en: r.en, cost: r.cost });
  const back = ev('/points', slug);
  const balance = demo.points[slug] ?? 0;

  const copy = async () => {
    try { await navigator.clipboard.writeText(code); setCopied('yes'); }
    catch { setCopied('fail'); }
    window.setTimeout(() => setCopied('no'), 2500);
  };

  if (!r || !c) {
    return (
      <Phone>
        <BackHeader href={back} eyebrow={t('คูปองของฉัน')} />
        <Main gap={12}>
          <h1 style={sx(`${H1}; font-size: 28px; line-height: 1.2`)}>{t('ไม่พบโค้ดนี้', 'Code not found')}</h1>
          <Note>{t('โค้ดที่แลกแล้วทั้งหมดอยู่ในหน้าแต้มและคูปอง', 'All your redeemed codes are in Points and coupons')}</Note>
          <div style={sx('margin-top: auto')}><Btn href={back} kind="secondary">{t('กลับไปแต้มและคูปอง')}</Btn></div>
        </Main>
        <TabBar active="profile" slug={slug} />
      </Phone>
    );
  }

  return (
    <Phone>
      <BackHeader href={back} eyebrow={t('คูปองของฉัน')} />
      <Main pad="14px 20px 22px" gap={12}>
        <div style={sx('display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; padding-top: 4px')}>
          <SuccessIcon size={56} />
          <h1 style={sx(`${H1}; font-size: 28px; line-height: 1.2`)}>{r.used ? t('โค้ดนี้ใช้แล้ว') : t('ได้โค้ดแล้ว')}</h1>
          <span style={sx('font-size: 15px; color: var(--fg-2)')}>{t(`${c.th} · ใช้ ${c.cost} แต้ม · เหลือ ${balance} แต้ม`, `${c.en} · uses ${c.cost} points · ${balance} points left`)}</span>
        </div>
        <section style={sx('background: var(--surface); border-radius: 24px; padding: 18px; display: flex; flex-direction: column; align-items: center; gap: 12px')}>
          <span style={sx('font-size: 14px; color: var(--muted)')}>{t('โค้ดของคุณ')}</span>
          <span style={sx('font-family: var(--font-head); font-size: 26px; font-weight: 600; letter-spacing: 0.04em; font-variant-numeric: tabular-nums; text-align: center; word-break: break-all', { opacity: r.used ? 0.55 : 1 })}>{code}</span>
          <button type="button" onClick={copy} aria-live="polite"
            style={sx('min-height: 44px; padding: 0 18px; border-radius: 999px; border: 1px solid var(--line); background: transparent; color: var(--fg); font-size: 15px; font-weight: 500; display: inline-flex; align-items: center; gap: 8px; cursor: pointer')}>
            <Icon name={copied === 'yes' ? 'check' : 'link'} size={16} />
            {copied === 'yes' ? t('คัดลอกแล้ว', 'Copied') : copied === 'fail' ? t('คัดลอกไม่ได้ — กดค้างที่โค้ดเพื่อคัดลอก', 'Could not copy — press and hold the code to copy') : t('คัดลอกโค้ด')}
          </button>
          <span style={{ opacity: r.used ? 0.35 : 1 }}><RealQR value={r.code} size={150} label={t('QR ของโค้ดคูปอง', 'Coupon code QR')} /></span>
          <span style={sx('font-size: 14px; color: var(--muted); text-align: center')}>{t('ให้พนักงานสแกน หรือพิมพ์โค้ดตอนสั่งออนไลน์')}</span>
          {r.used
            ? <Chip kind="info">{t(`ใช้แล้ว · ${r.at}`, `Used · ${r.at}`)}</Chip>
            : <Chip kind="ok">{t('ยังไม่ใช้', 'Not used')}</Chip>}
        </section>
        <Note>{t('โค้ดอยู่ใน “แต้มและคูปอง” ตลอด · แสดงโค้ดนี้ให้พนักงานตอนรับของ แล้วสถานะจะเปลี่ยนเป็น “ใช้แล้ว”', 'Your code stays in “Points & coupons” · show it to the staff when you collect — then it shows “Used”')}</Note>
        <div style={sx('margin-top: auto; display: flex; flex-direction: column; gap: 10px')}>
          <Btn href={back} kind="secondary">{t('กลับไปแต้มและคูปอง')}</Btn>
        </div>
      </Main>
      <TabBar active="profile" slug={slug} />
    </Phone>
  );
}

export default function CouponCodePage() {
  return <Suspense fallback={null}><CouponCode /></Suspense>;
}
