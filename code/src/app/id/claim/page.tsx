'use client';
/**
 * H10 — Claim booth photos (made real 21 Nov 2026, Krit): the guest types the number they gave at the booth → SMS code →
 * every event holding photos for that number comes into their CAPTURES ID (photos + Captures points, once per session).
 * No CAPTURES ID for that number yet → a short sign-up with the consents of those events first.
 * Nothing about the photos is shown before the code is right — someone who typed a wrong number at the booth cannot see them.
 * Design: design/project/H10-ClaimPhotos.dc.html
 */
import { useState } from 'react';
import { Btn, ConsentRow, Icon, Main, Note, Phone } from '@/components/guest/ui';
import { fill, maskPhone } from '@/data/id-screens';
import { CodeProblem, ResendCode, resendAt } from '@/components/guest/CodeHelp';
import { useDemo } from '@/lib/demo';
import { guestError } from '@/lib/guest-errors';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';
import type { ActionResult } from '@/lib/actions';
import { Done, Lead, LogoStepHeader, OtpInput, Panel, StepActions, StepBody, TextField, Title } from '../_kit/ui';

function Locked() {
  return (
    <span style={sx('aspect-ratio: 3 / 4; border-radius: 14px; background: var(--media); position: relative; overflow: hidden; display: flex; align-items: center; justify-content: center')}>
      <span style={sx('position: absolute; inset: 0; background: repeating-linear-gradient(45deg, var(--media) 0 8px, var(--media-2) 8px 16px); filter: blur(3px)')} />
      <span style={sx('position: relative; color: var(--fg-2)')}><Icon name="lock" size={18} /></span>
    </span>
  );
}

const ALERT = 'margin: 0; padding: 12px 14px; border-radius: 16px; background: var(--warn-bg); color: var(--warn-fg); font-size: 14px; line-height: 1.45';

export default function ClaimPhotos() {
  const { t } = useLang();
  const { demo, act } = useDemo();
  const [step, setStep] = useState(1);
  const [phone, setPhone] = useState(demo.signedIn ? demo.member.phone : '');
  const [code, setCode] = useState('');
  const [nickname, setNickname] = useState('');
  const [policy, setPolicy] = useState(false);
  const [share, setShare] = useState(false);
  const [mkt, setMkt] = useState(false);
  const [waiting, setWaiting] = useState<NonNullable<ActionResult['waiting']>>([]);
  const [claimed, setClaimed] = useState<NonNullable<ActionResult['claimed']>>([]);
  const [devCode, setDevCode] = useState('');
  const [wrong, setWrong] = useState(''); // '' | code | locked | too_many | phone
  const [err, setErr] = useState('');
  const [nextAt, setNextAt] = useState(0);
  const phoneOk = phone.replace(/\D/g, '').length >= 9;
  const brands = Array.from(new Set(waiting.map((w) => w.brand))).join(', ');

  const sendCode = async () => {
    setCode('');
    const r = await act({ type: 'auth.request', phone, purpose: 'claim' });
    if (!r.ok) { setWrong(r.error ?? 'code'); return; }
    setWrong(''); setDevCode(r.devCode ?? ''); setNextAt(resendAt(r.resendIn)); setStep(2);
  };
  const verify = async () => {
    const r = await act({ type: 'claim.verify', phone, code });
    if (!r.ok) { setWrong(r.error ?? 'code'); return; }
    if (r.exists) { setClaimed(r.claimed ?? []); setStep(4); return; }
    setWaiting(r.waiting ?? []);
    if (!(r.waiting ?? []).length) { setClaimed([]); setStep(4); return; } // nothing held for this number: say so, no sign-up needed
    setStep(3);
  };
  const finishNew = async () => {
    const r = await act({ type: 'claim.create', nickname: nickname.trim(), share, marketing: mkt });
    if (r.ok) { setErr(''); setClaimed(r.claimed ?? []); setStep(4); } else setErr(guestError(r.error, t));
  };
  const total = claimed.reduce((a, c) => ({ files: a.files + c.files, points: a.points + c.points }), { files: 0, points: 0 });

  return (
    <Phone>
      <LogoStepHeader step={fill(t('ขั้น {{stepNo}} จาก 4', 'Step {{stepNo}} of 4'), { stepNo: step })} />
      <Main pad="18px 20px 24px">
        {step === 1 && (
          <StepBody>
            <Title>{t('รับรูปจากตู้ CAPTURES', 'Get your photos from the CAPTURES booth')}</Title>
            <Lead>{t('ถ้าคุณพิมพ์เบอร์มือถือที่ตู้แทนการสแกน QR รูปจะรอเบอร์นั้นอยู่ 7 วัน ใส่เบอร์เดียวกันที่นี่', 'If you typed your mobile number at the booth instead of scanning a QR, your photos wait for that number for 7 days. Enter the same number here.')}</Lead>
            <div style={sx('display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px')}>
              <Locked /><Locked /><Locked /><Locked />
            </div>
            <TextField label={t('เบอร์ที่ใส่ที่ตู้', 'The number you typed at the booth')} type="tel" inputMode="tel" autoComplete="tel" value={phone} onChange={(v) => { setPhone(v); setWrong(''); }} placeholder="08x-xxx-xxxx" />
            <CodeProblem error={wrong} />
            <Note icon="lock" size={13}>{t('รูปจะเปิดได้หลังยืนยันรหัส SMS เท่านั้น — ถ้ามีคนพิมพ์เบอร์คุณผิด ก็ไม่มีใครเห็นรูปนั้น', 'Photos open only after the SMS code — if someone typed your number by mistake, nobody sees them')}</Note>
            <StepActions><Btn onClick={sendCode} disabled={!phoneOk}>{t('ยืนยันเบอร์เพื่อรับรูป', 'Confirm my number')}</Btn></StepActions>
          </StepBody>
        )}

        {step === 2 && (
          <StepBody>
            <Title>{t('ใส่รหัสจาก SMS', 'Enter the SMS code')}</Title>
            <Lead muted>{t(`ส่งไปที่ ${maskPhone(phone)}`, `Sent to ${maskPhone(phone)}`)} · <ResendCode at={wrong === 'locked' ? 0 : nextAt} onResend={sendCode} /></Lead>
            <OtpInput code={code} onChange={(v) => { setCode(v); if (wrong === 'code') setWrong(''); }} />
            {devCode && <Note icon="chat">{t(`รหัสทดสอบ: ${devCode} (ยังไม่ส่ง SMS จริง)`, `Test code: ${devCode} (no real SMS yet)`)}</Note>}
            <CodeProblem error={wrong} />
            <Panel pad="12px 16px" gap={6}>
              <span style={sx('font-size: 14px; color: var(--muted)')}>{t('เบอร์นี้มี CAPTURES ID แล้ว → รูปและแต้มเข้าบัญชีเลย (ข้ามขั้น 3)', 'This number has a CAPTURES ID → photos and points go straight in (step 3 skipped)')}</span>
              <span style={sx('font-size: 14px; color: var(--muted)')}>{t('ยังไม่มี → ขั้นถัดไปสร้างบัญชีสั้นๆ', 'No CAPTURES ID yet → a short sign-up next')}</span>
            </Panel>
            <StepActions onBack={() => setStep(1)}>
              <Btn onClick={verify} disabled={code.length < 6}>{t('ยืนยันรหัส', 'Confirm code')}</Btn>
            </StepActions>
          </StepBody>
        )}

        {step === 3 && (
          <StepBody>
            <Title>{t('สร้าง CAPTURES ID', 'Create your CAPTURES ID')}</Title>
            <Lead muted>{t(`รูปรออยู่จาก ${waiting.map((w) => w.name).join(', ')} · ครั้งเดียว ใช้ได้ทุกงาน — เบอร์ยืนยันแล้ว`, `Photos are waiting from ${waiting.map((w) => w.name).join(', ')} · once, for every event — your number is confirmed`)}</Lead>
            <TextField label={t('ชื่อเล่น · จำเป็น', 'Nickname · required')} value={nickname} onChange={setNickname} autoComplete="nickname" />
            <ConsentRow required checked={policy} onChange={setPolicy} text={t('ฉันยอมรับนโยบายความเป็นส่วนตัวของ CAPTURES ID', 'I accept the CAPTURES ID privacy policy')} sub={t('ครั้งเดียวสำหรับบัญชี · v1.0', 'Once for the account · v1.0')} />
            <ConsentRow required checked={share} onChange={setShare} text={t(`แชร์ข้อมูลของฉันให้ ${brands} สำหรับงานนี้`, `Share my details with ${brands} for this event`)} sub={t('ชื่อเล่น เบอร์ รูป และแต้มของงานนี้เท่านั้น', 'Nickname, number, photos and points of this event only')} />
            <ConsentRow checked={mkt} onChange={setMkt} text={t(`รับข่าวสารจาก ${brands}`, `News from ${brands}`)} sub={t('ไม่บังคับ · ยกเลิกได้ทุกเมื่อ', 'Optional · turn off any time')} />
            {err && <p role="alert" style={sx(ALERT)}>{err}</p>}
            <StepActions onBack={() => setStep(2)}>
              <Btn onClick={finishNew} disabled={!policy || !share || !nickname.trim()}>{t('รับรูปของฉัน', 'Get my photos')}</Btn>
            </StepActions>
          </StepBody>
        )}

        {step === 4 && (claimed.length ? (
          <StepBody>
            <div style={sx('display: flex; flex-direction: column; align-items: center; gap: 10px; text-align: center; padding-top: 6px')}>
              <span style={sx('width: 60px; height: 60px; border-radius: 999px; background: var(--lime); color: #231F20; display: flex; align-items: center; justify-content: center')}><Icon name="check" size={28} sw={2.6} /></span>
              <Title>{t('รูปเข้า CAPTURES ID แล้ว', 'Your photos are in your CAPTURES ID')}</Title>
              <Lead>{t(`${total.files} ไฟล์${total.points ? ` · +${total.points} แต้ม` : ''}`, `${total.files} files${total.points ? ` · +${total.points} points` : ''}`)}</Lead>
            </div>
            {claimed.map((c) => (
              <Panel key={c.slug} pad="14px 16px" gap={8}>
                <b style={{ fontSize: 16, fontWeight: 600 }}>{c.name}</b>
                <span style={sx('font-size: 14px; color: var(--muted)')}>{t(`${c.sessions} รอบ · ${c.files} ไฟล์${c.points ? ` · +${c.points} แต้ม` : ''}`, `${c.sessions} session${c.sessions === 1 ? '' : 's'} · ${c.files} files${c.points ? ` · +${c.points} points` : ''}`)}</span>
                <Btn href={`/e/${c.slug}/captures`} icon="download">{t('ดูรูปในแท็บ Captures booth', 'See them in the Captures booth tab')}</Btn>
              </Panel>
            ))}
          </StepBody>
        ) : (
          <StepBody>
            <Title>{t('ไม่มีรูปรอเบอร์นี้', 'No photos are waiting for this number')}</Title>
            <Lead muted>{t('รูปอาจถูกรับไปแล้ว หรือเกิน 7 วัน หรือที่ตู้ใส่เบอร์อื่น ลองเบอร์อื่น หรือดูรูปใน CAPTURES ID ของคุณ', 'They may have been claimed already, be older than 7 days, or another number was typed at the booth. Try another number, or look in your CAPTURES ID.')}</Lead>
            <Done>{t('แต้มไม่ถูกเพิ่มซ้ำ', 'No points were added twice')}</Done>
            <div style={sx('margin-top: auto; display: flex; flex-direction: column; gap: 10px')}>
              <Btn onClick={() => { setStep(1); setCode(''); setWrong(''); }} kind="secondary">{t('ลองเบอร์อื่น', 'Try another number')}</Btn>
              <Btn href="/id/me">{t('ไปที่ CAPTURES ID ของฉัน', 'Go to my CAPTURES ID')}</Btn>
            </div>
          </StepBody>
        ))}
      </Main>
    </Phone>
  );
}
