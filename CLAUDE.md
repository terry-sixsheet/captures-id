# CAPTURES ID — notes for Claude Code

Read this first, then `docs/product.md`. This folder is the hand-off from the design phase (done in Claude on claude.ai, Oct 2026) to development.

## What this project is

CAPTURES ID is CAPTURES' web-based, event-first Engagement Relationship Management platform: event → registration & consent → Member ID QR pass → quests (photo booths first) → booth matches the guest → media in "My Moments" → rewards → results. Owner: **Krit** (CAPTURES team).

**Status:** the UX/UI design is complete. **Since 26 Oct 2026 a local app is built in `code/`** (Next.js 15 + TypeScript, all 80 designed screens); **since 27 Oct it runs on a real local database** (PostgreSQL 18 on Krit's PC + Prisma 6; every guest click is a server action, sign-in by phone + code — dev code 123456, no SMS yet; booth API `/api/booth/*`; **since 28 Oct the whole organizer side reads and writes the database** via `/api/admin/*` + `admin.*` actions and is **lean and minimal** (Krit, 28 Oct): every control works for real; E5, B1–B4, S1–S3, M1/M2 and all dead buttons were removed — list in `docs/decisions.md`; **since 29 Oct it needs a team sign-in (A2)**, and after a UX review (`docs/admin-ux-review-2026-10-29.md`) registration questions, quiz, landing headline are all editable, and name / link / look live in Event settings; **since 2 Nov the journey is 6 stages**: 05 AI and 06 Live Gallery are part of 04 Capture (config in J4, guests see them in the Captures booth tab, the booth makes the AI image), 05 = Game, 06 = Profile (the design boards follow the MVP since 11 Nov); **the admin side is grouped by the event's big parts** (2 Nov): rail Event hub (create, edit, delete) and Users (Guests A1, Team A3); event sidebar by function since 11 Nov: Overview · Set up (Event settings & theme, Landing page, Registration, Capture setup, Points & coupons) · Event day (Booth sessions, Coupon check) · Results (Profiles, Reports, Media gallery, Export) · Coming soon (phase 2), no Journey page or stage tabs any more; coupon codes are 6 random characters; an event can ask for the optional standard profile fields (email, birth year, gender) in Registration — `Event.journey.profileAsk`, asked only when the guest's CAPTURES ID lacks them; **since 11 Nov the app runs as the MVP by default** (events hub, register & pass, Captures booth photos, points & coupons, profile): Play, online games, AI and Live Gallery are phase 2, off until `PHASE2=on` in `code/.env` (see `src/lib/phase.ts`, `docs/decisions.md`); guests don't see them, admin shows them as "Coming soon": `/admin/sign-in`, work email + code 123456, sample accounts `krit@captures.co` (CAPTURES staff) and `fah.j@nike.example` (Nike event team)). Run: double-click `Open Web App.bat` (first time: `code/db/Create Database.bat` once), or `npm --prefix code run db:setup && npm --prefix code run dev` → http://localhost:3000 (**since 13 Nov `/` is the CAPTURES ID front door = the events hub (same page as `/id`); "My CAPTURES ID" (bottom menu and the hub's round button) is `/id/me`, which shows the sign-in itself while signed out. The project overview moved to `/admin/project` (team sign-in needed)** — it has **4 tabs** since 11 Nov: **ภาพรวม** — objective and the plan by phase · **Features ตาม phase** — MVP / Phase 2 / what is not built, each feature with mock pictures (`src/data/features.ts`, mocks in `code/public/mocks` cut from the design previews by `python code/scripts/make-mocks.py`) · **Market analysis** — market, revenue goal, position, competitors; see `docs/market-positioning-draft.md` · **Journeys & screens** — customer journey, admin journey, every screen A–Z; buttons *Reset demo (Best)* / *Start fresh (new guest)* stay on top). How screens are built: `code/BUILD-NOTES.md`. Checks (MVP: `python code/scripts/test-mvp.py`; the next two need `PHASE2=on`): `python code/scripts/test-all.py` (tester pass, 27–28 Oct: every rule through the API + every guest/admin flow in a browser, incl. the admin screens on the database; report + field audit in `docs/test-report-2026-10-27.md`), `python code/scripts/mobile-check.py --shots` (every guest screen at 4 phone sizes), `python code/scripts/check-routes.py [--fresh]` (every route: errors + sideways overflow) `python code/scripts/walk-new-guest.py` (sign-up → pass → points as a new guest) and `python code/scripts/test-games.py` (plays all 4 games + the K4 booth game for real and checks scores, leaderboards and points). Set `APP_URL` if the app is not on port 3000 (this PC: the `web-prod-3200` launch config on port 3200 — 3000, 3001 and 3100 belong to other projects).

## Working with Krit

- Explain in plain language and keep status updates short (bullet points). Avoid jargon.
- Say clearly when something is a guess or unverified.
- Make forward-compatible decisions up front instead of patching later — but **ask before choosing the tech stack, adding a framework, or adding screens/features** that aren't in the designs.
- **Two folders, development mode (Krit, 12 Nov 2026):** `docs/` holds every document (product docs, `docs/design/` boards + tools, `docs/archive/`, PDFs); `code/` holds the app (was `web/`). The project is now in full development.
- **The app is the source of truth (Krit, 14 Nov 2026):** the project is in development now — design boards, the claude.ai canvas, decisions.md and the PDFs are no longer kept up to date and may differ from the app; read `code/` for how things work today.
- **Docs are frozen until Krit says otherwise (12 Nov 2026):** do not update anything in `docs/` — no decisions.md entries, no design boards, no canvas publish, no PDFs, no screens.md — and don't update `code/BUILD-NOTES.md` either. Tell Krit in chat what was decided instead. Only `code/.env.example` must keep matching the code.
- **Home on GitHub (12 Nov 2026):** private repo https://github.com/terry-sixsheet/captures-id (`origin`, branch `main`) is the one home of this project. Krit keeps building here on the local PC and will later hand the repo to a dev team. Commit as usual; **push only when Krit asks**. Never commit `code/.env` or a database dump (guest data stays off GitHub — PDPA).
- **Focus: the MVP first (Krit, 12 Nov 2026).** New work goes to the MVP (events hub, register & pass, Captures booth, points & coupons, profile, the admin side for these, booth API). Leave phase 2 (`PHASE2=on`) as it is unless Krit asks.

## Where things are

| Path | What |
|---|---|
| `docs/product.md` | Product overview, 12-step flow, IA, quest types, product rules, sample data, data-model proposal |
| `docs/data-model.md` | **CAPTURES ID data structure (24 Oct 2026):** common profile vs event data, entities, who sees what |
| `docs/screens.md` | Inventory of all 95 artboards (11 Nov 2026: MVP first, phase 2 in a "coming soon" section; boards the app dropped are in `docs/archive/2026-11-11-mvp/`) in two parts — A Frontend (customer), B Backend (admin) |
| `docs/features-summary.html` (+ `.pdf`) | Feature summary: page 1 overview, page 2 types & logic per stage + Capture ↔ booth software |
| `docs/phase1-map.html` (+ `.pdf`) | Thai Phase 1 map: accounts ↔ events hub ↔ events ↔ CAPTURES touchless booth (API + pre-config), quest types, Phase 1 scope (decided 26 Oct 2026) |
| `docs/client-brief.html` (+ `.pdf`) | Thai brief for the client: CAPTURES ID platform + each stage + points & coupons + the client’s answers (updated 27 Oct 2026: points only from Captures / Play / Game, simple coupon list) |
| `docs/archive/2026-10-22-cleanup/` | Screens, previews, tools and docs no longer used — kept, not deleted (see its README) |
| `docs/design-system.md` | Type, colours, participant dark/light theming, spacing, layout, motion |
| `docs/decisions.md` | Decided / proposed / open decisions |
| `docs/admin-gap-audit.md` | Admin side vs customer journey: gaps and the A–E build plan (all done 22 Oct) |
| `docs/journey-mapping.md` | PDF journey stages ↔ screens ↔ quest types (participant side) |
| `docs/design/project/` | Snapshot of the design canvas: `canvas.json` + one `.dc.html` per artboard |
| `docs/design/previews/<part>/` | PNG render of every artboard, in `A · Frontend — customer` and `B · Backend — admin` |
| `docs/design/tokens/` | `soft-tokens.css` = CAPTURES soft UI (use this everywhere); `tokens.json` / `tokens.css` = the older admin look, no longer used since 25 Oct 2026 |
| `.claude/skills/captures-soft-ui/` | The designer's soft UI system (colours, type, components, screen recipes, copy voice). Follow it for any CAPTURES screen. |
| `code/` | **The app** — Next.js 15 + TypeScript + Prisma. `src/app` routes (guest `/id`, `/e/[slug]`, `/booth`; admin `/admin`; API `/api/state`, `/api/act`, `/api/booth/*`), kits in `src/components/{guest,admin}/ui.tsx`, sample copy `src/data`, database `prisma/schema.prisma` + `prisma/migrations`, server `src/server/` (state, actions, booth, seed-data), client store `src/lib/demo.tsx` (`act()`), Thai \| English `src/lib/i18n.tsx` (+ `src/data/copy-en.json`). Rules: `code/BUILD-NOTES.md` |
| `docs/design/tools/` | Python/Node scripts that generate some artboards and render previews |
| `docs/design/exports/CAPTURES-ID-cover.png` | Cover poster “CAPTURES ID — the ERM platform” (board `Cover`, `cover.py`; re-export: `python -c "from cover import export_cover; export_cover()"`) |

**Live design canvas (source of truth for visuals):** https://claude.ai/artifact/CRdz26hJ5m61CE7ZSWkgXQ — **synced from this folder on 26 Oct 2026 (version 50)**: all boards + `canvas.json` uploaded (cover added in version 52; points wording on Main / J1 / E5 in version 54; 27 Oct feedback — covers, points, coupons, calm font — in version 55; promotions M1/M2 removed in version 56; playable game boards T6 + K4 in versions 57–58; **11 Nov 2026: version 60 — the MVP boards, the admin menu by function, 19 boards the app dropped removed**; version 61 — R1, R4, P2, H5, H7: the event team sees only the profile fields the event asks for), old boards removed there (kept in `docs/archive/`). Changes here still do **not** sync automatically — re-publish `docs/design/project/` to the canvas after changes.

## Screen codes

- **English twins (26 Oct 2026):** every guest screen `X` has `X-EN` (generated by `english.py` from `copy_en.json`; review list `docs/copy-deck-en.md`); a ไทย | EN button links them. Edit `copy_en.json` for English copy, never the `-EN` files. `H11` = edge states for CAPTURES ID, points, coupons and the booth claim. B7 staff phone is light since 26 Oct.
- CAPTURES ID platform (24–25 Oct 2026): guest `H1` events hub, `H2` sign in / create (phone + SMS code), `H3` My CAPTURES ID (common profile, events joined, consents per brand), `H4` event page, `H5` quick join, `H6` edit profile / change phone, `H7` manage / leave an event, `H8` delete CAPTURES ID, `H9` past event, `H10` claim booth photos typed in by phone number (SMS link + code); guest `C1` points & coupons (per event), `C2` redeem, `C3` my coupon code; admin `A2` team sign-in, `A1` Users · Guests and `A3` Users · Team (CAPTURES staff only, org rail; A3 has no design board), `E6` Event look & link (own look, direct link `captures.id/e/<slug>`, public / private), `W1` point rules, `W2` coupons, `W3` redemptions & code check (points + coupon codes per event, 26 Oct). One profile, many events — see `docs/data-model.md`.
- Organizer: `E` events, `R` registration & participants, `J` stage setups (J2 Attract, J3 Play, J4 Capture, J6 Game; the J1 Journey page was removed from the app on 2 Nov), `B` booths (B6 = Live Gallery review + projector export, B7 = Play Booth staff phone: score → result QR), `M` promotions **on hold since 27 Oct 2026** (M1/M2 boards in `docs/archive/2026-10-27-promotions/`, hidden from menus and docs until Krit decides), `D` dashboard/media/export, `S` settings. (Quest Studio `Q`, rewards `W` and the old `DS` boards were archived on 22 Oct 2026.)
The canvas and the viewer are split in **two parts**: **A · Frontend — customer** (H, P, T, K screens, J0) and **B · Backend — admin** (everything else). Each part has a main menu in work/journey order and a "more" section (nothing is on hold any more — unused screens are in `docs/archive/`); the order lives in `docs/design/tools/layout.py` (`CUSTOMER_MENU`, `AREAS`) and is written to `docs/design/tools/menu.json` for the viewer.

- **27 Oct 2026 (Krit's app feedback, design + app match):** one calm font on every board (IBM Plex Sans Thai Looped — `fonts.py` runs last in `build_all.sh`, also over hand-written B6/B7); each event has a cover picture (`lib.cover_bg()`, SVGs in `code/public/covers`); P6 Captures booth = points + “show your QR to the booth camera” drawing + QR + frames + photos (no step tracker); P7 has no offers block; H3 has no data-copy button or consent lines; points only from Captures photos, Play and Game (Best = 70); W2 = simple coupon list per event. Board heights: `python fit_check.py --fix` after layout or font changes (admin boards; guest heights live in the generators + `layout.SIZE` / `english.EN_H`).
- Look: CAPTURES soft UI everywhere, plus a scoped Nike theme (`.nike` class, `NIKE` tokens and `nike_logo()` swoosh in `lib.py`) on key moments only; the CAPTURES lockup is `captures_logo()` (used on P6 Captures moment) — P1 hero, P3 pass, T5c, P11, K1–K4.
- Participant (mobile web, **Thai copy**, NIKE sample from the PDF — see `docs/journey-mapping.md`): `P1–P9` screens (`P5` privacy, `P8` help, `P9` edge states, `P7` Profile = the Profile tab and stage 08 CRM in one page), `K1`, `K4` guest-facing booth screens (Attract LED, Game; K3 AI booth archived 25 Oct), and stage flows for the **8 stages**: T5 = 03 Play (offline booth game → quiz → guest scans the staff QR), 04 Capture = P6 Captures booth, T2 = 05 AI, 06 Live Gallery = inside the P6 Captures booth tab (pick a photo + display consent → staff choose in B6; T7 archived 23 Oct), T6 = 07 Game (hub T6a, games T6b/d/e/f, results T6c). Bottom menu: บัตร · Quest · Captures booth · โปรไฟล์ (P7 Profile = stage 08 too: registration details read-only + results per quest + promotions; no rewards or points). 02 Register has 6 steps with question types (R1); 05 AI is a custom upload page; 07 Game has 4 game types.
- `J0` customer journey map. `Main`, `IA-ConnectedFlow` overview.
- Participant screens have one light theme (soft UI); there are no `-Light` twins any more.

## The `.dc.html` design format (only matters if you edit design files)

These are design mockups for the claude.ai Design canvas, **not production code**. Each is one HTML file:

- `<x-dc>` holds a `<helmet>` (fonts + CSS) and the markup with inline styles.
- `{{name}}` holes are plain dotted lookups filled by `renderVals()`; no expressions inside holes.
- `<sc-if value="{{flag}}" hint-placeholder-val="{{false}}">…</sc-if>` for conditionals.
- Logic lives in `<script type="text/x-dc" data-dc-script data-props='…'>` with `class Component extends DCLogic { renderVals() { … } }`; `data-props` declares tweakable props (`productName`, `theme`).
- `<dc-import name="X" …>` mounts sibling file `X.dc.html` with props.
- Links between screens are plain `<a href="Other.dc.html">`. Participant screens use `href="{{to.key}}"` (keys in `lib.SCREENS`).

**Generated vs hand-written.** These artboards are generated — edit the generator in `docs/design/tools/`, then rebuild:
H1–H10 (`hub.py`), H11 (`errors.py`), C1–C3 (`points.py`), all `-EN` twins (`english.py`, runs before `layout.py`), P1–P9, K1/K4 (`booth.py`; K3 AI booth archived 25 Oct — Nike chose AI on phones only), all T* screens, J0, DS-ParticipantThemes (`core.py`, `types_live.py`, `types_concept.py`, `journey.py`; shared helpers and theme tokens in `lib.py`), and almost all admin screens: J1–J7, R1–R4, S1–S3, E1–E5, B1–B5, D1–D3, Main, IA-ConnectedFlow, A1, A2 (`stages.py` holds the admin kit, `admin2.py` the results/booth/event screens incl. E6, `admin3.py` the points & coupons screens W1–W3). Hand-written admin files: B6, B7 (M1 archived 27 Oct; made once by scripts, now edited directly). **Admin look = CAPTURES soft UI since 25 Oct:** every admin page passes through `admin_soft.soft()`; measured board heights live in `docs/design/tools/admin_heights.json` (re-measure after layout changes). Everything else is hand-written: edit the file directly. `lib.soften()` sentence-cases ALL-CAPS English in generated screens (keeps acronyms like AI, QR, LINE and names like Nike, Best, Move Pass) — write copy in sentence case anyway.

Commands (need Python 3, Node, and for previews the `playwright` Python package with Chromium):

```
cd docs/design/tools
bash build_all.sh                 # regenerate + update canvas.json (layout.py) + check links and markup
python3 render_all.py             # re-render all PNG previews (or: python3 render_all.py T4 for a subset)
python3 mobile_check.py           # mobile-first check: every customer screen at 360x640, 375x667, 390x844, 430x932
python3 fit_check.py --fix        # boards whose content runs past their height; --fix grows admin boards
python3 game_check.py             # with `node play.js` running: plays T6b and K4 (3-2-1, taps, result) and switches the T6c leaderboard tabs
python3 export_pdf.py             # customer screens -> docs/design/exports/CAPTURES-ID-customer-screens.pdf
node export_html.js               # customer screens -> one playable HTML file (docs/design/exports/CAPTURES-ID-customer-prototype.html)
```

Python 3.12 is installed on Krit's PC (`%LOCALAPPDATA%/Programs/Python/Python312`; open a new terminal if `python` isn't found). Scripts read/write UTF-8 (Thai copy). Clickable viewer: `node docs/design/tools/play.js` (home, `/customer`, `/admin`, customer link `/go`), or double-click `Open Design Viewer.bat`. Without Python, `node docs/design/tools/play.js` opens a clickable local viewer at http://localhost:4173 (links + prototype buttons work), and `node docs/design/tools/check.js` runs the same link/markup checks as `verify.py`.

The local renderer (`preview.js`) is a simplified stand-in for the canvas runtime: good for checking layout, not pixel-exact.

## Product rules that must survive into the real build

See `docs/product.md` for the full list. The non-negotiables:

- One CAPTURES ID (Member ID) per person with a common profile shared across events; event data lives in Event Participation and never crosses events; a brand sees common fields only for its own participants who agreed to share.
- Pass QR = signed, event-bound token with no personal data. Duplicate registration resends the same pass.
- Quest = shared core + type module; every type writes the same Quest Attempt record.
- Attempts are spent only on success; booth callbacks are idempotent on session ID.
- Privacy acknowledgement and marketing consent are separate and versioned; exports check consent + role and are audited.
- Points + coupons (back on 26 Oct 2026, **per event only**, off by default): **only Captures booth photos, Play and Game earn points** (27 Oct); points come in only on success; coupons are a simple per-event list the event team edits (W2); the CAPTURES booth earns them via the booth API once per session ID; redeeming spends points and assigns one unique one-time code in a single step; points and coupons never cross events. Old reward screens stay archived.
- Only verified social actions earn points (proposed).

## Suggested next steps (confirm with Krit first)

1. Click through the local app in `code/` on the database; then decide hosting (see `docs/decisions.md` → Open) and a Thai SMS provider for the sign-in codes.
2. ~~Turn `docs/data-model.md` into a real schema and API~~ — done 27 Oct (`code/prisma/schema.prisma`, `/api/*`); team sign-in (A2) done 29 Oct; next: the real CAPTURES booth software calling `/api/booth/*`.
3. Build the participant mobile web first (H1–H9 + P1–P9 + T2/T5/T6 + booth K1/K4), starting with Capture ↔ CAPTURES booth software (Phase 1) using `docs/design/tokens/soft-tokens.css` and the captures-soft-ui skill, then the organizer workspace, then the booth connector.
