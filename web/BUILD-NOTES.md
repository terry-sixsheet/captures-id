# CAPTURES ID web — how screens are built

Local clickable app (26 Oct 2026). Next.js 15 App Router + TypeScript, no database: sample data in `src/data`, the guest's clicks in the browser (`src/lib/demo.tsx`). Run: `npm --prefix web run dev` → http://localhost:3000 (home lists every screen).

## Where the design is
- Each screen has a design file `design/project/<Code>-<Name>.dc.html` (inline-styled HTML; `{{holes}}` and `<sc-if>` are the old mock runtime — ignore the runtime, copy the markup and styles) and a PNG in `design/previews/A · Frontend — customer/` or `design/previews/B · Backend — admin/`. English twins of guest screens: `<Code>-<Name>-EN.dc.html`.
- `src/data/screens.ts` maps every code → route → design file. Product rules: `docs/decisions.md`, `docs/data-model.md`, `CLAUDE.md`.

## Rules
- **Every page is a client component**: first line `'use client';`, then a one-line comment `/** <Code> — <what>. Design: design/project/<file> */`.
- Dynamic segments (`/e/[slug]`, `/admin/e/[slug]`): read them with `useParams()` from `next/navigation`, never from page props. Only `nike-move-bkk` has data; other slugs may fall back to it.
- **Reuse the kits** — guest: `@/components/guest/ui` (Phone, Main, BackHeader, TabHeader, TabBar, HubTabBar, Card, Chip, Btn, Sim, Note, Row, ConsentRow, OtpBoxes, QR, Media, Icon, NikeLogo, CapturesLogo, Hl, Segs, SuccessIcon, LangSwitch, EB/H1/MONO/FIELD, ev()); admin: `@/components/admin/ui` (AdminShell, Section, Setting, ToggleRow, Toggle, Field, Select, Chip, Btn, Note, TitleBlock, Stats, PhonePreview, SoftCard, Table, Caps, DocPage, ae()). Inline CSS from the design can be pasted through `sx('...')` (`@/lib/sx`). Icons: names in `src/lib/icons.ts`.
- **Do not edit shared files** (`src/components/**`, `src/lib/**`, `src/data/sample.ts`, `src/data/screens.ts`, `src/app/layout.tsx`, `globals.css`, other people's routes). Need a helper? Put it in your own file. Need data? Create `src/data/<your-area>.ts`.
- **Guest text is Thai | English**: wrap every Thai string in `t()` from `useLang()` (`@/lib/i18n`). Use the exact Thai from the design so the copy deck (`src/data/copy-en.json`) finds the English; for new or changed text pass English yourself: `t('ไทย', 'English')`. Admin screens are English only.
- **Clickable per concept, no backend**: links go to the real routes (see screens.ts); buttons change state with `useState` or the demo store (`useDemo()` → `demo`, `update()`), e.g. redeem a coupon (spend points, add a redemption with `makeCode()`), capture tracker steps, consents, join an event, sign in/out. Prototype-only controls (simulate the booth, staff…) use `<Sim>` (dashed). Forms don't need validation beyond the obvious.
- Look: CAPTURES soft UI (paper `#F5F4EF`, ink `#231F20`, lime only as a small accent, 24px cards, pill buttons, sentence case). Guest screens must work at 360–430px wide; admin at ≥1024px (it may stack below that). Real `<button>`, `<a>`, `<label>` + inputs; touch targets ≥44px.
- Check your work: the dev server is already running on http://localhost:3000 (don't start another). `curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/<route>` should be 200; `npx tsc --noEmit` in `web/` — fix errors in your files only (others are working in parallel).
