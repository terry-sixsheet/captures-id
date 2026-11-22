'use client';
/** P2 — 02 Register: join with CAPTURES ID in 6 steps (running-track progress). Design: design/project/P2-Register.dc.html */
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { Btn, CapturesLogo, ConsentRow, FIELD, H1, Hl, Icon, MONO, Note, Phone, QR, Row, ev } from '@/components/guest/ui';
import { DISTANCES, maskPhone } from '@/data/event-screens';
import { formOf, missingAnswers, type Answers, type FormQuestion, profileAskOf, validBirthYear, validEmail } from '@/data/form';
import { eventBySlug, eventVars, passNameOf, type EventInfo } from '@/data/sample';
import { EventMark } from '../../../id/_kit/ui';
import { draftOk, draftPatch, ProfileAsk, profileNeed, sharedFields, useProfileDraft } from '@/components/guest/ProfileAsk';
import { CodeProblem, mmss, resendAt, useSecondsLeft } from '@/components/guest/CodeHelp';
import { useDemo, type DemoState } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';
import { OtpField, StepTag, useSlug } from '../pass/_kit';
import { guestError } from '@/lib/guest-errors';
import { linkKeyFor } from '@/lib/event-link';

/** Running-track progress: one dot per step, a bolt runner and a finish flag. */
function Track({ step, total }: { step: number; total: number }) {
  const { t } = useLang();
  const gap = 100 / Math.max(1, total - 1);
  const run = `${(step - 1) * gap}%`;
  return (
    <div role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={step} aria-label={t('ขั้น {{stepNo}} จาก 6').replace('{{stepNo}}', String(step)).replace('6', String(total))}
      style={sx('position: relative; height: 28px; margin: 0 14px 0 4px')}>
      <span style={sx('position: absolute; left: 0; right: 0; top: 12px; height: 4px; border-radius: 999px; background: var(--track)')} />
      <span style={{ position: 'absolute', left: 0, top: 12, height: 4, borderRadius: 999, background: 'var(--fg)', width: run, transition: 'width .25s' }} />
      {Array.from({ length: total }, (_, i) => (
        <span key={i} style={{ position: 'absolute', left: `calc(${i * gap}% - 5px)`, top: 9, width: 10, height: 10, borderRadius: 999, background: step >= i + 1 ? 'var(--fg)' : 'var(--line)' }} />
      ))}
      <span style={{ position: 'absolute', left: `calc(${run} - 14px)`, top: 0, width: 28, height: 28, borderRadius: 999, background: 'var(--lime)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--fg)', transition: 'left .25s' }}>
        <Icon name="bolt" size={14} sw={2.4} />
      </span>
      <span style={sx('position: absolute; right: -14px; top: 4px; color: var(--fg-2)')}><Icon name="flag" size={18} /></span>
    </div>
  );
}

function Nav({ onBack, onNext, next, disabled }: { onBack?: () => void; onNext: () => void; next: ReactNode; disabled?: boolean }) {
  const { t } = useLang();
  return (
    <div style={sx('margin-top: auto; display: flex; gap: 10px; padding-top: 12px')}>
      {onBack && (
        <button type="button" onClick={onBack} style={sx('height: 56px; padding: 0 20px; background: transparent; color: var(--fg); border: 1px solid var(--line); border-radius: 999px; font-weight: 500; font-size: 15px; cursor: pointer')}>{t('ย้อนกลับ')}</button>
      )}
      <button type="button" onClick={onNext} disabled={disabled}
        style={sx('flex: 1; height: 56px; background: var(--cta-bg); color: var(--cta-fg); border: 0; border-radius: 999px; font-weight: 500; font-size: 17px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px', { opacity: disabled ? 0.45 : 1, cursor: disabled ? 'not-allowed' : 'pointer' })}>
        {next}<Icon name="arrow" size={18} sw={2.2} />
      </button>
    </div>
  );
}

const Step = ({ children }: { children: ReactNode }) => <div style={sx('flex: 1; display: flex; flex-direction: column; gap: 14px')}>{children}</div>;
const Title = ({ children }: { children: ReactNode }) => <h1 style={sx(`${H1}; font-size: 28px`)}>{children}</h1>;
const Sub = ({ children }: { children: ReactNode }) => <span style={sx('font-size: 15px; color: var(--muted)')}>{children}</span>;

function CapTag() {
  const { t } = useLang();
  return <StepTag><CapturesLogo size={22} />{t('ข้อมูลกลาง · ใช้ได้ทุกงาน')}</StepTag>;
}
/** One registration question (R1): single choice, multiple choice or short text. The `distance` question keeps its runner-group cards. */
function Question({ q, value, onChange }: { q: FormQuestion; value: string | string[] | undefined; onChange: (v: string | string[]) => void }) {
  const { t, lang } = useLang();
  const label = lang === 'en' ? q.en || q.th : q.th;
  const opt = (o: FormQuestion['options'][number]) => (lang === 'en' ? o.en || o.th : o.th);
  const help = lang === 'en' ? q.helpEn || q.helpTh : q.helpTh;
  const list = Array.isArray(value) ? value : [];
  return (
    <>
      <Title>{label}</Title>
      {(help || !q.required) && <Sub>{help ?? ''}{!q.required && <span style={{ color: 'var(--muted)' }}>{help ? ' · ' : ''}{t('ไม่บังคับ', 'Optional')}</span>}</Sub>}
      {q.type === 'text' && (
        <input aria-label={label} value={typeof value === 'string' ? value : ''} maxLength={200} onChange={(e) => onChange(e.target.value)} style={sx(FIELD)} />
      )}
      {q.type === 'single' && q.id === 'distance' && (
        <div role="radiogroup" aria-label={label} style={sx('display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px')}>
          {q.options.map((o) => {
            const on = value === o.key;
            const d = DISTANCES.find((x) => x.key === o.key);
            return (
              <button key={o.key} type="button" role="radio" aria-checked={on} onClick={() => onChange(o.key)}
                style={sx(`${on ? 'border: 2px solid var(--fg); background: var(--accent)' : 'border: 1px solid var(--line); background: var(--surface)'}; border-radius: 24px; padding: 14px; min-height: 96px; display: flex; flex-direction: column; align-items: flex-start; gap: 6px; text-align: left; cursor: pointer; color: var(--fg)`)}>
                <span style={sx('display: flex; justify-content: space-between; align-items: center; width: 100%; font-size: 18px; font-weight: 600')}>
                  {d?.name ?? opt(o)}{on && <span aria-hidden="true" style={sx('width: 10px; height: 10px; border-radius: 999px; background: var(--fg); flex: none')} />}
                </span>
                {d && <span style={sx('font-size: 13px; color: var(--muted)')}>{t(d.sub, d.subEn)}</span>}
                {d && (
                  <span style={sx('width: 100%; height: 6px; border-radius: 999px; background: var(--track); margin-top: auto; display: flex')}>
                    <span style={{ width: `${d.bar}%`, borderRadius: 999, background: on ? 'var(--fg)' : 'var(--fg-2)' }} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
      {q.type === 'single' && q.id !== 'distance' && (
        <div role="radiogroup" aria-label={label} style={sx('display: flex; flex-wrap: wrap; gap: 8px')}>
          {q.options.map((o) => <Pill key={o.key} role="radio" on={value === o.key} onClick={() => onChange(o.key)}>{opt(o)}</Pill>)}
        </div>
      )}
      {q.type === 'multi' && (
        <div role="group" aria-label={label} style={sx('display: flex; flex-wrap: wrap; gap: 8px')}>
          {q.options.map((o) => {
            const on = list.includes(o.key);
            return <Pill key={o.key} role="checkbox" on={on} onClick={() => onChange(on ? list.filter((x) => x !== o.key) : [...list, o.key])}>{opt(o)}</Pill>;
          })}
        </div>
      )}
    </>
  );
}

/** "This event's questions" with the event's own logo (from its config). */
function EventTag({ e }: { e: EventInfo }) {
  const { t } = useLang();
  return <span style={sx('display: inline-flex; align-self: flex-start; align-items: center; gap: 8px; min-height: 30px; padding: 0 12px; border-radius: 999px; background: var(--surface); font-size: 13px; font-weight: 500')}><EventMark e={e} size={25} color="var(--fg)" />{t('คำถามของงานนี้')}</span>;
}

/** Pill for single / multiple choice (role radio or checkbox). */
function Pill({ on, onClick, children, role }: { on: boolean; onClick: () => void; children: ReactNode; role: 'radio' | 'checkbox' }) {
  return (
    <button type="button" role={role} aria-checked={on} onClick={onClick}
      style={sx(`min-height: 48px; padding: 0 18px; display: inline-flex; align-items: center; gap: 8px; font-size: 15px; font-weight: 500; border-radius: 999px; cursor: pointer; ${on ? 'background: var(--cta-bg); color: var(--cta-fg); border: 1px solid var(--cta-bg)' : 'background: var(--surface); color: var(--fg); border: 1px solid var(--line)'}`)}>
      {on && <Icon name="check" size={16} sw={2.4} />}{children}
    </button>
  );
}

const GENDERS: DemoState['member']['gender'][] = ['หญิง', 'ชาย', 'ไม่ระบุ'];
const GENDER_EN: Record<string, string> = { 'หญิง': 'Female', 'ชาย': 'Male', 'ไม่ระบุ': 'Prefer not to say' };

export default function Register() {
  const { t, lang } = useLang();
  const slug = useSlug();
  const router = useRouter();
  const { demo, act } = useDemo();
  const already = demo.joined[slug];

  const pending = demo.signedIn ? undefined : (demo.extra.signUpPhone as string | undefined); // verified, then reloaded: back to "create your CAPTURES ID"
  const [step, setStep] = useState(pending ? 3 : 1);
  const [phone, setPhone] = useState(demo.signedIn ? demo.member.phone : pending ?? '');
  const [code, setCode] = useState('');
  const [devCode, setDevCode] = useState('');
  const [wrong, setWrong] = useState(''); // '' | code | locked | too_many
  const [nextAt, setNextAt] = useState(0); // when a new code may be sent
  const wait = useSecondsLeft(wrong === 'locked' ? 0 : nextAt);
  const [mode, setMode] = useState<'welcome' | 'create'>(pending ? 'create' : 'welcome');
  const [nick, setNick] = useState('');
  const [email, setEmail] = useState('');
  const [birth, setBirth] = useState('');
  const [gender, setGender] = useState<DemoState['member']['gender']>('ไม่ระบุ');
  const [policy, setPolicy] = useState(false);
  const [err, setErr] = useState(''); // what the server refused, in words
  const form = formOf(demo.journey[slug]);
  // R1: the standard profile fields this event asks for (email, birth year, gender) — asked here only when the CAPTURES ID lacks them
  const ask = profileAskOf(demo.journey[slug]);
  const need = profileNeed(demo.journey[slug], demo.member);
  const [draft, setDraft] = useProfileDraft();
  const evt = eventBySlug(slug);
  const brand = evt.brand;
  const pass = passNameOf(evt); // the pass name from Event settings
  const gets = sharedFields(ask); // what the brand receives from the CAPTURES ID: nickname + phone, plus what this event asks for
  const TOTAL = 4 + form.length;
  const CONSENTS = TOTAL;
  const saved = () => (demo.extra[`reg:${slug}`] as Answers | undefined) ?? {};
  const [ans, setAns] = useState<Answers>(saved);
  // New guests tick both consents themselves; a returning guest sees what they chose before
  const [share, setShare] = useState(already?.shareWithBrand ?? false);
  const [marketing, setMarketing] = useState(already?.marketing ?? false);

  // The demo store loads from the browser after the first render — refresh the prefilled fields while still on step 1.
  const regKey = JSON.stringify(demo.extra[`reg:${slug}`] ?? null);
  useEffect(() => {
    if (step !== 1) return;
    setPhone(demo.signedIn ? demo.member.phone : '');
    setAns(saved());
    setShare(demo.joined[slug]?.shareWithBrand ?? false);
    setMarketing(demo.joined[slug]?.marketing ?? false);
  }, [demo.signedIn, demo.member.phone, regKey, demo.joined[slug]?.marketing]);

  const next = () => { setErr(''); setStep((s) => Math.min(TOTAL, s + 1)); };
  const back = () => { setErr(''); setStep((s) => Math.max(1, s - 1)); };

  // already signed in → straight to "welcome back"; otherwise the SMS code decides: known number signs in, new number creates a CAPTURES ID
  const sendCode = async () => {
    const r = await act({ type: 'auth.request', phone });
    if (!r.ok) { setWrong(r.error ?? 'code'); return; }
    setWrong(''); setCode(''); setDevCode(r.devCode ?? ''); setNextAt(resendAt(r.resendIn));
  };
  const afterSignIn = async () => {
    if (demo.signedIn) { setMode('welcome'); next(); return; }
    const r = await act({ type: 'auth.verify', phone, code });
    if (!r.ok) { setWrong(r.error ?? 'code'); return; }
    setMode(r.exists ? 'welcome' : 'create');
    next();
  };
  const createAccount = async () => {
    const r = await act({ type: 'member.create', nickname: nick.trim(), email: email.trim(), birthYear: birth.trim(), gender });
    if (r.ok) next(); else setErr(guestError(r.error, t));
  };
  // a new CAPTURES ID: the fields this event asks for are part of the sign-up itself
  const createOk = !!nick.trim() && policy && (!ask.includes('email') || validEmail(email)) && (!ask.includes('birthYear') || validBirthYear(birth));
  // a returning member: save what this event asks for and the profile lacks, then go on
  const confirmProfile = async () => {
    if (need.length) { const r = await act({ type: 'member.update', ...draftPatch(need, draft) }); if (!r.ok) { setErr(guestError(r.error, t)); return; } }
    next();
  };
  const finish = async () => {
    const r = await act({ type: 'event.join', slug, answers: ans, share, marketing, source: 'link', key: linkKeyFor(slug) }); // the same pass is kept if already joined; key: a private event's secret link
    if (r.ok) router.push(ev('/pass', slug)); else setErr(guestError(r.error, t));
  };

  const phoneOk = phone.replace(/\D/g, '').length >= 9;

  // an event that has ended takes no new guests (QA, 20 Nov 2026: the flow used to run to the end and then fail silently)
  if (evt.status === 'ended' && !already) {
    return (
      <Phone>
        <main style={sx('flex: 1; padding: 72px 20px 24px; display: flex; flex-direction: column; gap: 14px')}>
          <EventMark e={evt} size={40} color="var(--fg)" />
          <Title>{t('งานนี้ปิดรับลงทะเบียนแล้ว', 'Registration for this event is closed')}</Title>
          <Sub>{t(`${evt.name} จบไปแล้ว ดูงานอื่นที่กำลังเปิดได้ใน CAPTURES ID`, `${evt.name} has ended. See the events that are open in CAPTURES ID.`)}</Sub>
          <Btn href="/id">{t('ดูงานอื่น', 'See other events')}</Btn>
        </main>
      </Phone>
    );
  }

  return (
    <Phone>
      <header style={sx('padding: 52px 20px 0; display: flex; flex-direction: column; gap: 12px')}>
        <div style={sx('display: flex; justify-content: space-between; align-items: center')}>
          <Link href={ev('', slug)} aria-label={t('ออก')} style={sx('width: 44px; height: 44px; display: inline-flex; align-items: center; justify-content: center; margin-left: -10px; color: var(--fg)')}><Icon name="x" size={22} /></Link>
          <span style={sx('font-size: 14px; color: var(--muted); font-weight: 500')}>{t(`ขั้น ${step} จาก ${TOTAL}`, `Step ${step} of ${TOTAL}`)}</span>
          <EventMark e={evt} size={27} color="var(--fg)" />
        </div>
        <Track step={step} total={TOTAL} />
      </header>
      <main style={sx('flex: 1; padding: 20px 20px 24px; display: flex; flex-direction: column')}>
        {step === 1 && (
          <Step>
            <Title>{t('เข้าร่วม', 'Join')} <Hl>{evt.name}</Hl></Title>
            <div style={sx('display: flex; justify-content: center; padding: 6px 0 4px')}>
              <div style={{ ...eventVars(evt), ...sx('width: 230px; border-radius: 24px; padding: 16px; transform: rotate(-4deg); box-shadow: var(--lift); display: flex; flex-direction: column; gap: 10px') }}>
                <div style={sx('display: flex; justify-content: space-between; align-items: center')}><EventMark e={evt} size={25} /><span style={sx('font-size: 13px; color: var(--muted)')}>{pass}</span></div>
                <div style={sx('display: flex; gap: 12px; align-items: center')}>
                  <QR size={62} pad={3} label={t('ตัวอย่าง QR')} />
                  <span style={sx('display: flex; flex-direction: column')}>
                    <span style={sx('font-size: 18px; font-weight: 600')}>{already && demo.signedIn ? demo.member.nickname : t('ชื่อของคุณ')}</span>
                    <span style={sx('font-size: 13px; color: var(--muted)')}>{already ? already.passNo : '#·····'}</span>
                  </span>
                </div>
                <div style={sx('display: flex; gap: 6px')}>
                  {Array.from({ length: 8 }, (_, i) => <span key={i} style={{ height: 8, flex: 1, borderRadius: 999, background: i < 2 ? 'var(--lime)' : 'var(--track)' }} />)}
                </div>
              </div>
            </div>
            {already && (
              <Note icon="pass">{t(`คุณเข้าร่วมงานนี้แล้ว (${already.passNo}) — ได้ ${pass} ใบเดิม`, `You've already joined (${already.passNo}) — same ${pass}`)}</Note>
            )}
            <Nav onNext={next} next={t('เริ่มเลย', 'Let’s go')} />
          </Step>
        )}

        {step === 2 && (
          <Step>
            <CapTag />
            <Title>{t('เข้าสู่ระบบด้วย CAPTURES ID', 'Sign in with CAPTURES ID')}</Title>
            <label style={sx('display: flex; flex-direction: column; gap: 6px')}>
              <span style={sx('font-size: 15px; color: var(--fg-2)')}>{t('เบอร์มือถือ')}</span>
              <input type="tel" inputMode="tel" autoComplete="tel" value={phone} placeholder="08x-xxx-xxxx" onChange={(e) => setPhone(e.target.value)} readOnly={demo.signedIn} style={sx(`${FIELD}; ${MONO}`)} />
            </label>
            {demo.signedIn ? (
              <Note icon="check">{t('เข้าสู่ระบบแล้ว — ไม่ต้องใส่รหัสอีก', 'Already signed in — no code needed')}</Note>
            ) : (
              <>
                <div style={sx('display: flex; flex-direction: column; gap: 6px')}>
                  <div style={sx('display: flex; justify-content: space-between; align-items: center; gap: 8px')}>
                    <span style={sx('font-size: 15px; color: var(--fg-2)')}>{t('รหัส 6 หลักจาก SMS')}</span>
                    <button type="button" onClick={sendCode} disabled={!phoneOk || (!!devCode && wait > 0)} style={sx('min-height: 36px; padding: 0 12px; border-radius: 999px; border: 1px solid var(--line); background: var(--surface); color: var(--fg); font-size: 13px; font-weight: 500; cursor: pointer')}>{!devCode ? t('ส่งรหัส') : wait > 0 ? t(`ส่งใหม่ได้ใน ${mmss(wait)}`, `Resend in ${mmss(wait)}`) : t('ส่งรหัสอีกครั้ง', 'Send again')}</button>
                  </div>
                  <OtpField value={code} onChange={(v) => { setCode(v); if (wrong === 'code') setWrong(''); }} label={t('รหัส 6 หลักจาก SMS')} />
                </div>
                {devCode && <Note icon="chat">{t(`รหัสทดสอบ: ${devCode} (ยังไม่ส่ง SMS จริง)`, `Test code: ${devCode} (no real SMS yet)`)}</Note>}
                <CodeProblem error={wrong} />
              </>
            )}
            <Note>{t('เบอร์เดียว ใช้ได้ทุกงานที่ใช้ CAPTURES ID · ยังไม่มีบัญชี? ระบบสร้างให้ในขั้นถัดไป')}</Note>
            <Nav onBack={back} onNext={afterSignIn} next={t('ถัดไป', 'Next')} disabled={!phoneOk || (!demo.signedIn && code.length < 6)} />
          </Step>
        )}

        {step === 3 && mode === 'welcome' && (
          <Step>
            <CapTag />
            <Title>{t(`ยินดีต้อนรับกลับ ${demo.member.nickname}`, `Welcome back, ${demo.member.nickname}`)}</Title>
            <Sub>{demo.joined['kinetic-night-run'] ? t('ข้อมูลจาก CAPTURES ID ของคุณ (เคยใช้ที่ Kinetic Night Run) — ไม่ต้องกรอกซ้ำ') : t('ข้อมูลจาก CAPTURES ID ของคุณ — ไม่ต้องกรอกซ้ำ', 'From your CAPTURES ID — no need to type it again')}</Sub>
            <section style={sx('background: var(--surface); border-radius: 24px; padding: 12px 16px; display: flex; flex-direction: column')}>
              <Row first k={t('ชื่อเล่น')} v={demo.member.nickname} />
              <Row k={t('เบอร์มือถือ')} v={maskPhone(demo.member.phone)} />
              <Row k={t('อีเมล')} v={demo.member.email || '—'} />
              <Row k={t('ปีเกิด')} v={demo.member.birthYear || '—'} />
              <Link href="/id/me" style={sx('font-size: 14px; color: var(--fg-2); min-height: 44px; display: inline-flex; align-items: center; gap: 4px')}>{t('แก้ไขใน CAPTURES ID ของฉัน')}<Icon name="chev" size={14} /></Link>
            </section>
            <ProfileAsk need={need} draft={draft} onChange={setDraft} brand={brand} />
            <Note icon="lock">{t(`${brand} จะได้รับเฉพาะ ${gets.th} และเมื่อคุณกดยินยอมแชร์ในขั้นสุดท้ายเท่านั้น`, `${brand} receives only your ${gets.en}, and only if you agree to share in the last step`)}</Note>
            <Nav onBack={back} onNext={confirmProfile} next={t('ใช่ ข้อมูลถูกต้อง')} disabled={!draftOk(need, draft)} />
          </Step>
        )}

        {step === 3 && mode === 'create' && (
          <Step>
            <CapTag />
            <Title>{t('สร้าง CAPTURES ID ของคุณ', 'Create your CAPTURES ID')}</Title>
            <Sub>{t('ยังไม่มี CAPTURES ID สำหรับเบอร์นี้ — กรอกครั้งเดียว ใช้ได้ทุกงาน', 'No CAPTURES ID for this number yet — fill this in once and use it at every event')}</Sub>
            <label style={sx('display: flex; flex-direction: column; gap: 6px')}>
              <span style={sx('font-size: 15px; color: var(--fg-2)')}>{t('ชื่อเล่น')}</span>
              <input value={nick} onChange={(e) => setNick(e.target.value)} autoComplete="nickname" style={sx(FIELD)} />
            </label>
            <label style={sx('display: flex; flex-direction: column; gap: 6px')}>
              <span style={sx('font-size: 15px; color: var(--fg-2)')}>{ask.includes('email') ? t('อีเมล', 'Email') : t('อีเมล (ไม่บังคับ)', 'Email (optional)')}</span>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" style={sx(FIELD)} />
            </label>
            <div style={sx('display: flex; gap: 10px')}>
              <label style={sx('flex: 1; display: flex; flex-direction: column; gap: 6px; min-width: 0')}>
                <span style={sx('font-size: 15px; color: var(--fg-2)')}>{ask.includes('birthYear') ? t('ปีเกิด', 'Birth year') : t('ปีเกิด (ไม่บังคับ)', 'Birth year (optional)')}</span>
                <input inputMode="numeric" maxLength={4} value={birth} onChange={(e) => setBirth(e.target.value.replace(/\D/g, ''))} placeholder="2541" style={sx(`${FIELD}; ${MONO}`)} />
              </label>
            </div>
            <div role="radiogroup" aria-label={t('เพศ (ไม่บังคับ)', 'Gender (optional)')} style={sx('display: flex; flex-direction: column; gap: 6px')}>
              <span style={sx('font-size: 15px; color: var(--fg-2)')}>{t('เพศ (ไม่บังคับ)', 'Gender (optional)')}</span>
              <div style={sx('display: flex; flex-wrap: wrap; gap: 8px')}>
                {GENDERS.map((g) => <Pill key={g} role="radio" on={gender === g} onClick={() => setGender(g)}>{lang === 'en' ? GENDER_EN[g] : g}</Pill>)}
              </div>
            </div>
            <ConsentRow required checked={policy} onChange={setPolicy}
              text={t('ยอมรับนโยบาย CAPTURES ID', 'I accept the CAPTURES ID policy')}
              sub={t('ครั้งเดียว ใช้กับทุกงาน · แต่ละงานขอความยินยอมของตัวเองแยกกัน · v1.0', 'Once, for every event · each event asks for its own consent separately · v1.0')} />
            {ask.some((k) => k !== 'gender') && <Note>{t(`งานนี้ขอ ${ask.filter((k) => k !== 'gender').map((k) => (k === 'email' ? 'อีเมล' : 'ปีเกิด')).join(' และ ')} ด้วย`, `This event also asks for your ${ask.filter((k) => k !== 'gender').map((k) => (k === 'email' ? 'email' : 'birth year')).join(' and ')}`)}</Note>}
            <Nav onBack={back} onNext={createAccount} next={t('ถัดไป', 'Next')} disabled={!createOk} />
          </Step>
        )}

        {step > 3 && step < CONSENTS && (() => {
          const q = form[step - 4];
          return (
            <Step key={q.id}>
              <EventTag e={evt} />
              <Question q={q} value={ans[q.id]} onChange={(v) => setAns({ ...ans, [q.id]: v })} />
              <Nav onBack={back} onNext={next} next={t('ถัดไป', 'Next')} disabled={missingAnswers([q], ans).length > 0} />
            </Step>
          );
        })()}

        {step === CONSENTS && (
          <Step>
            <EventTag e={evt} />
            <Title>{t('อีกขั้นเดียว', 'One last step')}</Title>
            <Sub>{t('ความยินยอมของงานนี้ 2 ข้อแยกกัน ข้อที่สองไม่บังคับ')}</Sub>
            <ConsentRow required checked={share} onChange={setShare}
              text={<>{t(`แชร์ข้อมูลของฉันให้ ${brand} สำหรับงานนี้ (`, `Share my details with ${brand} for this event (`)}<Link href={ev('/privacy', slug)} style={{ textDecoration: 'underline' }}>{t(`นโยบายของ ${brand}`, `${brand}'s policy`)}</Link>)</>}
              sub={t(`${gets.th} คำตอบ และผลการเล่นในงานนี้เท่านั้น — ${brand} ไม่เห็นงานอื่นของคุณ${evt.shareVer ? ` · ${evt.shareVer}` : ''}`, `Your ${gets.en}, your answers and results at this event only — ${brand} never sees your other events${evt.shareVer ? ` · ${evt.shareVer}` : ''}`)} />
            <ConsentRow checked={marketing} onChange={setMarketing}
              text={t(`รับข่าวสารและข้อเสนอจาก ${brand}`, `News and offers from ${brand}`)}
              sub={t(`ยกเลิกได้ทุกเมื่อใน CAPTURES ID ของฉัน${evt.mktVer ? ` · ${evt.mktVer}` : ''}`, `Turn off any time in My CAPTURES ID${evt.mktVer ? ` · ${evt.mktVer}` : ''}`)} />
            {!share && <Note icon="warn" color="var(--warn-fg)">{t(`ต้องยินยอมข้อแรกก่อน ถึงจะสร้าง ${pass} ของงานนี้ได้`, `Agree to the first item to create your ${pass} for this event`)}</Note>}
            <Nav onBack={back} onNext={finish} next={t(`สร้าง ${pass}`, `Create my ${pass}`)} disabled={!share} />
          </Step>
        )}
        {err && <p role="alert" style={sx('margin: 12px 0 0; padding: 12px 14px; border-radius: 16px; background: var(--warn-bg, #FBF1E2); color: var(--warn-fg); font-size: 14px; line-height: 1.45')}>{err}</p>}
      </main>
    </Phone>
  );
}
