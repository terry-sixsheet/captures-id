'use client';
/** Main — admin cover: one CAPTURES ID, the MVP journey (stage → guest and admin screens, where things live, rules). Updated 21 Nov 2026. Design: design/project/Main.dc.html */
import { DocPage } from '@/components/admin/ui';
import { sx } from '@/lib/sx';
import { Box, DocHead, H2, JOURNEY_MAP, Lines, LinkChip } from './doc-kit';

const CAPS = 'font-size: 12px; font-weight: 600; color: #5A5654';

export default function MainCover() {
  return (
    <DocPage>
      <DocHead eyebrow="CAPTURES ID · back office · cover" title="One CAPTURES ID, one journey."
        sub="The admin side mirrors the guest journey: every step a guest takes has a setup page here and shows up in results. Points and coupons stay inside one event. This is the MVP; phase 2 waits under Coming soon." />
      <H2 sub="guest screen ↔ admin setup · click any code">The journey, stage by stage</H2>
      <div style={{ overflowX: 'auto', margin: '0 -8px', padding: '0 8px' }}>
        <div style={sx('display: grid; grid-template-columns: repeat(6, minmax(150px, 1fr)); gap: 10px; min-width: 960px')}>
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
        <Box title="Organization rail"><Lines items={['Event hub — every event: create, edit, delete (E1, E2)', 'Users — guests (A1) and the team (A3), CAPTURES staff only']} /></Box>
        <Box title="Event workspace (sidebar)">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {([['E3-EventOverview', 'E3', 'Overview'], ['E4-EventSettings', 'E4', 'Set up'], ['W3-Redemptions', 'W3', 'Event day'], ['R3-Participants', 'R3', 'Results']] as const).map(([s, c, l]) => <LinkChip key={c} stem={s} code={c} label={l} />)}
          </div>
          <Lines items={['By what you are doing: Set up (settings & theme, landing, registration, Capture setup, Play missions, points & coupons, promotions, guest actions), Event day (coupon check), Results (profiles, reports, media, export). Phase 2 waits under Coming soon.']} />
        </Box>
        <Box title="On the event day">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {([['W3-Redemptions', 'W3', 'Coupon check'], ['J3p-PrintQr', 'J3p', 'Mission QR prints']] as const).map(([s, c, l]) => <LinkChip key={c} stem={s} code={c} label={l} dark />)}
          </div>
          <Lines items={['The Captures Booth (the booth company’s cloud) keeps our session ID from the guest’s QR; we pull the photos by it. Mock until their API spec is agreed.']} />
        </Box>
        <Box title="Phase 2 — Coming soon" style={{ border: '2px dashed #231F20' }}>
          <Lines items={['Play (offline booth game + staff phone B7) · online games (J6, T6, K4) · AI photos · Live Gallery (B6)', 'Built, switched off: PHASE2=on in code/.env turns them on']} />
        </Box>
      </div>
      <H2>Rules that hold everywhere</H2>
      <div style={sx('display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 14px')}>
        <Box title="One person, one CAPTURES ID"><Lines items={['One CAPTURES ID (CAP-XXXX-XXXX) per person, signed in by phone + SMS code; one participation per event — event data never crosses events.', 'The pass QR is event-bound with no personal data; joining again keeps the same pass.']} /></Box>
        <Box title="Two consent layers"><Lines items={['CAPTURES ID privacy (platform, once) · per event: share with the brand (required) · marketing (optional).', 'Versioned and withdrawable; promotions show only with marketing consent; exports are audited.']} /></Box>
        <Box title="Points stay in their event"><Lines items={['Points come from Captures booth photos (once per session ID, up to the event’s cap) and Play mission results (first scan per mission).', 'Redeeming spends points and gives one 6-character code in one step; staff mark it used in Coupon check.']} /></Box>
        <Box title="Booths are safe to retry"><Lines items={['Booth calls and photo pulls are idempotent on the session ID — a repeat never makes a second round or second points.', 'Photos typed to a phone number wait 7 days and open only after the SMS code (H10).']} /></Box>
      </div>
    </DocPage>
  );
}
