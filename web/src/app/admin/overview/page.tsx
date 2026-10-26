'use client';
/** Main — admin cover: one Move Pass, eight stages (stage → guest and admin screens, sitemap, rules). Design: design/project/Main.dc.html */
import { DocPage } from '@/components/admin/ui';
import { sx } from '@/lib/sx';
import { Box, DocHead, H2, JOURNEY_MAP, Lines, LinkChip } from './doc-kit';

const CAPS = 'font-size: 12px; font-weight: 600; color: #5A5654';

export default function MainCover() {
  return (
    <DocPage>
      <DocHead eyebrow="CAPTURES ID · back office · cover" title="One Move Pass, eight stages."
        sub="The admin side mirrors the customer journey: every stage a guest walks has a setup screen here, a staff screen where needed, and shows up in results. No rewards or prize draws — stages give play data and, when the event turns them on, points per event that guests spend on coupon codes (W1–W3). Sample event: Nike Move Bangkok, Sat 24 Oct 2026, Siam Square." />
      <H2 sub="guest screen ↔ admin setup · click any code">The journey, stage by stage</H2>
      <div style={{ overflowX: 'auto', margin: '0 -8px', padding: '0 8px' }}>
        <div style={sx('display: grid; grid-template-columns: repeat(8, minmax(150px, 1fr)); gap: 10px; min-width: 1240px')}>
          {JOURNEY_MAP.map(([code, stage, guest, admin, done]) => (
            <div key={code} style={sx('background: #FFFFFF; border-radius: 20px; overflow: hidden; display: flex; flex-direction: column; min-width: 0')}>
              <div style={sx('background: #231F20; color: #FFFFFF; padding: 12px 14px; display: flex; flex-direction: column; gap: 2px')}>
                <span style={{ fontSize: 12, color: '#DEFF4C', fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{code}</span><b style={{ fontSize: 17, fontWeight: 600 }}>{stage}</b>
              </div>
              <div style={sx('padding: 12px 14px; display: flex; flex-direction: column; gap: 8px; flex: 1')}>
                <span style={sx(CAPS)}>Guest sees</span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>{guest.map(([s, c, l]) => <LinkChip key={c} stem={s} code={c} label={l} />)}</div>
                <span style={sx(CAPS)}>Admin sets up</span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>{admin.map(([s, c, l]) => <LinkChip key={c} stem={s} code={c} label={l} dark />)}</div>
                <span style={sx('margin-top: auto; padding-top: 8px; border-top: 1px solid #E4E1DA; font-size: 12px; color: #5A5654')}>Done when<br /><b style={{ color: '#231F20' }}>{done}</b></span>
              </div>
            </div>
          ))}
        </div>
      </div>
      <H2>Where things live</H2>
      <div style={sx('display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 14px')}>
        <Box title="Organization rail"><Lines items={['Events — all events, create (E1, E2)', 'Booths — device registry (B1)', 'Members — CAPTURES ID profiles, CAPTURES staff only (A1)', 'Settings — team, consent, integrations (S1–S3)']} /></Box>
        <Box title="Event workspace (sidebar)">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {([['E3-EventOverview', 'E3', 'Overview'], ['R1-FormBuilder', 'R1', 'Registration'], ['J1-Journey', 'J1', 'Journey'], ['B2-BoothAssignment', 'B2', 'Booths & Media'],
              ['W1-PointRules', 'W1', 'Points & coupons'], ['R3-Participants', 'R3', 'Participants'], ['D1-EventDashboard', 'D1', 'Reports'], ['E4-EventSettings', 'E4', 'Event settings']] as const).map(([s, c, l]) => <LinkChip key={c} stem={s} code={c} label={l} />)}
          </div>
          <Lines items={['Journey replaces the old Quests list: the 8 stages, each with its setup.']} />
        </Box>
        <Box title="Staff screens">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {([['B7-PlayBoothStaff', 'B7', 'Play Booth phone'], ['B3-OperatorConsole', 'B3', 'Capture console'], ['B6-LiveGallery', 'B6', 'Live Gallery review']] as const).map(([s, c, l]) => <LinkChip key={c} stem={s} code={c} label={l} dark />)}
          </div>
          <Lines items={['Booth screens guests see: K1 LED, K4 Game. AI runs on the phone (no AI booth).']} />
        </Box>
        <Box title="Archived 22 Oct (not in the design any more)" style={{ border: '2px dashed #231F20' }}>
          <Lines items={['Old rewards boards · Quest Studio Q1–Q10 · old design-system boards', 'Guest: old capture flow T1 + K2, Explore T3/T4, P10 old CRM flow, P11 LINE message', 'All kept in archive/2026-10-22-cleanup']} />
        </Box>
      </div>
      <H2>Rules that hold everywhere</H2>
      <div style={sx('display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 14px')}>
        <Box title="One person, one Member ID"><Lines items={['Member ID (CAP-XXXX-XXXX) per person; Event Participation per event.', 'Move Pass QR = signed, event-bound token, no personal data. Duplicate phone resends the same pass.']} /></Box>
        <Box title="Two consent layers"><Lines items={['CAPTURES ID privacy v1.0 (platform, once) · per event: share with Nike v3.0 (required) · marketing v2.1 (optional, news by SMS / LINE) · Live Gallery display v1.0 (per photo).', 'Versioned, withdrawable from the privacy page; exports check consent and are logged.']} /></Box>
        <Box title="Stages, then points"><Lines items={['A stage is done or not (definitions above). Every stage writes the same Stage Activity record.', 'Points belong to one event and come only from Captures booth photos (once per session ID), Play and Game, on success. They are spent on one-time coupon codes. No prize draws.']} /></Box>
        <Box title="Booths are safe to retry"><Lines items={['Booth and staff-QR callbacks are idempotent on session ID.', 'Failed capture or AI never blocks the guest; retry is free.']} /></Box>
      </div>
    </DocPage>
  );
}
