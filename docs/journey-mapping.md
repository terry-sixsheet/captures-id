# Customer journey ↔ quest types (16 Oct 2026, updated 22 Oct 2026)

Source of truth for the participant journey: **"New Age Org Customize Features" (PDF)** — NIKE · UNLOCK YOUR MOVE.
One Move Pass QR / session joins every booth, so the guest never types details twice.

**2 Nov 2026 (Krit): 6 stages.** 05 AI and 06 Live Gallery are part of **04 Capture** (config in J4, guests see them in the Captures booth tab P6); the booth makes the AI image. Game is now **05**, Profile **06**. The table below still shows the older 8-stage numbers for history; `docs/decisions.md` has the details.

**24 Oct 2026 — CAPTURES ID platform (Krit):** one CAPTURES ID per person, many events. Guests sign in with phone + SMS code (H2) or reach an event from its direct link; P2 steps 2–3 are the CAPTURES ID part (common profile, filled in for returning members — Best already has one from Kinetic Night Run), steps 4–6 are Nike’s own questions and consents. H1 lists events; H3 holds the common profile and the consents per brand. P7 shows common details (edit in H3) and this event’s details separately. See `docs/data-model.md`.

**23 Oct 2026 changes (Krit):** 01 is a static page · 02 has 6 steps, each question with a type (interests = multiple choice, step 5) · 03 is a fixed list of offline booth games → quiz → scan staff QR → result · 04 shows 5 steps (QR → booth scans → photo → wait → download) · 05 is a full custom upload page · 06 Live Gallery lives in the Captures booth tab (T7 archived) · 07 has 4 game types with results · 08 Profile = registration details (read-only) + results per quest, done when opened.

**22 Oct 2026 changes (Krit):** the journey is now **8 stages** — 09 Re-engage ("Your next move") is removed (P11 archived). 06 Share became **Live Gallery**. 03 Play is an **offline booth game + quiz + scan the staff QR**. 08 CRM shows a **summary of everything played and all quiz answers first**. Bottom menu labels: เส้นทาง → **Quest**, Captures → **Captures booth**, รางวัล → **โปรไฟล์** (Profile tab, CRM — no rewards or points).
Look: CAPTURES soft UI (light, sentence case) with the Nike swoosh and Nike black/white/Volt only on key moments. Admin screens use the same Nike Move sample (since 22 Oct).

## Stage → screens → quest type

| PDF stage | What the guest gets | Phone screens | Booth screen | Quest type (shared engine) |
|---|---|---|---|---|
| 01 ATTRACT · Enter the Nike world | Curiosity, an arrow to Register — **static page**, no logic | P1 landing | K1 Attract LED | — |
| 02 REGISTER · Create your Move Pass | Move Pass #NMV-03842 + runner group (Marathon / Half / Fun run) | P2 (6 steps: welcome, nickname *short text*, phone *phone*, distance + how often *single choice*, interests *multiple choice*, consents *checkbox*) → P3 | — | — |
| 03 PLAY · Find your move | Picks a game from a **fixed list** (Touch Reaction / Movement tracking), plays it offline at the Play Booth with staff, answers the quiz (single choice, optional), then **scans the staff QR** and sees the result: Move Type (Speed / Power / Energy) | T5a pick a game, T5b quiz, T5c scan → result | — (staff phone B7) | **T5** (was Quiz) |
| 04 CAPTURE · Capture your move | 5-step tracker: show QR → booth scans → photo taken → wait for photos → download; frame suggested from the runner group | P6 Captures booth | — (staff console B3) | **T1** Photo |
| 05 AI · Create your Nike world | **Full custom page**: upload a photo (camera / album / Captures photo) → AI image + 6 s video; make a new one / download | T2a upload, T2b processing, T2c result | — (no AI booth, 25 Oct) | **T2** AI photo/video |
| 06 LIVE GALLERY · Show your move | In the **Captures booth tab**: picks a photo, ticks display consent, sends it; staff choose again in B6 | P6 (lower part) · T7a–c archived 23 Oct | — (projector not ours; B6 exports) | **T7** (inside P6) |
| 07 GAME · Move & play | **4 game types**: speed (Tap challenge), reaction (Reaction), memory (Memory), fun (Spin wheel, no score). Result after each game; best per type to the profile. Free play, no prizes | T6a hub, T6b/d/e/f games, T6c my results | K4 Game | **T6** Online game |
| 08 PROFILE · Your Nike profile | **One Profile page = the Profile tab**: registration details (read-only) + one result card per quest that is on + offers + LINE follow. No questions; done when opened | P7 Profile | — | — |
| ~~09 RE-ENGAGE · Your next move~~ | Removed from the journey 22 Oct 2026 | P11 archived | — | — |

Other: P4 Quest map, P5 privacy (PDPA), P8 help & recover, P9 edge states. Archived 22 Oct 2026: T1a–c, K2, T3, T4 (Explore), P10, P11; 23 Oct 2026: T7a–c.
File names (e.g. `T5a-Quiz-Intro`) were kept so organizer screens still link to them; canvas titles show the new meaning.

## Rules used in the screens

- **No rewards, no points, no game chances** on the participant side (22 Oct 2026). Games are free play; scores, quiz answers and every stage are **play data** shown back in the Profile tab (P7) on the Profile page (P7).
- **Profile tab = the guest's CRM page:** stats (stages, photos, best game), recent activity, and promotions from the brand matched to interests and Move Type — shown only with marketing consent, switch-off on the privacy page.
- Play is an experience, not a prize game.
- A failed capture or AI run is retried free.
- Live Gallery earns nothing extra; it lives in the Captures booth tab and sending a photo needs display consent.
- Live Gallery display consent is its own consent (v1.0), separate from privacy and marketing, asked each time a photo is sent and withdrawable from the privacy page; staff check photos before they show. The projector / slideshow is not part of LOOP yet — the back office lists the submitted photos instead: **B6 Live Gallery** (approve / hide / export ZIP + order.csv for the projector).
- Play results come in by the **guest scanning the staff's QR** (reverse of the old staff-scans-guest stamp). Fallback: staff scan the Move Pass. Staff side: **B7 Play Booth staff** (record score → one-time result QR, 2 min).
- Privacy and marketing consent stay separate and versioned.

## Sample story (Sat 24 Oct 2569, Siam Square)

Best registers 14:02 (6 steps, interests Running · Sneakers · Nike events) → Play 14:07–14:09 (picks Touch Reaction, 32 hits, quiz 4/4, scans staff QR → Speed 75%) → Capture 14:15 (Half 21K frame, 4 photos, downloads) → AI 14:18–14:20 (uploads the Captures photo → City Runner) → Live Gallery 14:24 from the Captures booth tab (on screen ≈ 14:30) → Game 14:30 (Tap 8,420 · Reaction 241 ms) → Profile 14:36 (registration details + results per quest + offers for Speed).
