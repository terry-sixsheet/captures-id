# Components

Markup is written with the token CSS from `tokens.md` loaded. Where a mockup tool forbids classes, inline the hex values — the shapes below don't change.

## Buttons

```html
<!-- primary: one per section -->
<button class="btn-primary">Create account</button>

<!-- secondary -->
<button class="btn-secondary">Continue with Google</button>
```

```css
.btn-primary, .btn-secondary {
  height: 48px; padding: 0 28px; border-radius: var(--r-pill);
  font: 500 17px/1 var(--font-body); cursor: pointer;
  display: inline-flex; align-items: center; justify-content: center;
}
.btn-primary   { background: var(--ink); color: #fff; border: none; }
.btn-secondary { background: transparent; color: var(--ink); border: 1px solid var(--line); }
@media (max-width: 640px) { .btn-primary, .btn-secondary { height: 56px; } }
```

Destructive actions ("Delete this event") are a secondary button with `color: var(--stop); border-color: var(--stop)` — never a filled red block. Put them away from the primary, and confirm in a modal that names the thing being deleted.

## Links

```html
<a href="/work">See our work →</a>
```

Plain ink text with an arrow, or a 1.5px ink underline. No colour change, no chevron icons.

## Field

Label above, always. Placeholder shows an example, never the label.

```html
<div class="field">
  <label for="email">Email</label>
  <input id="email" name="email" type="email" placeholder="you@studio.com">
  <p class="help">We'll send your booth code here.</p>
</div>
```

```css
.field { display: flex; flex-direction: column; gap: 8px; }
.field label { font-size: 15px; color: var(--ink-2); }
.field input, .field select, .field textarea {
  height: 56px; padding: 0 20px; box-sizing: border-box;
  background: var(--paper); border: 1px solid var(--line);
  border-radius: var(--r-input); font: 400 17px var(--font-body); color: var(--ink);
}
.field .help { margin: 0; font-size: 14px; color: var(--ink-2); }
.field input:focus-visible { outline: 2px solid var(--ink); outline-offset: 2px; }
```

**Error state:** border `1px solid var(--stop)`, and the help line becomes the error in `var(--stop)`, saying what to fix. Keep the label unchanged. Never a red background fill, never an icon alone.

**Validate on blur, not on keystroke.** Nothing turns red while someone is still typing.

## Card

```css
.card { background: var(--card); border-radius: var(--r-card); padding: var(--pad-card); }
.card--tint { background: var(--lime-wash); }  /* or teal-wash, peach */
```

No shadow. No border unless it's a selectable card (below). No left-border accent stripe.

## Selectable card

For a choice between two or three options — the pattern behind "retail or event".

Unselected: white, `1px solid var(--line)`, grey dot.
Selected: tint fill, `2px solid var(--ink)`, ink dot.

Use a real `<button>` with `aria-pressed`. The 2px border is what carries the state; the tint alone is too quiet.

## Pill tag

```css
.tag {
  display: inline-flex; align-items: center; gap: 8px;
  height: 32px; padding: 0 14px; border-radius: var(--r-pill);
  background: var(--card); border: 1px solid var(--line);
  font-size: 14px; color: var(--ink-2);
}
```

A selected filter pill fills with lime and takes ink text — this is one of the few places lime fills anything.

## Status line (product only)

```html
<p class="status"><span class="dot dot--ok"></span>Printer ready — 212 prints left</p>
```

```css
.status { display: flex; align-items: center; gap: 10px; font-size: 15px; color: var(--ink); }
.dot { width: 8px; height: 8px; border-radius: 999px; flex: none; }
.dot--ok { background: var(--ok); } .dot--warn { background: var(--warn); } .dot--stop { background: var(--stop); }
```

The word carries the meaning; the dot is a glance aid. Never ship a bare coloured pill.

## Empty state

Centred in the card, max 40ch:

1. One line of what isn't here yet, in plain words.
2. One line of what to do.
3. One primary button.

No illustration, no icon circle. "Nothing here yet. Pair a booth and your sessions will show up." + **Pair a booth**.

## Modal

White card, radius 24px, max-width 520px, 40px padding, paper backdrop at 60% opacity. Title as H3, one line of body, then secondary + primary side by side with the primary on the right. Escape closes it. Never two modals deep.

## Toast

Ink pill, white text, 48px tall, bottom-centre, 4 seconds. Past tense, matching the verb: "Saved", "Published", "Printed". Errors do not toast — they stay on the screen next to the thing that failed.

## Table and list

Rows separated by `1px solid var(--line)`, 64px tall, no zebra striping, no vertical rules. Header row in 14px ink-2, sentence case. Wrap wide tables in `overflow-x: auto`. On mobile, each row becomes a card: primary value as H3, the rest as label/value pairs.

## Nav

Mark left · up to 4 plain ink links · one black pill right. No dropdowns on marketing. In the product, the signed-in account sits behind an avatar button at the right of the same bar; the pill becomes the main action for that area ("New event").

## Footer

Mark · contact (admin@sixsheet.me · 080-268-6632 · Bangkok) · © line. One thin `--line` rule above it. Nothing else.

## Friendly touches (marketing only)

- **Inline icon in a headline** — a lime circle, a small rounded photo chip (1.6em × 0.78em), max 2–3 per headline, H1/H2 only.
- **Sticker** — tilted ±4–6°, tint fill or white with a line border, 14px, `--lift` shadow. Max 2 per screen. Never over text.
- **Stamp** — round rotating badge, "SAY CHEESE · CAPTURES · BANGKOK", mark in the middle. Once per page, never in the product.
- **Trusted by** — muted single row of client logos, no card, no heading larger than 15px.
