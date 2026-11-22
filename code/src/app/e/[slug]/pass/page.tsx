'use client';
/** P3 — the event pass (its name, logo and colours from Event settings): the QR for every booth. Design: design/project/P3-Pass.dc.html */
import Link from 'next/link';
import { useState } from 'react';
import { Btn, Card, Icon, Main, Phone, TabBar, ev } from '@/components/guest/ui';
import { RealQR, boothQrValue } from '@/components/guest/RealQR';
import { answerText, formOf, type Answers } from '@/data/form';
import { eventBySlug, eventVars, passNameOf } from '@/data/sample';
import { EventMark } from '../../../id/_kit/ui';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';
import { TabHeader, useSlug } from './_kit';

export default function MovePass() {
  const { t, lang } = useLang();
  const slug = useSlug();
  const { demo } = useDemo();
  const e = eventBySlug(slug);
  const j = demo.joined[slug];
  const pass = passNameOf(e);
  const form = formOf(demo.journey[slug]); // this event's registration questions (R1)
  const answers = (demo.extra[`reg:${slug}`] as Answers | undefined) ?? {}; // what this guest answered
  const [saved, setSaved] = useState(false);
  const [bright, setBright] = useState(false);

  return (
    <Phone>
      <TabHeader e={e} title={j ? (demo.signedIn ? t(`เข้างานแล้ว ${demo.member.nickname}`, `You’re in, ${demo.member.nickname}.`) : t('เข้างานแล้ว', 'You’re in.')) : pass} />
      {j ? (
        <Main pad="12px 20px 16px" gap={14}>
          <section style={{ ...eventVars(e), ...sx('border-radius: 28px; padding: 18px; display: flex; flex-direction: column; align-items: center; gap: 10px') }}>
            <div style={sx('width: 100%; display: flex; justify-content: space-between; align-items: center')}>
              <span style={sx('display: inline-flex; align-items: center; gap: 8px; font-weight: 600')}><EventMark e={e} size={36} />{pass}</span>
              <span style={sx('display: inline-flex; align-items: center; gap: 6px; font-size: 14px')}><span aria-hidden="true" style={sx('width: 8px; height: 8px; border-radius: 999px; background: var(--lime)')} />{t('พร้อมใช้')}</span>
            </div>
            <span style={{ background: '#FFFFFF', borderRadius: 20, padding: bright ? 16 : 10, display: 'flex', boxShadow: bright ? '0 0 0 8px #FFFFFF, 0 0 40px 12px rgba(255,255,255,.55)' : undefined, transition: 'all .2s' }}>
              <RealQR value={boothQrValue(j.passToken, '')} size={200} label={t(`QR ของ ${pass}`, `${pass} QR`)} />
            </span>
            <span style={sx('font-size: 20px; font-weight: 600; font-variant-numeric: tabular-nums')}>{j.passNo}</span>
            <span style={sx('font-size: 14px; color: var(--muted)')}>{t('ยื่น QR นี้ที่ทุกบูธ')}</span>
            <div style={sx('display: flex; gap: 8px; width: 100%')}>
              <button type="button" onClick={() => setSaved(true)} style={sx('flex: 1; min-height: 44px; background: var(--cta-bg); color: var(--cta-fg); border: 0; border-radius: 999px; font-weight: 600; font-size: 14px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 6px')}>
                <Icon name={saved ? 'check' : 'download'} size={15} sw={2.2} />{saved ? t('บันทึกแล้ว', 'Saved') : t('บันทึกบัตร')}
              </button>
              <button type="button" aria-pressed={bright} onClick={() => setBright(!bright)} style={sx('flex: 1; min-height: 44px; background: transparent; color: var(--fg); border: 1px solid var(--line); border-radius: 999px; font-weight: 500; font-size: 14px; cursor: pointer')}>
                {bright ? t('ความสว่างปกติ', 'Normal brightness') : t('เพิ่มความสว่าง')}
              </button>
            </div>
          </section>
          {form.length > 0 && (
            <Card gap={0} pad="6px 16px">
              {form.map((q, n) => (
                <div key={q.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '10px 0', borderTop: n ? '1px solid var(--line)' : undefined, fontSize: 14 }}>
                  <span style={{ color: 'var(--muted)', minWidth: 0 }}>{lang === 'en' ? q.en || q.th : q.th}</span>
                  <b style={{ fontWeight: 600, textAlign: 'right' }}>{answerText(q, answers[q.id], lang === 'en')}</b>
                </div>
              ))}
            </Card>
          )}
          {/* help and pass recovery: a quiet link here; the logo took the header corner (Krit, 22 Nov 2026) */}
          <Link href={ev('/help', slug)} data-testid="pass-help" style={sx('align-self: center; min-height: 44px; padding: 0 12px; display: inline-flex; align-items: center; gap: 6px; color: var(--muted); font-size: 13px; text-decoration: none')}>
            <Icon name="help" size={14} />{t('ช่วยเหลือและกู้คืนบัตร', 'Help and pass recovery')}
          </Link>
        </Main>
      ) : (
        <Main pad="12px 20px 16px" gap={14}>
          <Card gap={12}>
            <b style={{ fontSize: 18, fontWeight: 600 }}>{t(`ยังไม่มี ${pass} ของงานนี้`, `No ${pass} for this event yet`)}</b>
            <Btn href={ev('/register', slug)} icon="arrow">{t('เข้าร่วมงาน', 'Join this event')}</Btn>
          </Card>
        </Main>
      )}
      <TabBar active="pass" slug={slug} />
    </Phone>
  );
}
