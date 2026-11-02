# Data structure — CAPTURES ID (mock, 24 Oct 2026)

Proposal for the mock-up phase. Nothing is built yet; confirm before development.
Decided with Krit on 24 Oct 2026 (see `docs/decisions.md`).

## The idea in one line

**One CAPTURES ID per person, many events.** A person's own details live once, in CAPTURES ID.
Everything that belongs to one event (its questions, results, photos, the brand's consents) lives with that event.

```
CAPTURES ID (platform, CAPTURES soft UI)
│
├── Member ─────────────── common profile: nickname, phone, email, birth year, gender
│     └── PlatformConsent  CAPTURES ID privacy notice (once, at sign-up)
│
└── Event (own look + direct link, e.g. captures.id/e/nike-move-bkk)
      ├── EventParticipation ── one per Member per Event: event answers, Move Pass, group, zone
      │     ├── EventConsent ── share with the brand (required to join) · brand marketing · display on screen
      │     ├── QuestAttempt ── one record per stage played (same shape for every quest type)
      │     └── Media ──────── photos, GIF, AI image, video
      ├── EventLook ────────── logo, colours, fonts, hero image, slug, public / private
      ├── StaticPage + Block ─ landing, LED, pass, help, privacy text — built from blocks
      ├── Quest (stage) ────── Attract, Play, Capture (with AI and Live Gallery), Game, Profile — on / off + settings
      └── Offer ───────────── promotions shown in the event's Profile tab
```

## Two layers of data

| | Common profile (CAPTURES ID) | Event data (e.g. Nike Move Bangkok) |
|---|---|---|
| Owner | CAPTURES (platform) | The brand running the event, for its own participants |
| Who can see it | The member; CAPTURES admins | The brand's team — only for people who joined their event and agreed to share |
| What is in it | Nickname, phone (login), email (optional), birth year (optional), gender (optional), platform privacy consent | Event questions (distance, how often, interests), Move Pass, group, zone, brand consents, quest results, media, offer views |
| Asked when | Once, at sign-up. Filled in automatically for every later event | When joining that event — only the event's own questions |
| Can the guest change it | Yes, in **My CAPTURES ID** (phone change needs an SMS code) | No — answers are fixed after joining; staff fix mistakes |
| Deleted when | The member deletes their CAPTURES ID | The event's retention date (Nike: 3 months → 24 Jan 2027), or when the member leaves the event |

## Entities

| Entity | Key fields | Notes |
|---|---|---|
| **Member** | member_id, nickname, phone (unique, verified by SMS code), email, birth_year, gender, created_at | The common profile. One per person. Login = phone + SMS code (OTP). |
| **PlatformConsent** | member, kind = `captures_privacy`, version, given / withdrawn at | Accepted once at sign-up. Versioned. |
| Organization | name, brand, retention default | A brand / client (Nike Thailand, Kinetic Apparel). Owns events and team. |
| TeamMember | user, role, organization, event scope | CAPTURES staff can also see Members; brand staff can't. |
| **Event** | organization, name, dates, venue, status, **slug**, **visibility** (public / private) | Public events are listed on the events hub; private ones open only from the direct link. |
| **EventLook** | event, logo, colours (3), fonts, hero image, theme on/off per key moment | Each event's own look. The platform pages stay CAPTURES soft UI. |
| **StaticPage** / **Block** | event, page (landing, LED, pass, help, privacy), ordered blocks (hero, how it works, button, logos, FAQ, text, image) | Static parts are made of blocks so they're easy to change in the admin. |
| RegistrationForm | event, questions (type, required, options), version | **Event questions only.** Common fields come from Member and are never asked again. |
| **EventParticipation** | member, event, answers, Move Pass number, group, zone, joined_at, source (hub / direct link / booth) | One per member per event. Joining a second event creates a second one. |
| **EventConsent** | participation, kind (`share_with_brand` required · `brand_marketing` optional · `display` per photo), version, given / withdrawn at | Separate per brand. Withdrawing `share_with_brand` = leaving the event. |
| PassToken | participation, token, issued / rotated at | Signed, event-bound, no personal data. |
| Quest | event, stage (01–08), type, on / off, settings (JSON) | Shared core + type module (unchanged rule). |
| **GameType** | key (speed, reaction, memory, fun), result rule (higher / lower / no score), unit | Platform-level list. Each event's games are custom-built on a type. |
| Game | event, game_type, name, settings | The custom game for that event. |
| QuestAttempt | quest, participation, status, score / result, evidence, session_id | One shape for every type. Booth callbacks idempotent on session_id. |
| BoothSession | booth, participation **or held phone number**, session_id, status, frame | **Phase 1:** CAPTURES booth software connector (scan → shoot → upload → done). A session started with a typed phone number is *held* (no participation yet) until the owner claims it with an SMS code (H10); unclaimed after 7 days → deleted. |
| Media | participation, kind (photo, GIF, AI image, video), status, live_gallery status | |
| Offer | event, content, targeting (Move Type × interests × group), order | Shown only with `brand_marketing` consent. |
| **PointRule** | event, stage, points, limit (once / per session / per game + cap), trigger | Per event (W1). Points only on success. Off by default. |
| **PointEntry** | participation, rule, points (+/−), source (stage, booth session_id, staff adjust), at | The ledger. Unique on (participation, source) so a booth session reported twice adds points once. Balance = sum. |
| **Coupon** | event, name (TH/EN), cost in points, stock, per-guest limit, redeem-until, code source (brand CSV / generated pickup) | Per event (W2). |
| **CouponCode** | coupon, code, status (free / issued / used / expired), issued to, used at, used by | One-time codes; brand codes uploaded, pickup codes generated (`NMV-TOTE-7K2M`). |
| **Redemption** | participation, coupon, code, points spent, at | One per redeem; spends points and takes one code in a single step (W3). |

## Rules that change (24 Oct 2026)

- **Was:** "Nothing crosses events unless the org turns on cross-event matching."
  **Now:** the *common profile* is shared across events by design (it belongs to the member and CAPTURES ID). *Event data* still never crosses events: Nike can't see a guest's Kinetic results, and vice versa.
- A brand sees a member's common fields only after the member joins the brand's event and agrees to share (`share_with_brand`).
- Joining with a phone that already has a CAPTURES ID → sign in with an SMS code, the common profile is filled in, only the event questions are asked. Joining the same event again → the same Move Pass is resent (unchanged).

## What to build first (quest side)

1. **Capture ↔ CAPTURES booth software** (BoothSession, Media, the 5-step tracker) — Phase 1.
2. Everything else (Play, Capture's AI and Live Gallery, Game, Profile) — settings in the admin, related to each other through the event's stages.

## Screens that show this structure

- Guest: **H1** events hub · **H2** sign in / create CAPTURES ID · **H3** My CAPTURES ID (common profile + events joined + consents per brand) · **H4** event page · **H5** quick join · **H6** edit profile / change phone · **H7** manage / leave an event · **H8** delete CAPTURES ID · **H9** past event · **P2** join an event (CAPTURES ID part + event part) · **P7** event profile (common details link + event answers + results).
- Admin: **A2** team sign-in (email code; brand teams see only their event) · **A1** members (CAPTURES staff only) · **M2** promotion approval · **E6** event look & link · **R1** form (common fields locked + event questions) · **S2** consents (platform + per brand) · **J2** static pages from blocks · **J6** game types.

## Points and coupons (26 Oct 2026)

- **Per event only.** A guest has a separate balance in each event; points and coupons never cross events or brands.
- **Booth → points:** the CAPTURES booth reports *session complete* through the booth API; the system adds the Capture points once per session ID (re-sends and offline sync never double up).
- **Coupons are codes:** redeeming spends the points and assigns one unused code in one step; store codes come from the brand (CSV), pickup codes are generated and staff mark them used (W3).
- Screens: guest C1 points & coupons, C2 redeem, C3 my coupon code; admin W1 point rules, W2 coupons, W3 redemptions & code check.

## Phone number typed at the booth (26 Oct 2026)

- The guest types a phone number on the booth instead of scanning. The session, its media and its points are stored as **held for that number** in this event.
- The system sends one SMS with a link. The owner proves the number with an SMS code; then the held session moves into their CAPTURES ID and Event Participation (new number → quick sign-up + share-with-brand consent first). Points are added only then.
- Nothing held is visible to anyone before the claim, so a mistyped or someone else's number leaks nothing. Unclaimed after 7 days → deleted.
