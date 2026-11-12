'use client';
/** P3 — Move Pass: the event QR for every booth. Design: design/project/P3-Pass.dc.html */
import Link from 'next/link';
import { useState } from 'react';
import { Btn, Card, EB, Icon, Main, NikeLogo, Phone, QR, TabBar, ev } from '@/components/guest/ui';
import { distanceOf, regOf, stageOn, stagesDone } from '@/data/event-screens';
import { eventBySlug } from '@/data/sample';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';
import { useSlug } from './_kit';

function Badge({ value, label, lime }: { value: string; label: string; lime?: boolean }) {
  return (
    <div style={sx('display: flex; flex-direction: column; align-items: center; gap: 6px; flex: 1; min-width: 0')}>
      <span style={sx(`width: 76px; height: 76px; border-radius: 999px; display: flex; align-items: center; justify-content: center; font-family: var(--font-head); font-size: 22px; font-weight: 500; ${lime ? 'background: var(--lime); color: #111111' : 'background: var(--surface); color: var(--fg); border: 1px solid var(--line)'}`)}>{value}</span>
      <span style={sx('font-size: 14px; color: var(--muted); text-align: center')}>{label}</span>
    </div>
  );
}

export default function MovePass() {
  const { t } = useLang();
  const slug = useSlug();
  const { demo } = useDemo();
  const e = eventBySlug(slug);
  const j = demo.joined[slug];
  const [saved, setSaved] = useState(false);
  const [bright, setBright] = useState(false);
  const d = distanceOf(regOf(demo, slug).distance);
  const done = stagesDone(demo, slug);
  const keys: [string, keyof typeof done][] = [['01', 'attract'], ['02', 'register'], ['03', 'play'], ['04', 'capture'], ['05', 'game'], ['06', 'profile']];
  const left = keys.filter(([c, k]) => stageOn(demo, slug, c) && !done[k]).length;
  const playOn = stageOn(demo, slug, '03');

  return (
    <Phone>
      <header style={sx('padding: 52px 20px 0; display: flex; justify-content: space-between; align-items: center; gap: 12px')}>
        <div style={sx('display: flex; flex-direction: column')}>
          <span style={sx(EB)}>{e.name}</span>
          <span style={sx('font-size: 24px; font-weight: 600; line-height: 1.25')}>
            {j ? (demo.signedIn ? `You’re in, ${demo.member.nickname}.` : 'You’re in.') : 'Move Pass'}
          </span>
        </div>
        <Link href={ev('/help', slug)} aria-label={t('ช่วยเหลือและกู้คืนบัตร')} style={sx('width: 44px; height: 44px; display: inline-flex; align-items: center; justify-content: center; border: 1px solid var(--line); border-radius: 999px; color: var(--fg); flex: none')}>
          <Icon name="help" size={18} />
        </Link>
      </header>
      {j ? (
        <Main pad="12px 20px 16px" gap={14}>
          <section className="nike" style={sx('background: var(--bg); color: var(--fg); border-radius: 28px; padding: 18px; display: flex; flex-direction: column; align-items: center; gap: 10px')}>
            <div style={sx('width: 100%; display: flex; justify-content: space-between; align-items: center')}>
              <span style={sx('display: inline-flex; align-items: center; gap: 8px; font-weight: 600')}><NikeLogo size={36} />Move Pass</span>
              <span style={sx('display: inline-flex; align-items: center; gap: 6px; font-size: 14px')}><span aria-hidden="true" style={sx('width: 8px; height: 8px; border-radius: 999px; background: #CEFF00')} />{t('พร้อมใช้')}</span>
            </div>
            <span style={{ background: '#FFFFFF', borderRadius: 20, padding: bright ? 16 : 10, display: 'flex', boxShadow: bright ? '0 0 0 8px #FFFFFF, 0 0 40px 12px rgba(255,255,255,.55)' : undefined, transition: 'all .2s' }}>
              <QR size={200} label={t('QR Move Pass (ตัวอย่าง)')} />
            </span>
            <span style={sx('font-size: 20px; font-weight: 600; font-variant-numeric: tabular-nums')}>{j.passNo}</span>
            <span style={sx('font-size: 14px; color: var(--muted)')}>{t('ยื่น QR นี้ที่ทุกบูธ')}</span>
            <div style={sx('display: flex; gap: 8px; width: 100%')}>
              <button type="button" onClick={() => setSaved(true)} style={sx('flex: 1; min-height: 44px; background: #CEFF00; color: #111111; border: 0; border-radius: 999px; font-weight: 600; font-size: 14px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 6px')}>
                <Icon name={saved ? 'check' : 'download'} size={15} sw={2.2} />{saved ? t('บันทึกแล้ว', 'Saved') : t('บันทึกบัตร')}
              </button>
              <button type="button" aria-pressed={bright} onClick={() => setBright(!bright)} style={sx('flex: 1; min-height: 44px; background: transparent; color: #FFFFFF; border: 1px solid #444444; border-radius: 999px; font-weight: 500; font-size: 14px; cursor: pointer')}>
                {bright ? t('ความสว่างปกติ', 'Normal brightness') : t('เพิ่มความสว่าง')}
              </button>
            </div>
          </section>
          <div style={sx('display: flex; gap: 8px')}>
            <Badge lime value={d.group} label={t('กลุ่มของคุณ')} />
            <Badge value={d.zone} label={t('โซนปล่อยตัว')} />
            <Badge value={String(left)} label={t('สเตจรอคุณ')} />
          </div>
          <Btn href={ev(playOn ? '/play' : '/captures', slug)} style={{ flex: 'none' }}>{playOn ? t('ถัดไป: Find your move') : t('ถัดไป: Captures booth', 'Next: Captures booth')}<Icon name="arrow" size={18} sw={2.2} /></Btn>
        </Main>
      ) : (
        <Main pad="12px 20px 16px" gap={14}>
          <Card gap={12}>
            <b style={{ fontSize: 18, fontWeight: 600 }}>{t('ยังไม่มี Move Pass ของงานนี้', 'No Move Pass for this event yet')}</b>
            <span style={sx('font-size: 15px; color: var(--fg-2)')}>{t('เข้าร่วมด้วย CAPTURES ID ไม่ถึง 1 นาที แล้วบัตรจะขึ้นที่หน้านี้', 'Join with your CAPTURES ID in under a minute and your pass shows up here')}</span>
            <Btn href={ev('/register', slug)} icon="arrow">Start your move</Btn>
          </Card>
        </Main>
      )}
      <TabBar active="pass" slug={slug} />
    </Phone>
  );
}
