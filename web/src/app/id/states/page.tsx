'use client';
/** H11 — Edge states: CAPTURES ID, points, coupons, booth claim (8 panels). Design: design/project/H11-States.dc.html */
import { useState, type ReactNode } from 'react';
import { Btn, Icon, OtpBoxes, Phone } from '@/components/guest/ui';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';
import { Switch } from '../_kit/ui';

/** 1 column on a phone, 2 on a tablet, 4 on a wide screen (2 rows of 4 like the design). */
const GRID_CSS = '.h11-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:24px 32px}@media (min-width:720px){.h11-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media (min-width:1360px){.h11-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}';
const HELP = '/e/nike-move-bkk/help';
const POINTS = '/e/nike-move-bkk/points';

/** One phone-like panel with its caption above. */
function State({ label, children, flush }: { label: string; children: ReactNode; flush?: ReactNode }) {
  return (
    <div style={sx('display: flex; flex-direction: column; gap: 10px; min-width: 0')}>
      <span style={sx('font-size: 13px; color: var(--fg-2); font-weight: 600')}>{label}</span>
      <div style={sx('flex: 1; min-height: 640px; background: var(--bg); color: var(--fg); border: 1px solid var(--line); display: flex; flex-direction: column; overflow: hidden')}>
        {flush}
        <div style={{ flex: 1, padding: flush ? '18px 24px 28px' : '56px 24px 28px', display: 'flex', flexDirection: 'column', gap: 18 }}>{children}</div>
      </div>
    </div>
  );
}

function Badge({ icon, tone }: { icon: string; tone: 'warn' | 'bad' }) {
  return (
    <span style={{ width: 56, height: 56, background: `var(--${tone}-bg)`, color: `var(--${tone}-fg)`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
      <Icon name={icon} size={28} />
    </span>
  );
}

const H2S = sx('margin: 0; font-weight: 500; font-size: 26px; line-height: 1.2');
const P = sx('margin: 0; font-size: 15px; color: var(--fg-2)');
const BOX = sx('background: var(--surface); border-radius: 24px; padding: 14px 16px; display: flex; flex-direction: column; gap: 10px');
const LIST = sx('background: var(--surface); border-radius: 24px; padding: 12px 16px 6px; display: flex; flex-direction: column; gap: 0px');

function Line({ k, v }: { k: ReactNode; v: ReactNode }) {
  return (
    <div style={sx('display: flex; justify-content: space-between; gap: 12px; padding: 8px 0; border-top: 1px solid var(--line); font-size: 14px')}>
      <span style={{ color: 'var(--muted)' }}>{k}</span><b style={{ fontWeight: 600, textAlign: 'right' }}>{v}</b>
    </div>
  );
}

function Foot({ children }: { children: ReactNode }) {
  return <div style={sx('margin-top: auto; display: flex; flex-direction: column; gap: 10px')}>{children}</div>;
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section style={sx('display: flex; flex-direction: column; gap: 12px')}>
      <h2 style={sx('margin: 0; font-size: 16px; font-weight: 600; font-family: var(--font-body); letter-spacing: 0')}>{title}</h2>
      <div className="h11-grid">{children}</div>
    </section>
  );
}

export default function States() {
  const { t } = useLang();
  const [notify, setNotify] = useState(false);
  return (
    <Phone style={{ maxWidth: 1880 }}>
      <style>{GRID_CSS}</style>
      <div style={sx('padding: 56px 20px 40px; display: flex; flex-direction: column; gap: 28px')}>
        <header style={sx('display: flex; justify-content: space-between; align-items: baseline; gap: 8px 24px; flex-wrap: wrap')}>
          <h1 style={sx('margin: 0; font-size: 28px; font-weight: 500')}>{t('กรณีพิเศษ · CAPTURES ID แต้ม คูปอง และรับรูปจากตู้')}</h1>
          <span style={sx('font-size: 14px; color: var(--fg-2)')}>{t('ทุกกรณีบอกว่าเกิดอะไร ข้อมูลยังอยู่ไหม และทำอะไรต่อ')}</span>
        </header>

        <Group title={t('CAPTURES ID และการเข้าร่วมงาน')}>
          <State label={t('รหัส SMS ผิด')}>
            <Badge icon="warn" tone="warn" />
            <h2 style={H2S}>{t('รหัสไม่ถูกต้อง')}</h2>
            <p style={P}>{t('ลองใหม่ได้อีก 2 ครั้ง · รหัสส่งไปที่ 081-•••-4821')}</p>
            <OtpBoxes code="4812" error />
            <span style={sx('font-size: 14px; color: var(--bad-fg)')}>{t('รหัสไม่ตรงกับที่ส่งไป · ตรวจตัวเลขอีกครั้ง')}</span>
            <Foot>
              <Btn href="/id/sign-in">{t('ลองอีกครั้ง')}</Btn>
              <Btn href="/id/sign-in" kind="secondary">{t('ส่งรหัสใหม่ (0:42)')}</Btn>
            </Foot>
          </State>

          <State label={t('ลองเกินจำนวน · ล็อก 10 นาที')}>
            <Badge icon="lock" tone="bad" />
            <h2 style={H2S}>{t('ลองหลายครั้งเกินไป')}</h2>
            <p style={P}>{t('เพื่อความปลอดภัย เบอร์นี้ขอรหัสได้อีกครั้งใน')} <b style={{ color: 'var(--fg)' }}>{t('10 นาที')}</b> {t('· บัญชีและข้อมูลของคุณยังอยู่ครบ')}</p>
            <section style={BOX}><span style={sx('font-size: 14px; color: var(--fg-2)')}>{t('รีบอยู่ในงาน? ทีมงานที่ Register Booth ช่วยยืนยันตัวตนและเปิด Move Pass ให้ได้')}</span></section>
            <Foot><Btn href={HELP} kind="secondary">{t('ดูวิธีขอความช่วยเหลือ')}</Btn></Foot>
          </State>

          <State label={t('เปลี่ยนเบอร์ · เบอร์มีบัญชีอยู่แล้ว')}>
            <Badge icon="users" tone="warn" />
            <h2 style={H2S}>{t('เบอร์นี้มี CAPTURES ID อยู่แล้ว')}</h2>
            <p style={P}>{t('เปลี่ยนเป็น 089-•••-0142 ไม่ได้ เพราะเบอร์นี้เป็นของอีกบัญชีหนึ่ง · 1 เบอร์ใช้ได้กับ 1 บัญชีเท่านั้น')}</p>
            <section style={BOX}><span style={sx('font-size: 14px; color: var(--fg-2)')}>{t('ถ้าเป็นเบอร์ของคุณเอง: ออกจากระบบ แล้วเข้าด้วยเบอร์นั้น หรือให้ทีมงานช่วยรวมบัญชี (ต้องยืนยันทั้ง 2 เบอร์)')}</span></section>
            <Foot>
              <Btn href="/id/me/edit">{t('ใช้เบอร์อื่น')}</Btn>
              <Btn href={HELP} kind="secondary">{t('ติดต่อทีมงาน')}</Btn>
            </Foot>
          </State>

          <State label={t('งานปิดรับ / ลิงก์ใช้ไม่ได้')} flush={
            <div style={sx('background: #2E3B2A; color: #F2EAD3; padding: 56px 24px 20px; display: flex; flex-direction: column; gap: 6px')}>
              <span style={sx('font-size: 13px; color: #E8D9B5')}>{t('captures.id/e/trailhead-2026')}</span>
              <b style={sx('font-size: 24px; font-weight: 600')}>Trailhead Expo 2026</b>
            </div>
          }>
            <h2 style={sx('margin: 0; font-weight: 500; font-size: 28px; line-height: 1.2')}>{t('งานนี้ปิดรับลงทะเบียนแล้ว')}</h2>
            <p style={P}>{t('ที่นั่งครบ 1,200 คน · ถ้ามีคนยกเลิก เราจะส่ง SMS บอกคุณ (เฉพาะถ้าเปิดรับแจ้งเตือน)')}</p>
            <section style={sx('background: var(--surface); border-radius: 24px; padding: 4px 8px 4px 16px; display: flex; align-items: center; justify-content: space-between; gap: 12px')}>
              <span style={{ fontSize: 15 }}>{t('แจ้งฉันเมื่อมีที่ว่าง')}</span>
              <Switch on={notify} onChange={setNotify} label={t('แจ้งฉันเมื่อมีที่ว่าง')} />
            </section>
            <div style={sx('display: flex; gap: 10px; align-items: flex-start; font-size: 13px; line-height: 1.5; color: var(--muted)')}>
              <Icon name="info" size={18} /><span>{t('ลิงก์ผิดหรืองานส่วนตัวที่ต้องใช้รหัสเชิญ จะขึ้นหน้าคล้ายกันพร้อมบอกเหตุผล')}</span>
            </div>
            <Foot><Btn href="/id" kind="secondary">{t('ดูงานอื่นใน CAPTURES ID')}</Btn></Foot>
          </State>
        </Group>

        <Group title={t('แต้ม คูปอง และรับรูปจากตู้')}>
          <State label={t('แต้มไม่พอ')}>
            <Badge icon="star" tone="warn" />
            <h2 style={H2S}>{t('แต้มยังไม่พอ')}</h2>
            <p style={P}>{t('เสื้อ Nike Run Club ใช้ 150 แต้ม · คุณมี 70 ·', 'The Nike Run Club tee costs 150 points · you have 70 ·')} <b style={{ color: 'var(--fg)' }}>{t('ขาดอีก 80 แต้ม', '80 points to go')}</b></p>
            <section style={LIST}>
              <b style={sx('font-size: 15px; font-weight: 600; padding-bottom: 4px')}>{t('ได้แต้มเพิ่มจาก')}</b>
              <Line k={t('ถ่ายรูปที่ตู้ CAPTURES อีก 1 รอบ')} v="+20" />
              <Line k={t('เล่นเกม (เหลือสิทธิ์ 2 เกม)')} v="+10" />
            </section>
            <Foot><Btn href={POINTS} kind="secondary">{t('ดูคูปองที่แลกได้ตอนนี้')}</Btn></Foot>
          </State>

          <State label={t('คูปองหมดระหว่างแลก')}>
            <Badge icon="x" tone="bad" />
            <h2 style={H2S}>{t('คูปองนี้หมดแล้ว')}</h2>
            <p style={P}>{t('ถุงผ้า Nike Move ถูกแลกครบ 400 ใบระหว่างที่คุณกดยืนยัน ·')} <b style={{ color: 'var(--fg)' }}>{t('แต้มของคุณไม่ถูกหัก')}</b> {t('ยังมี 105 แต้ม')}</p>
            <section style={LIST}>
              <b style={sx('font-size: 15px; font-weight: 600; padding-bottom: 4px')}>{t('ยังแลกได้')}</b>
              <Line k={t('ลด 20% Nike Store สยาม')} v={t('80 แต้ม')} />
              <Line k={t('Gatorade 1 ขวด')} v={t('30 แต้ม')} />
            </section>
            <Foot><Btn href={POINTS}>{t('กลับไปเลือกคูปอง')}</Btn></Foot>
          </State>

          <State label={t('โค้ดใช้แล้ว / หมดอายุ')}>
            <span style={sx('font-size: 14px; color: var(--muted); font-weight: 500')}>{t('คูปองของฉัน')}</span>
            <h2 style={H2S}>{t('โค้ดนี้ใช้แล้ว')}</h2>
            <section style={sx('background: var(--surface); border-radius: 24px; padding: 16px; display: flex; flex-direction: column; align-items: center; gap: 8px; opacity: 0.85')}>
              <span style={sx('font-family: var(--font-head); font-size: 24px; font-weight: 600; letter-spacing: 0.04em; text-decoration: line-through; color: var(--fg-2)')}>NMV-TOTE-3H8D</span>
              <span style={sx('display: inline-flex; align-items: center; gap: 8px; min-height: 32px; padding: 0 14px; border-radius: 999px; background: var(--surface); color: var(--fg-2); border: 1px solid var(--line); font-size: 14px; font-weight: 500; text-align: center')}>
                <span aria-hidden="true" style={sx('width: 8px; height: 8px; border-radius: 999px; background: var(--fg-2); flex: none')} />{t('ใช้แล้ว · 14:49 · Register Booth')}
              </span>
            </section>
            <section style={sx('background: var(--surface); border-radius: 24px; padding: 2px 16px 6px; display: flex; flex-direction: column')}>
              <Line k={t('คูปอง')} v={t('ถุงผ้า Nike Move')} />
              <Line k={t('แลกเมื่อ')} v={t('14:49 · 50 แต้ม')} />
              <Line k={t('ใช้โดย')} v={t('ทีมงาน Fah J.')} />
            </section>
            <div style={sx('display: flex; gap: 10px; align-items: flex-start; font-size: 13px; line-height: 1.5; color: var(--muted)')}>
              <Icon name="info" size={18} /><span>{t('โค้ดหมดอายุจะขึ้นแบบเดียวกัน: “หมดอายุ 30 พ.ย. 2569” · แต้มที่ใช้ไปแล้วคืนไม่ได้')}</span>
            </div>
            <Foot><Btn href={POINTS} kind="secondary">{t('กลับไปแต้มและคูปอง')}</Btn></Foot>
          </State>

          <State label={t('ลิงก์รับรูปหมดอายุ (7 วัน)')}>
            <Badge icon="clock" tone="bad" />
            <h2 style={H2S}>{t('ลิงก์รับรูปหมดอายุแล้ว')}</h2>
            <p style={P}>{t('รูปจากตู้ B-04 (ใส่เบอร์ 081-•••-4821 เมื่อ 24 ต.ค. 14:15) เก็บไว้ให้ 7 วัน และถูกลบแล้วตามกติกา · แต้มที่พักไว้ถูกยกเลิก')}</p>
            <section style={BOX}><span style={sx('font-size: 14px; color: var(--fg-2)')}>{t('ครั้งหน้า: สแกน Move Pass ที่ตู้ หรือกดลิงก์ SMS ภายใน 7 วัน รูปจะเข้า CAPTURES ID ทันที')}</span></section>
            <Foot><Btn href="/id" kind="secondary">{t('ไปที่ CAPTURES ID')}</Btn></Foot>
          </State>
        </Group>
      </div>
    </Phone>
  );
}
