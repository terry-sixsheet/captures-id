---
name: captures-soft-ui
description: The CAPTURES "soft direction" design system — paper-and-ink palette, lime accent at 5%, Neulis Alt headings, 24px cards, pill buttons, friendly host voice. Use this whenever you design, build, review or write copy for anything CAPTURES, CAP*TURES, SIXSHEET, captures.photo, portal.captures.photo, the booth software, the registration or signup app, the guest gallery, or any internal tool for the team — web pages, app screens, mockups, components, emails or interface copy. Trigger it even when the request sounds purely technical ("add a settings page", "fix this form", "build the login"), and even when the brand is not named but the work is clearly for one of these products. If you are about to pick a colour, a font size, a border radius or a button label for CAPTURES, read this first.
---

# CAPTURES — soft UI

One sentence: **same brand, turned down.** Black, lime, Neulis Alt and the mark are still the brand — but quiet, roomy, friendly and plain-spoken. Reference mood: sandstudio.co.

This skill covers marketing pages *and* product screens. The marketing side comes from the Soft Direction Handbook; the product side extends it, because an app needs states, validation and density that a landing page never does. Where the two disagree, the rule for the surface you are building wins — and §7 says which is which.

## 1. Before you pick anything

Work in this order. Most bad CAPTURES screens come from skipping step 1.

1. **What does this person need to do right now?** One job per screen. Everything else is deferred, hidden, or on another screen.
2. **What is the one memorable thing here?** A headline, a photo, a single lime moment. Pick one and keep everything around it quiet.
3. **Then** reach for tokens, components and layout.

If you cannot name the one job in a sentence, the screen is not ready to design.

## 2. Colour

Full table and CSS custom properties: `references/tokens.md`.

| | hex | use |
|---|---|---|
| paper | `#F5F4EF` | page background |
| card | `#FFFFFF` | cards, forms, panels |
| ink | `#231F20` | text, primary buttons |
| ink-2 | `#5A5654` | body and muted text |
| ink-3 | `#77726F` | captions **19px and up only** |
| line | `#E4E1DA` | hairlines, input borders |
| lime | `#DEFF4C` | accent, max ~5% of the screen |
| lime-wash | `#F2F8D9` | soft tint panel |
| teal-wash | `#E7EDED` | soft tint panel |
| peach | `#F3E6D8` | soft tint panel |

Rules that matter:

- **No pure-black pages, no gradients, no neon glow.** Ever.
- **Lime is a dot, a highlight band, one sticker, or one small panel.** Never a button fill for a primary action, never a full-width band, never two large lime things on one screen.
- **Never white text on lime.** Lime is a light colour; it carries ink text only.
- **ink-3 on paper is 4.3:1** — it fails for small text. Use ink-2 for anything under 19px. This is a correction to the original handbook, and it is not optional.
- Tint panels are structural, not decorative: use one to mark a different kind of content (a side note, a promo, a secondary path), not to break up a wall of text.

### Product states (extension — not in the handbook)

Apps need to say "this worked" and "this broke". The handbook bans status chips because they make marketing pages look like dashboards; inside the product you still need state, so express it as **a dot plus a word in ink**, not a coloured pill:

| | hex | meaning |
|---|---|---|
| ok | `#2F6B4F` | connected, saved, printed |
| warn | `#8A5A17` | low paper, weak signal, unsaved |
| stop | `#9B3B2F` | offline, failed, blocked |

All three pass 4.5:1 on paper and on white. Use them for the dot and for error text only — never as a panel fill, never as a button. Pair each with a word, because colour alone is not a message.

## 3. Type

- **Headings:** Neulis Alt Medium (500), letter-spacing `-0.02em`, line-height 1.1, `text-wrap: balance`.
- **Body and UI:** Google Sans 400/500, 17px, line-height 1.6.
- **Fallbacks** when the licensed fonts are unavailable (canvas mockups, external demos): Figtree for headings, DM Sans for body. Never Inter, Roboto or Arial.
- **Scale, desktop:** H1 64–76 · H2 40–56 · H3 20–28 · body 17–20 · small 14–15. In a narrow column (a form, a side panel) drop H1 to 48–56.
- **Scale, mobile:** H1 32–38 · H2 26–30 · body 17 · small 14.
- Sentence case everywhere. No ALL CAPS, no mono labels, no wide tracking, no `01 /` numbering.
- Line length under 70 characters. `max-width: 44ch` on a lead paragraph does this honestly.

## 4. Shape and space

- **Radius:** cards, panels, photos 24px · inputs 16px · mobile thumbnails 14px · buttons and chips full pill.
- **Page padding:** 64px desktop · 20px mobile.
- **Section gap:** 120px on marketing pages, 48–64px between blocks inside an app screen.
- **Card padding:** 28–64px marketing, 24–40px in-app.
- **Shadows:** almost none. `0 6px 18px rgba(35,31,32,.12)` on stickers and the stamp, nothing else. No card shadows.
- When in doubt, add space, not elements.

## 5. Components

Copy-paste specs and markup: `references/components.md`.

The short version:

- **Primary button** — black pill, white text, 48px tall (56px mobile). **One per section.** Label says what happens: "Create account", "Save changes", never "Submit".
- **Secondary button** — transparent pill, 1px `#E4E1DA` border, ink text, same height.
- **Link** — plain ink text with an arrow, or 1.5px ink underline.
- **Field** — 56px tall, radius 16px, paper fill, 1px line border, visible label above (never placeholder-as-label), helper text in ink-2 below.
- **Card** — white or one tint, radius 24px, no shadow, no left border stripe.
- **Pill tag** — white, 1px line border, 14px ink-2 text, optional lime dot.
- **Nav** — mark left, 4 plain links, one black pill on the right.
- **Footer** — mark, contact, ©, one thin top line.

## 6. Writing

Talk like a friendly host who happens to run good kit. Short sentences, plain words, sentence case.

| instead of | write |
|---|---|
| Experience infrastructure | Photobooths people actually queue for |
| Submit | Create account |
| Invalid credentials | That password doesn't match. Try again, or reset it. |
| No data available | Nothing here yet. Pair a booth to get started. |
| Operation completed successfully | Saved. |
| Configure capture parameters | Choose what your booth does |

Rules:

- A verb keeps its name through the whole flow: the button that says Publish produces "Published".
- Errors do not apologise and are never vague. Say what happened and what to do next.
- Empty states are invitations with a button, not sad messages.
- No jargon, no stats used as decoration, no exclamation marks beyond one per screen.
- Thai and English both ship; Thai always gets a native pass before release. Never machine-translate and call it done.

## 7. Marketing page vs product screen

The same tokens, two different dispositions.

**Marketing (captures.photo):** big type, 120px gaps, real photos of real people doing it, one stamp, up to two stickers, "Trusted by" logo row, a closing contact form. Warmth sells.

**Product (portal.captures.photo, booth software):** the same paper and ink, but denser — 48px block gaps, 24–32px card padding, H1 at 48–56. Stickers and the stamp do not appear inside the product; at most one per onboarding flow, never on a working screen. Status dots appear here and nowhere else. The guest-facing gallery sits between the two: warm like marketing, simple like product.

Screen-by-screen recipes for both: `references/screens.md`.

## 8. The floor

Non-negotiable, whatever the surface:

- Real `<button>`, `<a href>`, `<input>` with a matching `<label>` — even in a static mockup. Never `onClick` on a div.
- Touch targets 44px minimum, 56px for anything a guest taps on a booth or a phone.
- Text contrast 4.5:1 (3:1 at 24px and above). Check caption greys and anything on a tint.
- Things that must be told apart differ in lightness, not just hue.
- Visible keyboard focus: `outline: 2px solid #231F20; outline-offset: 2px`.
- Works at 390px wide. Menus stack, toolbars wrap, wide tables scroll inside a box.
- Motion answers an action (opening, saving, confirming). No scroll-triggered fade-ups on every section.

## 9. Don'ts

ALL CAPS stacks · Black 900 weight · mono or "tech" labels · coloured status chips · grid hairlines · sharp corners · lime buttons · large lime panels · decorative numbers · card shadows · gradient washes · left-border accent cards · emoji as icons · more than one primary button per section · placeholder text standing in for a label · "Submit".

## 10. Before you ship

Run this list against the screen:

1. Can I say the one job of this screen in a sentence?
2. Is there exactly one primary button in each section?
3. Is lime under about 5% of the pixels?
4. Is every caption 19px+ or using ink-2?
5. Does every error say what to do next?
6. Does it hold up at 390px?
7. Chanel's rule: remove one thing. Which one?

## Reference files

- `references/tokens.md` — full palette, CSS custom properties, contrast table, type scale
- `references/components.md` — markup and specs for every component above
- `references/screens.md` — layout recipes for auth, dashboard, settings, lists, guest gallery, marketing pages
