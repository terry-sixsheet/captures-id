'use client';
/** H5 — Quick join with CAPTURES ID (signed in, 3 steps). Design: design/project/H5-QuickJoin.dc.html */
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { BackHeader, Btn, ConsentRow, Icon, Main, Phone } from '@/components/guest/ui';
import { fill, maskPhone, thaiToday, TRAIL_INTERESTS, TRAIL_TIMES, X_TRAIL_ANSWERS } from '@/data/id-screens';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';
import { Choice, GrantRow, Lead, MoreLink, Panel, StepActions, StepBody, Title } from '../../../_kit/ui';

const SLUG = 'trailhead-2026';

export default function QuickJoin() {
  const { t } = useLang();
  const { demo, update } = useDemo();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [interests, setInterests] = useState<string[]>(['เดินป่า', 'แคมป์ปิ้ง']);
  const [times, setTimes] = useState('1–3 ครั้ง');
  const [share, setShare] = useState(false);
  const [mkt, setMkt] = useState(false);
  const m = demo.member;

  const toggle = (v: string) => setInterests((xs) => (xs.includes(v) ? xs.filter((x) => x !== v) : [...xs, v]));
  const join = () => {
    update((d) => ({
      joined: d.joined[SLUG] ? d.joined : { ...d.joined, [SLUG]: { passNo: '#TRH-00418', joinedAt: thaiToday(), shareWithBrand: share, marketing: mkt } },
      extra: { ...d.extra, [X_TRAIL_ANSWERS]: { interests, times } },
    }));
    router.push('/id');
  };

  return (
    <Phone>
      <BackHeader href={`/id/events/${SLUG}`} eyebrow={fill(t('เข้าร่วม Trailhead Expo · ขั้น {{stepNo}} จาก 3'), { stepNo: step })} />
      <Main pad="18px 20px 24px">
        {step === 1 && (
          <StepBody>
            <Title>{t('ข้อมูลที่จะแชร์ให้งานนี้')}</Title>
            <Lead muted>{t('จาก CAPTURES ID ของคุณ — ไม่ต้องกรอกใหม่ งานเป็นคนเลือกว่าขอช่องไหน')}</Lead>
            <Panel pad="6px 16px 8px" gap={0}>
              <GrantRow first label={t('ชื่อเล่น')} sub={m.nickname || '—'} yes />
              <GrantRow label={t('เบอร์มือถือ')} sub={maskPhone(m.phone)} yes />
              <GrantRow label={t('อีเมล')} sub={m.email || '—'} yes />
              <GrantRow label={t('ปีเกิด')} sub={m.birthYear || '—'} yes={false} />
              <GrantRow label={t('เพศ')} sub={t(m.gender)} yes={false} />
            </Panel>
            <MoreLink href="/id/me/edit">{t('แก้ข้อมูลกลาง')}</MoreLink>
            <StepActions><Btn onClick={() => setStep(2)}>{t('ถัดไป')}</Btn></StepActions>
          </StepBody>
        )}

        {step === 2 && (
          <StepBody>
            <Title>{t('2 คำถามของงานนี้')}</Title>
            <div role="group" aria-label={t('สนใจกิจกรรมไหน · เลือกได้หลายข้อ')} style={sx('display: flex; flex-direction: column; gap: 10px')}>
              <span style={sx('font-size: 15px; font-weight: 500')}>{t('สนใจกิจกรรมไหน · เลือกได้หลายข้อ')}</span>
              <div style={sx('display: flex; flex-wrap: wrap; gap: 8px')}>
                {TRAIL_INTERESTS.map((o) => <Choice key={o.th} check selected={interests.includes(o.th)} onClick={() => toggle(o.th)}>{t(o.th, o.en)}</Choice>)}
              </div>
            </div>
            <div role="radiogroup" aria-label={t('เคยเดินป่ากี่ครั้ง · เลือก 1 ข้อ')} style={sx('display: flex; flex-direction: column; gap: 10px; padding-top: 8px')}>
              <span style={sx('font-size: 15px; font-weight: 500')}>{t('เคยเดินป่ากี่ครั้ง · เลือก 1 ข้อ')}</span>
              <div style={sx('display: flex; flex-wrap: wrap; gap: 8px')}>
                {TRAIL_TIMES.map((o) => <Choice key={o.th} selected={times === o.th} onClick={() => setTimes(o.th)}>{t(o.th, o.en)}</Choice>)}
              </div>
            </div>
            <StepActions onBack={() => setStep(1)}><Btn onClick={() => setStep(3)} disabled={interests.length === 0}>{t('ถัดไป')}</Btn></StepActions>
          </StepBody>
        )}

        {step === 3 && (
          <StepBody>
            <Title>{t('ความยินยอมของงานนี้')}</Title>
            <ConsentRow required checked={share} onChange={setShare} text={t('แชร์ข้อมูลของฉันให้ Kinetic Apparel สำหรับงานนี้')}
              sub={t('ชื่อเล่น เบอร์ อีเมล คำตอบ และผลการเล่นในงานนี้เท่านั้น · v2.0')} />
            <ConsentRow checked={mkt} onChange={setMkt} text={t('รับข่าวสารจาก Kinetic Apparel')}
              sub={t('ทาง SMS / อีเมล · ยกเลิกได้ใน CAPTURES ID ของฉัน · v1.2')} />
            <Panel pad="12px 16px" gap={10}>
              <div style={sx('display: flex; align-items: center; gap: 10px')}>
                <Icon name="pass" size={20} />
                <span style={sx('font-size: 14px; color: var(--fg-2)')}>{t('กดเข้าร่วมแล้ว จะได้บัตรของงานนี้ทาง SMS · งานนี้เพิ่มใน “งานของฉัน”')}</span>
              </div>
            </Panel>
            <StepActions onBack={() => setStep(2)}><Btn onClick={join} disabled={!share}>{t('เข้าร่วมงาน')}</Btn></StepActions>
          </StepBody>
        )}
      </Main>
    </Phone>
  );
}
