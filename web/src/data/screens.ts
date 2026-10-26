/**
 * Every designed screen → its route in this app. The home page (/) lists them all.
 * `design` = the design file in design/project (visual reference, preview PNG in design/previews).
 */
export type Screen = { code: string; title: string; route: string; design: string };
export type Group = { name: string; side: 'guest' | 'admin' | 'booth' | 'docs'; screens: Screen[] };

const E = '/e/nike-move-bkk';
const A = '/admin/e/nike-move-bkk';

export const GROUPS: Group[] = [
  { name: 'CAPTURES ID — platform', side: 'guest', screens: [
    { code: 'H1', title: 'Events hub', route: '/id', design: 'H1-EventsHub' },
    { code: 'H2', title: 'Sign in / create (phone + SMS code)', route: '/id/sign-in', design: 'H2-SignIn' },
    { code: 'H3', title: 'My CAPTURES ID', route: '/id/me', design: 'H3-MyCapturesID' },
    { code: 'H4', title: 'Event page before joining', route: '/id/events/trailhead-2026', design: 'H4-EventPage' },
    { code: 'H5', title: 'Quick join (signed in)', route: '/id/events/trailhead-2026/join', design: 'H5-QuickJoin' },
    { code: 'H6', title: 'Edit profile / change phone', route: '/id/me/edit', design: 'H6-EditProfile' },
    { code: 'H7', title: 'Manage / leave an event', route: '/id/me/events/nike-move-bkk', design: 'H7-ManageEvent' },
    { code: 'H8', title: 'Delete CAPTURES ID', route: '/id/me/delete', design: 'H8-DeleteID' },
    { code: 'H9', title: 'Past event', route: '/id/past/kinetic-night-run', design: 'H9-PastEvent' },
    { code: 'H10', title: 'Claim booth photos (phone typed at the booth)', route: '/id/claim', design: 'H10-ClaimPhotos' },
    { code: 'H11', title: 'Edge states — CAPTURES ID, points, coupons, booth claim', route: '/id/states', design: 'H11-States' },
  ] },
  { name: 'Event — Nike Move Bangkok (guest)', side: 'guest', screens: [
    { code: 'P1', title: '01 Attract — campaign landing', route: E, design: 'P1-Landing' },
    { code: 'P2', title: '02 Register — join with CAPTURES ID (6 steps)', route: `${E}/register`, design: 'P2-Register' },
    { code: 'P3', title: 'Move Pass', route: `${E}/pass`, design: 'P3-Pass' },
    { code: 'P4', title: 'Quest — the 8 stages', route: `${E}/quests`, design: 'P4-Quests' },
    { code: 'P5', title: 'Privacy & consent', route: `${E}/privacy`, design: 'P5-Privacy' },
    { code: 'P6', title: '04 Capture + 06 Live Gallery — Captures booth tab', route: `${E}/captures`, design: 'P6-Moments' },
    { code: 'P7', title: 'Profile — details, points, results', route: `${E}/profile`, design: 'P7-Rewards' },
    { code: 'P8', title: 'Help & recover Move Pass', route: `${E}/help`, design: 'P8-Help' },
    { code: 'P9', title: 'Edge states', route: `${E}/states`, design: 'P9-States' },
  ] },
  { name: 'Event — stages', side: 'guest', screens: [
    { code: 'T5a', title: '03 Play — pick a booth game', route: `${E}/play`, design: 'T5a-Quiz-Intro' },
    { code: 'T5b', title: '03 Play — quiz', route: `${E}/play/quiz`, design: 'T5b-Quiz-Question' },
    { code: 'T5c', title: '03 Play — scan staff QR, result', route: `${E}/play/result`, design: 'T5c-Quiz-Result' },
    { code: 'T2a', title: '05 AI — upload a photo', route: `${E}/ai`, design: 'T2a-AI-Detail' },
    { code: 'T2b', title: '05 AI — processing', route: `${E}/ai/making`, design: 'T2b-AI-Processing' },
    { code: 'T2c', title: '05 AI — result + download', route: `${E}/ai/result`, design: 'T2c-AI-Confirm' },
    { code: 'T6a', title: '07 Game — choose a game', route: `${E}/games`, design: 'T6a-Game-Intro' },
    { code: 'T6b', title: '07 Game — tap challenge', route: `${E}/games/tap`, design: 'T6b-Game-Play' },
    { code: 'T6d', title: '07 Game — reaction', route: `${E}/games/reaction`, design: 'T6d-Game-Reaction' },
    { code: 'T6e', title: '07 Game — memory', route: `${E}/games/memory`, design: 'T6e-Game-Memory' },
    { code: 'T6f', title: '07 Game — spin wheel', route: `${E}/games/spin`, design: 'T6f-Game-Spin' },
    { code: 'T6c', title: '07 Game — my results + leaderboard', route: `${E}/games/results`, design: 'T6c-Game-Score' },
    { code: 'C1', title: 'Points & coupons', route: `${E}/points`, design: 'C1-Points' },
    { code: 'C2', title: 'Redeem a coupon', route: `${E}/points/redeem`, design: 'C2-Redeem' },
    { code: 'C3', title: 'My coupon code', route: `${E}/points/code`, design: 'C3-CouponCode' },
  ] },
  { name: 'Booth screens', side: 'booth', screens: [
    { code: 'K1', title: 'LED portal — 01 Attract', route: '/booth/attract', design: 'K1-Attract' },
    { code: 'K4', title: 'Game booth — 07 Game', route: '/booth/game', design: 'K4-Game' },
  ] },
  { name: 'Admin — platform & events', side: 'admin', screens: [
    { code: 'A2', title: 'Team sign-in', route: '/admin/sign-in', design: 'A2-TeamSignIn' },
    { code: 'A1', title: 'Members — CAPTURES ID', route: '/admin/members', design: 'A1-Members' },
    { code: 'E1', title: 'Events', route: '/admin/events', design: 'E1-EventsOverview' },
    { code: 'E2', title: 'Create event', route: '/admin/events/new', design: 'E2-CreateEventWizard' },
    { code: 'E5', title: 'Event status states', route: '/admin/events/status', design: 'E5-EventStatusStates' },
    { code: 'E3', title: 'Event overview', route: A, design: 'E3-EventOverview' },
    { code: 'E4', title: 'Event settings', route: `${A}/settings`, design: 'E4-EventSettings' },
    { code: 'E6', title: 'Event look & link', route: `${A}/settings/look`, design: 'E6-EventLook' },
  ] },
  { name: 'Admin — registration & journey', side: 'admin', screens: [
    { code: 'R1', title: 'Form, question types & runner groups', route: `${A}/registration`, design: 'R1-FormBuilder' },
    { code: 'R2', title: 'Move Pass & messages', route: `${A}/registration/pass`, design: 'R2-RegistrationSettings' },
    { code: 'R3', title: 'Participants', route: `${A}/participants`, design: 'R3-Participants' },
    { code: 'R4', title: 'Participant 360 — Best', route: `${A}/participants/best`, design: 'R4-Participant360' },
    { code: 'J1', title: 'Journey — stage builder', route: `${A}/journey`, design: 'J1-Journey' },
    { code: 'J2', title: '01 Attract — static pages (blocks)', route: `${A}/journey/attract`, design: 'J2-AttractSetup' },
    { code: 'J3', title: '03 Play setup', route: `${A}/journey/play`, design: 'J3-PlaySetup' },
    { code: 'J4', title: '04 Capture setup — booth, steps, phone option, Live Gallery', route: `${A}/journey/capture`, design: 'J4-CaptureSetup' },
    { code: 'J5', title: '05 AI setup — custom page', route: `${A}/journey/ai`, design: 'J5-AISetup' },
    { code: 'J6', title: '07 Game setup — 4 game types', route: `${A}/journey/game`, design: 'J6-GameSetup' },
    { code: 'J7', title: '08 Profile setup', route: `${A}/journey/profile`, design: 'J7-ProfileSetup' },
  ] },
  { name: 'Admin — booths', side: 'admin', screens: [
    { code: 'B1', title: 'Booth registry', route: '/admin/booths', design: 'B1-BoothRegistry' },
    { code: 'B2', title: 'Booths in this event', route: `${A}/booths`, design: 'B2-BoothAssignment' },
    { code: 'B3', title: 'Captures booth console', route: `${A}/booths/console`, design: 'B3-OperatorConsole' },
    { code: 'B4', title: 'Booth console states', route: `${A}/booths/states`, design: 'B4-OperatorStates' },
    { code: 'B5', title: 'Capture sessions', route: `${A}/booths/sessions`, design: 'B5-CaptureSessions' },
    { code: 'B6', title: 'Live Gallery review', route: `${A}/booths/live-gallery`, design: 'B6-LiveGallery' },
    { code: 'B7', title: 'Play Booth staff phone', route: `${A}/booths/play-staff`, design: 'B7-PlayBoothStaff' },
  ] },
  { name: 'Admin — points, results, settings', side: 'admin', screens: [
    { code: 'W1', title: 'Points — rules', route: `${A}/points`, design: 'W1-PointRules' },
    { code: 'W2', title: 'Coupons', route: `${A}/points/coupons`, design: 'W2-Coupons' },
    { code: 'W3', title: 'Redemptions & code check', route: `${A}/points/redemptions`, design: 'W3-Redemptions' },
    { code: 'D1', title: 'Dashboard', route: `${A}/reports`, design: 'D1-EventDashboard' },
    { code: 'D2', title: 'Media gallery', route: `${A}/reports/media`, design: 'D2-MediaGallery' },
    { code: 'D3', title: 'Export center', route: `${A}/reports/export`, design: 'D3-ExportCenter' },
    { code: 'S1', title: 'Team & roles', route: '/admin/settings/team', design: 'S1-TeamRoles' },
    { code: 'S2', title: 'Consent & privacy', route: '/admin/settings/consent', design: 'S2-ConsentPrivacy' },
    { code: 'S3', title: 'Integrations & API', route: '/admin/settings/integrations', design: 'S3-Integrations' },
  ] },
  { name: 'Overview & design docs', side: 'docs', screens: [
    { code: 'Main', title: 'Admin cover — one Move Pass, eight stages', route: '/admin/overview', design: 'Main' },
    { code: 'IA', title: 'Connected flow', route: '/admin/flow', design: 'IA-ConnectedFlow' },
    { code: 'J0', title: 'Customer journey map', route: '/design/journey', design: 'J0-CustomerJourney' },
    { code: 'DS', title: 'Participant design tokens', route: '/design/tokens', design: 'DS-ParticipantThemes' },
    { code: 'Cover', title: 'Cover — CAPTURES ID, the ERM platform', route: '/design/cover', design: 'Cover' },
  ] },
];
