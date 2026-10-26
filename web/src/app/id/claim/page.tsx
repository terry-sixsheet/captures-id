'use client';
/** H10 — Claim booth photos (phone typed at the booth → SMS code → short account → photos + points). Design: design/project/H10-ClaimPhotos.dc.html */
import { useState } from 'react';
import { Btn, ConsentRow, Icon, Main, Media, Note, Phone, Sim } from '@/components/guest/ui';
import { fill, nowHM, thaiToday, X_CLAIMED } from '@/data/id-screens';
import { useDemo, type DemoState } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';
import { Done, Lead, LogoStepHeader, OtpInput, Panel, StepActions, StepBody, TextField, Title } from '../_kit/ui';

const EVENT = 'nike-move-bkk';
const BOOTH_PHONE = '081-234-4821';

function Locked() {
  return (
    <span style={sx('aspect-ratio: 3 / 4; border-radius: 14px; background: var(--media); position: relative; overflow: hidden; display: flex; align-items: center; justify-content: center')}>
      <span style={sx('position: absolute; inset: 0; background: repeating-linear-gradient(45deg, var(--media) 0 8px, var(--media-2) 8px 16px); filter: blur(3px)')} />
      <span style={sx('position: relative; color: var(--fg-2)')}><Icon name="lock" size={18} /></span>
    </span>
  );
}

/** Points + history entry + photos into the account — once (guarded by demo.extra). */
function claimPatch(d: DemoState, extra: Partial<DemoState> = {}): Partial<DemoState> {
  if (d.extra[X_CLAIMED]) return extra;
  return {
    ...extra,
    points: { ...d.points, [EVENT]: (d.points[EVENT] ?? 0) + 20 },
    history: [{ icon: 'spark', what: 'ตู้ CAPTURES · B-04 · รับรูปด้วยเบอร์มือถือ', whatEn: 'CAPTURES booth · B-04 · claimed with your phone number', at: nowHM(), points: 20 }, ...d.history],
    extra: { ...d.extra, ...(extra.extra ?? {}), [X_CLAIMED]: true },
  };
}

export default function ClaimPhotos() {
  const { t } = useLang();
  const { demo, update } = useDemo();
  const [step, setStep] = useState(1);
  const [code, setCode] = useState('');
  const [nickname, setNickname] = useState('Best');
  const [policy, setPolicy] = useState(false);
  const [share, setShare] = useState(false);
  const [mkt, setMkt] = useState(false);
  const [already, setAlready] = useState(false);

  // the booth phone already has a CAPTURES ID when the member on this device uses it
  const hasAccount = demo.member.phone.replace(/\D/g, '') === BOOTH_PHONE.replace(/\D/g, '');

  const finishExisting = () => {
    setAlready(!!demo.extra[X_CLAIMED]);
    update((d) => claimPatch(d, { signedIn: true }));
    setStep(4);
  };
  const finishNew = () => {
    setAlready(!!demo.extra[X_CLAIMED]);
    update((d) => claimPatch(d, {
      signedIn: true,
      member: { ...d.member, nickname: nickname.trim() || 'Best', phone: BOOTH_PHONE },
      joined: d.joined[EVENT] ? d.joined : { ...d.joined, [EVENT]: { passNo: '#NMV-03842', joinedAt: thaiToday(), shareWithBrand: share, marketing: mkt } },
    }));
    setStep(4);
  };

  return (
    <Phone>
      <LogoStepHeader step={fill(t('ขั้น {{stepNo}} จาก 4'), { stepNo: step })} />
      <Main pad="18px 20px 24px">
        {step === 1 && (
          <StepBody>
            <Title>{t('รูปจากตู้ CAPTURES รอคุณอยู่')}</Title>
            <Lead>{t('Nike Move Bangkok · ตู้ B-04 · 14:15 · ใส่เบอร์ 081-•••-4821 ที่ตู้')}</Lead>
            <div style={sx('display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px')}>
              <Locked /><Locked /><Locked /><Locked />
            </div>
            <Panel pad="14px 16px" gap={6}>
              <div style={sx('display: flex; align-items: center; gap: 10px')}>
                <Icon name="star" size={20} />
                <span style={{ fontSize: 15 }}><b style={{ fontWeight: 600 }}>{t('4 รูป + GIF · +20 แต้ม')}</b> {t('เก็บไว้ให้เบอร์นี้')}</span>
              </div>
              <span style={sx('font-size: 13px; color: var(--muted)')}>{t('ยืนยันว่าเป็นเบอร์ของคุณ แล้วรูปกับแต้มจะเข้า CAPTURES ID ทันที · เก็บไว้ให้ 7 วัน')}</span>
            </Panel>
            <Note icon="lock" size={13}>{t('รูปจะเปิดได้หลังยืนยันรหัส SMS เท่านั้น — ถ้ามีคนพิมพ์เบอร์คุณผิด ก็ไม่มีใครเห็นรูป')}</Note>
            <StepActions><Btn onClick={() => { setCode(''); setStep(2); }}>{t('ยืนยันเบอร์เพื่อรับรูป')}</Btn></StepActions>
          </StepBody>
        )}

        {step === 2 && (
          <StepBody>
            <Title>{t('ใส่รหัสจาก SMS')}</Title>
            <Lead muted>{t('ส่งไปที่ 081-•••-4821 · ส่งใหม่ได้ใน 0:42')}</Lead>
            <OtpInput code={code} onChange={setCode} />
            <Panel pad="12px 16px" gap={6}>
              <span style={sx('font-size: 14px; color: var(--muted)')}>{t('เบอร์นี้มี CAPTURES ID แล้ว → รูปและแต้มเข้าบัญชีเลย (ข้ามขั้น 3)')}</span>
              <span style={sx('font-size: 14px; color: var(--muted)')}>{t('ยังไม่มี → ขั้นถัดไปสร้างบัญชีสั้นๆ')}</span>
            </Panel>
            <Sim onClick={() => setStep(3)}>{t('เบอร์นี้ยังไม่มี CAPTURES ID', 'This number has no CAPTURES ID yet')}</Sim>
            <StepActions onBack={() => setStep(1)}>
              <Btn onClick={() => (hasAccount ? finishExisting() : setStep(3))} disabled={code.length < 6}>{t('ยืนยันรหัส')}</Btn>
            </StepActions>
          </StepBody>
        )}

        {step === 3 && (
          <StepBody>
            <Title>{t('สร้าง CAPTURES ID')}</Title>
            <Lead muted>{t('ครั้งเดียว ใช้ได้ทุกงาน — เบอร์ยืนยันแล้ว')}</Lead>
            <TextField label={t('ชื่อเล่น · จำเป็น')} value={nickname} onChange={setNickname} autoComplete="nickname" />
            <ConsentRow required checked={policy} onChange={setPolicy} text={t('ฉันยอมรับนโยบายความเป็นส่วนตัวของ CAPTURES ID')} sub={t('ครั้งเดียวสำหรับบัญชี · v1.0')} />
            <ConsentRow required checked={share} onChange={setShare} text={t('แชร์ข้อมูลของฉันให้ Nike สำหรับงานนี้')} sub={t('ชื่อเล่น เบอร์ รูป และผลการเล่นในงานนี้เท่านั้น · v3.0')} />
            <ConsentRow checked={mkt} onChange={setMkt} text={t('รับข่าวสารจาก Nike')} sub={t('ไม่บังคับ · v2.1')} />
            <StepActions onBack={() => setStep(2)}>
              <Btn onClick={finishNew} disabled={!policy || !share || !nickname.trim()}>{t('รับรูปของฉัน')}</Btn>
            </StepActions>
          </StepBody>
        )}

        {step === 4 && (
          <StepBody>
            <div style={sx('display: flex; flex-direction: column; align-items: center; gap: 10px; text-align: center; padding-top: 6px')}>
              <span style={sx('width: 60px; height: 60px; border-radius: 999px; background: var(--lime); color: #231F20; display: flex; align-items: center; justify-content: center')}><Icon name="check" size={28} sw={2.6} /></span>
              <Title>{t('รูปเข้า CAPTURES ID แล้ว')}</Title>
              <Lead>{t('4 รูป + GIF · +20 แต้ม · Nike Move Bangkok')}</Lead>
            </div>
            <div style={sx('display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px')}>
              {['1', '2', '3', 'GIF'].map((l, i) => <Media key={l} label={l} ratio="3 / 4" alt={i % 2 === 1} />)}
            </div>
            {already && <Done>{t('รูปชุดนี้รับไปแล้ว · แต้มไม่ถูกเพิ่มซ้ำ', 'These photos were already claimed · points were not added twice')}</Done>}
            <div style={sx('margin-top: auto; display: flex; flex-direction: column; gap: 10px')}>
              <Btn href="/e/nike-move-bkk/captures" icon="download">{t('ดูรูปในแท็บ Captures booth')}</Btn>
              <Btn href="/e/nike-move-bkk/points" kind="secondary">{t('ดูแต้มและคูปอง')}</Btn>
            </div>
          </StepBody>
        )}
      </Main>
    </Phone>
  );
}
