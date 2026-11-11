'use client';
/** C1 — Points & coupons for this event: balance, coupons to redeem, my codes, history, earn rules. Design: design/project/C1-Points.dc.html */
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { BackHeader, Chip, Icon, Main, NikeLogo, Note, Phone, TabBar, ev } from '@/components/guest/ui';
import { eventBySlug } from '@/data/sample';
import { earnRulesOf } from '@/data/event-screens';
import { COUPON_VALID_EN, COUPON_VALID_TH } from '@/data/stage-screens';
import { redemptionsOf, spentAt, useCoupons } from '@/data/coupons';
import { NotJoined } from '@/components/guest/NotJoined';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';

const CARD = 'background: var(--surface); border-radius: 24px; display: flex; flex-direction: column';
const ROW = 'display: flex; align-items: center; gap: 12px; padding: 10px 0; border-top: 1px solid var(--line)';
const ICO = 'width: 44px; height: 44px; border-radius: 14px; background: var(--accent); display: flex; align-items: center; justify-content: center; flex: none';
const PILL = 'min-height: 44px; padding: 0 16px; border-radius: 999px; background: var(--cta-bg); color: var(--cta-fg); display: inline-flex; align-items: center; font-size: 15px; font-weight: 500; text-decoration: none; white-space: nowrap';

export default function PointsPage() {
  const { slug } = useParams<{ slug: string }>();
  const { t, lang } = useLang();
  const { demo } = useDemo();
  const event = eventBySlug(slug);
  const balance = demo.points[slug] ?? 0;
  const { coupons } = useCoupons(slug);
  const shown = coupons.filter((c) => c.on);
  const myCodes = redemptionsOf(demo, slug);
  const spent = spentAt(demo, slug);
  const earned = balance + spent;
  const mine = (id: string) => myCodes.filter((r) => r.couponId === id).length;

  // Points belong to a participation: without a pass there is nothing to earn or spend yet.
  if (!demo.joined[slug]) return <NotJoined slug={slug} tab="profile" title={t('แต้มและคูปอง', 'Points and coupons')} sub={t('เข้าร่วมก่อน แล้วแต้มและคูปองของงานนี้จะอยู่ที่นี่', 'Join first — this event’s points and coupons show here')} />;

  return (
    <Phone>
      <BackHeader href={ev('/profile', slug)} label={t('กลับไปโปรไฟล์')} eyebrow={t(`แต้มและคูปอง · ${event.name}`, `Points and coupons · ${event.name}`)} />
      <Main pad="14px 20px 18px" gap={12}>
        <section className="nike" style={sx('background: var(--bg); color: var(--fg); border-radius: 28px; padding: 18px; display: flex; flex-direction: column; gap: 6px')}>
          <div style={sx('display: flex; justify-content: space-between; align-items: center')}>
            <span style={sx('font-size: 14px; color: var(--muted)')}>{t('แต้มของงานนี้')}</span>
            <NikeLogo size={24} />
          </div>
          <span style={sx('display: flex; align-items: baseline; gap: 8px')}>
            <span style={sx('font-family: var(--font-head); font-size: 48px; font-weight: 500; line-height: 1.05; font-variant-numeric: tabular-nums')}>{balance}</span>
            <span style={sx('font-size: 17px; font-weight: 500')}>{t('แต้ม')}</span>
          </span>
          <span style={sx('font-size: 14px; color: var(--muted)')}>
            {t(`ใช้ได้เฉพาะงานนี้ · แลกคูปองได้ถึง ${COUPON_VALID_TH} · ได้มาแล้ว ${earned} · ใช้ไป ${spent}`, `This event only · Redeem coupons until ${COUPON_VALID_EN} · Earned ${earned} · Used ${spent}`)}
          </span>
        </section>

        <section style={sx(`${CARD}; padding: 14px 16px 6px`)}>
          <div style={sx('display: flex; justify-content: space-between; align-items: baseline; padding-bottom: 4px')}>
            <b style={sx('font-size: 17px; font-weight: 600')}>{t('แลกคูปอง')}</b>
            <span style={sx('font-size: 14px; color: var(--muted)')}>{t('ได้เป็นโค้ด')}</span>
          </div>
          {shown.length === 0 && <span style={sx('padding: 10px 0 12px; border-top: 1px solid var(--line); font-size: 14px; color: var(--muted)')}>{t('งานนี้ยังไม่มีคูปองให้แลก', 'No coupons at this event yet')}</span>}
          {shown.map((c) => {
            const left = Math.max(0, c.left - mine(c.id));
            const limitHit = mine(c.id) >= c.perPerson;
            const short = c.cost - balance;
            const lastCode = myCodes.filter((r) => r.couponId === c.id).slice(-1)[0];
            return (
              <div key={c.id} style={sx(ROW)}>
                <span style={sx(ICO)}><Icon name={c.icon} size={20} /></span>
                <span style={sx('flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px')}>
                  <b style={sx('font-size: 15px; font-weight: 600')}>{lang === 'en' ? c.en : c.th}</b>
                  <span style={sx('font-size: 14px; color: var(--muted)')}>{t(`${c.cost} แต้ม · ${c.whereTh} · เหลือ ${left}${c.id === 'c20' ? ' โค้ด' : ''}`, `${c.cost} points · ${c.whereEn} · ${left}${c.id === 'c20' ? ' codes' : ''} left`)}</span>
                </span>
                {limitHit && lastCode ? (
                  <Link href={ev(`/points/code?code=${encodeURIComponent(lastCode.code)}`, slug)} style={sx(`${PILL}; background: transparent; color: var(--fg); border: 1px solid var(--line)`)}>{t('ดูโค้ด', 'See code')}</Link>
                ) : left === 0 ? (
                  <span style={sx('font-size: 14px; color: var(--muted); white-space: nowrap')}>{t('หมดแล้ว', 'Gone')}</span>
                ) : short <= 0 ? (
                  <Link href={ev(`/points/redeem?c=${c.id}`, slug)} style={sx(PILL)}>{t('แลก')}</Link>
                ) : (
                  <span style={sx('font-size: 14px; color: var(--muted); white-space: nowrap')}>{t(`ขาดอีก ${short}`, `${short} to go`)}</span>
                )}
              </div>
            );
          })}
        </section>

        {myCodes.length > 0 && (
          <section style={sx(`${CARD}; padding: 14px 16px 6px`)}>
            <b style={sx('font-size: 17px; font-weight: 600; padding-bottom: 4px')}>{t('โค้ดของฉัน', 'My codes')}</b>
            {[...myCodes].reverse().map((r) => {
              const c = coupons.find((x) => x.id === r.couponId) ?? (r.th ? { th: r.th, en: r.en ?? r.th } : undefined);
              return (
                <Link key={r.code} href={ev(`/points/code?code=${encodeURIComponent(r.code)}`, slug)} style={sx(`${ROW}; text-decoration: none; color: var(--fg); min-height: 64px`)}>
                  <span style={sx('flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px')}>
                    <b style={sx('font-size: 15px; font-weight: 600')}>{c ? (lang === 'en' ? c.en : c.th) : r.couponId}</b>
                    <span style={sx('font-size: 14px; color: var(--muted); font-variant-numeric: tabular-nums')}>{r.code} · {r.at}</span>
                  </span>
                  <Chip kind={r.used ? 'info' : 'ok'}>{r.used ? t('ใช้แล้ว', 'Used') : t('ยังไม่ใช้', 'Not used')}</Chip>
                  <Icon name="chev" size={16} />
                </Link>
              );
            })}
          </section>
        )}

        <section style={sx(`${CARD}; padding: 14px 16px 12px`)}>
          <b style={sx('font-size: 17px; font-weight: 600; padding-bottom: 4px')}>{t('ได้แต้มจากไหน')}</b>
          {demo.history.map((h, i) => (
            <div key={`${h.at}-${i}`} style={sx('display: flex; align-items: center; gap: 12px; padding: 8px 0; border-top: 1px solid var(--line); font-size: 14px')}>
              <Icon name={h.icon} size={18} />
              <span style={{ flex: 1, minWidth: 0 }}>{lang === 'en' ? h.whatEn : h.what}<span style={{ color: 'var(--muted)' }}> · {h.at}</span></span>
              <b style={sx('font-weight: 600; font-variant-numeric: tabular-nums')}>{h.points > 0 ? `+${h.points}` : h.points}</b>
            </div>
          ))}
          <span style={sx('font-size: 14px; color: var(--muted); padding-top: 8px')}>{t('ตู้ CAPTURES ให้แต้มอัตโนมัติเมื่อรูปพร้อม · 1 รอบถ่ายได้แต้มครั้งเดียว')}</span>
        </section>

        <section style={sx(`${CARD}; padding: 14px 16px; gap: 10px`)}>
          <b style={sx('font-size: 17px; font-weight: 600')}>{t('ทำอะไรได้แต้ม')}</b>
          <div style={sx('display: grid; grid-template-columns: 1fr auto; gap: 6px 12px; font-size: 14px')}>
            {earnRulesOf(demo, slug).map((r) => (
              <div key={r.th} style={{ display: 'contents' }}>
                <span style={{ color: 'var(--fg-2)' }}>{lang === 'en' ? r.en : r.th}</span>
                <b style={sx('font-weight: 600; text-align: right')}>{lang === 'en' ? r.pointsEn : r.points}</b>
              </div>
            ))}
          </div>
        </section>
        <Note icon="lock">{t('แต้มของแต่ละงานแยกกัน ย้ายไปงานอื่นไม่ได้ · แต้มที่ไม่ได้ใช้หมดอายุพร้อมงาน')}</Note>
      </Main>
      <TabBar active="profile" slug={slug} />
    </Phone>
  );
}
