'use client';
/** H6 — Edit common profile / change phone (SMS code). Design: design/project/H6-EditProfile.dc.html */
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { BackHeader, Btn, FIELD, Main, Phone } from '@/components/guest/ui';
import { GENDERS, maskPhone, samePhone } from '@/data/id-screens';
import { Note as HintNote } from '@/components/guest/ui';
import { CodeProblem, ResendCode, resendAt } from '@/components/guest/CodeHelp';
import { useDemo, type DemoState } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { guestError } from '@/lib/guest-errors';
import { sx } from '@/lib/sx';
import { Choice, Lead, OtpInput, StepActions, StepBody, TextField, Title } from '../../_kit/ui';

export default function EditProfile() {
  const { t } = useLang();
  const { demo, act } = useDemo();
  const router = useRouter();
  const [mode, setMode] = useState<'form' | 'phone'>('form');
  const [form, setForm] = useState<DemoState['member']>(demo.member);
  const [newPhone, setNewPhone] = useState('');
  const [code, setCode] = useState('');
  const [devCode, setDevCode] = useState('');
  const [wrong, setWrong] = useState(''); // '' | code | locked | too_many | taken
  const [nextAt, setNextAt] = useState(0);
  const [err, setErr] = useState(''); // the profile form: what the server refused
  // the state arrives from the server after the first render
  useEffect(() => { setForm(demo.member); }, [demo.member]);

  const set = <K extends keyof DemoState['member']>(k: K, v: DemoState['member'][K]) => setForm((f) => ({ ...f, [k]: v }));
  const save = async () => {
    const r = await act({ type: 'member.update', nickname: form.nickname.trim() || demo.member.nickname, email: form.email, birthYear: form.birthYear, gender: form.gender });
    if (r.ok) router.push('/id/me'); else setErr(guestError(r.error, t));
  };
  const openPhone = () => { setMode('phone'); setNewPhone(''); setCode(''); setDevCode(''); setWrong(''); }; // the code goes out only after a number is typed
  const startPhone = async () => {
    setCode('');
    const r = await act({ type: 'auth.request', phone: newPhone, purpose: 'change_phone' });
    if (!r.ok) { setWrong(r.error ?? 'code'); return; }
    setWrong(''); setDevCode(r.devCode ?? ''); setNextAt(resendAt(r.resendIn));
  };
  const confirmPhone = async () => {
    const v = await act({ type: 'auth.verify', phone: newPhone, code, purpose: 'change_phone' });
    if (!v.ok) { setWrong(v.error ?? 'code'); return; }
    const r = await act({ type: 'member.phone' });
    if (r.ok) router.push('/id/me'); else setWrong('code');
  };

  return (
    <Phone>
      <BackHeader href="/id/me" eyebrow={t('แก้ไขโปรไฟล์กลาง')} />
      <Main pad="16px 20px 24px">
        {mode === 'form' && (
          <StepBody gap={12}>
            <TextField label={t('ชื่อเล่น · จำเป็น')} value={form.nickname} onChange={(v) => set('nickname', v)} autoComplete="nickname" />
            <div style={sx('display: flex; flex-direction: column; gap: 6px')}>
              <span style={sx('font-size: 15px; color: var(--fg-2)')}>{t('เบอร์มือถือ')}</span>
              <div style={sx('display: flex; gap: 8px; align-items: center')}>
                <span style={sx(`${FIELD}; font-variant-numeric: tabular-nums; display: flex; align-items: center; flex: 1; min-width: 0`)}>{maskPhone(demo.member.phone)}</span>
                <button type="button" onClick={openPhone}
                  style={sx('height: 52px; padding: 0 16px; border-radius: 999px; border: 1px solid var(--line); background: var(--surface); color: var(--fg); font-size: 15px; font-weight: 500; cursor: pointer; white-space: nowrap')}>{t('เปลี่ยนเบอร์')}</button>
              </div>
            </div>
            <TextField label={t('อีเมล · ไม่บังคับ')} type="email" inputMode="email" autoComplete="email" value={form.email} onChange={(v) => set('email', v)} />
            <TextField label={t('ปีเกิด · ไม่บังคับ')} inputMode="numeric" value={form.birthYear} onChange={(v) => set('birthYear', v)} />
            <div role="group" aria-label={t('เพศ · ไม่บังคับ')} style={sx('display: flex; flex-direction: column; gap: 6px')}>
              <span style={sx('font-size: 15px; color: var(--fg-2)')}>{t('เพศ · ไม่บังคับ')}</span>
              <div style={sx('display: flex; flex-wrap: wrap; gap: 8px')}>
                {GENDERS.map((g) => <Choice key={g} selected={form.gender === g} onClick={() => set('gender', g)}>{t(g)}</Choice>)}
              </div>
            </div>
            {err && <p role="alert" style={sx('margin: 0; padding: 12px 14px; border-radius: 16px; background: var(--warn-bg); color: var(--warn-fg); font-size: 14px; line-height: 1.45')}>{err}</p>}
            <StepActions><Btn onClick={save} disabled={!form.nickname.trim()}>{t('บันทึก')}</Btn></StepActions>
          </StepBody>
        )}

        {mode === 'phone' && (
          <StepBody gap={12}>
            <Title>{t('เปลี่ยนเบอร์มือถือ')}</Title>
            <Lead muted>{t('เบอร์ใหม่จะใช้เข้าสู่ระบบและรับบัตรทุกงาน')}</Lead>
            <TextField label={t('เบอร์ใหม่')} type="tel" inputMode="tel" autoComplete="tel" value={newPhone} onChange={(v) => { setNewPhone(v); setDevCode(''); setWrong(''); }} />
            {!devCode && <Btn kind="secondary" onClick={startPhone} disabled={newPhone.replace(/\D/g, '').length < 9}>{t('ส่งรหัสไปเบอร์ใหม่', 'Send a code to the new number')}</Btn>}
            <span style={sx('font-size: 15px; color: var(--fg-2)')}>{t('รหัส 6 หลักที่ส่งไปเบอร์ใหม่')}</span>
            {devCode && <span style={sx('font-size: 14px; color: var(--muted)')}><ResendCode at={wrong === 'locked' ? 0 : nextAt} onResend={startPhone} /></span>}
            <OtpInput code={code} onChange={(v) => { setCode(v); if (wrong === 'code') setWrong(''); }} label={t('รหัส 6 หลักที่ส่งไปเบอร์ใหม่')} />
            {devCode && <HintNote icon="chat">{t(`รหัสทดสอบ: ${devCode} (ยังไม่ส่ง SMS จริง)`, `Test code: ${devCode} (no real SMS yet)`)}</HintNote>}
            <CodeProblem error={wrong} codeText={t('รหัสไม่ถูกต้อง หรือเบอร์นี้มี CAPTURES ID อยู่แล้ว', 'Wrong code, or that number already has a CAPTURES ID')} />
            <StepActions onBack={() => setMode('form')} backLabel={t('ยกเลิก')}>
              <Btn onClick={confirmPhone} disabled={code.length < 6 || newPhone.replace(/\D/g, '').length < 9 || samePhone(newPhone, demo.member.phone)}>{t('ยืนยันเบอร์ใหม่')}</Btn>
            </StepActions>
          </StepBody>
        )}
      </Main>
    </Phone>
  );
}
