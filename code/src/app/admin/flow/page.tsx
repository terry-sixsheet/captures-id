'use client';
/** IA — connected flow: set up → guest → stored → shows up in. Design: design/project/IA-ConnectedFlow.dc.html */
import { Fragment } from 'react';
import { DocPage, Icon } from '@/components/admin/ui';
import { sx } from '@/lib/sx';
import { Box, DocHead, FlowStep, JOURNEY_MAP, Lines } from '../overview/doc-kit';

type Step = { code: string; title: string; sub: string; stem?: string; dark?: boolean };
const LANES: { title: string; sub: string; steps: Step[] }[] = [
  { title: '1 · Set up', sub: 'event team, before the event', steps: [
    { code: 'E4 · J2', title: 'Event, theme, landing', sub: 'Name, date, place, look, cover, link · headline', stem: 'E4-EventSettings' },
    { code: 'R1', title: 'Registration', sub: 'The event’s questions + profile fields it asks for', stem: 'R1-FormBuilder' },
    { code: 'J4', title: 'Capture setup', sub: 'Captures Booth event ID · frames guests can pick', stem: 'J4-CaptureSetup', dark: true },
    { code: 'J3m · W1 · W2 · M1', title: 'Missions, points, coupons, promotions', sub: 'Result QR prints · earn rules · coupon list · For you', stem: 'J3m-PlayMissions' },
  ] },
  { title: '2 · Guest', sub: 'on the day, one CAPTURES ID', steps: [
    { code: 'P2 · P3', title: 'Register → pass', sub: 'Phone + SMS code, questions, two consents → pass QR', stem: 'P2-Register', dark: true },
    { code: 'P4m', title: 'Play missions', sub: 'Play offline, scan the result QR → points', stem: 'P4m-Missions' },
    { code: 'P6', title: 'Captures booth', sub: 'Pick a frame → show the QR (event ID + customer ID + session ID) → photos come back', stem: 'P6-Moments' },
    { code: 'C1 · P7', title: 'Points, coupons, profile', sub: 'Redeem a coupon code · details, results and For you', stem: 'C1-Points' },
  ] },
  { title: '3 · Stored', sub: 'in the CAPTURES ID database', steps: [
    { code: 'Member', title: 'CAPTURES ID', sub: 'Common profile: nickname, phone, optional email / birth year / gender', dark: true },
    { code: 'Participation', title: 'Event participation', sub: 'Pass, answers, consents, points, coupon codes — one event only' },
    { code: 'Booth', title: 'Booth sessions + media', sub: 'Session ID, booth, frame, photos and GIF' },
    { code: 'Missions', title: 'Mission results', sub: 'One result per mission, first scan counts' },
  ] },
  { title: '4 · Shows up in', sub: 'results and event-day screens', steps: [
    { code: 'D1', title: 'Reports', sub: 'Funnel, groups, booth, points, coupons, missions, promotions', stem: 'D1-EventDashboard', dark: true },
    { code: 'R4', title: 'Participant 360', sub: 'Everything one guest did, with consents', stem: 'R4-Participant360' },
    { code: 'W3', title: 'Coupon check', sub: 'Check a code, mark it used', stem: 'W3-Redemptions' },
    { code: 'D3', title: 'Exports', sub: 'Consent-checked, audited CSV files', stem: 'D3-ExportCenter' },
  ] },
];

const Down = () => <span aria-hidden="true" style={{ alignSelf: 'center', color: '#77726F', transform: 'rotate(90deg)', display: 'flex' }}><Icon name="chev" size={16} sw={2.4} /></span>;

export default function ConnectedFlow() {
  return (
    <DocPage>
      <DocHead eyebrow="CAPTURES ID · connected flow" title="Where the data goes."
        sub="Four lanes, left to right: what the event team sets up, what the guest does, what is stored, and where it shows up. Reports, the participant 360 and exports all read the same records." />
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
        <Box title="Identity & QR"><Lines items={['One CAPTURES ID per person; one participation per event — event data never crosses events.', 'The pass QR is event-bound with no personal data. The Captures booth QR adds the Captures Booth event ID, a per-event customer ID and a new session ID per round.']} /></Box>
        <Box title="When a stage is done"><Lines items={JOURNEY_MAP.map(([c, s, , , d]) => <><b style={{ color: '#231F20' }}>{c} {s}</b> — {d}</>)} /></Box>
        <Box title="Consent gates"><Lines items={['Promotions and marketing messages: marketing consent only.', 'The brand sees a guest only with share-with-brand consent.', 'Exports and the 360 mask contact details unless the role allows it.']} /></Box>
      </div>
    </DocPage>
  );
}
