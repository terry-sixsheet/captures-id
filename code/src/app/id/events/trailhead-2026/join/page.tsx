'use client';
/** H5 — Quick join with CAPTURES ID (signed in, 3 steps). Design: design/project/H5-QuickJoin.dc.html */
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { BackHeader, Btn, ConsentRow, Icon, Main, Phone } from '@/components/guest/ui';
import { fill, maskPhone } from '@/data/id-screens';
import { formOf, missingAnswers, profileAskOf, type Answers } from '@/data/form';
import { draftOk, draftPatch, ProfileAsk, profileNeed, sharedFields, useProfileDraft } from '@/components/guest/ProfileAsk';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';
import { Choice, GrantRow, Lead, MoreLink, Panel, StepActions, StepBody, Title } from '../../../_kit/ui';

const SLUG = 'trailhead-2026';

export default function QuickJoin() {
  const { t, lang } = useLang();
  const { demo, act } = useDemo();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const form = formOf(demo.journey[SLUG], SLUG);   // the event's own questions (R1)
  const [ans, setAns] = useState<Answers>({});
  const [share, setShare] = useState(false);
  const [mkt, setMkt] = useState(false);
  const m = demo.member;
  // R1: the standard profile fields this event asks for — shown as "shared", and asked here when the CAPTURES ID lacks them
  const ask = profileAskOf(demo.journey[SLUG]);
  const need = profileNeed(demo.journey[SLUG], m);
  const [draft, setDraft] = useProfileDraft();
  const toQuestions = async () => {
    if (need.length) { const r = await act({ type: 'member.update', ...draftPatch(need, draft) }); if (!r.ok) return; }
    setStep(2);
  };

  const join = async () => {
    const r = await act({ type: 'event.join', slug: SLUG, answers: ans, share, marketing: mkt, source: 'hub' });
    if (r.ok) router.push('/id');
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
              <GrantRow label={t('อีเมล')} sub={m.email || '—'} yes={ask.includes('email')} />
              <GrantRow label={t('ปีเกิด')} sub={m.birthYear || '—'} yes={ask.includes('birthYear')} />
              <GrantRow label={t('เพศ')} sub={t(m.gender)} yes={ask.includes('gender')} />
            </Panel>
            <ProfileAsk need={need} draft={draft} onChange={setDraft} brand="Kinetic Apparel" />
            <MoreLink href="/id/me/edit">{t('แก้ข้อมูลกลาง')}</MoreLink>
            <StepActions><Btn onClick={toQuestions} disabled={!draftOk(need, draft)}>{t('ถัดไป')}</Btn></StepActions>
          </StepBody>
        )}

        {step === 2 && (
          <StepBody>
            <Title>{t(`${form.length} คำถามของงานนี้`, `${form.length} question${form.length === 1 ? '' : 's'} from this event`)}</Title>
            {form.map((q, i) => {
              const label = lang === 'en' ? q.en || q.th : q.th;
              const v = ans[q.id];
              const list = Array.isArray(v) ? v : [];
              return (
                <div key={q.id} role={q.type === 'single' ? 'radiogroup' : 'group'} aria-label={label} style={sx(`display: flex; flex-direction: column; gap: 10px${i ? '; padding-top: 8px' : ''}`)}>
                  <span style={sx('font-size: 15px; font-weight: 500')}>{label}{!q.required && <span style={{ color: 'var(--muted)', fontWeight: 400 }}> · {t('ไม่บังคับ', 'Optional')}</span>}</span>
                  {q.type === 'text' ? (
                    <input aria-label={label} value={typeof v === 'string' ? v : ''} maxLength={200} onChange={(e) => setAns({ ...ans, [q.id]: e.target.value })}
                      style={sx('height: 48px; border: 1px solid var(--line); border-radius: 16px; background: var(--surface); padding: 0 14px; font: inherit; font-size: 16px; color: var(--fg)')} />
                  ) : (
                    <div style={sx('display: flex; flex-wrap: wrap; gap: 8px')}>
                      {q.options.map((o) => {
                        const on = q.type === 'multi' ? list.includes(o.key) : v === o.key;
                        const pick = () => setAns({ ...ans, [q.id]: q.type === 'multi' ? (on ? list.filter((x) => x !== o.key) : [...list, o.key]) : o.key });
                        return <Choice key={o.key} check={q.type === 'multi'} selected={on} onClick={pick}>{lang === 'en' ? o.en || o.th : o.th}</Choice>;
                      })}
                    </div>
                  )}
                </div>
              );
            })}
            <StepActions onBack={() => setStep(1)}><Btn onClick={() => setStep(3)} disabled={missingAnswers(form, ans).length > 0}>{t('ถัดไป')}</Btn></StepActions>
          </StepBody>
        )}

        {step === 3 && (
          <StepBody>
            <Title>{t('ความยินยอมของงานนี้')}</Title>
            <ConsentRow required checked={share} onChange={setShare} text={t('แชร์ข้อมูลของฉันให้ Kinetic Apparel สำหรับงานนี้')}
              sub={t(`${sharedFields(ask).th} คำตอบ และผลการเล่นในงานนี้เท่านั้น · v2.0`, `Your ${sharedFields(ask).en}, your answers and results at this event only · v2.0`)} />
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
