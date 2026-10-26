'use client';
/** H2 — CAPTURES ID sign in / create (phone + SMS code, 3 steps). Design: design/project/H2-SignIn.dc.html */
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Btn, ConsentRow, Hl, Icon, Main, Note, Phone } from '@/components/guest/ui';
import { fill, GENDERS, maskPhone } from '@/data/id-screens';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';
import { Choice, Lead, LogoStepHeader, OtpInput, StepActions, StepBody, TextField, Title } from '../_kit/ui';

export default function SignIn() {
  const { t } = useLang();
  const { demo, act } = useDemo();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [phone, setPhone] = useState('081-234-4821');
  const [code, setCode] = useState('');
  const [nickname, setNickname] = useState('Best');
  const [email, setEmail] = useState('');
  const [birthYear, setBirthYear] = useState('2541');
  const [gender, setGender] = useState<(typeof GENDERS)[number]>('ไม่ระบุ');
  const [policy, setPolicy] = useState(false);
  const [devCode, setDevCode] = useState('');
  const [wrong, setWrong] = useState(false);

  // the demo store loads from the browser after the first render: prefill with the member's number if there is one
  useEffect(() => { if (demo.member.phone) setPhone(demo.member.phone); }, [demo.member.phone]);

  const sendCode = async () => { setCode(''); const r = await act({ type: 'auth.request', phone }); setDevCode(r.devCode ?? ''); setStep(2); };
  // the server signs the guest in when the number already has a CAPTURES ID; otherwise step 3 creates one
  const confirmCode = async () => {
    const r = await act({ type: 'auth.verify', phone, code });
    if (!r.ok) { setWrong(true); return; }
    if (r.exists) router.push('/id'); else setStep(3);
  };
  const create = async () => {
    const r = await act({ type: 'member.create', nickname: nickname.trim(), email: email.trim(), birthYear: birthYear.trim(), gender });
    if (r.ok) router.push('/id');
  };

  return (
    <Phone>
      <LogoStepHeader step={fill(t('ขั้น {{stepNo}} จาก 3'), { stepNo: step })} />
      <Main pad="20px 20px 24px">
        {step === 1 && (
          <StepBody>
            <Title size={34}>{t('เข้าสู่ระบบ หรือ')}<Hl>{t('สร้าง CAPTURES ID')}</Hl></Title>
            <Lead size={16}>{t('ใช้เบอร์มือถือเบอร์เดียว เข้าได้ทุกงานที่ใช้ CAPTURES ID')}</Lead>
            <TextField label={t('เบอร์มือถือ')} type="tel" inputMode="tel" autoComplete="tel" value={phone} onChange={setPhone} />
            <Note icon="chat">{t('เราจะส่งรหัส 6 หลักทาง SMS เพื่อยืนยันว่าเป็นเบอร์ของคุณ')}</Note>
            <StepActions>
              <Btn onClick={sendCode} disabled={phone.replace(/\D/g, '').length < 9}>
                {t('ส่งรหัส')}<Icon name="arrow" size={18} sw={2.4} />
              </Btn>
            </StepActions>
          </StepBody>
        )}

        {step === 2 && (
          <StepBody>
            <Title size={34}>{t('ใส่รหัสจาก SMS')}</Title>
            <Lead size={16}>{maskPhone(phone) === '081-•••-4821' ? t('ส่งไปที่ 081-•••-4821 · ส่งใหม่ได้ใน 0:42') : t(`ส่งไปที่ ${maskPhone(phone)} · ส่งใหม่ได้ใน 0:42`, `Sent to ${maskPhone(phone)} · Resend in 0:42`)}</Lead>
            <OtpInput code={code} onChange={(v) => { setCode(v); setWrong(false); }} />
            {devCode && <Note icon="chat">{t(`รหัสทดสอบ: ${devCode} (ยังไม่ส่ง SMS จริง)`, `Test code: ${devCode} (no real SMS yet)`)}</Note>}
            {wrong && <Note icon="warn">{t('รหัสไม่ถูกต้อง ลองอีกครั้ง', 'That code is not right — try again')}</Note>}
            <section style={sx('background: var(--surface); border-radius: 24px; padding: 14px 16px; display: flex; flex-direction: column; gap: 6px')}>
              <span style={sx('font-size: 14px; color: var(--muted)')}>{t('ถ้าเบอร์นี้มี CAPTURES ID แล้ว')}</span>
              <span style={sx('display: flex; align-items: center; gap: 8px; color: var(--fg); font-weight: 500')}><Icon name="check" size={18} sw={2.4} />{t('เข้าสู่ระบบ → หน้ารวมงาน')}</span>
              <span style={sx('font-size: 14px; color: var(--muted)')}>{t('ถ้ายังไม่มี → ไปขั้นที่ 3 สร้างโปรไฟล์')}</span>
            </section>
            <StepActions onBack={() => setStep(1)}>
              <Btn onClick={confirmCode} disabled={code.length < 6}>{t('ยืนยันรหัส')}<Icon name="arrow" size={18} sw={2.4} /></Btn>
            </StepActions>
          </StepBody>
        )}

        {step === 3 && (
          <StepBody>
            <Title size={34}>{t('โปรไฟล์ CAPTURES ID')}</Title>
            <Lead>{t('กรอกครั้งเดียว ทุกงานใช้ข้อมูลนี้ — แก้ได้ทีหลัง')}</Lead>
            <TextField label={t('ชื่อเล่น · จำเป็น')} value={nickname} onChange={setNickname} autoComplete="nickname" />
            <TextField label={t('อีเมล · ไม่บังคับ')} type="email" inputMode="email" autoComplete="email" value={email} onChange={setEmail} placeholder="name@email.com" />
            <TextField label={t('ปีเกิด · ไม่บังคับ')} inputMode="numeric" value={birthYear} onChange={setBirthYear} />
            <div role="group" aria-label={t('เพศ · ไม่บังคับ')} style={sx('display: flex; flex-direction: column; gap: 6px')}>
              <span style={sx('font-size: 15px; color: var(--fg-2)')}>{t('เพศ · ไม่บังคับ')}</span>
              <div style={sx('display: flex; flex-wrap: wrap; gap: 8px')}>
                {GENDERS.map((g) => <Choice key={g} selected={gender === g} onClick={() => setGender(g)}>{t(g)}</Choice>)}
              </div>
            </div>
            <ConsentRow required checked={policy} onChange={setPolicy} text={t('ฉันยอมรับนโยบายความเป็นส่วนตัวของ CAPTURES ID')}
              sub={t('ครั้งเดียวสำหรับบัญชี · v1.0 · แต่ละงานจะขอแยกอีกครั้งว่าจะแชร์อะไร')} />
            <StepActions onBack={() => setStep(2)}>
              <Btn onClick={create} disabled={!policy || !nickname.trim()}>{t('สร้าง CAPTURES ID')}</Btn>
            </StepActions>
          </StepBody>
        )}
      </Main>
    </Phone>
  );
}
