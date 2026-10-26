# Design system

> **16 Oct 2026: participant and booth screens now use CAPTURES soft UI** — see `.claude/skills/captures-soft-ui/` and `design/tokens/soft-tokens.css`. One light theme, no dark mode. The rest of this page describes the older black/volt look, which still applies to organizer screens until they are reworked.

Machine-readable values: `design/tokens/tokens.json` and `design/tokens/tokens.css`. Canvas boards: `DS-Foundations`, `DS-Components`, `DS-ParticipantThemes` (page 01).

## Direction

Black and white carry the structure; **volt (#CCFF00)** is a signal, not a paint. Inspired by sports-brand energy, but original: no third-party logos, trademarks or copied interfaces. Typography does the branding.

## Type

Archivo 400–900 (Google Fonts) for everything; JetBrains Mono 400–700 for identifiers (Member IDs, session IDs, timestamps, codes).

| Style | Size / line | Weight | Use |
|---|---|---|---|
| display-xl | 72 / 0.95, −0.04em, uppercase | 900 | participant hero, cover |
| display | 48 / 1, −0.04em | 900 | key metrics, booth prompts |
| h1 | 32 / 36, −0.03em | 800 | page titles |
| h2 | 24 / 28 | 800 | section / dialog titles |
| h3 | 18 / 24 | 700 | card titles |
| body | 14 / 20 | 400 | forms, tables |
| body-sm | 13 / 18 | 400 | dense tables, helper text |
| label | 11 / 16, +0.12em, uppercase | 700 | section labels, table heads, badges |
| mono | 13 / 18 | 500 | IDs and timestamps |
| numeral | 44 / 1, tabular-nums | 900 | metric cards |

## Organizer colours (light UI)

ink #0B0B0C · ink-2 #2A2A2E · ink-70 #3D3D44 · ink-50 #5C5C66 · ink-30 #A4A4AC (on dark) · line #E3E3E0 · line-strong #C9C9C4 · ground #FFFFFF · ground-2 #F4F4F1 · ground-3 #ECECE8.

Status: volt #CCFF00 (Live, selection on dark) · volt-tint #EDFFAD + volt-ink #3B5200 (Ready/success) · volt-deep #4D6600 (link hover, success text) · blue #1F4FD6 / #E3EAFF (processing) · amber #9A5B00 / #FFE9B8 (warning, idle) · red #C2102A / #FDE3E3 (failed, offline, destructive).

Rules: one volt block per view region in the organizer app; status is never hue alone (always a label + shape); red only for failure and destructive actions.

## Participant themes (dark + light)

Participant screens are written once against CSS variables on a `.pt` root; adding the `light` class swaps every token. Full table in `DS-ParticipantThemes` and `tokens.css`.

- **Follows the phone**: dark by default at night events, light in daylight; the organizer can lock one theme per event (proposed — see decisions).
- **Volt changes job**: on dark, volt is text and fill. On white it never carries text — it becomes a marker behind key words (`--hl-bg`) and chips; `--accent-text` #4D6600 takes its text role.
- **Actions invert**: primary button volt-on-ink in dark, ink with white label in light. Progress, stamps and the active tab follow the same swap (`--prog`).
- **Never flip**: QR codes (dark on white), camera viewfinders, the AI frame and the game's "TAP!" panel look the same in both themes.
- Contrast: every text token ≥ 4.5:1 on its ground in both themes.

## Spacing, layout, shape, motion

- Spacing scale: 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64.
- Organizer shell: 64 px ink rail · 240 px event sidebar · fluid content, 32 px padding, max 1280, 12 col / 24 gutter. Below 1024 the sidebar becomes a top tab strip; below 640 the rail becomes a bottom bar.
- Participant: 390 px first, 16–20 px gutters, 44 px minimum targets, one primary action per screen. Leave the top ~56 px for the phone's own status bar (never draw a fake one).
- Booth console: 1180 × 820, 64 px margins, 72 px targets.
- Shape: sheets and cards square (0), controls 2 px, chips pill. No gradients; one drawer shadow.
- Motion: 120 ms ease-out hover/toggles, 200 ms drawers/toasts, 320 ms quest-complete reveal. Speed-line motif only on participant and booth success moments. Reduced motion: fades only.
- Focus: 2 px ink ring (light), 2 px volt ring (dark), always visible.

## Prototype-only controls

Dashed buttons labelled **PROTOTYPE** (e.g. "Simulate: scan Forest loop") exist only to step through flows on the canvas. They are not product UI.
