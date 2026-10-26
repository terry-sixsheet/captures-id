'use client';
/** J7 — 08 Profile: registration details (read-only) + one result card per stage that is on (J1) + points & coupons. Design: design/project/J7-ProfileSetup.dc.html */
import { useEffect, useState } from 'react';
import { sx } from '@/lib/sx';
import { useDemo } from '@/lib/demo';
import { AdminShell, Btn, Chip, Icon, LINE, MUTED, MUTED2, PhonePreview, Section, Setting, SoftCard, Stats, TitleBlock } from '@/components/admin/ui';
import { useAe } from '@/data/admin-journey';
import { useSlug } from '@/app/admin/events/_kit';
import type { Reports } from '@/server/admin';

const REG_FIELDS = [['Nickname', 'From CAPTURES ID'], ['Pass number', 'Made by the system'], ['Phone', 'Masked'], ['Distance + how often', 'Single choice × 2'], ['Runner group · zone', 'From distance'], ['Interests', 'Multiple choice']];
const QUEST_RESULTS: [string, string, string][] = [['03', '03 Play', 'Move Type % + booth score + quiz answers'], ['04', '04 Capture', 'Photo count + download'], ['05', '05 AI', 'AI image + video'], ['06', '06 Live Gallery', 'Sent / on screen'], ['07', '07 Game', 'Best result per game']];
const n = (x: number) => x.toLocaleString('en-US');

export default function ProfileSetup() {
  const a = useAe();
  const slug = useSlug();
  const { demo } = useDemo();
  const off = demo.journey[slug]?.stagesOff ?? [];
  const [r, setR] = useState<Reports | null>(null);
  useEffect(() => { fetch(`/api/admin/reports?event=${slug}`).then((x) => x.json()).then((x) => { if (x.ok) setR(x); }).catch(() => {}); }, [slug]);
  const pointsOn = (demo.pointRules[slug] ?? []).length > 0;

  return (
    <AdminShell crumbs={[['Journey', a('/journey')], 'Profile']} current="Journey" stage="08" right={<Btn href={`/e/${slug}/profile`} icon="eye">Preview as guest</Btn>}
      aside={<>
        <PhonePreview label="Guest preview (P7)" href={`/e/${slug}/profile`}>
          <b style={sx('font-size: 20px; font-weight: 500')}>โปรไฟล์ของฉัน</b>
          <SoftCard>
            <span style={sx('display: flex; justify-content: space-between; font-size: 12px')}><b style={{ fontWeight: 600 }}>ข้อมูลจากการลงทะเบียน</b><span style={{ color: '#5A5654' }}>แก้ไขไม่ได้</span></span>
            <span style={sx('font-size: 10px; color: #5A5654; line-height: 15px')}>Best · #NMV-03842 · 081-•••-4821<br />Half 21K · 3–4 ครั้ง/สัปดาห์ · โซน B</span>
          </SoftCard>
          <SoftCard>
            <b style={sx('font-size: 12px; font-weight: 600')}>ผลจากแต่ละ Quest</b>
            {QUEST_RESULTS.filter(([c]) => !off.includes(c)).map(([c, t]) => <span key={c} style={sx('display: flex; justify-content: space-between; font-size: 10px; color: #5A5654')}><span>{t}</span><b style={{ color: '#231F20' }}>…</b></span>)}
          </SoftCard>
          {pointsOn && <div style={sx('background: #111111; color: #FFFFFF; border-radius: 14px; padding: 10px; display: flex; justify-content: space-between; font-size: 11px')}><span>แต้มและคูปอง</span><b>→</b></div>}
        </PhonePreview>
        <Stats title="Profile so far" sub={r ? `${n(r.registered)} registered` : '…'} rows={r ? [['Stage done (profile opened)', n(r.perStage['08'])], ['Marketing consent', `${r.marketingPct}%`, r.marketingPct], ['Top interest', r.topInterest ? `${r.topInterest.name} · ${r.topInterest.pct}%` : '—']] : [['Stage done', '…']]} />
      </>}>
      <TitleBlock title="08 Profile — details + results per quest"
        sub="One page that is both the Profile tab and stage 08: what the guest registered (read-only), one result card for each stage that is on, and points & coupons when they are on. Always on — it is the guest’s own tab." />
      <Section title="Registration details (read-only)" sub="From 02 Register. Guests can’t edit them here; common fields change in My CAPTURES ID (H3)." num={1}>
        {REG_FIELDS.map(([f, t]) => (
          <div key={f} style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 10, alignItems: 'center', padding: '8px 0', borderTop: `1px solid ${LINE}` }}>
            <b style={sx('font-size: 14px; font-weight: 600; display: flex; align-items: center; gap: 6px')}><span style={{ color: MUTED2, display: 'inline-flex' }}><Icon name="lock" size={13} /></span>{f}</b>
            <span style={{ fontSize: 13, color: MUTED }}>{t}</span>
          </div>
        ))}
      </Section>
      <Section title="Results per quest" sub="A card shows only when that stage is on in Journey (J1). Before the guest plays it, the card says what to do." num={2}>
        {QUEST_RESULTS.map(([c, t, sub]) => {
          const on = !off.includes(c);
          return (
            <div key={c} style={{ padding: '10px 0', borderTop: `1px solid ${LINE}`, display: 'flex', alignItems: 'center', gap: 12, opacity: on ? 1 : 0.45 }}>
              <span style={sx('flex: 1; display: flex; flex-direction: column; gap: 2px; min-width: 0')}><b style={{ fontSize: 14, fontWeight: 600 }}>{t}</b><span style={{ fontSize: 12, color: MUTED }}>{sub}</span></span>
              <Chip kind={on ? 'ok' : 'muted'}>{on ? 'On' : 'Off in J1'}</Chip>
            </div>
          );
        })}
        <Btn href={a('/journey')}>Turn stages on or off (J1)</Btn>
      </Section>
      <Section title="Points & coupons" num={3}>
        <Setting label={pointsOn ? 'Points are on' : 'Points are off'} sub={pointsOn ? 'The Profile tab links to the points page (C1): balance, coupons to redeem, codes' : 'Add earn rules in W1 to turn points on for this event'}><Btn href={a('/points')}>Point rules (W1)</Btn></Setting>
        <Setting label="Counts as done" sub="When the guest opens the Profile page"><Chip kind="ink">Profile opened</Chip></Setting>
      </Section>
    </AdminShell>
  );
}
