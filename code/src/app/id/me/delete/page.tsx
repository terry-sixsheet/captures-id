'use client';
/** H8 — Delete CAPTURES ID (3 steps: what goes, SMS code, done). Design: design/project/H8-DeleteID.dc.html */
import { useState, type ReactNode } from 'react';
import { BackHeader, Btn, Icon, Main, Note, Phone } from '@/components/guest/ui';
import { fill, maskPhone } from '@/data/id-screens';
import { eventBySlug } from '@/data/sample';
import { CodeProblem, ResendCode, resendAt } from '@/components/guest/CodeHelp';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';
import { Done, Lead, OtpInput, Panel, StepActions, StepBody, Title } from '../../_kit/ui';

function Line({ icon, children, first }: { icon: string; children: ReactNode; first?: boolean }) {
  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: '8px 0', borderTop: first ? undefined : '1px solid var(--line)', fontSize: 15 }}>
      <Icon name={icon} size={18} style={{ marginTop: 3 }} /><span>{children}</span>
    </div>
  );
}

export default function DeleteId() {
  const { t } = useLang();
  const { demo, act } = useDemo();
  const [step, setStep] = useState(1);
  const [code, setCode] = useState('');
  const [copySent, setCopySent] = useState(false);
  const [devCode, setDevCode] = useState('');
  const [wrong, setWrong] = useState(''); // '' | code | locked | too_many
  const [nextAt, setNextAt] = useState(0);

  const names = Object.keys(demo.joined).map((s) => eventBySlug(s).name).join(', ');
  const eventsLine = names === 'Nike Move Bangkok, Kinetic Night Run'
    ? t('ออกจากทุกงาน: Nike Move Bangkok, Kinetic Night Run — บัตร รูป และผลการเล่นถูกลบ')
    : names ? t(`ออกจากทุกงาน: ${names} — บัตร รูป และผลการเล่นถูกลบ`, `Leaves every event: ${names} — passes, photos and results are deleted`)
    : t('ยังไม่ได้เข้าร่วมงานใด — ลบแค่ CAPTURES ID', 'You have not joined any event — only your CAPTURES ID is deleted');
  const masked = maskPhone(demo.member.phone);

  const sendCode = async () => {
    setCode('');
    const r = await act({ type: 'auth.request', phone: demo.member.phone, purpose: 'delete' });
    if (!r.ok) { setWrong(r.error ?? 'code'); return; }
    setWrong(''); setDevCode(r.devCode ?? ''); setNextAt(resendAt(r.resendIn)); setStep(2);
  };
  // the common profile and every event participation go; the consent record stays without personal data (server)
  const remove = async () => {
    const v = await act({ type: 'auth.verify', phone: demo.member.phone, code, purpose: 'delete' });
    if (!v.ok) { setWrong(v.error ?? 'code'); return; }
    const r = await act({ type: 'member.delete' });
    if (r.ok) setStep(3); else setWrong('code');
  };

  return (
    <Phone>
      <BackHeader href="/id/me" eyebrow={fill(t('ลบ CAPTURES ID · ขั้น {{stepNo}} จาก 3'), { stepNo: step })} />
      <Main pad="18px 20px 24px">
        {step === 1 && (
          <StepBody>
            <Title>{t('ลบ CAPTURES ID ของคุณ')}</Title>
            <Lead muted>{t('ย้อนกลับไม่ได้', 'This cannot be undone')}</Lead>
            <Panel pad="8px 16px" gap={0}>
              <Line first icon="x">{t('ข้อมูลกลาง: ชื่อเล่น เบอร์ อีเมล ปีเกิด เพศ')}</Line>
              <Line icon="x">{eventsLine}</Line>
              <Line icon="x">{t('ทุกแบรนด์ไม่เห็นข้อมูลของคุณอีก')}</Line>
              <Line icon="info">{t('บันทึกความยินยอมเก็บไว้เป็นหลักฐานตามกฎหมาย โดยไม่มีรูป')}</Line>
            </Panel>
            <button type="button" onClick={() => setCopySent(true)} style={sx('font-size: 14px; color: var(--fg-2); min-height: 44px; display: inline-flex; align-items: center; gap: 6px; background: transparent; border: 0; padding: 0; cursor: pointer; text-decoration: underline; align-self: flex-start')}>
              <Icon name="download" size={16} />{t('ขอสำเนาข้อมูลก่อนลบ')}
            </button>
            {copySent && <Done>{t('ส่งคำขอแล้ว · สำเนาข้อมูลจะส่งไปที่อีเมลของคุณภายใน 7 วัน', 'Request sent · A copy of your data will be emailed to you within 7 days')}</Done>}
            {step === 1 && <CodeProblem error={wrong} />}
            <StepActions><Btn onClick={sendCode}>{t('ต่อไป')}</Btn></StepActions>
          </StepBody>
        )}

        {step === 2 && (
          <StepBody>
            <Title>{t('ยืนยันด้วยรหัส SMS')}</Title>
            <Lead muted>{t(`ส่งไปที่ ${masked}`, `Sent to ${masked}`)} · <ResendCode at={wrong === 'locked' ? 0 : nextAt} onResend={sendCode} /></Lead>
            <OtpInput code={code} onChange={(v) => { setCode(v); if (wrong === 'code') setWrong(''); }} />
            {devCode && <Note icon="chat">{t(`รหัสทดสอบ: ${devCode} (ยังไม่ส่ง SMS จริง)`, `Test code: ${devCode} (no real SMS yet)`)}</Note>}
            <CodeProblem error={wrong} />
            <StepActions onBack={() => setStep(1)}><Btn onClick={remove} disabled={code.length < 6}>{t('ลบ CAPTURES ID')}</Btn></StepActions>
          </StepBody>
        )}

        {step === 3 && (
          <StepBody>
            <div style={sx('flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; text-align: center')}>
              <span style={sx('width: 64px; height: 64px; border-radius: 999px; background: var(--surface); display: flex; align-items: center; justify-content: center')}><Icon name="check" size={30} sw={2.4} /></span>
              <Title>{t('ลบเรียบร้อย')}</Title>
              <Lead muted>{t('ข้อมูลหายจากระบบภายใน 30 วัน (ตามกฎหมาย) · สร้างบัญชีใหม่ได้ทุกเมื่อ')}</Lead>
            </div>
            <Btn kind="secondary" href="/id/sign-in">{t('กลับหน้าแรก')}</Btn>
          </StepBody>
        )}
      </Main>
    </Phone>
  );
}
