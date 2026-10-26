'use client';
/** C2 — Redeem a coupon: confirm, spend points, get a code (guards: not enough points, limit per person). Design: design/project/C2-Redeem.dc.html */
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { BackHeader, Btn, H1, Icon, Main, Note, Phone, Row, ev } from '@/components/guest/ui';
import { makeCode } from '@/data/sample';
import { COUPON_EXTRA, COUPON_VALID_EN, COUPON_VALID_TH, clock } from '@/data/stage-screens';
import { redemptionsOf, useCoupons } from '@/data/coupons';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';

function Redeem() {
  const { slug } = useParams<{ slug: string }>();
  const params = useSearchParams();
  const router = useRouter();
  const { t, lang } = useLang();
  const { demo, update } = useDemo();
  const [busy, setBusy] = useState(false);
  const { coupons, find, save } = useCoupons(slug);
  const c = find(params.get('c'));
  const back = ev('/points', slug);

  if (!c) {
    return (
      <Phone>
        <BackHeader href={back} eyebrow={t('แลกคูปอง')} />
        <Main gap={12}>
          <h1 style={sx(`${H1}; font-size: 28px; line-height: 1.2`)}>{t('ไม่พบคูปองนี้', 'Coupon not found')}</h1>
          <Note>{t('เลือกคูปองจากหน้าแต้มและคูปองอีกครั้ง', 'Pick a coupon again from Points and coupons')}</Note>
          <div style={sx('margin-top: auto')}><Btn href={back}>{t('กลับไปแต้มและคูปอง')}</Btn></div>
        </Main>
      </Phone>
    );
  }

  const extra = COUPON_EXTRA[c.id];
  const balance = demo.points[slug] ?? 0;
  const after = balance - c.cost;
  const mine = redemptionsOf(demo, slug).filter((r) => r.couponId === c.id);
  const limitHit = mine.length >= c.perPerson;
  const soldOut = !c.on || c.left <= 0;
  const canRedeem = after >= 0 && !limitHit && !soldOut;

  const confirm = () => {
    if (busy) return;
    if ((demo.points[slug] ?? 0) < c.cost || limitHit || soldOut) return;
    setBusy(true);
    const code = makeCode(c.prefix);
    update((d) => {
      const bal = d.points[slug] ?? 0;
      if (bal < c.cost) return {};
      return { points: { ...d.points, [slug]: bal - c.cost }, redemptions: [...d.redemptions, { couponId: c.id, code, at: clock(), used: false, slug, th: c.th, en: c.en, cost: c.cost }] };
    });
    save(coupons.map((x) => (x.id === c.id ? { ...x, left: Math.max(0, x.left - 1) } : x)));
    router.push(ev(`/points/code?code=${encodeURIComponent(code)}`, slug));
  };

  return (
    <Phone>
      <BackHeader href={back} eyebrow={t('แลกคูปอง')} />
      <Main pad="16px 20px 22px" gap={12}>
        <section style={sx('background: var(--surface); border-radius: 24px; padding: 18px; display: flex; flex-direction: column; gap: 10px')}>
          <span style={sx('width: 56px; height: 56px; border-radius: 18px; background: var(--accent); display: flex; align-items: center; justify-content: center')}><Icon name={c.icon} size={26} /></span>
          <h1 style={sx(`${H1}; font-size: 28px; line-height: 1.2`)}>{lang === 'en' ? c.en : c.th}</h1>
          <span style={sx('font-size: 15px; color: var(--fg-2)')}>{extra ? t(extra.descTh, extra.descEn) : lang === 'en' ? c.whereEn : c.whereTh}</span>
        </section>
        <section style={sx('background: var(--surface); border-radius: 24px; padding: 8px 16px; display: flex; flex-direction: column')}>
          <Row first k={t('ใช้แต้ม')} v={t(`${c.cost} แต้ม`, `${c.cost} points`)} />
          <Row k={t('แต้มคงเหลือหลังแลก')} v={after >= 0 ? t(`${after} แต้ม`, `${after} points`) : '—'} />
          <Row k={t('ใช้ได้ถึง')} v={lang === 'en' ? COUPON_VALID_EN : COUPON_VALID_TH} />
          <Row k={t('จำกัด')} v={extra ? t(extra.limitTh, extra.limitEn) : t(`${c.perPerson} โค้ดต่อคน · เหลือ ${c.left}`, `${c.perPerson} per person · ${c.left} left`)} />
        </section>
        {soldOut ? (
          <Note icon="warn" color="var(--warn-fg)">{t('คูปองนี้หมดแล้ว', 'This coupon is gone')}</Note>
        ) : after < 0 ? (
          <Note icon="warn" color="var(--warn-fg)">{t(`แต้มไม่พอ — มี ${balance} แต้ม ขาดอีก ${-after} แต้ม`, `Not enough points — you have ${balance}, ${-after} more to go`)}</Note>
        ) : limitHit ? (
          <Note icon="warn" color="var(--warn-fg)">{t('คุณแลกคูปองนี้ครบจำนวนแล้ว', 'You have already redeemed this coupon')}</Note>
        ) : (
          <Note>{t('แลกแล้วได้โค้ด 1 ชุด ใช้ได้ครั้งเดียว · แลกแล้วคืนแต้มไม่ได้')}</Note>
        )}
        <div style={sx('margin-top: auto; display: flex; flex-direction: column; gap: 10px')}>
          {limitHit && mine.length ? (
            <Btn href={ev(`/points/code?code=${encodeURIComponent(mine[mine.length - 1].code)}`, slug)}>{t('ดูโค้ดของฉัน', 'See my code')}</Btn>
          ) : (
            <Btn onClick={confirm} icon="check" disabled={!canRedeem || busy}>{canRedeem ? t(`แลก ${c.cost} แต้ม`, `Redeem ${c.cost} points`) : t(`ขาดอีก ${Math.max(0, -after)} แต้ม`, `${Math.max(0, -after)} more points to go`)}</Btn>
          )}
          <Btn href={back} kind="secondary">{t('ยังไม่แลก')}</Btn>
        </div>
      </Main>
    </Phone>
  );
}

export default function RedeemPage() {
  return <Suspense fallback={null}><Redeem /></Suspense>;
}
