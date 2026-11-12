# Screen inventory

Every artboard on the design canvas, in **two parts**. Generated from `design/project/canvas.json` (order and groups come from `design/tools/layout.py`).

- **A · Frontend — customer**: what guests see on their phone and at the booth, in journey order (Nike · Unlock your move, Thai copy, CAPTURES soft UI + Nike theme on key moments). Mapping: `docs/journey-mapping.md`.
- **B · Backend — admin**: what the organizer and staff use, in work order. CAPTURES soft UI since 25 Oct 2026.
- **MVP (11 Nov 2026)**: the boards follow the MVP — the main rows are the MVP; Play, Game and the Quest map sit in a **Phase 2 — coming soon** section (guest canvas) and area (admin canvas). The admin sidebar on every board is grouped Set up · Event day · Results · Coming soon, as in the app.
- **Archived** (22 Oct 2026, plus T7a–c on 23 Oct; promotions M1/M2 in `archive/2026-10-27-promotions/` since 27 Oct; **11 Nov 2026**: J1, J5, J7, T2a–c, E5, E6, R2, B1–B4, S1–S3 → `archive/2026-11-11-mvp/`, because the app no longer has them): nothing is on hold.
- **Look (27 Oct 2026)**: One calm font on every board (IBM Plex Sans Thai Looped, set by `design/tools/fonts.py`); each event has a cover picture.
- **Made by**: `tools` = generated (edit the generator, run `build_all.sh`); `hand` = edit the file.

## A · Frontend — customer

| Board | File | Size | Made by | Status |
|---|---|---|---|---|
| J0 Customer journey map — start here | `J0-CustomerJourney.dc.html` | 2740 × 2420 | tools |  |
| Cover — CAPTURES ID, the ERM platform | `Cover.dc.html` | 1600 × 900 | tools |  |
| H1 CAPTURES ID — events hub | `H1-EventsHub.dc.html` | 390 × 1420 | tools | interactive |
| H2 CAPTURES ID — sign in / create (phone + SMS code) | `H2-SignIn.dc.html` | 390 × 900 | tools | interactive |
| H3 CAPTURES ID — my common profile, events, consents | `H3-MyCapturesID.dc.html` | 390 × 1360 | tools | interactive |
| H4 Event page before joining | `H4-EventPage.dc.html` | 390 × 900 | tools | interactive |
| H5 Quick join (signed in) | `H5-QuickJoin.dc.html` | 390 × 900 | tools | interactive |
| H6 Edit profile / change phone | `H6-EditProfile.dc.html` | 390 × 920 | tools | interactive |
| H7 Manage / leave an event | `H7-ManageEvent.dc.html` | 390 × 1100 | tools | interactive |
| H8 Delete CAPTURES ID | `H8-DeleteID.dc.html` | 390 × 844 | tools | interactive |
| H9 Past event | `H9-PastEvent.dc.html` | 390 × 1000 | tools | interactive |
| H10 Claim booth photos (phone typed at the booth) | `H10-ClaimPhotos.dc.html` | 390 × 844 | tools | interactive |
| P1 01 Attract — campaign landing | `P1-Landing.dc.html` | 390 × 844 | tools | interactive |
| K1 Booth · 01 Attract (LED) | `K1-Attract.dc.html` | 720 × 1280 | tools | interactive |
| P2 02 Register — join with CAPTURES ID (steps 2–3) + event questions (4–6) | `P2-Register.dc.html` | 390 × 844 | tools | interactive |
| P3 Nike Move Pass | `P3-Pass.dc.html` | 390 × 844 | tools | interactive |
| P6 04 Capture — Captures booth tab | `P6-Moments.dc.html` | 390 × 1500 | tools | interactive |
| C1 Points & coupons (this event) | `C1-Points.dc.html` | 390 × 1460 | tools | interactive |
| C2 Redeem a coupon | `C2-Redeem.dc.html` | 390 × 844 | tools | interactive |
| C3 My coupon code | `C3-CouponCode.dc.html` | 390 × 900 | tools | interactive |
| P7 Profile — CAPTURES ID details + event details + points + quest results | `P7-Rewards.dc.html` | 390 × 1500 | tools | interactive |
| P5 Privacy & consent (PDPA) | `P5-Privacy.dc.html` | 390 × 880 | tools | interactive |
| P8 Help & recover Move Pass | `P8-Help.dc.html` | 390 × 844 | tools | interactive |
| P9 Participant edge states | `P9-States.dc.html` | 1880 × 900 | tools | interactive |
| H11 Edge states — CAPTURES ID, points, coupons, booth claim | `H11-States.dc.html` | 1880 × 1760 | tools | interactive |
| H1 CAPTURES ID — events hub · EN | `H1-EventsHub-EN.dc.html` | 390 × 1480 | tools | interactive |
| H2 CAPTURES ID — sign in / create (phone + SMS code) · EN | `H2-SignIn-EN.dc.html` | 390 × 900 | tools | interactive |
| H3 CAPTURES ID — my common profile, events, consents · EN | `H3-MyCapturesID-EN.dc.html` | 390 × 1400 | tools | interactive |
| H4 Event page before joining · EN | `H4-EventPage-EN.dc.html` | 390 × 960 | tools | interactive |
| H5 Quick join (signed in) · EN | `H5-QuickJoin-EN.dc.html` | 390 × 960 | tools | interactive |
| H6 Edit profile / change phone · EN | `H6-EditProfile-EN.dc.html` | 390 × 920 | tools | interactive |
| H7 Manage / leave an event · EN | `H7-ManageEvent-EN.dc.html` | 390 × 1100 | tools | interactive |
| H8 Delete CAPTURES ID · EN | `H8-DeleteID-EN.dc.html` | 390 × 844 | tools | interactive |
| H9 Past event · EN | `H9-PastEvent-EN.dc.html` | 390 × 1000 | tools | interactive |
| H10 Claim booth photos (phone typed at the booth) · EN | `H10-ClaimPhotos-EN.dc.html` | 390 × 844 | tools | interactive |
| P1 01 Attract — campaign landing · EN | `P1-Landing-EN.dc.html` | 390 × 844 | tools | interactive |
| K1 Booth · 01 Attract (LED) · EN | `K1-Attract-EN.dc.html` | 720 × 1280 | tools | interactive |
| P2 02 Register — join with CAPTURES ID (steps 2–3) + event questions (4–6) · EN | `P2-Register-EN.dc.html` | 390 × 844 | tools | interactive |
| P3 Nike Move Pass · EN | `P3-Pass-EN.dc.html` | 390 × 844 | tools | interactive |
| P6 04 Capture — Captures booth tab · EN | `P6-Moments-EN.dc.html` | 390 × 1540 | tools | interactive |
| C1 Points & coupons (this event) · EN | `C1-Points-EN.dc.html` | 390 × 1620 | tools | interactive |
| C2 Redeem a coupon · EN | `C2-Redeem-EN.dc.html` | 390 × 844 | tools | interactive |
| C3 My coupon code · EN | `C3-CouponCode-EN.dc.html` | 390 × 900 | tools | interactive |
| P7 Profile — CAPTURES ID details + event details + points + quest results · EN | `P7-Rewards-EN.dc.html` | 390 × 1500 | tools | interactive |
| P5 Privacy & consent (PDPA) · EN | `P5-Privacy-EN.dc.html` | 390 × 1020 | tools | interactive |
| P8 Help & recover Move Pass · EN | `P8-Help-EN.dc.html` | 390 × 844 | tools | interactive |
| P9 Participant edge states · EN | `P9-States-EN.dc.html` | 1880 × 900 | tools | interactive |
| H11 Edge states — CAPTURES ID, points, coupons, booth claim · EN | `H11-States-EN.dc.html` | 1880 × 1760 | tools | interactive |
| P4 Quest map (phase 2) · EN | `P4-Quests-EN.dc.html` | 390 × 844 | tools | interactive |
| T5a 03 Play — pick a booth game · EN | `T5a-Quiz-Intro-EN.dc.html` | 390 × 960 | tools | interactive |
| T5b 03 Play — quiz · EN | `T5b-Quiz-Question-EN.dc.html` | 390 × 844 | tools | interactive |
| T5c 03 Play — scan staff QR, save result · EN | `T5c-Quiz-Result-EN.dc.html` | 390 × 844 | tools | interactive |
| T6a 05 Game — choose a game · EN | `T6a-Game-Intro-EN.dc.html` | 390 × 844 | tools | interactive |
| T6b 05 Game — tap challenge · EN | `T6b-Game-Play-EN.dc.html` | 390 × 844 | tools | interactive |
| T6d 05 Game — reaction · EN | `T6d-Game-Reaction-EN.dc.html` | 390 × 844 | tools | interactive |
| T6e 05 Game — memory · EN | `T6e-Game-Memory-EN.dc.html` | 390 × 844 | tools | interactive |
| T6f 05 Game — spin wheel (fun only) · EN | `T6f-Game-Spin-EN.dc.html` | 390 × 844 | tools | interactive |
| T6c 05 Game — my results + leaderboard · EN | `T6c-Game-Score-EN.dc.html` | 390 × 1240 | tools | interactive |
| K4 Booth · 05 Game (phase 2) · EN | `K4-Game-EN.dc.html` | 720 × 1280 | tools | interactive |
| P4 Quest map (phase 2) | `P4-Quests.dc.html` | 390 × 844 | tools | interactive |
| T5a 03 Play — pick a booth game | `T5a-Quiz-Intro.dc.html` | 390 × 900 | tools | interactive |
| T5b 03 Play — quiz | `T5b-Quiz-Question.dc.html` | 390 × 844 | tools | interactive |
| T5c 03 Play — scan staff QR, save result | `T5c-Quiz-Result.dc.html` | 390 × 844 | tools | interactive |
| T6a 05 Game — choose a game | `T6a-Game-Intro.dc.html` | 390 × 844 | tools | interactive |
| T6b 05 Game — tap challenge | `T6b-Game-Play.dc.html` | 390 × 844 | tools | interactive |
| T6d 05 Game — reaction | `T6d-Game-Reaction.dc.html` | 390 × 844 | tools | interactive |
| T6e 05 Game — memory | `T6e-Game-Memory.dc.html` | 390 × 844 | tools | interactive |
| T6f 05 Game — spin wheel (fun only) | `T6f-Game-Spin.dc.html` | 390 × 844 | tools | interactive |
| T6c 05 Game — my results + leaderboard | `T6c-Game-Score.dc.html` | 390 × 1240 | tools | interactive |
| K4 Booth · 05 Game (phase 2) | `K4-Game.dc.html` | 720 × 1280 | tools | interactive |
| Participant tokens — CAPTURES soft UI | `DS-ParticipantThemes.dc.html` | 1440 × 1380 | tools |  |

## B · Backend — admin

| Board | File | Size | Made by | Status |
|---|---|---|---|---|
| Main — admin cover: 8 stages, sitemap, rules | `Main.dc.html` | 1440 × 1460 | tools |  |
| IA — connected flow: set up → guest → stored → results | `IA-ConnectedFlow.dc.html` | 1440 × 1380 | tools |  |
| A2 Team sign-in (CAPTURES staff + brand teams, email code) | `A2-TeamSignIn.dc.html` | 1440 × 900 | hand |  |
| E1 Events overview | `E1-EventsOverview.dc.html` | 1440 × 820 | tools |  |
| E2 Create event wizard (interactive) | `E2-CreateEventWizard.dc.html` | 1440 × 1040 | tools | interactive |
| A1 Members — CAPTURES ID (platform, CAPTURES staff only) | `A1-Members.dc.html` | 1440 × 1300 | hand |  |
| E4 Event settings | `E4-EventSettings.dc.html` | 1440 × 1710 | tools | interactive |
| J2 01 Attract setup — landing & LED | `J2-AttractSetup.dc.html` | 1440 × 2230 | tools | interactive |
| R1 Registration — form & runner groups | `R1-FormBuilder.dc.html` | 1440 × 3200 | tools | interactive |
| J4 04 Capture setup — frames & booth | `J4-CaptureSetup.dc.html` | 1440 × 3610 | tools | interactive |
| W1 Points — earn rules per event (booth via API) | `W1-PointRules.dc.html` | 1440 × 2060 | tools |  |
| W2 Coupons — cost, stock, codes | `W2-Coupons.dc.html` | 1440 × 1730 | tools |  |
| E3 Event overview — stages, checklist, activity | `E3-EventOverview.dc.html` | 1440 × 1460 | tools |  |
| B5 Capture sessions & processing | `B5-CaptureSessions.dc.html` | 1440 × 1040 | tools |  |
| W3 Redemptions & code check | `W3-Redemptions.dc.html` | 1440 × 1400 | tools |  |
| R3 Participants — group, Move Type, stages, consent | `R3-Participants.dc.html` | 1440 × 1340 | tools | interactive |
| R4 Participant 360 — Best | `R4-Participant360.dc.html` | 1440 × 1720 | tools |  |
| D1 Event dashboard — stage funnel, groups, Move Types, quiz | `D1-EventDashboard.dc.html` | 1440 × 2140 | tools |  |
| D2 Media gallery — frames, AI worlds, Live Gallery | `D2-MediaGallery.dc.html` | 1440 × 1150 | tools |  |
| D3 Export center — purpose, consent, fields | `D3-ExportCenter.dc.html` | 1440 × 1200 | tools | interactive |
| J3 03 Play setup — booth game, quiz, result QR | `J3-PlaySetup.dc.html` | 1440 × 2790 | tools | interactive |
| J6 07 Game setup — free play | `J6-GameSetup.dc.html` | 1440 × 2440 | tools | interactive |
| B6 Live Gallery — approve, hide, export for the projector | `B6-LiveGallery.dc.html` | 1440 × 1430 | hand | interactive |
| B7 Play Booth staff — record score, show result QR | `B7-PlayBoothStaff.dc.html` | 390 × 844 | hand | interactive |
