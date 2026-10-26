'use client';
/** H6 — Edit common profile / change phone (SMS code). Design: design/project/H6-EditProfile.dc.html */
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { BackHeader, Btn, FIELD, Main, Note, Phone } from '@/components/guest/ui';
import { GENDERS, maskPhone, samePhone } from '@/data/id-screens';
import { eventBySlug } from '@/data/sample';
import { useDemo, type DemoState } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';
import { Choice, Lead, OtpInput, StepActions, StepBody, TextField, Title } from '../../_kit/ui';

export default function EditProfile() {
  const { t } = useLang();
  const { demo, update } = useDemo();
  const router = useRouter();
  const [mode, setMode] = useState<'form' | 'phone'>('form');
  const [form, setForm] = useState<DemoState['member']>(demo.member);
  const [newPhone, setNewPhone] = useState('089-555-0142');
  const [code, setCode] = useState('');
  // the demo store loads from the browser after the first render
  useEffect(() => { setForm(demo.member); }, [demo.member]);

  const set = <K extends keyof DemoState['member']>(k: K, v: DemoState['member'][K]) => setForm((f) => ({ ...f, [k]: v }));
  const save = () => { update({ member: { ...form, nickname: form.nickname.trim() || demo.member.nickname, phone: demo.member.phone } }); router.push('/id/me'); };
  const confirmPhone = () => { update({ member: { ...demo.member, phone: newPhone } }); router.push('/id/me'); };

  const sharedWith = Object.entries(demo.joined).filter(([, j]) => j.shareWithBrand).map(([slug]) => eventBySlug(slug).name).join(', ');
  const note = sharedWith === 'Nike Move Bangkok'
    ? t('แก้แล้วมีผลกับทุกงานที่คุณแชร์ข้อมูลให้ (ตอนนี้: Nike Move Bangkok) · ข้อมูลของแต่ละงานไม่เปลี่ยน')
    : t(`แก้แล้วมีผลกับทุกงานที่คุณแชร์ข้อมูลให้ (ตอนนี้: ${sharedWith || '—'}) · ข้อมูลของแต่ละงานไม่เปลี่ยน`, `Changes apply to every event you share with (now: ${sharedWith || '—'}) · Each event's own data stays the same`);

  return (
    <Phone>
      <BackHeader href="/id/me" eyebrow={t('แก้ไขโปรไฟล์กลาง')} />
      <Main pad="16px 20px 24px">
        {mode === 'form' && (
          <StepBody gap={12}>
            <TextField label={t('ชื่อเล่น · จำเป็น')} value={form.nickname} onChange={(v) => set('nickname', v)} autoComplete="nickname" />
            <div style={sx('display: flex; flex-direction: column; gap: 6px')}>
              <span style={sx('font-size: 15px; color: var(--fg-2)')}>{t('เบอร์มือถือ · ใช้เข้าสู่ระบบ')}</span>
              <div style={sx('display: flex; gap: 8px; align-items: center')}>
                <span style={sx(`${FIELD}; font-variant-numeric: tabular-nums; display: flex; align-items: center; flex: 1; min-width: 0`)}>{maskPhone(demo.member.phone)}</span>
                <button type="button" onClick={() => { setCode(''); setMode('phone'); }}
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
            <Note size={13}>{note}</Note>
            <StepActions><Btn onClick={save} disabled={!form.nickname.trim()}>{t('บันทึก')}</Btn></StepActions>
          </StepBody>
        )}

        {mode === 'phone' && (
          <StepBody gap={12}>
            <Title>{t('เปลี่ยนเบอร์มือถือ')}</Title>
            <Lead muted>{t('เบอร์ใหม่จะใช้เข้าสู่ระบบและรับบัตรทุกงาน')}</Lead>
            <TextField label={t('เบอร์ใหม่')} type="tel" inputMode="tel" autoComplete="tel" value={newPhone} onChange={setNewPhone} />
            <span style={sx('font-size: 15px; color: var(--fg-2)')}>{t('รหัส 6 หลักที่ส่งไปเบอร์ใหม่')}</span>
            <OtpInput code={code} onChange={setCode} label={t('รหัส 6 หลักที่ส่งไปเบอร์ใหม่')} />
            <Note icon="lock" size={13}>{t('ต้องยืนยันด้วยรหัส SMS ทุกครั้ง · ถ้าเบอร์ใหม่มี CAPTURES ID อยู่แล้ว ระบบจะไม่ให้เปลี่ยน — ติดต่อทีมงาน')}</Note>
            <StepActions onBack={() => setMode('form')} backLabel={t('ยกเลิก')}>
              <Btn onClick={confirmPhone} disabled={code.length < 6 || newPhone.replace(/\D/g, '').length < 9 || samePhone(newPhone, demo.member.phone)}>{t('ยืนยันเบอร์ใหม่')}</Btn>
            </StepActions>
          </StepBody>
        )}
      </Main>
    </Phone>
  );
}
