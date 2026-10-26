# CAPTURES ID web — how screens are built

Local app (26 Oct 2026; real local database since 27 Oct). Next.js 15 App Router + TypeScript + Prisma 6 on local PostgreSQL 18. Run: double-click `Open Web App.bat` (migrates + seeds, then starts) → http://localhost:3000. First time only: `web/db/Create Database.bat` (asks for the postgres password) and copy `web/.env.example` to `web/.env`.

## Database and server
- `prisma/schema.prisma` is the data model (`docs/data-model.md`); change it → `npm run db:migrate -- --name <what>` writes a migration in `prisma/migrations/`. `npm run db:seed` fills the sample story (`src/server/seed-data.ts`, safe to run again — it re-seeds Best). `npm run db:studio` opens the tables in the browser.
- Pages never touch the database. The guest's state is built by `src/server/state.ts` (`GET /api/state`) and changed only through typed actions: add the action to `src/lib/actions.ts`, handle it in `src/server/actions.ts` (`POST /api/act`), then call `act({ type: '…' })` from the page. Points are given by `earn()` once per source; everything else follows the rules in `CLAUDE.md`.
- Booth software (Phase 1): `POST /api/booth/identify` (pass token or phone), `POST /api/booth/session/<id>/media`, `POST /api/booth/session/<id>/done` — all idempotent on the session ID (`src/server/booth.ts`).
- Sign-in codes: no SMS yet — the code is `DEV_OTP_CODE` from `.env` and the page shows it under the code boxes.
- Tests (app running): `python web/scripts/test-all.py` = the tester pass (every rule through the API, every guest + admin flow in a browser; `--api` / `--ui` for one half); `mobile-check.py --shots` = every guest screen at 4 phone sizes; plus `check-routes.py`, `walk-new-guest.py`, `test-games.py`. Results and the field audit: `docs/test-report-2026-10-27.md`.

## Where the design is
- Each screen has a design file `design/project/<Code>-<Name>.dc.html` (inline-styled HTML; `{{holes}}` and `<sc-if>` are the old mock runtime — ignore the runtime, copy the markup and styles) and a PNG in `design/previews/A · Frontend — customer/` or `design/previews/B · Backend — admin/`. English twins of guest screens: `<Code>-<Name>-EN.dc.html`.
- `src/data/screens.ts` maps every code → route → design file. Product rules: `docs/decisions.md`, `docs/data-model.md`, `CLAUDE.md`.

## Rules
- **Every page is a client component**: first line `'use client';`, then a one-line comment `/** <Code> — <what>. Design: design/project/<file> */`.
- Dynamic segments (`/e/[slug]`, `/admin/e/[slug]`): read them with `useParams()` from `next/navigation`, never from page props. Only `nike-move-bkk` has data; other slugs may fall back to it.
- **Reuse the kits** — guest: `@/components/guest/ui` (Phone, Main, BackHeader, TabHeader, TabBar, HubTabBar, Card, Chip, Btn, Sim, Note, Row, ConsentRow, OtpBoxes, QR, Media, Icon, NikeLogo, CapturesLogo, Hl, Segs, SuccessIcon, LangSwitch, EB/H1/MONO/FIELD, ev()); admin: `@/components/admin/ui` (AdminShell, Section, Setting, ToggleRow, Toggle, Field, Select, Chip, Btn, Note, TitleBlock, Stats, PhonePreview, SoftCard, Table, Caps, DocPage, ae()). Inline CSS from the design can be pasted through `sx('...')` (`@/lib/sx`). Icons: names in `src/lib/icons.ts`.
- **Do not edit shared files** (`src/components/**`, `src/lib/**`, `src/data/sample.ts`, `src/data/screens.ts`, `src/app/layout.tsx`, `globals.css`, other people's routes). Need a helper? Put it in your own file. Need data? Create `src/data/<your-area>.ts`.
- **Guest text is Thai | English**: wrap every Thai string in `t()` from `useLang()` (`@/lib/i18n`). Use the exact Thai from the design so the copy deck (`src/data/copy-en.json`) finds the English; for new or changed text pass English yourself: `t('ไทย', 'English')`. Admin screens are English only.
- **Clickable for real**: links go to the real routes (see screens.ts); anything that changes the guest's data goes through `useDemo()` → `act({ type: … })` (see Database and server); purely visual state (which step, which tab) stays in `useState`. The few prototype-only controls left (a camera or AI provider that is not connected yet) use `<Sim>` (dashed) — do not add new ones when a real action exists.
- Look: CAPTURES soft UI (paper `#F5F4EF`, ink `#231F20`, lime only as a small accent, 24px cards, pill buttons, sentence case). Guest screens must work at 360–430px wide; admin at ≥1024px (it may stack below that). Real `<button>`, `<a>`, `<label>` + inputs; touch targets ≥44px.
- Check your work: the dev server is already running on http://localhost:3000 (don't start another). `curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/<route>` should be 200; `npx tsc --noEmit` in `web/` — fix errors in your files only (others are working in parallel).
