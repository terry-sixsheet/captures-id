'use client';
/** H7 — Manage / leave an event: what the brand sees, consent switches, leave. Design: design/project/H7-ManageEvent.dc.html */
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { Actions, BackHeader, Btn, Icon, Main, Phone } from '@/components/guest/ui';
import { enDate, idMeta } from '@/data/id-screens';
import { coverBg, eventBySlug } from '@/data/sample';
import { PROFILE_FIELDS, profileAskOf } from '@/data/form';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';
import { Done, EventMark, GrantRow, Panel, Switch, Tick } from '../../../_kit/ui';

function SwitchRow({ title, sub, on, onChange, first }: { title: string; sub: string; on: boolean; onChange: (v: boolean) => void; first?: boolean }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: '12px 0', borderTop: first ? undefined : '1px solid var(--line)' }}>
      <span style={sx('display: flex; flex-direction: column; gap: 2px; min-width: 0')}>
        <b style={sx('font-weight: 600; font-size: 15px')}>{title}</b><span style={sx('font-size: 13px; color: var(--muted)')}>{sub}</span>
      </span>
      <Switch on={on} onChange={onChange} label={title} />
    </div>
  );
}

export default function ManageEvent() {
  const { t, lang } = useLang();
  const { demo, act } = useDemo();
  const router = useRouter();
  const params = useParams<{ slug: string }>();
  const slug = String(params?.slug ?? 'nike-move-bkk');
  const e = eventBySlug(slug);
  const meta = idMeta(slug);
  const j = demo.joined[slug];
  const asks = profileAskOf(demo.journey[slug]); // the standard fields this event asks for
  const [ask, setAsk] = useState(false);
  const [copySent, setCopySent] = useState(false);
  const gallery = (demo.extra.idLiveGallery as Record<string, boolean> | undefined) ?? {};
  const lgOn = gallery[slug] ?? true;

  // Copy-deck strings are written for Nike; swap in this event's brand / pass (both languages contain the same names).
  const nike = slug === 'nike-move-bkk';
  const b = (s: string) => (nike ? s : s.replaceAll('Move Pass', meta.passName).replaceAll('Nike', meta.brand));

  if (!j) {
    return (
      <Phone>
        <BackHeader href="/id/me" eyebrow={t('จัดการงาน')} />
        <Main>
          <Panel title={e.name}><span style={{ fontSize: 15, color: 'var(--fg-2)' }}>{t('คุณไม่ได้อยู่ในงานนี้แล้ว · CAPTURES ID และงานอื่นของคุณยังอยู่ครบ', 'You are no longer in this event · Your CAPTURES ID and other events are still here')}</span></Panel>
          <Btn href="/id/me">{t('CAPTURES ID ของฉัน')}</Btn>
        </Main>
      </Phone>
    );
  }

  const setMarketing = (v: boolean) => act({ type: 'consent.set', slug, kind: 'brand_marketing', on: v });
  const setGallery = (v: boolean) => act({ type: 'consent.set', slug, kind: 'display', on: v });
  const leave = async () => { await act({ type: 'event.leave', slug }); router.push('/id/me'); };
  const joinedLine = nike && j.joinedAt === '24 ต.ค. 2569' && j.passNo === '#NMV-03842'
    ? t('เข้าร่วม 24 ต.ค. 2569 · Move Pass #NMV-03842')
    : t(`เข้าร่วม ${j.joinedAt} · ${meta.passName} ${j.passNo}`, `Joined ${enDate(j.joinedAt)} · ${meta.passName} ${j.passNo}`);
  const passGone = b(t('Move Pass #NMV-03842 ใช้ไม่ได้อีก')).replace('#NMV-03842', j.passNo);

  return (
    <Phone>
      <BackHeader href="/id/me" eyebrow={t('จัดการงาน')} />
      <Main pad="16px 20px 24px">
        <div style={{ background: coverBg(e), color: '#FFFFFF', borderRadius: 24, padding: 16, minHeight: 150, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 8, alignItems: 'flex-start' }}>
          <EventMark e={e} size={24} />
          <b style={sx('font-size: 22px; font-weight: 600')}>{e.name}</b>
          <span style={{ fontSize: 13, color: '#D4D4D4' }}>{joinedLine}</span>
        </div>

        <Panel title={b(t('Nike เห็นอะไร'))} pad="14px 16px 8px" gap={0}>
          <GrantRow label={t('ชื่อเล่น · เบอร์มือถือ')} sub={t('จาก CAPTURES ID')} yes={j.shareWithBrand} />
          {PROFILE_FIELDS.map((f) => {
            const asked = asks.includes(f.key); // only what this event asks for in Registration is passed on
            return <GrantRow key={f.key} label={lang === 'en' ? f.en : f.th} sub={asked ? t('จาก CAPTURES ID') : b(t('Nike ไม่ได้ขอ'))} yes={asked && j.shareWithBrand} />;
          })}
          <GrantRow label={t('คำตอบ · ผลการเล่น · รูป')} sub={t('ของงานนี้เท่านั้น')} yes={j.shareWithBrand} />
        </Panel>

        <Panel pad="4px 16px" gap={0}>
          <SwitchRow first title={b(t('รับข่าวสารจาก Nike'))} on={j.marketing} onChange={setMarketing}
            sub={nike ? t('v2.1 · SMS / LINE · ปิดได้ทุกเมื่อ') : t(`${meta.mktVer} · SMS / อีเมล · ปิดได้ทุกเมื่อ`, `${meta.mktVer} · SMS / email · Turn off any time`)} />
          {meta.liveGallery && (
            <SwitchRow title={t('รูปขึ้นจอ Live Gallery')} on={lgOn} onChange={setGallery}
              sub={lgOn ? t('1 รูป · ถอนแล้วทีมงานเอาออกจากรายการทันที') : t('ไม่มีรูปในรายการ · เปิดอีกครั้งแล้วเลือกรูปใหม่ในแท็บ Captures booth', 'No photo in the list · Turn on again and pick a photo in the Captures booth tab')} />
          )}
        </Panel>

        {ask && (
          <section role="alertdialog" aria-label={t('ออกจากงานนี้?')} style={sx('background: var(--surface); border-radius: 24px; padding: 16px; display: flex; flex-direction: column; gap: 10px; border: 1px solid var(--line)')}>
            <b style={sx('font-size: 17px; font-weight: 600')}>{t('ออกจากงานนี้?')}</b>
            <div style={sx('display: flex; flex-direction: column; gap: 6px; color: var(--fg-2)')}>
              <Tick ok={false}>{passGone}</Tick>
              <Tick ok={false}>{t('ลบคำตอบ ผลการเล่น และรูปของงานนี้')}</Tick>
              <Tick ok={false}>{b(t('Nike ไม่เห็นข้อมูลของคุณอีก'))}</Tick>
              <Tick ok>{t('CAPTURES ID และงานอื่นของคุณยังอยู่ครบ')}</Tick>
            </div>
            <div style={sx('display: flex; gap: 8px; padding-top: 4px')}>
              <button type="button" onClick={() => setAsk(false)} style={sx('flex: 1; height: 48px; border-radius: 999px; border: 1px solid var(--line); background: transparent; color: var(--fg); font-size: 15px; font-weight: 500; cursor: pointer')}>{t('ไม่ออก')}</button>
              <button type="button" onClick={leave} style={sx('flex: 1; height: 48px; border-radius: 999px; border: 0; background: var(--bad-fg); color: #FFFFFF; font-size: 15px; font-weight: 500; cursor: pointer')}>{t('ออกจากงาน')}</button>
            </div>
          </section>
        )}

        <Actions>
          {copySent && <Done>{t('ส่งคำขอแล้ว · สำเนาข้อมูลของงานนี้จะส่งไปที่อีเมลของคุณภายใน 7 วัน', 'Request sent · A copy of this event’s data will be emailed to you within 7 days')}</Done>}
          <button type="button" onClick={() => setCopySent(true)} style={sx('height: 48px; border-radius: 999px; border: 1px solid var(--line); display: flex; align-items: center; justify-content: center; gap: 8px; color: var(--fg); background: transparent; font-size: 15px; font-weight: 500; cursor: pointer')}>
            <Icon name="download" size={18} />{t('ขอสำเนาข้อมูลของงานนี้')}
          </button>
          {!ask && <button type="button" onClick={() => setAsk(true)} style={sx('height: 48px; border-radius: 999px; border: 0; background: transparent; color: var(--bad-fg); font-size: 15px; font-weight: 500; cursor: pointer')}>{t('ออกจากงานนี้')}</button>}
        </Actions>
      </Main>
    </Phone>
  );
}
