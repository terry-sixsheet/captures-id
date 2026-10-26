# Screen recipes

Each recipe is a starting point, not a template to fill. Check it against §1 of SKILL.md — one job per screen — before building.

## Product screens (portal.captures.photo, booth software)

### Sign up / create account
Two columns on desktop, stacked on mobile. Left (the job): step marker in 15px ink-2, H1 at 52px with one lime inline chip, one line of body, then a white card holding name / email / password, a terms checkbox, one black pill, one secondary. Right (the reassurance): a tint panel with three dot-list items, one photo, one muted social-proof line. Right column is decoration — it must be droppable at 390px without losing anything.

Password help says what's required before they get it wrong, not after.

### Verify email
Single centred column, max 560px. H1, one line naming the address the code went to and how long it lasts, then a white card with one oversized code field (72px tall, 32px type, 0.28em tracking, centred). The primary button stays visually inactive until the code is complete — darken it to ink when ready rather than disabling it outright, so it never looks broken.

Below the card: resend, and change-email. Both plain links.

### First-run setup
Step marker, H1, one line that lowers the stakes ("You can change any of this later"). Then: the mode choice as two selectable cards, a white card with name/location fields and output chips, and a summary line that updates with the choice sitting next to the final button. End with a skip link — someone mid-event will take it.

Never more than three steps in onboarding. If it needs more, it belongs in settings.

### Dashboard
Nav bar · H1 with the account or venue name · a status row (dots) for booth, printer and sync · then content. Content is a list, not a grid of metric cards. If a number matters, give it one line of plain language: "412 photos today, 38 printed." Avoid the four-tile KPI header — it's the generic default and it tells an operator nothing they can act on.

One primary action in the bar ("New event"), nothing competing with it below.

### Settings
Left: a plain text nav, one word per item, no icons. Right: sections of 48px gaps, each a heading plus fields, each saving on its own. Advanced and legacy options live behind a "Show advanced" disclosure at the bottom of the relevant section — never a separate page nobody finds, never mixed into the everyday fields.

### List / sessions
Filter pills on top (lime fill when selected), then rows. Each row: thumbnail at 14px radius, the thing's name as H3, one muted line of context, action on the right. 64px rows, hairline separators. Empty state per the component reference.

### Error and recovery
When hardware or a service fails, the screen says three things in this order: what stopped, what it means for the session happening right now, and the one button that fixes it. "Printer is offline. Photos are still saving to the gallery. **Reconnect printer**." Keep it in place on the screen, not in a toast.

## Guest-facing

### Mobile gallery
Mark and a language pill at the top. H1 "Your photos are ready!" Big rounded photo, three thumbnails under it. Two buttons: black "Save all photos", outline "Share". One muted line about the 30-day window. Nothing else — no account prompt, no upsell. A guest is standing in a venue holding a drink.

56px targets throughout. Works one-handed.

## Marketing (captures.photo)

### Home
Pill → H1 with inline icons → one line → two buttons → photo mosaic with the stamp → Trusted by row → three tinted offer cards → a three-step "Easy for you. Fun for them." → quote card → contact block.

### Our work
H1 + one line + filter pills → one featured case card → two-up cards → a lime CTA panel at the bottom (this is the page's single large lime moment).

### Product detail
Gallery on the left. Right: breadcrumb, H1, a one-line promise, a three-row facts card, two buttons, a "What's included" dot list.

### Closing CTA
"Tell us about your event!" plus three fields — name, email or phone, date and place. Three fields. Not five.

## Layout mechanics

- Two-column product screens: `display: flex; flex-wrap: wrap; gap: 64px`, content column `flex: 999 1 520px; min-width: 0`, side column `flex: 1 1 340px`. The side column drops under the content on narrow screens without any media query.
- Never make a side panel sticky or `100vh` — it breaks on a booth screen in portrait.
- Portrait kiosk and tablet layouts are designed on purpose, not squeezed from landscape: bigger targets, fewer items, status always visible, one decision per screen.
