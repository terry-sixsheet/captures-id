# Admin side vs customer journey — gap audit (22 Oct 2026)

**Rule:** the customer journey is the source of truth (8 stages, Nike Move Bangkok sample, no rewards / points / chances, Profile page with promotions). The back office must let an organizer **set up, run and see results for every customer feature**. Spec used: `docs/journey-mapping.md` plus the decisions log.

## Verdict

Only **B6 Live Gallery, B7 Play Booth staff and M1 Promotions** match the current journey. The other ~30 admin screens still describe the older Kinetic Night Run product: work is organised by **quest types with points, attempts and rewards**, not by the 8 stages. An organizer could set up registration basics, a photo booth and an AI booth (partly), but **could not set up** the stage list, 03 Play, the frames rule, 07 Game as free play, or the Profile interests — and the dashboard, participant 360 and exports don't show the new data.

## Stage by stage

| Stage | What the organizer needs | Today | Status |
|---|---|---|---|
| All | Turn the 8 stages on/off, order and rename them; see stage completion | Q1 quest list / Q2 type picker (quest types, points) | **Missing** — no stage builder |
| 01 Attract | Campaign line, landing copy TH/EN, brand theme, LED attract screen (K1) | E2 wizard + E4 settings: theme, logo, language, URL, landing preview | **Partly** — no campaign/landing copy, no LED screen setup |
| 02 Register | Nickname, phone-first contact (SMS), distance + how often → runner group → start zone; #NMV pass numbering; SMS/e-mail templates; 2 consents; duplicate = resend | R1 form builder, R2 settings, S2 consent | **Partly** — email-first, "Full name", no distance/frequency/group/zone rules, no #NMV numbering or templates, a reward T-shirt field |
| 03 Play | Booth games + score unit, 4 quiz questions (no right/wrong), answer → Move Type mapping, result-QR expiry, staff phone | B7 staff phone ✓; Q8 quiz (on hold, right/wrong + points) | **Missing setup** — B7 only uses settings nobody can set |
| 04 Capture | Frames library, group → frame suggestion, Capture booth, print, queue | Q3 photo mission (frames list, booth, print) + B2/B3 | **Partly** — no group → frame rule; B3 operator still picks Kinetic frames and scores "+20 pts" |
| 05 AI | Worlds (City Runner, Future Track, Air World, Street Culture), 6 s vertical video, free recreate | Q6 AI config (Kinetic styles, 4 s video, 10-min redo, points) | **Partly** |
| 06 Live Gallery | Review / approve / hide / export; display consent v1.0 text; upload on/off; slideshow settings | B6 ✓ (export settings only) | **Mostly** — consent text/version and upload switch not in settings |
| 07 Game | Games on/off, duration/rounds, free play, best score kept, Game Booth K4 | Q9 (on hold: points, leaderboard bonus, 1 play/hour, prize wheel) | **Missing** as free play |
| 08 Profile | Interest list, LINE OA follow, promotions | M1 ✓ (chips miss Football / Nike events; no group targeting in the editor) | **Partly** — no interest-list setup, no LINE OA integration |
| Privacy | Privacy v3.0, marketing v2.1, **display v1.0**, retention, requests | S2 (two consents, 180-day default) | **Partly** — display consent missing; LINE not a marketing channel |
| Help | SMS OTP recovery, FAQ, support contact | R2 "recover via contact method" | **Partly** |
| Results | Stage funnel, runner groups, Move Types, quiz breakdown, Live Gallery, game play, promotion views/taps | D1 dashboard (quest completions, Finisher tees, rewards funnel) | **Conflicts** |
| Participant 360 | Group, zone, Move Type, quiz answers, stages done, media, AI world, game bests, Live Gallery, interests, LINE follow, 3 consents | R4 (3/5 quests, 60 pts, rewards panel, shares) | **Conflicts** |
| Exports | Above fields + consent checks for all three consents | D3 (quest results, reward records, tee sizes) | **Conflicts** |

## Things that contradict the customer journey (fix everywhere)

- **Points, rewards, attempts, cooldowns** — Q1–Q6, B2–B5, E2–E5, R3, R4, D1, D3, Main, IA ("+20 pts", "Finisher Tee", "attempt 1 of 2", "Rewards 876 redeemed").
- **Quest types as the organising idea** — sidebar "Quests 5", Q1/Q2, Main sitemap, IA flow, E2 "Quests" step with E-Stamp / QR checkpoint.
- **Roles and integrations for rewards** — S1 "Reward Staff"; S3 webhook "reward.unlocked"; E4 "Booth Operator, Reward Staff".
- **Email as the default contact** — R1, R2, R3, R4 (spec: phone + SMS first).
- **Social sharing** — "share links · watermark", "shares" counts (E4, Q3, Q5, R4, Main).
- **Old sample world** — Kinetic Night Run 17 Oct, Volt Portrait, Hydration Check-in, Lap Stamps, Nattaya; B6 still shows Kinetic booths. Customer side, B7 and M1 use Nike Move Bangkok 24 Oct.
- **Old interest list** — Running / Cycling / Yoga / Photography (R1, D1, D3) vs Running / Sneakers / Football / Training / Nike events.
- **Booth types** — B1 knows only Booth Pro / AI / Mobile / Kiosk; no Play Booth, Game Booth (K4) or LED attract (K1).

## What to build (proposal — order matters)

**Status 22 Oct 2026: A–E all done.** Every active admin screen now follows the 8-stage journey and the Nike Move sample (generated by `stages.py` + `admin2.py`). On hold and unchanged: W1–W3, Q1–Q10, DS boards.

**A. Structure (makes the journey visible)**
1. **Journey / stage builder** — replaces the Quests list: the 8 stages in order, on/off, rename, booth per stage, completion counts; each stage opens its setup. Sidebar "Quests" → "Journey".
2. **Update Main + IA-ConnectedFlow** — 8-stage sitemap and data flow, no rewards.

**B. Stage setups (makes each stage possible)**
3. **Attract setup** — campaign line, landing copy TH/EN, theme, LED (K1) screen content.
4. **Play setup** — booth games + score unit, 4 quiz questions, answer → Move Type mapping, result-QR expiry (feeds B7).
5. **Capture setup** — frames library + group → frame rule, Capture booth, print (rework Q3).
6. **AI setup** — the 4 worlds, 6 s vertical video, free recreate (rework Q6).
7. **Game setup** — games on/off, duration/rounds, free play, best score (rework Q9, off hold).
8. **Profile setup** — interest list, LINE OA follow (and link to M1).

**C. Registration, privacy, team, integrations (updates)**
9. R1 fields (nickname, phone-first, distance, how often) + group/zone rules; drop the T-shirt field.
10. R2 phone/SMS first, #NMV numbering, message templates, SMS OTP.
11. S2 add display consent v1.0; LINE as a channel; event retention date. 12. S1 roles: Play Booth staff, Live Gallery reviewer, Promotions editor (drop Reward Staff). 13. S3 SMS provider, LINE OA, projector export (drop reward webhooks).

**D. Results (updates)**
14. D1 stage-funnel dashboard. 15. R3 columns/filters (group, zone, Move Type, stages, Live Gallery, resend pass). 16. R4 participant 360 rebuilt around the Profile page data. 17. D3 export fields. 18. D2 filters (frame, AI world). 19. M1 small fixes.

**E. Booths (updates)**
20. B1 booth types (Play, Capture, AI, Game, LED). 21. B2 assign booths to stages. 22. B3/B4/B5 remove points and attempts; show the frame the guest picked.

Plus: switch every admin screen to the Nike Move Bangkok sample, and put E2–E5 rewards/points copy away.

Size: about **7 new or rebuilt setup screens** (A1, B3–B8) and **~20 updates** to existing screens.
