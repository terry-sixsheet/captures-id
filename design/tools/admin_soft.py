"""Admin screens in CAPTURES soft UI (25 Oct 2026, Krit: move the back office off the old Archivo / volt look).
`soft(html)` turns the older admin markup into soft UI: paper + ink palette, lime only as a small accent, Figtree / DM Sans,
no ALL CAPS or mono labels, rounded cards and inputs, pill buttons. Applied when admin pages are written (stages.write / doc)
and once to the hand-written admin files (B6, B7, M1). Safe to run twice. Product density: admin stays denser than guest screens."""
import re

FONTS_OLD = 'family=Archivo:wght@400..900&family=JetBrains+Mono:wght@400..700'
FONTS_NEW = 'family=Figtree:wght@500;600&family=DM+Sans:wght@400;500;600'
EXTRA_CSS = ("h1,h2,h3{font-family:'Figtree','IBM Plex Sans Thai',sans-serif !important;font-weight:500 !important;letter-spacing:-0.02em !important}\n"
             "b,strong{font-weight:600}\n")

COLORS = [('#0B0B0C', '#231F20'), ('#CCFF00', '#DEFF4C'), ('#F4F4F1', '#F5F4EF'), ('#E3E3E0', '#E4E1DA'), ('#C9C9C4', '#E4E1DA'),
          ('#5C5C66', '#5A5654'), ('#A4A4AC', '#77726F'), ('#ECECE8', '#F5F4EF'), ('#EDFFAD', '#F2F8D9'), ('#3B5200', '#2F6B4F'),
          ('#4D6600', '#231F20'), ('#2A2A2E', '#F2F8D9'), ('#C2102A', '#9B3B2F')]

def soft(html):
    h = html.replace(FONTS_OLD, FONTS_NEW)
    h = h.replace("font-family:'Archivo',", "font-family:'DM Sans',").replace("'Archivo'", "'DM Sans'")
    if EXTRA_CSS not in h:
        h = h.replace('</style>\n</helmet>', EXTRA_CSS + '</style>\n</helmet>', 1)
    h = h.replace("font-family: 'JetBrains Mono', monospace", 'font-variant-numeric: tabular-nums')
    for a, b in COLORS:
        h = h.replace(a, b).replace(a.lower(), b)
    h = re.sub(r'font-weight: (?:700|800|900)\b', 'font-weight: 600', h)
    h = h.replace('text-transform: uppercase', 'text-transform: none')
    h = re.sub(r'letter-spacing: 0?\.\d+em', 'letter-spacing: 0', h)
    h = re.sub(r'letter-spacing: -0\.0[3-4]em', 'letter-spacing: -0.02em', h)
    # white panels with a full hairline border become borderless rounded cards
    h = h.replace('background: #FFFFFF; border: 1px solid #E4E1DA;', 'background: #FFFFFF; border-radius: 20px;')
    h = re.sub(r'border-radius: 2px', 'border-radius: 12px', h)
    return h
