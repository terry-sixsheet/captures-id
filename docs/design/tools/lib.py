"""Shared helpers for CAPTURES ID participant screens — CAPTURES soft UI (see .claude/skills/captures-soft-ui).
One light theme: paper + ink, lime as a small accent only, 24px cards, pill buttons, sentence case.
Thai text: IBM Plex Sans Thai (body) and Anuphan (headings) sit behind the Latin families."""
import json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..', 'project'))
QR_PATH = open(os.path.join(HERE, 'qr_path.txt'), encoding='utf-8').read().strip()

# Licensed Neulis Alt / Google Sans come first in the stacks; Figtree / DM Sans are the free stand-ins.
FONTS = ('<link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600&family=DM+Sans:wght@400;500;600'
         '&family=IBM+Plex+Sans+Thai:wght@400;500;600&family=Anuphan:wght@400;500;600&display=swap" rel="stylesheet">')
FONT_HEAD = "'Neulis Alt', 'Figtree', 'Anuphan', sans-serif"
FONT_BODY = "'Google Sans', 'DM Sans', 'IBM Plex Sans Thai', sans-serif"

# ---------------------------------------------------------------- tokens (soft UI)
# Variable names are the ones the screens already use; values come from the soft palette.
SOFT = {
    'bg': '#F5F4EF', 'surface': '#FFFFFF', 'surface-2': '#E7EDED', 'field': '#F5F4EF',
    'line': '#E4E1DA', 'line-2': '#E4E1DA',
    'fg': '#231F20', 'fg-2': '#5A5654', 'muted': '#5A5654', 'faint': '#5A5654',   # ink-3 is 19px+ only, so small text uses ink-2
    'lime': '#DEFF4C',                                                          # dots, highlight band, selected pill — ~5% max
    'accent': '#F2F8D9', 'on-accent': '#231F20', 'accent-text': '#231F20', 'accent-line': '#231F20',  # accent fills are the lime-wash tint
    'hl-bg': '#DEFF4C', 'hl-fg': '#231F20',
    'cta-bg': '#231F20', 'cta-fg': '#FFFFFF',
    'prog': '#231F20', 'on-prog': '#FFFFFF', 'track': '#E4E1DA', 'mark': '#DEFF4C',
    'speed': 'transparent',
    'media': '#E4E1DA', 'media-2': '#D8D4CB', 'tag-bg': '#FFFFFF', 'tag-fg': '#231F20',
    'pass-bg': '#FFFFFF', 'pass-fg': '#231F20', 'pass-muted': '#5A5654', 'pass-ok': '#2F6B4F',
    'pass-btn-bg': '#231F20', 'pass-btn-fg': '#FFFFFF', 'pass-btn2-line': '#E4E1DA', 'pass-btn2-fg': '#231F20',
    'ok-bg': '#F2F8D9', 'ok-fg': '#2F6B4F',          # states: a dot + a word; tints only as soft panels
    'warn-bg': '#F3E6D8', 'warn-fg': '#8A5A17',
    'bad-bg': '#F3E6D8', 'bad-fg': '#9B3B2F',
    'info-bg': '#E7EDED', 'info-fg': '#231F20',
    'scrim': 'rgba(245,244,239,0.9)',
    'lift': '0 6px 18px rgba(35,31,32,.12)',
}

# Nike event theme (black / white / Volt), scoped to `.nike` — never the whole frontend.
NIKE = {
    'bg': '#111111', 'surface': '#1E1E1E', 'surface-2': '#1E1E1E', 'field': '#1E1E1E', 'line': '#333333', 'line-2': '#333333',
    'fg': '#FFFFFF', 'fg-2': '#D4D4D4', 'muted': '#BDBDBD', 'faint': '#BDBDBD',
    'lime': '#CEFF00', 'accent': '#1E1E1E', 'accent-text': '#CEFF00', 'accent-line': '#CEFF00', 'hl-bg': '#CEFF00', 'hl-fg': '#111111',
    'cta-bg': '#CEFF00', 'cta-fg': '#111111', 'prog': '#CEFF00', 'on-prog': '#111111', 'track': '#333333', 'mark': '#CEFF00',
    'media': '#2A2A2A', 'media-2': '#333333', 'tag-bg': '#111111', 'tag-fg': '#FFFFFF',
    'pass-bg': '#111111', 'pass-fg': '#FFFFFF', 'pass-muted': '#BDBDBD', 'pass-ok': '#CEFF00',
    'pass-btn-bg': '#CEFF00', 'pass-btn-fg': '#111111', 'pass-btn2-line': '#444444', 'pass-btn2-fg': '#FFFFFF',
    'ok-fg': '#CEFF00', 'info-fg': '#FFFFFF', 'scrim': 'rgba(17,17,17,0.9)',
}

def _vars(d):
    return ';'.join('--%s:%s' % (k, v) for k, v in d.items())

THEME_CSS = (
    '.pt{' + _vars(SOFT) + '}\n'
    'body{margin:0;background:#F5F4EF}\n'
    # Mobile-first: on a real phone (body.fluid — the built app, or the viewer's customer link) a phone screen fills the
    # width, grows with its content and scrolls; the tab bar stays pinned. Canvas artboards stay 390 x 844.
    'body.fluid .pt.phone{width:100%% !important;height:auto !important;min-height:100vh;min-height:100dvh;overflow:visible !important}\n'
    'body.fluid .pt.phone main{overflow:visible !important;flex:1 0 auto !important}\n'
    'body.fluid .pt.phone > nav{position:sticky;bottom:0;z-index:5}\n'
    # Short phones: keep the main action in reach — the bottom action group sticks to the bottom edge.
    'body.fluid .pt.phone:not(:has(> nav)) main [style*="margin-top: auto"]{position:sticky;bottom:0;z-index:4;background:var(--bg);padding-top:12px;padding-bottom:16px}\n'
    '.pt{font-family:%s;line-height:1.5;-webkit-font-smoothing:antialiased}\n' % FONT_BODY +
    '.pt a{color:var(--fg)}\n'
    '.pt :focus-visible{outline:2px solid #231F20;outline-offset:2px}\n'
    'button,input,select,textarea{font:inherit;color:inherit}\n'
    # No ALL CAPS, tracking or italics; no Black weights (soft UI §9).
    '.pt *{letter-spacing:0 !important;text-transform:none !important;font-style:normal !important}\n'
    '.pt [style*="font-weight: 900"],.pt [style*="font-weight: 800"],.pt [style*="font-weight: 700"]{font-weight:600 !important}\n'
    '.pt h1,.pt h2,.pt h3,.pt h1[style],.pt h2[style],.pt h3[style]{font-family:%s !important;font-weight:500 !important;line-height:1.2 !important;text-wrap:balance}\n' % FONT_HEAD +
    '.pt.phone h1[style]{font-size:34px !important}.pt.phone h2[style]{font-size:28px !important}.pt.kiosk h1[style]{font-size:56px !important}\n'
    # Small text floor: 14px (soft UI mobile "small").
    '.pt [style*="font-size: 9px"],.pt [style*="font-size: 10px"],.pt [style*="font-size: 11px"],.pt [style*="font-size: 12px"],.pt [style*="font-size: 13px"]{font-size:14px !important}\n'
    # Shapes: cards 24px, inputs 16px, thumbnails 14px, buttons and chips full pill.
    '.pt [style*="border-radius: 2px"]{border-radius:16px !important}\n'
    '.pt [style*="background: var(--surface)"],.pt [style*="background: var(--pass-bg)"],.pt [style*="background: var(--accent)"],'
    '.pt [style*="border: 1px dashed"],.pt [style*="border: 1px solid var(--accent-line)"]{border-radius:24px}\n'
    '.pt [style*="aspect-ratio"]{border-radius:14px;overflow:hidden}\n'
    '.pt a[style*="height: 56px"],.pt button[style*="height: 56px"],.pt a[style*="height: 4"],.pt button[style*="height: 4"],'
    '.pt button[style*="height: 3"]{border-radius:999px !important}\n'
    # Event brand layer: any element with class "nike" (or a whole booth screen) switches to Nike black / white / Volt.
    # Used only on key moments: campaign hero, Move Pass, Move Type result, LINE message, booth screens.
    '.pt .nike,.pt.nike{' + _vars(NIKE) + ';color:var(--fg)}\n'
    '.pt .nike h1[style],.pt.nike h1[style],.pt .nike h2[style]{font-weight:600 !important}\n'
)

# ---------------------------------------------------------------- copy: sentence case (soft UI §3, §6)
ACRONYMS = {'AI', 'QR', 'SMS', 'PDPA', 'LINE', 'GIF', 'IG', 'OTP', 'CRM', 'ID', 'LED', 'OK', 'PGS-WALL', 'UI', 'EN', 'TH', 'CAPTURES', 'MB', 'HEIC', 'JPG', 'PNG', 'BITEC', 'ERM', 'API'}
PROPER = {'nike': 'Nike', 'best': 'Best', 'speed': 'Speed', 'power': 'Power', 'energy': 'Energy', 'pegasus': 'Pegasus', 'vomero': 'Vomero', 'bangkok': 'Bangkok', 'best’s': 'Best’s'}
PHRASES = ['Move Pass', 'City Runner', 'Future Track', 'Air World', 'Street Culture', 'Siam Square', 'Pegasus Wall',
           'Move Explorer', 'Nike Move Bangkok', 'Nike Store', 'Game Booth', 'Capture Booth', 'AI Booth', 'Play Booth', 'Register Booth', 'Live Gallery']
BLOCK = {'div', 'h1', 'h2', 'h3', 'p', 'section', 'header', 'main', 'nav', 'button', 'label', 'li', 'form', 'fieldset', 'legend', 'a', 'select', 'option'}
_TOK = re.compile(r"[A-Za-z0-9]+(?:-[A-Za-z0-9]+)+|[A-Za-z’']+|\d[\d,.:]*|\s+|.", re.S)

def _soft_text(text, start):
    out = []
    for m in _TOK.finditer(text):
        t = m.group(0)
        if t.isspace() or t == ' ':
            out.append(t)
            continue
        if re.match(r"[A-Za-z]", t):
            letters = re.sub(r"[^A-Za-z]", '', t)
            caps = len(letters) >= 2 and letters.isupper() and not re.search(r'\d', t) and t not in ACRONYMS
            if caps:
                low = t.lower()
                low = PROPER.get(low, low)
                if start:
                    low = low[0].upper() + low[1:]
                t = low
            out.append(t)
            start = False
        elif t[0].isdigit():
            out.append(t)
            start = bool(re.fullmatch(r'0\d', t))   # a stage code like "07" starts a label: "07 Game"
        else:
            out.append(t)
            start = t in '.!?·:—→|' or (start and t in '“"(')
    s = ''.join(out)
    for ph in PHRASES:
        s = re.sub(re.escape(ph), ph, s, flags=re.I)
    return s, start

def soften(html):
    """Sentence-case any ALL-CAPS English in visible text (not attributes, not codes or acronyms).
    Every block, span and <b> starts a new label; only the highlight band (hl) continues a sentence."""
    html = html.replace('<br>', ' ')
    parts = re.split(r'(<[^>]+>)', html)
    start = True
    spans = []
    for i, p in enumerate(parts):
        if p.startswith('<'):
            m = re.match(r'(</?)([a-zA-Z0-9-]+)', p)
            closing, name = (m.group(1) == '</', m.group(2).lower()) if m else (False, '')
            if name == 'span':
                if closing:
                    inline = spans.pop() if spans else False
                else:
                    inline = 'var(--hl-bg)' in p
                    spans.append(inline)
                if not inline:
                    start = True
            elif name in BLOCK or name == 'b':
                start = True
        elif p:
            parts[i], start = _soft_text(p, start)
    return ''.join(parts).replace(' ', '<br>')

# ---------------------------------------------------------------- screens & links
SCREENS = [
    # key, file stem
    ('hub', 'H1-EventsHub'), ('signin', 'H2-SignIn'), ('me', 'H3-MyCapturesID'),   # CAPTURES ID platform (24 Oct 2026)
    ('points', 'C1-Points'), ('redeem', 'C2-Redeem'), ('coupon', 'C3-CouponCode'),   # points + coupon codes per event (26 Oct 2026)
    ('claim', 'H10-ClaimPhotos'),   # booth phone-number option (26 Oct 2026)
    ('event', 'H4-EventPage'), ('join', 'H5-QuickJoin'), ('edit', 'H6-EditProfile'), ('manage', 'H7-ManageEvent'), ('delete', 'H8-DeleteID'), ('past', 'H9-PastEvent'),   # 25 Oct 2026
    ('landing', 'P1-Landing'), ('register', 'P2-Register'), ('pass', 'P3-Pass'),
    ('quests', 'P4-Quests'), ('privacy', 'P5-Privacy'), ('moments', 'P6-Moments'), ('rewards', 'P7-Rewards'),
    ('help', 'P8-Help'), ('states', 'P9-States'),
    ('t2a', 'P6-Moments'), ('t2b', 'P6-Moments'), ('t2c', 'P6-Moments'),   # the AI phone pages were archived 11 Nov 2026 (the booth makes the AI image)
    ('t5a', 'T5a-Quiz-Intro'), ('t5b', 'T5b-Quiz-Question'), ('t5c', 'T5c-Quiz-Result'),
    ('t6a', 'T6a-Game-Intro'), ('t6b', 'T6b-Game-Play'), ('t6c', 'T6c-Game-Score'),
    ('t6d', 'T6d-Game-Reaction'), ('t6e', 'T6e-Game-Memory'), ('t6f', 'T6f-Game-Spin'),
]
STEM = dict(SCREENS)

def to(key):
    assert key in STEM, key
    return '{{to.%s}}' % key

# ---------------------------------------------------------------- icons
ICONS = {
    'back': '<path d="M15 6l-6 6 6 6"/>',
    'chev': '<path d="M9 6l6 6-6 6"/>',
    'pass': '<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4"/><path d="M4 12h16"/>',
    'bolt': '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    'moments': '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 16l5-5 4 4 3-3 6 6"/><circle cx="16" cy="9" r="1.5"/>',
    'gift': '<rect x="3" y="9" width="18" height="12" rx="2"/><path d="M12 9v12M3 13h18M12 9c-2-4-7-3-5 0M12 9c2-4 7-3 5 0"/>',
    'camera': '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    'ai': '<path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
    'stamp': '<rect x="5" y="14" width="14" height="5" rx="1"/><path d="M9 14v-3a3 3 0 1 1 6 0v3"/>',
    'quiz': '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 1-1 1.7"/><path d="M12 17h.01"/>',
    'game': '<rect x="3" y="8" width="18" height="10" rx="3"/><path d="M8 11v4M6 13h4M15 12h.01M17 14h.01"/>',
    'share': '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.9l7.6-4.4M8.2 13.1l7.6 4.4"/>',
    'check': '<path d="M5 12l5 5L20 7"/>',
    'download': '<path d="M12 4v11M7 10l5 5 5-5M4 20h16"/>',
    'lock': '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    'clock': '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    'pin': '<path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
    'info': '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
    'warn': '<path d="M12 3l10 18H2z"/><path d="M12 10v4M12 17h.01"/>',
    'x': '<path d="M6 6l12 12M18 6L6 18"/>',
    'chat': '<path d="M4 5h16v11H9l-5 4z"/>',
    'link': '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    'bell': '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    'trophy': '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H4v1a4 4 0 0 0 4 4M16 6h4v1a4 4 0 0 1-4 4M12 13v4M8 21h8M10 17h4v4h-4z"/>',
    'print': '<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>',
    'flag': '<path d="M5 21V4h11l-2 4 2 4H5"/>',
    'users': '<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.5"/><path d="M15.5 14.2A5 5 0 0 1 21 19"/>',
    'eye': '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    'refresh': '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
    'torch': '<path d="M8 3h8l-2 6v12h-4V9z"/><path d="M12 13v2"/>',
    'keypad': '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9h.01M12 9h.01M16 9h.01M8 13h.01M12 13h.01M16 13h.01M12 17h.01"/>',
    'help': '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 1-1 1.7"/><path d="M12 17h.01"/>',
    'bag': '<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    'star': '<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z"/>',
    'tee': '<path d="M8 3l-5 3 2 4 3-1v12h8V9l3 1 2-4-5-3c-.5 1.7-2 3-4 3S8.5 4.7 8 3z"/>',
    'mail': '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    'map': '<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/>',
    'video': '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3z"/>',
    'arrow': '<path d="M5 12h14M13 6l6 6-6 6"/>',
    'spark': '<path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4"/>',
    'screen': '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4M8 20h8"/>',
    'upload': '<path d="M12 20V9M7 14l5-5 5 5M4 4h16"/>',
    'scan': '<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4"/><path d="M7 12h10"/>',
}

def ic(name, size=20, sw=2, color=None):
    style = ' style="color: %s; flex: none"' % color if color else ' style="flex: none"'
    return ('<svg width="%d" height="%d" viewBox="0 0 24 24" fill="none" stroke="currentColor" '
            'stroke-width="%s" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"%s>%s</svg>'
            % (size, size, sw, style, ICONS[name]))

# ---------------------------------------------------------------- style atoms
EB = 'font-size: 14px; color: var(--muted); font-weight: 500'          # small label, sentence case
EBF = EB
MONO = 'font-variant-numeric: tabular-nums'                             # no mono labels in soft UI
H1 = 'margin: 0; font-weight: 500'

def dot(color='var(--lime)', size=8):
    return f'<span aria-hidden="true" style="width: {size}px; height: {size}px; border-radius: 999px; background: {color}; flex: none"></span>'

def hl(text):
    """Key-word highlight: a lime band behind ink text."""
    return ('<span style="background: var(--hl-bg); color: var(--hl-fg); padding: 0 6px; margin: 0 -2px; border-radius: 8px; '
            '-webkit-box-decoration-break: clone; box-decoration-break: clone">%s</span>' % text)

STATE_DOT = {'ok': 'var(--ok-fg)', 'warn': 'var(--warn-fg)', 'bad': 'var(--bad-fg)', 'info': 'var(--fg-2)'}

def chip(text, kind='line', icon=None):
    """Pill tag. 'accent' = selected (lime fill, ink text); ok/warn/bad/info = state dot + word; else plain tag."""
    i = ic(icon, 14, 2.4) if icon else ''
    if kind == 'accent':
        st = 'background: var(--lime); color: var(--fg); border: 1px solid var(--lime)'
        lead = i
    else:
        st = 'background: var(--surface); color: var(--fg-2); border: 1px solid var(--line)'
        lead = dot(STATE_DOT[kind]) if kind in STATE_DOT else i
    return (f'<span style="display: inline-flex; align-items: center; gap: 8px; height: 32px; padding: 0 14px; box-sizing: border-box; '
            f'border-radius: 999px; {st}; font-size: 14px; font-weight: 500; white-space: nowrap">{lead}{text}</span>')

def pills(items, pts=None):
    out = ''.join(chip(t) for t in items)
    if pts:
        out += chip(pts, 'accent')
    return '<div style="display: flex; flex-wrap: wrap; gap: 8px">%s</div>' % out

def btn(key, label, kind='primary', icon=None):
    i = ic(icon, 18, 2.2) if icon else ''
    if kind in ('primary', 'accent'):
        st = 'background: var(--cta-bg); color: var(--cta-fg); border: 1px solid var(--cta-bg)'
    else:
        st = 'background: transparent; color: var(--fg); border: 1px solid var(--line)'
    href = to(key) if not key.startswith('#') else key
    return (f'<a href="{href}" style="height: 56px; padding: 0 24px; {st}; border-radius: 999px; font-size: 17px; font-weight: 500; '
            f'display: flex; align-items: center; justify-content: center; gap: 8px; text-decoration: none; box-sizing: border-box; text-align: center">{i}{label}</a>')

def sim(key, label):
    """Prototype-only control, visibly different from product UI."""
    return ('<a href="%s" style="min-height: 48px; padding: 8px 16px; border: 1px dashed var(--fg-2); color: var(--fg-2); border-radius: 999px; '
            'display: flex; align-items: center; justify-content: center; gap: 8px; font-weight: 500; font-size: 14px; '
            'text-decoration: none; box-sizing: border-box; text-align: center">'
            '<span style="font-weight: 600; color: var(--fg)">จำลอง</span>%s</a>' % (to(key), label))

def actions(*items, gap=10):
    return ('<div style="margin-top: auto; display: flex; flex-direction: column; gap: %dpx">%s</div>'
            % (gap, ''.join(items)))

def segs(done, total=5, h=6, current=None):
    out = []
    for i in range(total):
        if i < done:
            c = 'var(--prog)'
        elif current is not None and i == current:
            c = 'var(--lime)'
        else:
            c = 'var(--track)'
        out.append('<span style="flex: 1; height: %dpx; border-radius: 999px; background: %s"></span>' % (h, c))
    return '<div style="display: flex; gap: 4px">%s</div>' % ''.join(out)


def card(inner, gap=10, pad='20px', extra=''):
    return ('<section style="background: var(--surface); border-radius: 24px; padding: %s; display: flex; flex-direction: column; gap: %dpx%s">%s</section>'
            % (pad, gap, ('; ' + extra) if extra else '', inner))

def note(icon, html, color='var(--muted)', size=14):
    return ('<div style="display: flex; gap: 10px; align-items: flex-start; font-size: %dpx; line-height: 1.5; color: %s">'
            '%s<span>%s</span></div>' % (size, color, ic(icon, 18, 2), html))

def qr(size=196, label='QR บัตรเข้างาน (ตัวอย่าง)', pad=0):
    svg = ('<svg viewBox="0 0 33 33" width="%d" height="%d" shape-rendering="crispEdges" role="img" aria-label="%s" '
           'style="display: block"><path fill="#231F20" d="%s"/></svg>' % (size, size, label, QR_PATH))
    return ('<span style="background: #FFFFFF; padding: %dpx; display: inline-flex; flex: none; border-radius: 12px">%s</span>' % (pad, svg))

def media(label, alt=False, extra='', ratio='1'):
    bg = 'var(--media-2)' if alt else 'var(--media)'
    return ('<span style="aspect-ratio: %s; background: %s; border-radius: 14px; display: flex; align-items: flex-end; padding: 6px; '
            'box-sizing: border-box%s"><span style="font-size: 14px; font-weight: 500; background: var(--tag-bg); color: var(--tag-fg); '
            'padding: 0 8px; border-radius: 999px">%s</span></span>' % (ratio, bg, ('; ' + extra) if extra else '', label))

def neon_tile(extra='', label='AI', big=False):
    """Placeholder for an AI image or video: a soft tint tile with a small sparkle — no neon, no glow."""
    fs = 17 if big else 14
    ico = 40 if big else 22
    return ('<span style="background: var(--surface-2); color: var(--fg); position: relative; overflow: hidden; display: flex; border-radius: 24px; '
            'flex-direction: column; align-items: center; justify-content: center; gap: 8px; box-sizing: border-box%s">'
            '%s<span style="font-size: %dpx; font-weight: 500">%s</span></span>'
            % (('; ' + extra) if extra else '', ic('ai', ico, 1.6), fs, label))

def back_header(key, eyebrow, right='<span style="width: 44px"></span>', label='ย้อนกลับ'):
    return ('<header style="padding: 52px 20px 0; display: flex; justify-content: space-between; align-items: center; gap: 12px">'
            '<a href="%s" aria-label="%s" style="width: 44px; height: 44px; border: 1px solid var(--line); background: var(--surface); border-radius: 999px; display: inline-flex; align-items: center; '
            'justify-content: center; color: var(--fg); box-sizing: border-box; flex: none">%s</a>'
            '<span style="%s; text-align: center">%s</span>%s</header>' % (to(key), label, ic('back', 20, 2.2), EB, eyebrow, right))

def cover(back_key, icon, type_label, title_html, chip_html, height=236):
    """Quest cover: a soft tint panel with the quest name. No stripes, no speed lines."""
    return ('<div style="height: %dpx; flex: none; background: var(--surface-2); border-radius: 0 0 24px 24px; position: relative; display: flex; '
            'flex-direction: column; justify-content: flex-end; gap: 6px; padding: 20px; box-sizing: border-box">'
            '<a href="%s" aria-label="กลับไปหน้า Quest" style="position: absolute; top: 52px; left: 20px; width: 44px; height: 44px; '
            'background: var(--surface); color: var(--fg); display: inline-flex; align-items: center; justify-content: center; border-radius: 999px">%s</a>'
            '<span style="position: absolute; top: 58px; right: 20px; display: flex">%s</span>'
            '<span style="display: inline-flex; align-items: center; gap: 6px; %s">%s%s</span>'
            '<h1 style="%s; font-size: 34px">%s</h1></div>'
            % (height, to(back_key), ic('back', 20, 2.2), chip_html, EB, ic(icon, 16, 2), type_label, H1, title_html))

def steps(items, title='วิธีเล่น'):
    """A dot list — no 01/02 numbering."""
    rows = ''.join('<div style="display: flex; gap: 12px; align-items: baseline">%s<span>%s</span></div>' % (dot('var(--lime)', 8), t) for t in items)
    return ('<section style="display: flex; flex-direction: column; gap: 10px"><span style="%s">%s</span>'
            '<div style="display: flex; flex-direction: column; gap: 8px; font-size: 15px; color: var(--fg-2)">%s</div></section>'
            % (EB, title, rows))

def checklist(rows):
    """rows: (state, title_html, meta_html) state in done/now/todo"""
    out = []
    for state, title, meta in rows:
        if state == 'done':
            mark = ('<span style="width: 28px; height: 28px; border-radius: 999px; background: var(--prog); color: var(--on-prog); display: inline-flex; '
                    'align-items: center; justify-content: center; flex: none">%s</span>' % ic('check', 14, 3))
            tc = 'var(--fg)'
        elif state == 'now':
            mark = ('<span style="width: 28px; height: 28px; border-radius: 999px; border: 2px solid var(--fg); display: inline-flex; '
                    'align-items: center; justify-content: center; flex: none; box-sizing: border-box">%s</span>' % dot('var(--lime)', 10))
            tc = 'var(--fg)'
        else:
            mark = '<span style="width: 28px; height: 28px; border-radius: 999px; border: 1px solid var(--line); flex: none; box-sizing: border-box"></span>'
            tc = 'var(--fg-2)'
        out.append('<div style="display: flex; gap: 12px; align-items: center">%s<span style="flex: 1; min-width: 0; display: flex; '
                   'justify-content: space-between; gap: 8px; font-size: 15px; color: %s"><span style="font-weight: 500">%s</span>'
                   '<span style="font-size: 14px; color: var(--muted); white-space: nowrap">%s</span></span></div>' % (mark, tc, title, meta))
    return '<div style="display: flex; flex-direction: column; gap: 10px">%s</div>' % ''.join(out)


def tabbar(active):
    # (key, label, icon, width share) — "Captures booth" is the longest label, so its tab is a little wider.
    items = [('pass', 'บัตร', 'pass', 1), ('moments', 'Captures booth', 'spark', 1.4), ('rewards', 'โปรไฟล์', 'users', 1)]   # MVP: no Quest map (11 Nov 2026)
    out = []
    for key, label, icon, grow in items:
        act = key == active
        color = 'var(--fg)' if act else 'var(--muted)'
        cur = ' aria-current="page"' if act else ''
        mark = dot('var(--lime)', 6) if act else '<span style="height: 6px"></span>'
        out.append('<a href="%s"%s style="flex: %s 1 0; min-width: 0; display: flex; flex-direction: column; align-items: center; '
                   'justify-content: center; gap: 2px; text-decoration: none; color: %s; font-size: 13px; font-weight: %s; white-space: nowrap">%s%s%s</a>'
                   % (to(key), cur, grow, color, '600' if act else '500', ic(icon, 22, 2), label, mark))
    return ('<nav aria-label="เมนูงาน" style="height: 72px; flex: none; border-top: 1px solid var(--line); display: flex; '
            'background: var(--surface)">%s</nav>' % ''.join(out))

def tab_header(title, right=''):
    return ('<header style="padding: 52px 20px 0; display: flex; flex-direction: column; gap: 14px">'
            '<div style="display: flex; justify-content: space-between; align-items: flex-end; gap: 12px">'
            '<div style="display: flex; flex-direction: column; gap: 2px"><span style="%s; display: inline-flex; align-items: center; gap: 8px">%sNike Move Bangkok</span>'
            '<h1 style="%s; font-size: 34px">%s</h1></div>%s</div>' % (EB, nike_logo(22), H1, title, right))


def success_icon(kind='check', size=64):
    """The one lime moment on a success screen."""
    return ('<span style="width: %dpx; height: %dpx; border-radius: 999px; background: var(--lime); color: var(--fg); display: inline-flex; '
            'align-items: center; justify-content: center; flex: none">%s</span>' % (size, size, ic(kind, size // 2, 2.6)))


def phone_root(body, w=390, h=844, extra='', brand=False):
    size = ('kiosk' if w >= 600 else 'phone') + (' nike' if brand else '')
    return ('<div class="pt th %s" style="width: %dpx; height: %dpx; background: var(--bg); color: var(--fg); display: flex; '
            'flex-direction: column; box-sizing: border-box; overflow: hidden; position: relative%s">%s</div>'
            % (size, w, h, ('; ' + extra) if extra else '', body))

# ---------------------------------------------------------------- file writer
def _to_js():
    return ', '.join("%s: '%s.dc.html'" % (k, v) for k, v in SCREENS)

# Bottom menu: on every customer page once the guest has a Move Pass. Not on landing / register (no pass yet),
# the LINE message (it lives in LINE), the edge-state board or booth screens.
NO_TAB = {'P1-Landing', 'P2-Register', 'P9-States', 'H11-States'}
TAB_OF = {'P5-Privacy': 'pass', 'P8-Help': 'pass'}

def tab_for(stem):
    if stem in NO_TAB or stem.startswith('K'):
        return None
    if stem in TAB_OF:
        return TAB_OF[stem]
    return 'quests' if stem.startswith('T') else None

LANG_PILL = ('<a href="@@EN@@" data-lang-pill="en" aria-label="Switch to English" style="position: absolute; top: 4px; right: 16px; z-index: 5; height: 44px; min-width: 44px; '
             'padding: 0 14px; border-radius: 999px; background: var(--surface); color: var(--fg); border: 1px solid var(--line); display: inline-flex; align-items: center; '
             'justify-content: center; font-size: 13px; font-weight: 600; text-decoration: none; box-sizing: border-box">EN</a>')

def write_screen(stem, title, body, w=390, h=844, state=None, js='', ret='', root_extra='', raw_root=False, brand=False):
    """Write a participant screen (soft UI, one light theme). `body` is the inner markup (or full root if raw_root)."""
    props = {
        'productName': {'editor': 'text', 'default': 'CAPTURES ID', 'section': 'Brand'},
        '$preview': {'width': w, 'height': h},
    }
    ctor = ''
    if state:
        ctor = ('  constructor(props) {\n    super(props);\n    this.state = %s;\n  }\n' % json.dumps(state))
    tab = tab_for(stem)
    if not raw_root and 'aria-label="ภาษา / Language"' not in body:
        body = LANG_PILL + body      # ไทย | EN: links to the English twin made by english.py (26 Oct 2026)
    if tab and not raw_root and 'aria-label="เมนูงาน"' not in body:
        body = body + tabbar(tab)          # every customer page after register keeps the bottom menu
    root = soften(body if raw_root else phone_root(body, w, h, root_extra, brand))
    html = ('<!doctype html>\n<html lang="th">\n<head>\n<meta charset="utf-8">\n<title>%s</title>\n<script src="./support.js"></script>\n'
            '</head>\n<body>\n<x-dc>\n<helmet>\n%s\n<style>\n%s\n</style>\n</helmet>\n%s\n</x-dc>\n'
            "<script type=\"text/x-dc\" data-dc-script data-props='%s'>\n"
            'class Component extends DCLogic {\n%s'
            '  renderVals() {\n'
            '    const to = { %s };\n'
            '%s'
            "    return { productName: this.props.productName ?? 'CAPTURES ID', themeClass: '', to%s };\n"
            '  }\n}\n</script>\n</body>\n</html>\n'
            % (title, FONTS, THEME_CSS, root, json.dumps(props, ensure_ascii=False).replace("'", '&#39;'),
               ctor, _to_js(), js, (', ' + ret) if ret else ''))
    html = html.replace('@@TH@@', stem + '.dc.html').replace('@@EN@@', stem + '-EN.dc.html')
    open(os.path.join(ROOT, stem + '.dc.html'), 'w', encoding='utf-8').write(html)

# ---------------------------------------------------------------- campaign (PDF: New Age Org Customize Features)
# Eight stages of one experience, joined by one Move Pass QR / session.
# 22 Oct 2026: 09 Re-engage ("Your next move") removed from the journey (P11 kept on hold); 06 Share became Live Gallery.
# 22 Oct 2026: no rewards and no points / game chances on the customer side; 07 Game is free play (best score = play data).
# 2 Nov 2026: 05 AI and 06 Live Gallery are part of 04 Capture; 6 stages. 11 Nov 2026: the MVP is 01, 02, 04, 06 — Play and Game are phase 2
# ("Coming soon" on the admin boards, not shown to guests).
STAGES = [
    ('01', 'Attract', 'Enter the Nike world'), ('02', 'Register', 'Create your Move Pass'), ('03', 'Play', 'Find your move'),
    ('04', 'Capture', 'Capture your move'), ('05', 'Game', 'Move & play'), ('06', 'Profile', 'Your Nike profile'),
]
MVP_STAGES = [s for s in STAGES if s[0] in ('01', '02', '04', '06')]
N_STAGES = len(MVP_STAGES)

# 03 Play: the guest plays an offline game at the Play Booth, then answers these quiz questions on the phone
# (set by the organizer — "external" to the booth game), then scans the staff's QR to save the result.
# Best's answers; P10 (08 CRM) shows them all back before the profile is saved.
QUIZ = [
    ('เวลาออกกำลังกาย คุณชอบแบบไหน?', 'เร็ว และจับเวลาตัวเอง'),
    ('เพลงแบบไหนทำให้อยากขยับ?', 'Hip-hop จังหวะเร็ว'),
    ('รองเท้าคู่ต่อไปที่อยากลอง', 'Nike Pegasus'),
    ('เช้าวันเสาร์ คุณเลือก…', 'วิ่งให้เร็วที่สุดก่อนแดดออก'),
]
PLAY_SCORE = '32 ครั้ง'          # Touch Reaction score at the Play Booth, carried by the staff QR

# Nike swoosh (simple single-path mark; swap in the official asset from the brand team for real use).
SWOOSH = ('M24 7.8L6.4 15.3c-1.5.6-2.7.9-3.7.9-1.1 0-1.9-.4-2.4-1.2-.7-1-.4-2.6.7-4.3.6-1 1.4-1.9 2.2-2.8'
          '-.2.3-1.4 2.3-.1 3.3.3.2.6.3 1 .3.4 0 .8-.1 1.3-.2L24 7.8z')

def nike_logo(size=32, dark_tile=False):
    """Nike swoosh in the current text colour (ink on paper, white inside .nike)."""
    h = max(14, int(size * 0.55))
    return (f'<svg role="img" aria-label="Nike" viewBox="0 6.6 24 10" height="{h}" width="{int(h * 2.4)}" '
            f'style="flex: none; display: block; color: var(--fg)"><path fill="currentColor" d="{SWOOSH}"/></svg>')

def captures_mark(size=20, color='var(--lime)'):
    """The CAPTURES asterisk mark."""
    return (f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" aria-hidden="true" style="flex: none; display: block">'
            f'<g stroke="{color}" stroke-width="3.4" stroke-linecap="round"><path d="M12 2.5v19M2.5 12h19M5.3 5.3l13.4 13.4M18.7 5.3L5.3 18.7"/></g></svg>')

def captures_logo(size=32):
    """CAPTURES lockup as supplied: lime mark + lime wordmark on an ink tile."""
    return (f'<span role="img" aria-label="CAPTURES" style="display: inline-flex; align-items: center; gap: {size // 4}px; height: {size}px; padding: 0 {size // 3}px; '
            f'border-radius: {size // 3}px; background: #231F20; color: #DEFF4C; flex: none">{captures_mark(int(size * 0.6))}'
            f'<span style="font-family: {FONT_HEAD}; font-weight: 600; font-size: {int(size * 0.5)}px; line-height: 1">CAPTURES</span></span>')

def stage_tag(n):
    """'03 · Play' label for a stage."""
    code, name, _ = next(s for s in STAGES if s[0] == n)
    return f'{code} · {name}'


# Event cover pictures (27 Oct 2026, Krit): one per event, the same SVGs the app uses (web/public/covers), inlined so a board stays one file.
_COVER_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'code', 'public', 'covers')
COVER_FILES = {'nike': 'nike-move-bkk.svg', 'kinetic': 'kinetic-night-run.svg', 'trail': 'trailhead-2026.svg'}

def cover_bg(key):
    """CSS background for an event cover, shaded top and bottom so the mark and name on it stay readable."""
    import base64
    data = base64.b64encode(open(os.path.join(_COVER_DIR, COVER_FILES[key]), 'rb').read()).decode()
    return ("linear-gradient(180deg, rgba(0,0,0,0.38) 0%, rgba(0,0,0,0) 34%, rgba(0,0,0,0) 48%, rgba(0,0,0,0.62) 100%), "
            f"url(data:image/svg+xml;base64,{data}) center / cover no-repeat")


# Tap challenge as a playable board (T6b phone, K4 booth — 27 Oct 2026): START → 3-2-1 → 10 s of taps (+140 each) → result.
# State: phase ready | count | play | done, n (3-2-1), score, left (seconds), best. renderVals returns ...tapg.
TAP_JS = """    const tg = this.state, ph = tg.phase;
    const fmt = (x) => x.toLocaleString('en-US');
    const tapg = { isReady: ph === 'ready', isCount: ph === 'count', isPlay: ph === 'play', isDone: ph === 'done',
      n: tg.n, score: fmt(tg.score), time: '0:' + String(tg.left).padStart(2, '0'),
      best: fmt(Math.max(tg.best, tg.score)), newBest: tg.score > tg.best, oldBest: !(tg.score > tg.best),
      start: () => {
        clearTimeout(this._t);
        this.setState({ phase: 'count', n: 3, score: 0, left: 10 });
        const run = (s) => { this._t = setTimeout(() => { if (s > 1) { this.setState({ left: s - 1 }); run(s - 1); } else { this.setState({ phase: 'done', left: 0 }); } }, 1000); };
        const tick = (k) => { this._t = setTimeout(() => { if (k > 1) { this.setState({ n: k - 1 }); tick(k - 1); } else { this.setState({ phase: 'play' }); run(10); } }, 700); };
        tick(3);
      },
      tap: () => { if (this.state.phase === 'play') this.setState({ score: this.state.score + 140 }); } };
    for (let i = 1; i <= 10; i++) tapg['sg' + i] = i <= 10 - tg.left ? 'var(--prog)' : 'var(--track)';
"""

def tap_segs(h=6):
    """10 one-second bars driven by the TAP_JS state."""
    return ('<div style="display: flex; gap: 4px">' +
            ''.join(f'<span style="flex: 1; height: {h}px; border-radius: 999px; background: {{{{sg{i}}}}}"></span>' for i in range(1, 11)) + '</div>')
