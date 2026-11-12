'use client';
/** H3 — My CAPTURES ID: common profile, events joined with per-brand consents, privacy. Design: design/project/H3-MyCapturesID.dc.html */
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { Btn, CapturesLogo, Chip, H1, HubTabBar, Icon, Main, NikeLogo, Phone } from '@/components/guest/ui';
import { enDate, idMeta, maskPhone } from '@/data/id-screens';
import { coverBg, eventBySlug } from '@/data/sample';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';
import { MoreLink, Panel } from '../_kit/ui';

function ProfileRow({ k, v, last }: { k: string; v: ReactNode; last?: boolean }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: '9px 0', borderBottom: last ? undefined : '1px solid var(--line)', fontSize: 15 }}>
      <span style={{ color: 'var(--muted)' }}>{k}</span><b style={{ fontWeight: 600, textAlign: 'right', display: 'inline-flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>{v}</b>
    </div>
  );
}

export default function MyCapturesId() {
  const { t, lang } = useLang();
  const { demo, act } = useDemo();
  const router = useRouter();
  const m = demo.member;
  const slugs = Object.keys(demo.joined);

  const signOut = async () => { await act({ type: 'auth.signOut' }); router.push('/id/sign-in'); };

  if (!demo.signedIn) {
    return (
      <Phone>
        <header style={sx('padding: 52px 20px 0; display: flex; flex-direction: column; gap: 14px')}><CapturesLogo size={30} /><h1 style={sx(`${H1}; font-size: 28px`)}>{t('CAPTURES ID ของฉัน')}</h1></header>
        <Main>
          <Panel><span style={{ fontSize: 15, color: 'var(--fg-2)' }}>{t('คุณออกจากระบบแล้ว · เข้าสู่ระบบด้วยเบอร์มือถือเพื่อดูโปรไฟล์และงานของคุณ', 'You are signed out · Sign in with your phone number to see your profile and events')}</span></Panel>
          <Btn href="/id/sign-in">{t('เข้าสู่ระบบ', 'Sign in')}</Btn>
        </Main>
        <HubTabBar active="me" />
      </Phone>
    );
  }

  return (
    <Phone>
      <header style={sx('padding: 52px 20px 0; display: flex; flex-direction: column; gap: 14px')}>
        <div style={sx('display: flex; justify-content: space-between; align-items: center; gap: 12px')}><CapturesLogo size={30} /></div>
        <h1 style={sx(`${H1}; font-size: 28px`)}>{t('CAPTURES ID ของฉัน')}</h1>
      </header>
      <Main pad="14px 20px 16px">
        <Panel>
          <div style={sx('display: flex; justify-content: space-between; align-items: center')}>
            <b style={sx('font-size: 17px; font-weight: 600')}>{t('โปรไฟล์กลาง')}</b>
            <MoreLink href="/id/me/edit" style={{ justifyContent: 'flex-end' }}>{t('แก้ไข')}</MoreLink>
          </div>
          <span style={sx('font-size: 13px; color: var(--muted)')}>{t('ใช้กับทุกงาน · ไม่ต้องกรอกซ้ำ')}</span>
          <ProfileRow k={t('ชื่อเล่น')} v={m.nickname || '—'} />
          <ProfileRow k={t('เบอร์มือถือ')} v={<>{maskPhone(m.phone)} <Chip kind="ok">{t('ยืนยันแล้ว')}</Chip></>} />
          <ProfileRow k={t('อีเมล')} v={m.email || '—'} />
          <ProfileRow k={t('ปีเกิด')} v={m.birthYear || '—'} />
          <ProfileRow k={t('เพศ')} v={t(m.gender)} last />
          <span style={sx('font-size: 13px; color: var(--muted)')}>{t('CAPTURES ID: CAP-7K2M-Q9X4 · เปลี่ยนเบอร์ต้องยืนยันด้วยรหัส SMS').replace('CAP-7K2M-Q9X4', m.memberCode || 'CAP-····-····')}</span>
        </Panel>

        <Panel>
          <b style={sx('font-size: 17px; font-weight: 600')}>{slugs.length === 2 ? t('งานที่ฉันเข้าร่วม · 2') : t(`งานที่ฉันเข้าร่วม · ${slugs.length}`, `Events I've joined · ${slugs.length}`)}</b>
          <span style={sx('font-size: 13px; color: var(--muted)')}>{t('ความยินยอมของแต่ละงาน ดูและเปลี่ยนได้ใน “จัดการ”', 'See or change what each event gets in “Manage”')}</span>
          {slugs.length === 0 && (
            <div style={sx('padding: 12px 0; border-top: 1px solid var(--line); font-size: 14px; color: var(--muted)')}>
              {t('ยังไม่ได้เข้าร่วมงานไหน', 'You have not joined any event yet')} · <Link href="/id">{t('ดูงานทั้งหมด', 'See all events')}</Link>
            </div>
          )}
          {slugs.map((slug) => {
            const e = eventBySlug(slug);
            const meta = idMeta(slug);
            const j = demo.joined[slug];
            const status = e.status === 'ended' ? 'จบแล้ว' : e.status === 'live' ? 'กำลังจัด' : 'เปิดลงทะเบียน';
            const statusEn = e.status === 'ended' ? 'Ended' : e.status === 'live' ? 'Happening now' : 'Registration open';
            const pts = demo.points[slug];
            return (
              <div key={slug} style={sx('display: flex; flex-direction: column; gap: 10px; padding: 12px 0; border-top: 1px solid var(--line)')}>
                <div style={sx('display: flex; align-items: center; gap: 12px')}>
                  <span aria-hidden="true" style={{ width: 72, height: 52, borderRadius: 14, background: coverBg(e), color: '#FFFFFF', display: 'flex', alignItems: 'flex-end', padding: 6, boxSizing: 'border-box', flex: 'none', overflow: 'hidden' }}>
                    {e.look.mark === 'nike' ? <NikeLogo size={18} color="#FFFFFF" /> : <span style={{ fontSize: 11, fontWeight: 700 }}>{meta.tile}</span>}
                  </span>
                  <span style={sx('flex: 1; min-width: 0; display: flex; flex-direction: column')}>
                    <b style={sx('font-weight: 600; font-size: 16px')}>{e.name}</b>
                    <span style={sx('font-size: 13px; color: var(--muted)')}>{t(`เข้าร่วม ${j.joinedAt} · ${status}`, `Joined ${enDate(j.joinedAt)} · ${statusEn}`)}</span>
                    {pts !== undefined && <span style={sx('font-size: 13px; font-weight: 600; display: inline-flex; align-items: center; gap: 4px')}><Icon name="star" size={13} />{t(`${pts} แต้ม`, `${pts} points`)}</span>}
                  </span>
                  <MoreLink href={meta.manageHref}>{t('จัดการ')}</MoreLink>
                </div>
              </div>
            );
          })}
        </Panel>

        <Panel title={t('ความเป็นส่วนตัว')} gap={8}>
          <ProfileRow k={t('นโยบาย CAPTURES ID')} v={t('v1.0 · ยอมรับ 17 ต.ค. 2569')} />
          <div style={sx('display: flex; gap: 8px; padding-top: 4px')}>
            <Link href="/id/me/delete" style={sx('flex: 1; height: 48px; border-radius: 999px; border: 1px solid var(--line); display: flex; align-items: center; justify-content: center; color: var(--fg); text-decoration: none; font-size: 14px; font-weight: 500')}>{t('ลบ CAPTURES ID')}</Link>
          </div>
          <span style={sx('font-size: 13px; color: var(--muted)')}>{t('ลบ CAPTURES ID = ออกจากทุกงานและลบข้อมูลกลาง · ข้อมูลของแต่ละงานลบตามวันที่งานกำหนด')}</span>
        </Panel>

        <button type="button" onClick={signOut} style={sx('min-height: 44px; display: flex; align-items: center; justify-content: center; color: var(--fg-2); font-size: 15px; background: transparent; border: 0; cursor: pointer; text-decoration: underline')}>{t('ออกจากระบบ')}</button>
      </Main>
      <HubTabBar active="me" />
    </Phone>
  );
}
