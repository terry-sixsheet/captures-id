'use client';
/** P9 — Guest edge states: duplicate registration, expired link, offline, pre-registered. Design: design/project/P9-States.dc.html */
import Link from 'next/link';
import { useState, type CSSProperties, type ReactNode } from 'react';
import { Chip, FIELD, Hl, Icon, LangSwitch, QR, ev } from '@/components/guest/ui';
import { maskPhone } from '@/data/event-screens';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';
import { useSlug } from '../pass/_kit';

const BTN = 'min-height: 56px; padding: 0 24px; border-radius: 999px; font-size: 17px; font-weight: 500; display: flex; align-items: center; justify-content: center; gap: 8px; text-decoration: none; text-align: center; cursor: pointer; width: 100%';
const PRIMARY = `${BTN}; background: var(--cta-bg); color: var(--cta-fg); border: 1px solid var(--cta-bg)`;
const SECONDARY = `${BTN}; background: transparent; color: var(--fg); border: 1px solid var(--line)`;

/** One state = a caption + a phone-shaped panel. */
function Panel({ caption, children, pad = '72px 24px 28px' }: { caption: string; children: ReactNode; pad?: string }) {
  return (
    <section style={sx('display: flex; flex-direction: column; gap: 10px; min-width: 0')}>
      <h2 style={sx('margin: 0; font-family: var(--font-body); font-size: 14px; color: var(--fg-2); font-weight: 600; letter-spacing: 0')}>{caption}</h2>
      <div style={sx(`flex: 1; min-height: 640px; background: var(--bg); color: var(--fg); border: 1px solid var(--line); border-radius: 24px; padding: ${pad}; display: flex; flex-direction: column; gap: 18px; overflow: hidden`)}>
        {children}
      </div>
    </section>
  );
}

const Badge = ({ icon, bg, fg }: { icon: string; bg: string; fg: string }) => (
  <span style={{ width: 56, height: 56, borderRadius: 16, background: bg, color: fg, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}><Icon name={icon} size={28} /></span>
);
const Title = ({ children }: { children: ReactNode }) => <h3 style={sx('margin: 0; font-weight: 500; font-size: 26px; line-height: 1.2')}>{children}</h3>;
const Body = ({ children }: { children: ReactNode }) => <p style={sx('margin: 0; font-size: 15px; color: var(--fg-2)')}>{children}</p>;
const Bottom = ({ children }: { children: ReactNode }) => <div style={sx('margin-top: auto; display: flex; flex-direction: column; gap: 10px')}>{children}</div>;
const Small = ({ children }: { children: ReactNode }) => <span style={sx('font-size: 13px; color: var(--faint); text-align: center')}>{children}</span>;
const box: CSSProperties = { background: 'var(--surface)', borderRadius: 20 };

export default function States() {
  const { t } = useLang();
  const slug = useSlug();
  const { demo } = useDemo();
  const passNo = demo.joined[slug]?.passNo ?? '#NMV-03842';
  const [phone, setPhone] = useState(demo.member.phone);
  const [sync, setSync] = useState<'idle' | 'trying' | 'still'>('idle');

  const retry = () => { setSync('trying'); window.setTimeout(() => setSync('still'), 900); };

  return (
    <div style={sx('min-height: 100dvh; background: var(--bg); color: var(--fg); padding: 32px clamp(16px, 3vw, 40px) 40px; display: flex; flex-direction: column; gap: 20px')}>
      <header style={sx('display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap')}>
        <div style={sx('display: flex; flex-direction: column; gap: 4px')}>
          <h1 style={sx('margin: 0; font-size: 28px; font-weight: 500')}>{t('กรณีพิเศษฝั่งผู้ร่วมงาน')}</h1>
          <span style={sx('font-size: 14px; color: var(--fg-2)')}>{t('ทุกกรณียังใช้ Move Pass ได้ และบอกขั้นตอนถัดไปเสมอ')}</span>
        </div>
        <LangSwitch inline />
      </header>
      <div style={sx('display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); gap: 24px 40px; align-items: stretch')}>
        <Panel caption={t('ลงทะเบียนซ้ำ · ส่ง Move Pass เดิมซ้ำ')}>
          <Badge icon="info" bg="var(--warn-bg)" fg="var(--warn-fg)" />
          <Title>{t('เบอร์นี้มี Move Pass แล้ว')}</Title>
          <Body>{t('เราเพิ่งส่ง Move Pass เดิมไปที่', 'We just resent your Move Pass to')} <b style={sx('font-variant-numeric: tabular-nums; color: var(--fg)')}>{maskPhone(demo.member.phone)}</b> {t('ทาง SMS อีกครั้ง ไม่มีการสร้างบัตรใบที่สอง ทุกอย่างที่เล่นไว้ยังอยู่')}</Body>
          <div style={{ ...box, padding: 14, fontSize: 13, color: 'var(--muted)' }}>{t('สร้างเมื่อ 24 ต.ค. · 14:02 · Move Pass')} <span style={sx('font-variant-numeric: tabular-nums; color: var(--fg)')}>{passNo}</span></div>
          <Bottom>
            <Link href={ev('/pass', slug)} style={sx(PRIMARY)}>{t('เปิด Move Pass ของฉัน')}</Link>
            <Link href={ev('/register', slug)} style={sx(SECONDARY)}>{t('ไม่ใช่คุณ? ใช้เบอร์อื่น')}</Link>
          </Bottom>
        </Panel>

        <Panel caption={t('ลิงก์หมดอายุ · ออกลิงก์ใหม่แล้ว')}>
          <Badge icon="x" bg="var(--bad-bg)" fg="var(--bad-fg)" />
          <Title>{t('ลิงก์นี้หมดอายุแล้ว')}</Title>
          <Body>{t('มีการออก Move Pass ลิงก์ใหม่ให้คุณแล้ว (ขอส่งซ้ำเมื่อ 15:20) ข้อมูลทั้งหมดยังอยู่ครบ — เปลี่ยนแค่ลิงก์')}</Body>
          <label style={sx('display: flex; flex-direction: column; gap: 6px')}>
            <span style={sx('font-size: 13px; color: var(--muted)')}>{t('เบอร์มือถือที่ใช้ลงทะเบียน')}</span>
            <input type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} style={sx(FIELD)} />
          </label>
          <Bottom>
            <Link href={ev('/help', slug)} style={sx(PRIMARY)}>{t('ส่งลิงก์ใหม่ทาง SMS')}</Link>
            <Small>{t('หรือให้เจ้าหน้าที่ที่ Register Booth ช่วยออกบัตรใหม่')}</Small>
          </Bottom>
        </Panel>

        <Panel caption={t('ออฟไลน์ · บัตรบันทึกในเครื่อง')} pad="0">
          <div role="status" style={sx('margin-top: 56px; background: var(--warn-bg); color: var(--warn-fg); padding: 10px 24px; display: flex; align-items: center; gap: 10px; font-size: 13px; font-weight: 600')}>
            <span style={sx('width: 8px; height: 8px; border-radius: 50%; background: var(--warn-fg); flex: none')} />{t('คุณออฟไลน์อยู่ · ซิงก์ล่าสุด 14:20 · Move Pass ยังใช้ได้')}
          </div>
          <div style={sx('padding: 0 24px 28px; display: flex; flex-direction: column; gap: 14px; flex: 1')}>
            <div style={{ ...box, background: 'var(--pass-bg)', color: 'var(--pass-fg)', padding: 14, display: 'flex', alignItems: 'center', gap: 14 }}>
              <QR size={84} pad={3} label={t('QR Move Pass ที่บันทึกไว้ (ตัวอย่าง)')} />
              <span style={sx('display: flex; flex-direction: column; min-width: 0')}>
                <span style={sx('font-size: 13px; color: var(--pass-muted); font-weight: 600')}>{t('Nike Move Pass · บันทึกในเครื่อง')}</span>
                <span style={sx('font-variant-numeric: tabular-nums; font-size: 16px; font-weight: 600')}>{passNo}</span>
                <span style={sx('font-size: 13px; color: var(--pass-muted)')}>{t('ทุกบูธยังสแกนได้ตามปกติ')}</span>
              </span>
            </div>
            <span style={sx('font-size: 14px; color: var(--muted); font-weight: 500')}>{t('Quest · ข้อมูลเมื่อ 14:20')}</span>
            <div style={{ ...box, padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={sx('width: 36px; height: 36px; border-radius: 10px; background: var(--prog); color: var(--on-prog); display: inline-flex; align-items: center; justify-content: center; flex: none')}><Icon name="check" size={16} /></span>
              <span style={sx('flex: 1; font-size: 14px; font-weight: 600')}>04 Capture your move</span>
            </div>
            <div style={{ ...box, padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <span style={sx('width: 36px; height: 36px; border-radius: 999px; border: 1px dashed var(--faint); display: inline-flex; flex: none')} />
              <span style={sx('flex: 1; font-size: 14px; font-weight: 600')}>{t('รูป AI และวิดีโอ', 'AI image and video')}</span>
              <Chip kind="warn">{t('รอซิงก์')}</Chip>
            </div>
            <p style={sx('margin: 0; font-size: 13px; color: var(--muted)')}>{t('รูป AI ทำเสร็จที่บูธแล้ว จะขึ้นในแท็บ Captures booth เมื่อกลับมาออนไลน์')}</p>
            <Bottom>
              <button type="button" onClick={retry} disabled={sync === 'trying'} style={sx(SECONDARY)}>
                <Icon name="refresh" size={18} />{sync === 'trying' ? t('กำลังเชื่อมต่อ…', 'Connecting…') : t('ลองอีกครั้ง')}
              </button>
              {sync === 'still' && <Small>{t('ยังออฟไลน์อยู่ — Move Pass ยังใช้ได้ตามปกติ', 'Still offline — your Move Pass still works')}</Small>}
            </Bottom>
          </div>
        </Panel>

        <Panel caption={t('ลงทะเบียนล่วงหน้า · งานยังไม่เริ่ม')}>
          <span style={sx('font-size: 14px; color: var(--muted); font-weight: 500')}>Nike — Unlock your move</span>
          <Title>{t('สร้าง Move Pass สำเร็จ')}<br />{t('งานเริ่ม', 'Starts')} <Hl>{t('ส. 24 ต.ค. 11:00 น.', 'Sat 24 Oct, 11:00')}</Hl></Title>
          <Body>{t('Move Pass ของคุณพร้อมแล้ว บูธทั้งหมดจะเปิดเมื่อเริ่มงาน — ตอนนี้ยังไม่ต้องทำอะไร')}</Body>
          <div style={sx('display: flex; gap: 8px')}>
            {[['2', t('วัน')], ['16', t('ชั่วโมง')], ['18', t('นาที')]].map(([n, u]) => (
              <div key={u} style={{ ...box, flex: 1, padding: 12, display: 'flex', flexDirection: 'column' }}>
                <span style={sx('font-size: 24px; font-weight: 600; line-height: 1.1; font-variant-numeric: tabular-nums')}>{n}</span>
                <span style={sx('font-size: 13px; color: var(--muted); font-weight: 600')}>{u}</span>
              </div>
            ))}
          </div>
          <div style={sx('border: 1px dashed var(--line-2); border-radius: 20px; padding: 18px; display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; color: var(--faint)')}>
            <Icon name="bolt" size={24} />
            <span style={sx('font-size: 13px; color: var(--muted)')}>{t('6 สเตจ · 7 บูธ รอคุณอยู่', '6 stages · 7 booths waiting for you')}</span>
          </div>
          <Bottom>
            <Link href={ev('/pass', slug)} style={sx(SECONDARY)}>{t('บันทึก Move Pass')}</Link>
            <Small>{t('เพิ่มลงปฏิทิน · ลานกิจกรรมสยามสแควร์ · 11:00–21:00 น.')}</Small>
          </Bottom>
        </Panel>
      </div>
    </div>
  );
}
