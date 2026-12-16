# CAPTURES ID — hand-off to the development team

_Prepared 16 Dec 2026. Repo: `terry-sixsheet/captures-id`, branch `main`. Owner: Krit (CAPTURES)._

Start here. This page tells you what has been built, how to run it, how it works, and what has to happen before it goes live.
After this page, read `CLAUDE.md` (project rules) and `docs/product.md` (the product idea).

> **The code is the source of truth.** Everything in `docs/` (design boards, PDFs, `decisions.md`, `screens.md`) and
> `code/BUILD-NOTES.md` stopped being updated in mid-November 2026. They explain the thinking behind the product but can
> differ from the app. When they disagree, the app wins. Known differences are listed in [Stale documents](#10-stale-documents).

---

## 1. What CAPTURES ID is

A web platform for brand events that starts with the event. A guest has **one CAPTURES ID** (sign in with a phone number and a code)
and can join many events. In each event they register and agree to consent, get a **QR pass**, take photos at the **Captures photo booth**,
earn **points**, swap points for **coupons**, and see their photos and results in their **profile**. Event teams set up and run their
events, then download results from the admin side. CAPTURES staff see every event.

## 2. Where it stands

| Area | Status |
|---|---|
| UX/UI design | Done (Oct–Nov 2026). Boards in `docs/design/`, live canvas at https://claude.ai/artifact/CRdz26hJ5m61CE7ZSWkgXQ |
| **MVP app** | **Built and tested, running locally only.** Events hub · CAPTURES ID sign-in & profile · register & pass · Captures booth tab · points & coupons · missions · profile, plus the admin side for all of these and the booth API |
| Phase 2 | Built and tested, **switched off** (`PHASE2=off`): 03 Play (offline booth games + quiz), 05 online Game (4 games), AI image, Live Gallery. Guests never see it; admin shows it under "Coming soon" |
| Database | PostgreSQL 18 + Prisma 6, 27 tables, 10 migrations |
| Hosting | **Not chosen.** Nothing is deployed |
| SMS / email | **Not connected.** Mock mode: every code is `123456`, messages only go to an outbox table |
| Captures Booth (the booth company's cloud) | **Waiting for their final API spec.** A mock is built in. See [section 8](#8-captures-booth-integration-waiting-on-the-booth-company) |
| Tests | All green on 11 Dec 2026: `test-mvp.py` 206/206 · `check-routes.py` 70 routes, 0 issues · `mobile-check.py` 34 screens × 4 phone sizes, 0 findings · `walk-journey-sync.py` 54/54 |

## 3. Run it locally

**You need:** Node 20+ (tested on 22), PostgreSQL 18, Git. To run the test scripts you also need Python 3.12 with Playwright
(`pip install playwright` then `python -m playwright install chromium`).

```bash
git clone https://github.com/terry-sixsheet/captures-id.git
cd captures-id/code
cp .env.example .env            # then set PLAY_QR_SECRET to a long random string
```

1. **Create the database.** Run `code/db/create-db.sql` as the `postgres` superuser. It creates user `captures` (password `captures`, for development only)
   and database `captures_id`. On Windows you can double-click `code\db\Create Database.bat`.
2. **Tables and sample data:** `npm install` then `npm run db:setup` (migrate deploy + generate + seed). The seed is safe to run more than once.
   It upserts the sample organisations, events, staff and coupons, and **resets the sample guest "Best"**.
   - If Krit gave you a database dump, restore it **instead of** seeding:
     `pg_restore -h 127.0.0.1 -U captures -d captures_id --no-owner --no-privileges captures_id.dump`, then `npx prisma migrate deploy && npx prisma generate`.
     Do not seed after a restore.
3. **Run:** `npm run dev` → http://localhost:3000, or `npm run build && npm start` for a production build.
   On Krit's PC, ports 3000, 3001 and 3100 are used by other projects, so there the app runs on **3200**
   (launch config `web-prod-3200` in `.claude/launch.json`).

**Sign in for testing** (the code is always `123456` while `MESSAGING=mock`):

| Who | Where | Login |
|---|---|---|
| Sample guest "Best" | `/id/me` | phone `0812344821` |
| CAPTURES staff (sees all events, Users) | `/admin/sign-in` | `krit@captures.co` |
| Event team (sees Nike Move Bangkok only) | `/admin/sign-in` | `fah.j@nike.example` |

Useful pages: `/` events hub · `/e/nike-move-bkk` an event · `/admin` organiser side · `/admin/project` project overview (features by phase, market notes, every screen).

## 4. Repo map

```
CLAUDE.md                  project rules (read it) — written for Claude Code, useful for people too
HANDOFF.md                 this page
.claude/launch.json        local run configs (dev / prod, ports)
.claude/skills/captures-soft-ui/   the CAPTURES design system: colours, type, components, copy voice
docs/                      design phase: product, data model, design boards + tools, PDFs (frozen, see section 10)
code/                      THE APP
  prisma/schema.prisma     data model;  prisma/migrations/  history;  prisma/seed.ts → src/server/seed-data.ts
  db/                      create-db.sql (+ Windows .bat)
  src/app/                 routes (Next.js App Router)
    page.tsx, id/…         CAPTURES ID: events hub, sign-in, My CAPTURES ID, edit/delete, claim photos by phone
    e/[slug]/…             one event: landing, register, pass, missions, captures, points, profile, help, privacy (+ phase 2: play, games, ai, quests)
    admin/…                organiser side (team sign-in): events hub, users, and per event e/[slug]/…
    booth/…                guest-facing booth screens (phase 2)
    api/state, api/act     guest state (read) and typed actions (write)
    api/admin/*            organiser reads (each route starts with gate())
    api/booth/*            booth software API (identify → media → done)
    api/mock-booth-cloud/* pretend Captures Booth cloud (local testing only)
    api/files/[...key]     serves uploaded images
  src/server/              all server logic: state.ts, actions.ts, admin*.ts, booth.ts, boothcloud.ts, staff.ts, session.ts,
                           messaging.ts, storage.ts, missions.ts, promotions.ts, playqr.ts, seed-data.ts
  src/lib/                 shared client/server helpers: actions.ts (action types), demo.tsx (client store + act()), i18n.tsx,
                           phase.ts, booth-qr.ts, event-link.ts, sx.ts
  src/components/{guest,admin}/ui.tsx   the two UI kits
  src/data/                copy (Thai/English copy-en.json), sample content, feature list for /admin/project
  scripts/                 test and check scripts (Python + Playwright), booth simulator
  uploads/                 uploaded images (git-ignored)
```

## 5. How the app works

**Stack:** Next.js 15.5 (App Router) · React 19 · TypeScript 5.8 · Prisma 6.19 · PostgreSQL 18. The only extra package is `qrcode`.
There is no CSS framework: styles are inline, and `sx('css text')` turns a CSS string into a style object.

**Pages are client components.** Pages never talk to the database directly.
- **Guest read:** `GET /api/state` builds the signed-in guest's whole state (`src/server/state.ts`). The client store in `src/lib/demo.tsx` holds it.
- **Guest write:** every change is a typed action. Declare it in `src/lib/actions.ts`, handle it in `src/server/actions.ts` (`POST /api/act`),
  and call it from a page with `act({ type: '…' })`. Purely visual state (which tab, which step) stays in `useState`.
- **Admin read:** small `GET /api/admin/<thing>?event=<slug>` routes (`src/server/admin.ts`, `admin2.ts`).
- **Admin write:** `admin.*` actions in the same action list.
- **Admin security:** every `/api/admin/*` route starts with `gate(slug)`, and every `admin.*` action goes through `staffFor()` (`src/server/staff.ts`).
  **Do the same in every new admin route or action.** `middleware.ts` only redirects signed-out visitors and is not a security check.
  Roles: `captures` (all events plus Users) and `event` (only the events in `Staff.events`). Every admin write adds an `AuditLog` row,
  with the signed-in staff member as the actor.
- **Sign-in:** phone + one-time code for guests, work email + code for the team. Codes are rate-limited (`CODE_SENDS_PER_HOUR`); asking again
  within a minute returns the same code; 5 wrong tries kill a code. Session cookies are httpOnly and SameSite=Lax, and Secure when `COOKIE_SECURE=on`.
- **Messaging** (`src/server/messaging.ts`): one entry point for every SMS and email. In `mock` mode nothing is sent. Add a real provider as a driver here.
- **Storage** (`src/server/storage.ts`): one entry point for uploads. The `local` driver writes to `code/uploads/`. Only PNG, JPEG and WebP
  are accepted (checked by their first bytes), up to 5 MB, no SVG. Add a cloud bucket (S3 or GCS) as a second driver.
- **MVP / phase 2 switch:** `PHASE2` env, read through `src/lib/phase.ts` (`stageIsOn`, `extraIsOn`) and `src/server/phase.ts`. Phase 2 pages have a
  `layout.tsx` calling `phase2Only()`. Each event's own on/off switches live in `Event.journey` (JSON) on top of this.
- **Languages:** guest screens are Thai with an English switch (`t('ไทย', 'English')` from `useLang()`, copy deck `src/data/copy-en.json`).
  Admin screens are English only.
- **Production-build gotcha:** links to files from `/api/*` (exports, CSV) must be plain `<a>`, never `<Link>`. In production `<Link>` prefetches,
  which used to run exports and write audit rows. The `Btn` component already handles this.

**Data model:** `code/prisma/schema.prisma`. Main groups:
- *People:* `Member` (one CAPTURES ID per person, common profile), `PlatformConsent`, `Session`, `OtpCode`
- *Events:* `Organization`, `Event` (`journey` JSON = the event's setup), `EventParticipation` (everything a guest does in one event, plus the pass token), `EventConsent`
- *Booth & media:* `BoothSession`, `BoothQr` (our session IDs for the Captures Booth), `Media`, `QuestAttempt`
- *Points & coupons:* `PointRule`, `PointEntry`, `Coupon`, `CouponCode`, `Redemption`
- *Missions & promotions:* `PlayMission`, `MissionResult`, `MissionClaim`, `Promotion`, `PromotionHit`
- *Team & ops:* `Staff`, `StaffSession`, `StaffCode`, `AuditLog`, `OutboxMessage`

**Product rules that must not break** (full list in `CLAUDE.md` → "Product rules"):
- One CAPTURES ID per person. Event data never crosses events. A brand sees the common profile only for its own participants who agreed to share.
- Pass QR = signed, event-bound token with no personal data. Registering twice gives back the same pass.
- Booth callbacks are idempotent on the session ID. Points come in only on success, once per source.
- Points and coupons are per event and never cross events. Redeeming spends points and assigns one unique one-time code in a single step.
- Privacy notice and marketing consent are separate and versioned. Exports check consent and role, and are audited.

## 6. Environment variables (`code/.env`, template `code/.env.example`)

| Variable | Local value | Production |
|---|---|---|
| `DATABASE_URL` | `postgresql://captures:captures@127.0.0.1:5432/captures_id?schema=public` | managed Postgres, strong password |
| `DEV_OTP_CODE` | `123456` | unused once `MESSAGING=live` |
| `PHASE2` | `off` | `off` for the MVP |
| `CODE_SENDS_PER_HOUR` | `1000` (so tests can sign in often) | **`5`** |
| `MESSAGING` / `SMS_PROVIDER` / `EMAIL_PROVIDER` | `mock` / empty / empty | `live` + real providers (drivers to be written) |
| `APP_ORIGIN` | `http://localhost:3000` | the public URL (used in team invite emails) |
| `STORAGE_DRIVER` / `UPLOAD_DIR` | `local` / `uploads` | cloud bucket driver (to be written) |
| `DEMO_TOOLS` | `on` (test scripts need it) | **`off`** (turns off the reset/demo tools; the mock booth API stays on while `BOOTH_CLOUD=mock`) |
| `COOKIE_SECURE` | `off` | **`on`** |
| `PLAY_QR_SECRET` | any long random string | long random secret. If you change it, every printed mission/staff QR stops working |
| `BOOTH_CLOUD` / `BOOTH_CLOUD_URL` / `BOOTH_CLOUD_KEY` | `mock` | `live` once the booth company's API is agreed |

`code/.env` is never committed. Krit hands over real values separately, not through Git.

## 7. Tests and checks

The scripts drive the running app through its API and a real browser (Playwright). They need `DEMO_TOOLS=on`, and they create and delete test guests and
events, so **never point them at production data**. Run them against a production build (`npm run build && npm start`), not only `npm run dev`.
On Windows set `PYTHONIOENCODING=utf-8`.

```bash
APP_URL=http://localhost:3000 python code/scripts/test-mvp.py            # MVP rules + flows (206 checks)
APP_URL=http://localhost:3000 python code/scripts/check-routes.py        # every route: errors + sideways overflow (70)
APP_URL=http://localhost:3000 python code/scripts/mobile-check.py        # guest screens at 360/375/390/430 px (--shots saves pictures)
APP_URL=http://localhost:3000 python code/scripts/walk-journey-sync.py   # admin setup ↔ guest journey stays in sync (54)
APP_URL=http://localhost:3000 python code/scripts/walk-new-guest.py      # sign-up → pass → points as a new guest
# phase 2 only (PHASE2=on): test-all.py, test-games.py
npm --prefix code run typecheck
```

`code/scripts/booth-sim.ts` simulates booth software calling `/api/booth/*`.

## 8. Captures Booth integration (waiting on the booth company)

The photo booth belongs to the booth company, which runs its own cloud. **Do not build the real integration until their final spec arrives.**

Agreed so far (30 Nov 2026):
- Our app shows **their** ticket QR (`https://captures.<domain>/t/<ticketCode>?s=<sig>`, signed by them), so their kiosk needs no change.
  Our temporary QR format `CAPID1|event|customer|session|frame` (`src/lib/booth-qr.ts`) will be replaced by it.
- Their `GET /v1/events/:id` (event, frames with prices, thumbnails, kiosks) already gives us what we need.
- A free frame gives a free ticket straight away. A paid frame needs payment first.

Still needed from them (30 written questions were sent: `captures-id-integration-questions.pdf`, held by Krit):
1. Partner authentication for our server (HMAC, like their kiosk uses)
2. An API to create an order/ticket for our guest, carrying our `session_id` as the reference
3. Callbacks to us: *paid* → ticketCode + qrText; *shoot finished* → photo_share_url + cover image
4. One ticket per round (our guests can shoot several rounds)

Where it plugs in: `src/server/boothcloud.ts` (mock/live client, polling, turns a finished shoot into a normal `BoothSession` with photos and points once),
`/api/mock-booth-cloud/*` (the pretend cloud), the guest's Captures booth tab `src/app/e/[slug]/captures/`, and Capture setup in admin, where the event team types the booth event ID.

Separately, `/api/booth/*` (`src/server/booth.ts`) is our own booth API for CAPTURES' own booth software (identify by pass QR or phone → media → done).

## 9. Before going live (must do)

1. **Choose hosting** (app + managed PostgreSQL + file bucket) and set up backups. Guest data falls under Thailand's **PDPA**.
2. **Lock the booth API.** `/api/booth/*` currently has **no authentication**. Anyone who can reach it can identify a guest by phone and add media.
   Add per-booth keys or HMAC before exposing it.
3. **Connect a Thai SMS provider** (guest codes) and an **email service** (team codes, invites) as drivers in `messaging.ts`, then set `MESSAGING=live`.
4. **Cloud storage driver** in `storage.ts`, so uploads and booth photos are not kept on the app server's disk.
5. **Production env:** `DEMO_TOOLS=off`, `COOKIE_SECURE=on`, `CODE_SENDS_PER_HOUR=5`, real `PLAY_QR_SECRET`, real `APP_ORIGIN`, HTTPS.
6. **Seed:** production gets real staff accounts, not the sample seed. `npm run db:setup` runs the seed, so on production use `npm run db:deploy` (migrations only).
7. **Dependencies:** `npm audit` reports 8 vulnerabilities (3 moderate, 5 high). Review them. `npm audit fix --force` may break things, so do not run it blindly.
8. **Captures Booth live integration** once their spec arrives (section 8).
9. Retention and deletion: `Event.retentionUntil` exists and guests can delete their CAPTURES ID (`/id/me/delete`). Agree the retention policy with Krit.

## 10. Stale documents

These were frozen in mid-November 2026 and differ from the code:
- `code/BUILD-NOTES.md`: says `web/` (now `code/`), "no team sign-in yet / fixed staff name" (team sign-in has existed since 29 Oct, and the audit actor is the
  signed-in staff member), "only `nike-move-bkk` has data" (every event reads its own config now), and port 3100 for a second checkout (now 3200 on Krit's PC).
  Its coding rules (client components, `useParams`, kits, `t()`, `<a>` for `/api` files) still apply.
- `docs/decisions.md`, `docs/screens.md`, design boards, PDFs: written before missions, promotions, Coupon check, private event links, the mock Captures Booth,
  uploads and messaging existed.

## 11. History (from `git log`)

| Date (2026) | Milestone |
|---|---|
| 22–26 Oct | Design hand-off; clickable local app with all 80 designed screens |
| 27 Oct | Real local database (PostgreSQL + Prisma); tester pass |
| 28 Oct | Organiser side on the database; admin made lean (only real controls) |
| 29 Oct | Team sign-in (A2); event teams see only their events |
| 2 Nov | Journey simplified to 6 stages; admin grouped by the big parts of an event |
| 11 Nov | MVP by default; Play, games, AI, Live Gallery moved to phase 2 |
| 12–14 Nov | Repo split into `docs/` + `code/`; GitHub becomes the home; the app is the source of truth |
| 13–15 Nov | `/` is the CAPTURES ID front door; sign-in codes protected; cover/logo upload; mock SMS/email layer; security review fixes |
| 17–18 Nov | Promotions ("for you" offers in the profile); Play missions (offline games + result QR) and the Missions tab |
| 20–21 Nov | Captures Booth link: our session ID in the booth QR, mock result pull; QA pass; Coupon check back; claim photos by phone |
| 22 Nov | Private events: secret link with a key, new link on demand |
| 30 Nov | Agreed approach with the booth company (section 8) |
| 11 Dec | Project moved to a new PC; all tests green; local port 3200 |

## 12. Hand-over checklist (Krit)

- [ ] Add the dev team to the GitHub repo (Settings → Collaborators), or transfer the repo to the team's organisation
- [ ] Send real `.env` values and (if needed) a database dump **through a private channel, never through Git**. The dump contains guest data (PDPA)
- [ ] Give access to the design canvas (claude.ai link above) if the team needs the boards
- [ ] Introduce the team to the booth company contact and share `captures-id-integration-questions.pdf` and their spec (v0.3 PDF)
- [ ] Decide: hosting, SMS provider, email service (section 9)
