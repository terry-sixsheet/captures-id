# Tester pass — local app on the database (27 Oct 2026 · admin side on the database 28 Oct 2026)

How to re-run: start the app (`Open Web App.bat`), then `python web/scripts/test-all.py` (add `--api` or `--ui` for one half; `APP_URL=http://localhost:3100` if the app runs on another port). Older checks still apply: `check-routes.py`, `walk-new-guest.py`, `test-games.py`.

## 1 · Results

Final run (after the fixes below), app on the local database:

| Script | Result |
|---|---|
| `test-all.py` — A · rules through the API (sign-in codes, CAPTURES ID create / edit / change phone / delete, join / leave, consents, Play, booth API, claim by phone, AI, Live Gallery, games, points per event, coupons + stock + per-guest limit + codes, staff check, admin coupon editing, bad input, reset; **28 Oct:** admin reads R3 / R4 / D1 / B5 / B6, B6 approve → hide → restore → withdrawn, W1 rules save + new points, E4 / E6 save + change log, E1 list) | 120 checks · all pass |
| `test-all.py` — B · screens in a browser at 390×844 (H2 sign-in / create, H1, H3, H6 edit + change phone, H5 quick join, H7 manage + leave, P2 register as a signed-in guest, P3, P7, 03 Play, booth → P6, Live Gallery, P5, 05 AI, 08 Profile, P4, C1 / C2 / C3, W3 staff check, ไทย \| EN, H8 delete, H10 claim, W2 admin coupons, **28 Oct:** R3 list + search → R4, W1 save → C1, D1 loads, every admin + booth page) | 53 checks · all pass |
| `mobile-check.py` — 35 guest screens × 4 phone sizes | 0 findings |
| `check-routes.py` — every route (80) for errors and sideways overflow | 0 issues |
| `walk-new-guest.py` — sign-up → pass → quests → points as a new guest | no errors |
| `test-games.py` — all 4 games + K4 booth game, leaderboards, points cap | all pass |

### Bugs found by the tester pass and fixed the same day

| # | Found | Fix |
|---|---|---|
| 1 | A brand-new guest saw Best's points and games (the server reused one shared empty state object and filled it in place) | the server builds a fresh state per request |
| 2 | A signed-out guest playing a game got an error (400) | games can be played for fun by anyone; nothing is kept and no points unless joined |
| 3 | Every page flashed its signed-out version before the state arrived | pages draw only once the state has loaded |
| 4 | Forms came pre-filled with sample values: phone 081-234-4821, nickname "Best", birth year 2541 (sign-in, claim), "new phone" 089-555-0142 (H6), a Trailhead answer (H5), and the Nike questions already answered Half / 3–4 / Running / Sneakers / Nike events (P2) | all real forms start empty; the two required Nike questions must be answered before Next; P7 shows "—" until answered |
| 5 | A CAPTURES ID could be created with an empty nickname | refused |
| 6 | Admin "Remove" on a coupon that guests had already redeemed deleted their codes and gave the spent points back | a coupon with codes out is only switched off; redemptions and spent points stay |
| 7 | The frame the booth really used did not show in the app | the booth's frame is saved to the guest's event prefs; the app's choice is handed to the booth on identify |
| 8 | `/admin` was a 404 | goes to the overview |
| 9 | The hub tile for Trailhead did not show its pass number | shows it like the other events |
| 10 | W3 code check only knew codes redeemed in the staff member's own browser | W3 lists every code of the event from the database (guest, time, used by, counts) and marks used through the server |
| 11 | Unknown action types returned "ok" | refused with `unknown action` |

## 2 · Mobile UX check (`web/scripts/mobile-check.py`)

Every guest screen (35) at 360×640, 375×667, 390×844 and 430×932, signed in as Best. Measured: sideways overflow, tap targets under 44 px, text under 11 px, text cut off at the edge or clipped without "…", and a bottom bar covering the last content. Screenshots of every screen at 360 px in `web/.mobile-shots/` (not in git).

- No sideways overflow, no small tap targets, no clipped text and nothing hidden under the bottom bar on any screen at any size.
- Fixed from the pass: the P1 stage ring numbers and stamp were 10 px → 11 px; the P4 journey list's step notes now stay on one line (ellipsis), otherwise the zigzag connector drifted off the circles at 360 px when a note wrapped; the Next.js dev "N" button sat on the first tab of the bottom bar → turned off (`devIndicators: false`).
- By eye at 360 px (C1, P1, P3, P4, P6, T6c, H1): layout, type sizes and touch areas match the soft-UI design; nothing to change.

## 3 · Field audit — where each field goes in, where it comes out

Legend: **in** = the screen where the value is entered (guest / admin / booth) · **DB** = table in `web/prisma/schema.prisma` · **out** = where it shows. ✅ wired both ways · ⚠️ stored but shown nowhere, or shown from sample data instead of the database.

### Guest (CAPTURES ID + event)

| Field | in | DB | out | |
|---|---|---|---|---|
| Phone | H2 sign-in, P2 register, H6 change phone (SMS code) | Member.phone | H3, P7, H6 | ✅ |
| SMS code | H2 / P2 / H6 / H8 / H10 code boxes | OtpCode | dev code shown under the boxes | ✅ |
| Nickname, email, birth year, gender | H2 create, P2 create, H6 edit | Member | H3, P3 pass (nickname), P7, booth greeting (K4), leaderboards (nickname + initial) | ✅ |
| CAPTURES ID code | made by the server | Member.memberCode | H3 | ✅ |
| CAPTURES privacy acknowledgement | H2 / P2 / H10 tick box | PlatformConsent | H3 (date) · kept after delete without personal data | ✅ |
| Event joined, pass number, pass token, joined date, source | P2 finish, H5 quick join, H10 claim | EventParticipation | P3 pass (QR = token), H1 hub, H3 events list, H7 | ✅ |
| Registration answers (distance, frequency, interests · Trailhead: interests, times) | P2 questions, H5 | EventParticipation.answers | P7 read-only, P6 frame suggestion, H3 Trailhead | ✅ |
| Share with brand (required), brand marketing, Live Gallery display | P2 consents, P5 privacy, P6 send, H7 manage | EventConsent (versioned) | P5, H7, H3 per brand | ✅ |
| Play: game chosen, quiz answers, Move type, scan time | T5 play, quiz, result (staff QR) | EventParticipation.prefs + QuestAttempt 03 | T5 result, P7 results, P4 quest card | ✅ |
| Captures: frame, sessions, photos | P6 frame · booth API (identify / media / done) | prefs.frame, BoothSession, Media | P6 (points, sessions, frame), P4, H10 | ⚠️ photo **URLs** from the booth are stored but P6 still shows the 4 sample tiles — real photos need the booth to upload files (Phase 1 booth work) |
| Live Gallery: photo picked, sent, on screen | P6 pick + send · B6 approve (admin) | prefs.lgPhoto, Media.liveGallery | P6 status, P7, H7 | ⚠️ B6 approve/hide is not wired yet (see admin) |
| AI photo: source chosen, result | T2 AI pick, making → result | prefs.aiSource, QuestAttempt 05 | T2 result, P7, P4 | ✅ (no AI provider yet — result is the sample picture) |
| Games: every play, best per game, plays count | T6 games, K4 booth | QuestAttempt 07 | T6c results + leaderboard per game, P7 | ✅ |
| Profile opened (stage 08) | P7 | QuestAttempt 08 | P4 quest card | ✅ |
| Points: entries, balance per event | earned by Play / Captures / Game only | PointRule, PointEntry | C1, P6 (+20 …), P4, history list | ✅ |
| Coupons: redemption, code, used | C2 redeem · W3 staff check | CouponCode, Redemption | C3 code (QR + used state), C1 list, W3 | ✅ |
| Delete CAPTURES ID | H8 (SMS code) | Member gone, AuditLog keeps the ID code | H8 done screen, sign-in shows "no account" | ✅ |

### Booth API (CAPTURES booth software → platform)

| Field | in | DB | out | |
|---|---|---|---|---|
| boothCode, event, sessionId, pass token **or** typed phone, frame | `POST /api/booth/identify` | BoothSession (held when typed phone) | nickname + frame back to the booth; P6 | ✅ |
| media (kind, index, url) | `POST /api/booth/session/<id>/media` | Media | P6 count · URL not displayed (above) | ⚠️ |
| done → points once per session | `POST /api/booth/session/<id>/done` | PointEntry | points back to the booth; C1, P6 | ✅ |
| Claim of a held session by SMS code | H10 | BoothSession.participationId, claimedAt | H10 done, P6, C1 | ✅ |

### Admin (28 Oct 2026 — lean and minimal pass: every control left does something real)

| Screen | What it takes in / shows | Today | |
|---|---|---|---|
| E1 Events | every event with counts | **database** (`GET /api/admin/events`) | ✅ |
| E2 Create event | name, brand, dates, venue, pass, look → a real event | **database** (`admin.event.create`), 3 steps | ✅ |
| E3 Overview | KPIs, stages, checklist, activity, booths | **database** (`/api/admin/reports?extra=1`) | ✅ |
| E4 Event settings | status, basics, pass, consent versions, delete date, change log, delete all event data | **database** (`admin.event.save`, `admin.event.purge`) | ✅ |
| E6 Look & link | public switch, name, colours + cover (read), QR download, where guests came from | **database** (`admin.event.save`, `/api/admin/link-qr`) | ✅ |
| R1 Form | what the form asks + how guests answered | read-only + **database** counts | ✅ (form fixed for Phase 1) |
| R2 Pass | pass name + prefix | **database** (`admin.event.save`) | ✅ |
| R3 / R4 Participants | list, search, saved-view filters, 360, logged phone reveal | **database** | ✅ |
| J1 Journey | stage on/off, counts | **database** (`Event.journey`, `admin.journey.save`) → P4 / P7 / P6 follow | ✅ |
| J2 Attract | previews, real link + QR download | **database** | ✅ |
| J3 Play | booth games on/off, quiz (read), rules | **database** → T5a follows | ✅ |
| J4 Capture | frames on/off, Live Gallery (06) switch, booth API facts | **database** → P6 follows | ✅ |
| J5 AI | stage on/off, facts | **database** | ✅ (no AI provider) |
| J6 Game | games on/off, rules | **database** → T6a follows | ✅ |
| J7 Profile | result cards follow J1, points state | **database** | ✅ |
| B5 Capture sessions | sessions + AI results, held-by-phone | **database** | ✅ |
| B6 Live Gallery | approve / hide / restore, CSV list export, last export + changes since | **database** (`admin.gallery.*`, `/api/admin/export?kind=gallery`) | ✅ |
| B7 Play Booth staff phone | game + score → real QR (signed link, one use, 2 min), sees the scan | **database** (`/api/admin/play-qr`, `play.scan` with token) | ✅ |
| W1 Point rules | points + caps per stage | **database** → C1 / P6 | ✅ |
| W2 Coupons | add / edit / off / remove | **database** | ✅ |
| W3 Redemptions | every code, mark used, CSV export | **database** | ✅ |
| D1 Dashboard | counts, booths | **database** | ✅ |
| D2 Media gallery | every media row with filters and details | **database** (`/api/admin/media`) | ✅ (no files until the booth uploads them) |
| D3 Export center | 6 CSV exports, consent filter, audit log | **database** (`/api/admin/export`) | ✅ |
| A1 Members | every CAPTURES ID, search, events joined, logged phone reveal | **database** (`/api/admin/members`) | ✅ (CAPTURES staff only — no sign-in yet) |
| Removed 28 Oct | A2 sign-in, E5, B1–B4, S1–S3, M1/M2 and the dead controls listed in `docs/decisions.md` | — | — |

**Summary:** every guest-facing input is stored and shown back (guest side = 100 % wired). The admin side writes only coupons and code checks; the other admin screens still read sample data although the tables behind them are filled by the guests' real actions. That is the next build step if Krit wants the admin side live: participants (R2/R3), reports (D1), booths & Live Gallery (B1/B6), point rules (W1), event settings (E1–E6), then team sign-in (A2).
