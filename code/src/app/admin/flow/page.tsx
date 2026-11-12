'use client';
/** IA — connected flow: set up → guest → stored → shows up in. Design: design/project/IA-ConnectedFlow.dc.html */
import { Fragment } from 'react';
import { DocPage, Icon } from '@/components/admin/ui';
import { sx } from '@/lib/sx';
import { Box, DocHead, FlowStep, JOURNEY_MAP, Lines } from '../overview/doc-kit';

type Step = { code: string; title: string; sub: string; stem?: string; dark?: boolean };
const LANES: { title: string; sub: string; steps: Step[] }[] = [
  { title: '1 · Set up', sub: 'organizer, before the event', steps: [
    { code: 'E2 · E4', title: 'Event, brand, languages', sub: 'Nike Move Bangkok · TH/EN · brand layer', stem: 'E4-EventSettings' },
    { code: 'J3 · J4 · J6', title: 'Play · Captures · Online game', sub: 'Games & quiz · frames, AI, Live Gallery · games', stem: 'J3-PlaySetup', dark: true },
    { code: 'J2', title: 'Landing page', sub: 'Landing & LED', stem: 'J2-AttractSetup' },
    { code: 'R1 · R2 · S2', title: 'Registration & consents', sub: 'Nickname, phone, distance → group & zone · 3 consents', stem: 'R1-FormBuilder' },
  ] },
  { title: '2 · Guest', sub: 'on the day, one Move Pass', steps: [
    { code: '02', title: 'Register → Move Pass', sub: 'Member ID + signed pass QR (no personal data) by SMS', stem: 'P2-Register', dark: true },
    { code: '03–05', title: 'Play · Capture (photos, AI, Live Gallery) · Game', sub: 'Any order. Booths scan the pass; Play saves via the staff QR', stem: 'P4-Quests' },
    { code: '06', title: 'Profile page', sub: 'Summary, quiz answers, interests, LINE follow, offers', stem: 'P7-Rewards' },
    { code: 'P5', title: 'Privacy', sub: 'Withdraw marketing or display consent any time', stem: 'P5-Privacy' },
  ] },
  { title: '3 · Stored', sub: 'one record type per stage', steps: [
    { code: 'Member', title: 'Member ID', sub: 'Person-level; holds only the ID', dark: true },
    { code: 'Participation', title: 'Event Participation', sub: 'Nickname, contact, group, start zone, interests, LINE follow' },
    { code: 'Consent ×3', title: 'Consent records', sub: 'Privacy · marketing · display — version, given / withdrawn at' },
    { code: 'Activity', title: 'Stage Activity', sub: 'Stage, start, done, result: score · quiz answers · Move Type · frame · AI world · game best' },
    { code: 'Media', title: 'Media assets', sub: 'Photos, GIF, AI image + video; Live Gallery submissions with status' },
  ] },
  { title: '4 · Shows up in', sub: 'results and staff screens', steps: [
    { code: 'D1', title: 'Dashboard', sub: 'Stage funnel, groups, Move Types, quiz answers, game play, promotion taps', stem: 'D1-EventDashboard', dark: true },
    { code: 'R4', title: 'Participant 360', sub: 'Everything one guest did, with consents', stem: 'R4-Participant360' },
    { code: 'B6', title: 'Live Gallery list', sub: 'Approved photos → export for the projector', stem: 'B6-LiveGallery' },
    { code: 'D3', title: 'Exports', sub: 'Consent-checked, purpose-based, audited', stem: 'D3-ExportCenter' },
  ] },
];

const Down = () => <span aria-hidden="true" style={{ alignSelf: 'center', color: '#77726F', transform: 'rotate(90deg)', display: 'flex' }}><Icon name="chev" size={16} sw={2.4} /></span>;

export default function ConnectedFlow() {
  return (
    <DocPage>
      <DocHead eyebrow="CAPTURES ID · connected flow" title="Where the data goes."
        sub="Four lanes, left to right: what the organizer sets up, what the guest does, what is stored, and where it shows up. Every stage writes one kind of record (Stage Activity), so the funnel, the Profile page, the participant 360 and exports all read the same data." />
      <div style={sx('display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 24px 0; align-items: start')}>
        {LANES.map((lane, i) => (
          <div key={lane.title} style={{ display: 'flex', minWidth: 0 }}>
            <div style={sx('flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 8px')}>
              <div style={sx('display: flex; flex-direction: column; gap: 2px; padding-bottom: 4px')}>
                <b style={{ fontSize: 18, fontWeight: 600 }}>{lane.title}</b><span style={{ fontSize: 13, color: '#5A5654' }}>{lane.sub}</span>
              </div>
              {lane.steps.map((s, j) => <Fragment key={s.code}>{j > 0 && <Down />}<FlowStep {...s} /></Fragment>)}
            </div>
            <span aria-hidden="true" style={{ width: 34, flex: 'none', display: 'flex', justifyContent: 'center', paddingTop: 64, color: i < 3 ? '#231F20' : 'transparent' }}><Icon name="arrow" size={22} sw={2.4} /></span>
          </div>
        ))}
      </div>
      <div style={sx('display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 14px')}>
        <Box title="Identity & QR"><Lines items={['Member ID per person; Event Participation per event — nothing crosses events unless the org turns it on.', 'Move Pass QR is signed and event-bound. Re-issue rotates the token; the Member ID never changes.', 'Play result QR (staff phone B7): one scan, 2 minutes, carries the score only.']} /></Box>
        <Box title="When a stage is done"><Lines items={JOURNEY_MAP.map(([c, s, , , d]) => <><b style={{ color: '#231F20' }}>{c} {s}</b> — {d}</>)} /></Box>
        <Box title="Consent gates"><Lines items={['Marketing messages: marketing consent v2.1.', 'Live Gallery screen: display consent v1.0 per photo; staff check first.', 'Exports and the 360 mask contact details unless the role allows it.']} /></Box>
      </div>
    </DocPage>
  );
}
