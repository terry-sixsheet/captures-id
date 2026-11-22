'use client';
/**
 * H2 — CAPTURES ID sign in / create (phone + SMS code, 3 steps). Design: design/project/H2-SignIn.dc.html
 * One place (Krit, 13 Nov 2026): "My CAPTURES ID" in the bottom menu and the round button on the events hub both open /id/me, which shows
 * this page while signed out — with the bottom menu kept. Minimal layout: no step counter, the button sits right under the fields.
 */
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type React from 'react';
import { Btn, CapturesLogo, ConsentRow, HubTabBar, Icon, LangSwitch, Main, Note, Phone } from '@/components/guest/ui';
import { GENDERS, maskPhone } from '@/data/id-screens';
import { CodeProblem, ResendCode, resendAt } from '@/components/guest/CodeHelp';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { guestError } from '@/lib/guest-errors';
import { sx } from '@/lib/sx';
import { Choice, Lead, OtpInput, TextField, Title } from '../_kit/ui';

/** The step's buttons, right under its fields (not pinned to the bottom). */
function Actions({ onBack, children }: { onBack?: () => void; children: React.ReactNode }) {
  const { t } = useLang();
  return (
    <div style={sx('display: flex; gap: 10px; padding-top: 4px')}>
      {onBack && <Btn kind="secondary" onClick={onBack} style={{ width: 'auto', flex: 'none', padding: '0 20px', fontSize: 15 }}>{t('ย้อนกลับ')}</Btn>}
      <div style={{ flex: 1, display: 'flex' }}>{children}</div>
    </div>
  );
}

export default function SignIn() {
  const { t } = useLang();
  const { demo, act } = useDemo();
  const router = useRouter();
  const pending = demo.extra.signUpPhone as string | undefined; // verified a moment ago, then reloaded: carry on at step 3
  const [step, setStep] = useState(pending ? 3 : 1);
  const [phone, setPhone] = useState(pending ?? '');
  const [code, setCode] = useState('');
  const [nickname, setNickname] = useState('');
  const [email, setEmail] = useState('');
  const [birthYear, setBirthYear] = useState('');
  const [gender, setGender] = useState<(typeof GENDERS)[number]>('ไม่ระบุ');
  const [policy, setPolicy] = useState(false);
  const [devCode, setDevCode] = useState('');
  const [wrong, setWrong] = useState(''); // '' | code | locked | too_many
  const [nextAt, setNextAt] = useState(0); // when a new code may be sent
  const [err, setErr] = useState(''); // sign-up refused by the server, in words

  // the demo store loads from the browser after the first render: prefill with the member's number if there is one
  useEffect(() => { if (demo.member.phone) setPhone(demo.member.phone); }, [demo.member.phone]);

  const sendCode = async () => {
    setCode('');
    const r = await act({ type: 'auth.request', phone });
    if (!r.ok) { setWrong(r.error ?? 'code'); return; }
    setWrong(''); setDevCode(r.devCode ?? ''); setNextAt(resendAt(r.resendIn)); setStep(2);
  };
  // the server signs the guest in when the number already has a CAPTURES ID; otherwise step 3 creates one
  const confirmCode = async () => {
    const r = await act({ type: 'auth.verify', phone, code });
    if (!r.ok) { setWrong(r.error ?? 'code'); return; }
    if (r.exists) router.push('/id/me'); else setStep(3);
  };
  const create = async () => {
    const r = await act({ type: 'member.create', nickname: nickname.trim(), email: email.trim(), birthYear: birthYear.trim(), gender });
    if (r.ok) router.push('/id/me'); else setErr(guestError(r.error, t));
  };

  return (
    <Phone noLang>
      <header style={sx('padding: 52px 20px 0; display: flex; justify-content: space-between; align-items: center; gap: 8px')}>
        <CapturesLogo size={26} />
        <LangSwitch inline />
      </header>
      <Main pad="20px 20px 24px" gap={14}>
        {step === 1 && (
          <>
            <Title size={28}>{t('เข้าสู่ระบบ CAPTURES ID', 'Sign in to CAPTURES ID')}</Title>
            <Lead>{t('ใช้เบอร์มือถือ · ยังไม่มีบัญชี ระบบสร้างให้', 'Use your phone number · no account yet? We make one')}</Lead>
            <TextField label={t('เบอร์มือถือ')} type="tel" inputMode="tel" autoComplete="tel" value={phone} onChange={setPhone} />
            <CodeProblem error={wrong} />
            <Actions>
              <Btn onClick={sendCode} disabled={phone.replace(/\D/g, '').length < 9}>
                {t('ส่งรหัส')}<Icon name="arrow" size={18} sw={2.4} />
              </Btn>
            </Actions>
          </>
        )}

        {step === 2 && (
          <>
            <Title size={28}>{t('ใส่รหัสจาก SMS')}</Title>
            <Lead>{t(`ส่งไปที่ ${maskPhone(phone)}`, `Sent to ${maskPhone(phone)}`)} · <ResendCode at={wrong === 'locked' ? 0 : nextAt} onResend={sendCode} /></Lead>
            <OtpInput code={code} onChange={(v) => { setCode(v); if (wrong === 'code') setWrong(''); }} />
            {devCode && <Note icon="chat">{t(`รหัสทดสอบ: ${devCode} (ยังไม่ส่ง SMS จริง)`, `Test code: ${devCode} (no real SMS yet)`)}</Note>}
            <CodeProblem error={wrong} />
            <Actions onBack={() => setStep(1)}>
              <Btn onClick={confirmCode} disabled={code.length < 6}>{t('ยืนยันรหัส')}<Icon name="arrow" size={18} sw={2.4} /></Btn>
            </Actions>
          </>
        )}

        {step === 3 && (
          <>
            <Title size={28}>{t('สร้าง CAPTURES ID')}</Title>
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
            {err && <p role="alert" style={sx('margin: 0; padding: 12px 14px; border-radius: 16px; background: var(--warn-bg); color: var(--warn-fg); font-size: 14px; line-height: 1.45')}>{err}</p>}
            <Actions onBack={() => setStep(2)}>
              <Btn onClick={create} disabled={!policy || !nickname.trim()}>{t('สร้าง CAPTURES ID')}</Btn>
            </Actions>
          </>
        )}
      </Main>
      <HubTabBar active="me" />
    </Phone>
  );
}
