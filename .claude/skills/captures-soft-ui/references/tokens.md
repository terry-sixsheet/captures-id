# Tokens

## Drop-in CSS

```css
:root {
  /* surface */
  --paper:      #F5F4EF;
  --card:       #FFFFFF;
  --line:       #E4E1DA;

  /* ink */
  --ink:        #231F20;
  --ink-2:      #5A5654;
  --ink-3:      #77726F;   /* 19px and up only */

  /* accent */
  --lime:       #DEFF4C;
  --lime-wash:  #F2F8D9;
  --teal-wash:  #E7EDED;
  --peach:      #F3E6D8;

  /* product states — dot + word, never a fill */
  --ok:         #2F6B4F;
  --warn:       #8A5A17;
  --stop:       #9B3B2F;

  /* shape */
  --r-card:     24px;
  --r-input:    16px;
  --r-thumb:    14px;
  --r-pill:     999px;

  /* space */
  --pad-page:   64px;   /* 20px on mobile */
  --gap-section:120px;  /* 48–64px inside the product */
  --pad-card:   40px;   /* 24–32px inside the product */

  /* the only shadow */
  --lift:       0 6px 18px rgba(35,31,32,.12);

  /* type */
  --font-head:  'Neulis Alt', 'Figtree', sans-serif;
  --font-body:  'Google Sans', 'DM Sans', sans-serif;
}
```

Dark mode: there isn't one. If a surface genuinely needs it (a booth screen in a dark venue), raise it as a product decision rather than inverting these tokens — inverted paper-and-ink looks like a different brand.

## Contrast, measured

Against paper `#F5F4EF`:

| colour | ratio | verdict |
|---|---|---|
| ink `#231F20` | 14.9:1 | anything |
| ink-2 `#5A5654` | 6.4:1 | anything |
| ink-3 `#77726F` | 4.3:1 | **19px+ only** |
| ok `#2F6B4F` | 5.9:1 | anything |
| warn `#8A5A17` | 5.5:1 | anything |
| stop `#9B3B2F` | 6.1:1 | anything |

Against lime `#DEFF4C`: only ink. White on lime is 1.6:1 — unreadable.

On tint panels (`lime-wash`, `teal-wash`, `peach`) the ink colours hold their ratios within a tenth; ink-3 still fails small.

## Type scale

| role | desktop | mobile | font |
|---|---|---|---|
| H1 | 64–76px (48–56 in a narrow column) | 32–38px | head 500 |
| H2 | 40–56px | 26–30px | head 500 |
| H3 | 20–28px | 20–22px | head 500 |
| body | 17–20px | 17px | body 400 |
| small | 14–15px | 14px | body 400 |

Headings: `letter-spacing: -0.02em; line-height: 1.1; text-wrap: balance`.
Body: `line-height: 1.6`.
Buttons and labels: body 500, no letter-spacing change.

## Font loading

Licensed Neulis Alt and Google Sans are the real thing. When they aren't available:

```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600&family=DM+Sans:wght@400;500&display=swap">
```

Figtree sits closest to Neulis Alt's geometric-humanist feel; DM Sans stands in for Google Sans. Always list the real family first in the stack so licensed environments pick it up.
