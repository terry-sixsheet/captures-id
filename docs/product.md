# CAPTURES ID — product overview

CAPTURES ID is CAPTURES' web-based, event-first **Engagement Relationship Management (ERM)** platform. A brand runs an event; guests register once, get a QR pass (their Member ID), play quests (photo booths, checkpoints, stamp cards…), receive their photos, and unlock rewards. The organizer sees every interaction on one timeline and in one dashboard.

Working title was CAPTURES XXX, then CAPTURES LOOP (15 Oct 2026); renamed **CAPTURES ID** on 22 Oct 2026. The name is a tweakable `productName` prop on every artboard.

MVP is **photo-first**: photo missions at CAPTURES Booths are the core. Other quest types follow in later releases (see the table below).

## The connected flow (12 steps)

| # | Who | What happens | Screens |
|---|---|---|---|
| 01 | Organizer | Creates the event | E2 wizard, E3 overview |
| 02 | Organizer | Configures the registration form, privacy notice and separate marketing consent | R1, R2 |
| 03 | Participant | Registers on mobile via link or QR | P1, P2 |
| 04 | System | Creates Participant + Event Participation + Consent record | R3, R4 |
| 05 | Participant | Gets a Member ID and a QR pass (signed token, no personal data) | P3 |
| 06 | Organizer | Creates a photo mission and assigns a booth | Q2, Q3, B2 |
| 07 | Participant | Opens a quest; scans a checkpoint or walks to a booth | P4, T1–T7 |
| 08 | Booth | Scans the pass, resolves event + participant, opens a capture session | B3 |
| 09 | System | Links every asset to event, participant, quest and session; processes media | B5 |
| 10 | Participant | Finds the media in My Moments; downloads or shares | P6 |
| 11 | Organizer | Sees the activity and media on the participant timeline | R4, D2 |
| 12 | Organizer | Dashboard reflects engagement; reward rules unlock; staff redeem | D1, W1, W2 |

## Information architecture

- **Organization level** (64 px ink rail): Events, Booths, Audience (locked, "later"), Settings.
- **Event workspace** (240 px sidebar): Overview, Registration, Quests, Booths & Media, Rewards, Participants, Reports, Event settings, plus "View participant experience".
- **Settings** sub-nav: Team & roles, Consent & privacy, Integrations & API, Audit log, Organization & brand, Billing (later).
- **Participant** (mobile web, no app): bottom tabs Pass · Quests · Moments · Rewards. Quest screens keep the bottom tabs too (16 Oct 2026).
- **Booth console**: tablet landscape 1180 × 820, state always visible in the top strip.
- **Staff redemption**: phone screen that scans reward QRs (W2).

## Quest types

> **Superseded (22 Oct 2026):** the product is now organised by the stages in `docs/journey-mapping.md` (6 since 2 Nov 2026); rewards, points and the Explore types were dropped and their screens archived. The table below is kept as history.

Every quest = **shared core** (name & cover, instructions, schedule, eligibility, attempts & cooldown, points, success/failure messages) + a **type module** with only the settings that type needs. Every type writes the same **Quest Attempt** record (start, end, status, score, evidence), so reports and the participant timeline work for all of them.

| Type | Release | Sample quest | Where | How it counts | If it goes wrong | Organizer | Guest flow |
|---|---|---|---|---|---|---|---|
| Photo mission | MVP 1 | Volt Portrait · +20 | Booth B-01 Volt Wall | Booth scans pass; first Ready asset completes it | Retake free; goes only spent on success | Q3 | T1a–c |
| AI photo / video | MVP 2 | Finish Line Frame · +30 | Booth B-02 Finish Arch | Booth scans pass; guest approves the styled photo | AI failure refunds the go; 1 free redo in 10 min | Q6 | T2a–c |
| QR checkpoint | MVP 3 | Hydration Check-in · +10 | Poster at Zone C tent | Guest scans poster with phone, or staff scan the pass | Repeat scans ignored | Q7 | T3a–c |
| E-Stamp | Beta (MVP 3) | 5K Lap Stamps · +25 + ฿200 voucher | 5 lap flags | Phone scans each flag; Lap 5 marshal-verified | "Already stamped", nothing changes | Q4 | T4a–e |
| Quiz | Planned (MVP 3) — concept | Night Run Trivia · +15 | Phone | 4 of 5 within 60 s | 2 tries, best counts | Q8 | T5a–c |
| Online game | Planned (MVP 3) — concept | Volt Reaction · +10 | Phone | Best of 3 under 300 ms, server-timed | Early tap restarts round; impossible times rejected | Q9 | T6a–c |
| Social action | Later — concept | Share your finish · +5 | LINE / own socials | Verified LINE follow earns points; story shares self-reported | Unverifiable actions earn badges, never points | Q10 | T7a–c |

## Product rules the designs rely on

**Identity & consent**
- One **Member ID** (CAPTURES ID) per person with a **common profile** (nickname, phone, optional email / birth year / gender) shared across events since 24 Oct 2026. Each event creates an **Event Participation** (event answers, brand consents, attempts, media). Event data never crosses events; a brand sees common fields only for people who joined its event and agreed to share. See `docs/data-model.md`.
- The **pass QR** is a signed, event-bound token with no personal data. A duplicate registration resends the existing pass (no second record). Re-issuing rotates the token and expires the old link; the Member ID never changes.
- Privacy-notice acknowledgement (versioned, e.g. v3.0) is separate from marketing consent (versioned, e.g. v2.1). Guests can withdraw consent from the pass page. Retention date is set per event (sample: 16 Apr 2027).
- Exports check consent and role permissions and are written to the audit log.

**Quests & booths**
- Attempts are spent **only on success**; capture or AI failures never use a go.
- Photo mission completes when the first asset is Ready (alternative "booth confirms capture" exists as a setting).
- Booth health: Online = heartbeat within 30 s; Offline = none for 90 s (operator + admins notified; sessions in progress kept locally and synced). Booth callbacks are idempotent on session ID.
- Booth pairing via one-time code (sample KNT-4F7Q). Booth connector flow: scan → resolve participant → capture session → asset upload → completion callback.

**Rewards**
- Every quest completion re-evaluates reward rules for that participant; a match creates one Reward Transaction, never twice for the same participant and reward.
- Stock is reserved at unlock and released if unredeemed at event end.
- Physical rewards: staff scan the separate **reward QR** (the pass QR doesn't redeem). Codes are shown in the wallet. Unlocks need no redemption. Reversals are logged.

**Roles** (S1): Event Admin, Organizer / Analyst, Booth Operator, Reward Staff, Read-only Viewer. Least privilege; contact details masked unless granted; grants are audited.

## Sample world (keep it consistent)

- Organization **Kinetic Apparel** (fictional brand). Admin Krit C.; team Ploy Anantachai (Organizer/Analyst), Beam Siriwat (Booth Operator), Fah Jitpakdee (Reward Staff + Booth Operator), Ton Lertsak (agency Viewer).
- Live event **Kinetic Night Run — Bangkok**, Sat 17 Oct 2026, 16:00–22:00 ICT, Benjakitti Park, start village at Gate B. 2,418 / 3,000 registered · 1,732 checked in · 3,906 media.
- Other events: Kinetic Pop-Up — Siam Square (24–25 Oct, published), Trailhead Expo 2026 (14 Nov, draft), Kinetic Pop-Up — Chiang Mai (draft), Sunrise Yoga Fest (completed), Court Kings 3x3 Finals (completed).
- Booths: B-01 Volt Wall (Pro, photo/GIF/print/group), B-02 Finish Arch (Booth AI), B-03 Roamer 1 (Mobile, offline), B-04 Studio Kiosk, B-05 Pop-Up Cube (disabled).
- Quests tonight: Volt Portrait (photo, 20 pts), Finish Line Frame (AI photo “Neon Finish”, 30), Hydration Check-in (QR, 10), 5K Lap Stamps (E-Stamp, 25 + voucher), Crew Photo (Group) (draft, 15).
- Rewards: Finisher Tee (≥ 50 pts), Volt Sticker Pack (first photo mission, auto at booth), ฿200 Kinetic voucher (all 5 stamps), Early access · Siam Square Pop-Up (Finish Line Frame completed).
- Guest **Nattaya Srisawat**, CAP-7K2M-Q9X4, nattaya.s@example.com. Timeline: registered 09:14 (via Instagram) · duplicate attempt 15:20 · checked in 17:58 · Hydration 18:05 · Lap 1 18:12 · AI photo 18:22 · Lap 2 18:30 · Lap 3 18:38 · Volt Portrait 18:41 (Finisher Tee unlocked at 50 pts) · Lap 4 18:44 · Lap 5 19:02 (card complete, 85 pts).
- IDs: sessions CS-20261017-04812 (Volt Portrait), CS-20261017-04802 (AI); reward transaction RT-118211; reward QR RW-7K2M-TEE1.
- **Participant screens (P/T/K, Thai) now use a different sample:** NIKE · UNLOCK YOUR MOVE, guest Best, Move Pass #NMV-03842 — see `docs/journey-mapping.md`. Since 22 Oct 2026 the organizer screens use the Nike Move Bangkok sample too (Sat 24 Oct 2026, Siam Square, org Nike Thailand); the Kinetic sample below only remains on on-hold screens (W, Q, DS).
- All numbers are illustrative.

## Data model (proposal derived from the designs — confirm before building)

**Superseded on 24 Oct 2026 by `docs/data-model.md`** (common profile vs event data). The table below is the earlier version.

| Entity | Key fields | Notes |
|---|---|---|
| Organization | name, brand, retention defaults, cross-event policy | owns events, booths, team |
| TeamMember | user, role, event scope, extra grants | grants audited |
| Event | name, dates, venue, capacity, status (Draft → Published → Live → Completed → Archived), theme lock | |
| RegistrationForm | fields (type, required, options), version | per event |
| Participant | member_id | person-level; holds only the ID |
| EventParticipation | participant, event, form answers, source, check-in time, points | everything event-specific |
| ConsentRecord | participation, kind (privacy / marketing), version, given/withdrawn at | |
| PassToken | participation, token, issued/rotated at, status | signed, event-bound |
| Quest | event, type, core settings, type config (JSON), status | shared core + module |
| QuestAttempt | quest, participation, start, end, status, score, evidence, session | one model for all types |
| Checkpoint | quest, code, location, verification mode | QR checkpoint & E-Stamp |
| Booth | device id, type, capabilities, firmware, status, heartbeat | org-level |
| BoothAssignment | booth, event, quest, session behaviour | |
| CaptureSession | booth, participation(s), quest, state, timestamps | idempotent callbacks |
| MediaAsset | session, participation, kind (photo/GIF/video/AI), status, original link | |
| RewardRule / Reward | type (physical/code/unlock), unlock rule, stock, variants, per-person limit | |
| RewardTransaction | reward, participation, state (unlocked/redeemed/reversed), staff, time | |
| Badge (later) | participation, badge | self-reported social actions |
| Export / AuditLog | who, what, purpose, fields, time | |
