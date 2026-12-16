# CAPTURES ID

Event-first engagement platform by CAPTURES: one CAPTURES ID per guest, event registration and QR pass, Captures photo booth, points and coupons, and an organiser side.

- **Developers: start with [HANDOFF.md](HANDOFF.md)**. It covers status, how to run, architecture, and what is needed before going live.
- `CLAUDE.md`: project rules. `docs/product.md`: the product idea.
- `code/`: the app (Next.js 15 + TypeScript + Prisma + PostgreSQL). `docs/`: design-phase documents (frozen, may differ from the app).

Live design canvas: https://claude.ai/artifact/CRdz26hJ5m61CE7ZSWkgXQ

---

## Opening the project in Claude Code (design-phase notes)

Everything from the design phase, packed so Claude Code can pick it up.

## Open it in Claude Code

1. Unzip this folder somewhere easy to find, for example `Documents\captures-id`.
2. In the Claude desktop app, click the **Code** tab at the top.
3. Choose **Local**, click **Select folder**, and pick the `captures-id` folder.
4. Type your first request. Good first messages:
   - "Read CLAUDE.md and the docs folder, then summarise the project and the open decisions."
   - "Help me choose the tech stack for CAPTURES ID. Ask me questions first."
   - "Show me the T1 photo mission screens from docs/design/previews."

Claude Code needs a paid Claude plan (Pro, Max, Team or Enterprise). If you prefer a terminal, install the `claude` command and run it inside this folder instead.

## What's inside

- `CLAUDE.md` — instructions Claude Code reads automatically.
- `docs/` — product overview, screen list, design system, decisions.
- `docs/design/previews/` — a picture of every screen, sorted by canvas page.
- `docs/design/project/` — the design files themselves (snapshot of the canvas).
- `docs/design/tokens/` — colours, fonts and spacing for building the real app.
- `docs/design/tools/` — scripts that rebuild the design files and the previews.
- `docs/features-summary.html` — one-page summary of all features.
- `docs/archive/` — screens and files no longer used, kept for reference.

The live design canvas stays on claude.ai: https://claude.ai/artifact/CRdz26hJ5m61CE7ZSWkgXQ
