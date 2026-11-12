"""J0 Customer journey map (page 08) and DS participant theme board (page 01)."""
import json, os
from lib import ROOT, FONTS, ICONS, SOFT, THEME_CSS, FONT_HEAD, ic, soften

INK, INK2, INK50, INK30, LINE, LINE2, G2, G3, VOLT, VTINT, VTEXT = (
    '#231F20', '#5A5654', '#5A5654', '#5A5654', '#E4E1DA', '#E4E1DA', '#F5F4EF', '#E7EDED', '#DEFF4C', '#F2F8D9', '#2F6B4F')
MONO = 'font-variant-numeric: tabular-nums'
EB = 'font-size: 14px; color: %s; font-weight: 500' % INK50

DOC_CSS = THEME_CSS + ("body{margin:0;background:#F5F4EF}\n.pt h1,.pt h2{font-family:%s}\n" % FONT_HEAD)

def write_doc(stem, title, root, w, h):
    props = {'productName': {'editor': 'text', 'default': 'CAPTURES ID', 'section': 'Brand'}, '$preview': {'width': w, 'height': h}}
    html = ('<!doctype html>\n<html lang="th">\n<head>\n<meta charset="utf-8">\n<title>%s</title>\n<script src="./support.js"></script>\n</head>\n<body>\n<x-dc>\n'
            '<helmet>\n%s\n<style>\n%s\n</style>\n</helmet>\n<div class="pt">%s</div>\n</x-dc>\n'
            "<script type=\"text/x-dc\" data-dc-script data-props='%s'>\nclass Component extends DCLogic {\n  renderVals() {\n"
            "    return { productName: this.props.productName ?? 'CAPTURES ID' };\n  }\n}\n</script>\n</body>\n</html>\n"
            % (title, FONTS, DOC_CSS, soften(root), json.dumps(props)))
    open(os.path.join(ROOT, stem + '.dc.html'), 'w', encoding='utf-8').write(html)

def chipl(href, code, label, dark=False):
    st = ('background: %s; color: #FFFFFF; border: 1px solid %s' % (INK, INK)) if dark else ('background: #FFFFFF; color: %s; border: 1px solid %s' % (INK, LINE2))
    return ('<a href="%s" style="display: inline-flex; align-items: center; gap: 6px; height: 32px; padding: 0 12px; border-radius: 999px; %s; font-size: 12px; '
            'font-weight: 600; text-decoration: none; white-space: nowrap; box-sizing: border-box"><span style="%s; font-weight: 700; color: %s">%s</span>%s</a>'
            % (href, st, MONO, VOLT if dark else '#4D6600', code, label))

# ----------------------------------------------------------------------------- data
# Source: "New Age Org Customize Features" (PDF) — now 8 stages joined by one Move Pass QR / session
# (23 Oct 2026: 01 static page; 02 six steps with question types; 03 fixed game list → staff QR; 04 five-step tracker; 05 custom AI page;
# 06 Live Gallery inside the Captures booth tab; 07 four game types; 08 Profile = registration details + results per quest).
STAGES = [
    ('01', 'Attract', 'Enter the Nike world'),
    ('02', 'Register', 'Create your Move Pass · 14:02'),
    ('03', 'Play', 'Find your move · 14:08'),
    ('04', 'Capture', 'Capture your move · 14:15'),
    ('05', 'AI', 'Create your Nike world · 14:18'),
    ('06', 'Live Gallery', 'In the Captures tab · 14:24'),
    ('07', 'Game', 'Move & win · 14:30'),
    ('08', 'Profile', 'Your Nike profile · 14:36'),
]
N = len(STAGES)
HOT = {'04', '05'}
DOES = [
    'Walks past the LED portal (a static page set up by the organizer); the graphic follows Best. Reads “HOW DO YOU MOVE?” and heads to Register.',
    'Signs in with CAPTURES ID (phone + SMS code) — her common profile from Kinetic Night Run fills in. Then only Nike’s questions: distance + how often (single choice), interests (multiple choice), and two Nike consents. Gets Move Pass #NMV-03842 (Half group, zone B).',
    'Picks a game from the fixed list (Touch Reaction), plays it at Play Booth with staff (offline), answers 4 single-choice quiz questions, then scans the staff’s QR to see the result → Move Type Speed 75%.',
    'Captures booth tab shows 5 steps: show the QR → the booth scans it → photo taken → wait for photos → download. 4 shots + GIF land on the phone.',
    'Custom AI page: uploads a photo (camera, album or a Captures photo), the AI builds the City Runner image + 6 s video, downloads both.',
    'In the same Captures booth tab: picks a photo, ticks display consent, sends it. Staff choose in the back office which photos go on the event screen.',
    'Picks one of 4 game types (speed, reaction, memory, fun), plays on the phone or at the Game Booth — free play, no prizes. Sees the result after each game.',
    'Opens Profile: what she registered (read-only) and the result from each quest she did, then offers that fit her and LINE follow. Opening the page completes stage 08.',
]
SEES = [
    [('K1-Attract.dc.html', 'K1', 'Attract LED'), ('P1-Landing.dc.html', 'P1', 'Landing')],
    [('P2-Register.dc.html', 'P2', 'Register'), ('H2-SignIn.dc.html', 'H2', 'CAPTURES ID'), ('P3-Pass.dc.html', 'P3', 'Move Pass')],
    [('T5a-Quiz-Intro.dc.html', 'T5', 'Play'), ('T5b-Quiz-Question.dc.html', 'T5b', 'Quiz'), ('T5c-Quiz-Result.dc.html', 'T5c', 'Scan staff QR')],
    [('P6-Moments.dc.html', 'P6', 'Captures booth tab')],
    [('T2a-AI-Detail.dc.html', 'T2', 'AI'), ('T2c-AI-Confirm.dc.html', 'T2c', 'Result')],
    [('P6-Moments.dc.html', 'P6', 'Captures booth tab'), ('B6-LiveGallery.dc.html', 'B6', 'Staff choose')],
    [('T6a-Game-Intro.dc.html', 'T6', 'Game'), ('K4-Game.dc.html', 'K4', 'Booth')],
    [('P7-Rewards.dc.html', 'P7', 'Profile')],
]
TOUCH = [
    ('eye', 'Vertical LED / digital portal at the entrance'),
    ('moments', 'Register Booth or phone'),
    ('game', 'Play Booth · offline game with staff + phone quiz'),
    ('camera', 'Capture Booth · print tray'),
    ('ai', 'Phone (custom AI page)'),
    ('screen', 'Phone (Captures tab) · event screen'),
    ('game', 'Game Booth or phone'),
    ('users', 'Phone · Profile tab'),
]
SYSTEM = [
    'Static page: content set in J2 (no logic). Counts portal views; no data collected yet.',
    'REGISTER → reuses the CAPTURES ID common profile (or creates it), adds an Event Participation #03842 with Nike’s answers. Share with Nike v3.0 and marketing v2.1 stored per event.',
    'PLAY → the staff QR carries the booth score; quiz answers + Move Type (most-picked answer, tie → booth score) saved to the profile.',
    'CAPTURE → the CAPTURES booth software scans the Move Pass, shoots, uploads; the phone tracker moves through the 5 steps. Idempotent on session ID.',
    'AI → custom page built per event: upload → AI image + 6 s video. A failed run is retried free.',
    'LIVE GALLERY → photo + display consent v1.0 (separate, versioned); staff approve in B6 and export for the event screen.',
    'GAME → 4 game types; result per game (best score / fastest time) saved to the profile. No prizes, no chances.',
    'PROFILE → read-only registration answers + one result card per quest that is switched on; offers matched to interests (marketing consent only).',
]
WATCH = [
    ('“What is this?”', 'No form at the portal — one big CTA and an arrow to Register.'),
    ('Feels like a long form.', 'One question per screen; only a nickname and one contact.'),
    ('“Did my booth score count?”', 'Scanning the staff QR saves the score and quiz answers on the spot.'),
    ('“Where are my photos?”', 'The 5-step tracker shows where it is: scanned, shooting, uploading, ready.'),
    ('AI wait or a bad result.', '5–10 s with a product animation; RECREATE is one tap.'),
    ('My photo on a public screen.', 'Guest picks the photo and ticks consent; staff choose again; withdraw any time.'),
    ('“What do I get?”', 'No prizes — photos at the booth, Play and Game earn points for this event, spent on coupons; the Profile tab shows what you did.'),
    ('“My details are wrong.”', 'Profile is read-only; staff fix it at the Register Booth. Nothing is asked twice.'),
]
# feelings: (x_pct, value 1..5, label)
FEEL = [((i + 0.5) * 100 / N, v, lab) for i, (v, lab) in enumerate(
    [(3, 'Curious'), (3.5, 'Quick'), (4, 'That’s me'), (4.5, 'Nice move'), (5, 'Wow'), (4.5, 'On screen!'), (5, 'Won!'), (4, 'Seen')])]

TYPES = [
    # icon, name, stage, live?, quest, where, counts, time, wrong, link, code
    ('game', 'Play booth + quiz (T5)', '03 Play', True, 'Find your move', 'Play Booth (offline) + phone', 'Picks a game from a fixed list, plays at the booth, answers the quiz (single choice), scans the staff QR to see the result.', '≈ 2 min', 'Can’t scan? Staff scan the Move Pass instead.', 'T5a-Quiz-Intro.dc.html', 'T5a–c'),
    ('camera', 'Captures booth (P6)', '04 Capture', True, 'Capture your move', 'Captures booth B-04', '5 steps: show QR → booth scans → photo → wait → download.', '≈ 1 min', 'Retake is free; nothing is spent on failure.', 'P6-Moments.dc.html', 'P6'),
    ('ai', 'Custom AI page (T2)', '05 AI', True, 'Create your Nike world', 'Phone', 'Upload a photo; the AI builds an image + 6 s video.', '5–10 s', 'Make a new one any time; failure costs nothing.', 'T2a-AI-Detail.dc.html', 'T2a–c'),
    ('screen', 'Live Gallery (in P6)', '06 Live Gallery', True, 'Show your move', 'Captures booth tab + event screen', 'Picks a photo, ticks display consent, sends; staff choose in B6.', 'Instant', 'Staff check first; withdraw any time.', 'P6-Moments.dc.html', 'P6'),
    ('game', 'Game · 4 types (T6)', '07 Game', True, 'Move & play', 'Game Booth or phone', 'Speed, reaction, memory, fun; result shown after each game and kept in the profile.', '10–30 s', 'Play again any time; no prizes.', 'T6a-Game-Intro.dc.html', 'T6a–f'),
]

# 2 Nov 2026: AI and Live Gallery are part of 04 Capture — 6 stages. 11 Nov 2026: the MVP is 01, 02, 04, 06; Play and Game are phase 2 (coming soon).
_KEEP = [0, 1, 2, 3, 6, 7]
STAGES = [('01', 'Attract', 'Enter the Nike world'), ('02', 'Register', 'Create your Move Pass · 14:02'), ('03', 'Play', 'Phase 2 · coming soon'),
          ('04', 'Capture', 'Capture your move · 14:15'), ('05', 'Game', 'Phase 2 · coming soon'), ('06', 'Profile', 'Your Nike profile · 14:36')]
DOES, SEES, TOUCH, SYSTEM, WATCH = ([x[k] for k in _KEEP] for x in (DOES, SEES, TOUCH, SYSTEM, WATCH))
DOES[3] = 'Shows the Move Pass QR at the Captures booth; the booth scans it, takes 4 shots + GIF with her frame, and the photos land in the Captures booth tab to download. Each session earns +20 points for this event.'
DOES[5] = 'Opens Profile: what she registered (read-only), her photos from each booth session and her points; spends points on a coupon and gets a 6-character code.'
SYSTEM[3] = 'CAPTURE → the CAPTURES booth software scans the Move Pass, shoots, uploads with the session ID (a repeat never doubles); first photo ready → 04 done + points once per session.'
WATCH[4] = ('“What do I get?”', 'Photos at the booth, and booth points for this event, spent on coupons with a 6-character code.')
N = len(STAGES)
FEEL = [((k + 0.5) * 100 / N, v, lab) for k, (_x, v, lab) in enumerate(FEEL[j] for j in _KEEP)]
HOT = {'04'}
TYPES = [t[:2] + (('03 Play · phase 2' if t[2] == '03 Play' else '05 Game · phase 2' if t[2] == '07 Game' else t[2]),) + t[3:] for t in TYPES if t[2] in ('03 Play', '04 Capture', '07 Game')]

# ----------------------------------------------------------------------------- J0 markup
W = 2740
LABEL_W = 180

def label_cell(text, sub=''):
    s = ('<span style="font-size: 12px; color: %s; line-height: 16px; text-transform: none; letter-spacing: 0; font-weight: 400">%s</span>' % (INK50, sub)) if sub else ''
    return ('<div style="padding: 18px 16px; border-top: 1px solid %s; display: flex; flex-direction: column; gap: 6px; background: %s"><span style="%s; color: %s">%s</span>%s</div>'
            % (LINE, G2, EB, INK, text, s))

def cell(inner, bg='#FFFFFF', extra=''):
    return ('<div style="padding: 18px 16px; border-top: 1px solid %s; border-left: 1px solid %s; background: %s; font-size: 15px; line-height: 21px; display: flex; flex-direction: column; gap: 8px%s">%s</div>'
            % (LINE, LINE, bg, ('; ' + extra) if extra else '', inner))

def journey_grid():
    out = ['<div style="display: grid; grid-template-columns: %dpx repeat(%d, minmax(0, 1fr)); border: 1px solid %s; background: #FFFFFF; border-radius: 24px; overflow: hidden">' % (LABEL_W, N, LINE)]
    # header row
    out.append('<div style="padding: 18px 16px; background: %s; color: %s; display: flex; flex-direction: column; justify-content: flex-end; gap: 4px"><span style="%s">Stage</span><span style="font-size: 14px; color: %s">Sat 24 Oct 2026</span></div>' % (G2, INK, EB, INK2))
    for n, name, when in STAGES:
        hot = n in HOT
        bg = VTINT if hot else '#FFFFFF'
        fg = INK
        sub = INK2
        num = INK2
        out.append('<div style="padding: 18px 16px; background: %s; color: %s; border-left: 1px solid %s; display: flex; flex-direction: column; gap: 6px">'
                   '<span style="%s; font-size: 13px; font-weight: 700; color: %s">%s</span>'
                   '<span style="font-size: 22px; font-weight: 900; letter-spacing: -0.02em; line-height: 1.05; text-transform: uppercase; font-style: italic">%s</span>'
                   '<span style="font-size: 13px; color: %s">%s</span></div>' % (bg, fg, LINE, MONO, num, n, name, sub, when))
    # does
    out.append(label_cell('Best does'))
    for t in DOES:
        out.append(cell('<span>%s</span>' % t))
    # sees
    out.append(label_cell('Best sees', 'Phone screens (P, T) and booth screens (K)'))
    for chips in SEES:
        out.append(cell('<div style="display: flex; flex-wrap: wrap; gap: 6px">%s</div>' % ''.join(chipl(h, c, l, i == 0) for i, (h, c, l) in enumerate(chips))))
    # touchpoint
    out.append(label_cell('Touchpoint'))
    for icon, t in TOUCH:
        out.append(cell('<span style="display: flex; gap: 10px; align-items: flex-start"><span style="width: 28px; height: 28px; background: %s; display: inline-flex; align-items: center; justify-content: center; flex: none">%s</span><span>%s</span></span>' % (G3, ic(icon, 16, 2), t)))
    # system
    out.append(label_cell('Behind the scenes', '{{productName}}'))
    for t in SYSTEM:
        out.append(cell('<span style="font-size: 14px; line-height: 20px; color: %s">%s</span>' % (INK2, t), G2))
    # feelings
    out.append(label_cell('Best feels', 'From frustrated (bottom) to delighted (top)'))
    out.append(feel_cell())
    # watch-outs
    out.append(label_cell('Watch-out → our answer'))
    for risk, answer in WATCH:
        out.append(cell('<span style="font-weight: 800">%s</span><span style="font-size: 14px; line-height: 20px; color: %s">→ %s</span>' % (risk, INK2, answer)))
    out.append('</div>')
    return ''.join(out)

def feel_cell():
    H = 230
    def y(v):
        return 30 + (5 - v) / 4 * 160
    pts = ' '.join('%.1f,%.1f' % (x * 10, y(v)) for x, v, _ in FEEL)
    grid = ''.join('<span aria-hidden="true" style="position: absolute; left: 0; right: 0; top: %dpx; border-top: 1px dashed %s"></span>' % (y(v), LINE2) for v in (5, 3, 1))
    cols = ''.join('<span aria-hidden="true" style="position: absolute; top: 0; bottom: 0; left: %.3f%%; border-left: 1px solid %s"></span>' % (i * 100 / N, LINE) for i in range(1, N))
    svg = ('<svg viewBox="0 0 1000 %d" preserveAspectRatio="none" aria-hidden="true" style="position: absolute; left: 0; top: 0; width: 100%%; height: %dpx; overflow: visible">'
           '<polyline points="%s" fill="none" stroke="%s" stroke-width="3" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>' % (H, H, pts, INK))
    dots = ''
    for x, v, lab in FEEL:
        hot = v >= 5
        low = v <= 3
        dots += ('<span style="position: absolute; left: calc(%.2f%% - 9px); top: %dpx; width: 18px; height: 18px; border-radius: 50%%; background: %s; border: 3px solid %s; box-sizing: border-box"></span>'
                 % (x, y(v) - 9, VOLT if hot else ('#F3E6D8' if low else '#FFFFFF'), INK))
        dots += ('<span style="position: absolute; left: calc(%.2f%% - 70px); width: 140px; top: %dpx; text-align: center; font-size: 13px; font-weight: 700; line-height: 16px">%s</span>'
                 % (x, y(v) + 14, lab))
    return ('<div style="grid-column: 2 / span %d; border-top: 1px solid %s; border-left: 1px solid %s; position: relative; height: %dpx; background: #FFFFFF">%s%s%s%s</div>'
            % (N, LINE, LINE, H, cols, grid, svg, dots))

def type_card(t):
    icon, name, rel, live, quest, where, counts, time, wrong, link, code = t
    if live:
        tile = '<span style="width: 40px; height: 40px; border-radius: 999px; background: %s; color: %s; display: inline-flex; align-items: center; justify-content: center; flex: none">%s</span>' % (VTINT, INK, ic(icon, 20, 2))
        relc = 'background: %s; color: %s' % (VTINT, VTEXT)
        border = 'border: 1px solid %s' % LINE
    else:
        tile = '<span style="width: 40px; height: 40px; border-radius: 999px; background: %s; color: %s; display: inline-flex; align-items: center; justify-content: center; flex: none; border: 1px dashed %s; box-sizing: border-box">%s</span>' % (G3, INK50, LINE2, ic(icon, 20, 2))
        relc = 'border: 1px solid %s; color: %s' % (LINE2, INK50)
        border = 'border: 1px dashed %s' % LINE2
    row = lambda k, v: ('<div style="display: flex; flex-direction: column; gap: 2px"><span style="%s; font-size: 11px">%s</span><span style="font-size: 14px; line-height: 19px">%s</span></div>' % (EB, k, v))
    return ('<div style="background: #FFFFFF; %s; border-radius: 24px; padding: 20px; display: flex; flex-direction: column; gap: 14px">'
            '<div style="display: flex; gap: 12px; align-items: center">%s<span style="display: flex; flex-direction: column; gap: 4px"><span style="font-size: 17px; font-weight: 800">%s</span>'
            '<span style="display: inline-flex; align-self: flex-start; height: 28px; align-items: center; padding: 0 12px; border-radius: 999px; %s; font-size: 14px; font-weight: 500">%s</span></span></div>'
            '<span style="font-size: 15px; font-weight: 700; border-top: 1px solid %s; padding-top: 12px">%s</span>%s%s%s%s'
            '<div style="margin-top: auto">%s</div></div>'
            % (border, tile, name, relc, rel, LINE, quest, row('Where', where), row('How it counts', counts), row('Time', time), row('If it goes wrong', wrong),
               chipl(link, code, 'Open flow', True)))

def theme_rules():
    rules = [
        ('One light look', 'Paper and ink on every screen, booth screens included. No dark mode; the camera view is the only dark surface.'),
        ('Lime is a moment', 'A dot, a highlight band, the selected pill or the success circle. Larger areas use the lime-wash tint, never solid lime.'),
        ('Sentence case, host voice', 'No all caps, no Black weights, no mono labels. Campaign lines read “Unlock your move”, not shouted.'),
        ('State is a dot and a word', 'Green, amber and red only as a small dot next to plain words. Errors say what to do next.'),
    ]
    return ''.join('<div style="background: #FFFFFF; border: 1px solid %s; border-radius: 24px; padding: 24px; display: flex; flex-direction: column; gap: 8px"><span style="font-size: 20px; font-weight: 500">%s</span><span style="font-size: 15px; line-height: 1.5; color: %s">%s</span></div>'
                   % (LINE, a, INK2, b) for a, b in rules)

def mini_swatches():
    pairs = [('Paper', '#F5F4EF'), ('Card', '#FFFFFF'), ('Ink', '#231F20'), ('Ink 2', '#5A5654'), ('Line', '#E4E1DA'), ('Lime', '#DEFF4C'), ('Lime wash', '#F2F8D9'), ('Teal wash', '#E7EDED')]
    sw = ''.join('<span style="display: flex; flex-direction: column; gap: 6px; align-items: flex-start"><span style="width: 56px; height: 40px; border-radius: 12px; background: %s; border: 1px solid %s"></span><span style="font-size: 14px; color: %s">%s</span></span>'
                 % (v, LINE2, INK50, n) for n, v in pairs)
    return ('<div style="background: #FFFFFF; border: 1px solid %s; border-radius: 24px; padding: 24px; display: flex; flex-direction: column; gap: 16px"><div style="display: flex; gap: 14px; flex-wrap: wrap">%s</div>'
            '<a href="DS-ParticipantThemes.dc.html" style="font-size: 15px; font-weight: 500">All participant tokens →</a></div>' % (LINE, sw))

J0 = ('<div style="width: %dpx; background: %s; padding: 64px; box-sizing: border-box; display: flex; flex-direction: column; gap: 48px">' % (W, G2) +
      # header
      '<div style="display: flex; gap: 48px; align-items: stretch">'
      '<div style="flex: 1; display: flex; flex-direction: column; gap: 16px">'
      '<span style="%s">08 · Customer journey · {{productName}} · source: New Age Org Customize Features (PDF)</span>' % EB +
      '<h1 style="margin: 0; font-size: 72px; line-height: 0.92; font-weight: 900; letter-spacing: -0.04em; text-transform: uppercase">One pass, eight stages.<br><span style="background: %s; padding: 0 8px; border-radius: 12px">Best</span> unlocks the move</h1>' % VOLT +
      '<p style="margin: 0; font-size: 20px; line-height: 30px; color: %s; max-width: 1100px">Nike — Unlock your move, run as one experience system: every booth is joined by one Move Pass QR, so Best never types the same details twice. Attract → Register → Play → Capture → AI → Share (Live Gallery) → Game → CRM. Every code opens its artboard; the rows below show each stage’s screens, booth screens last.</p>' % INK2 +
      '</div>'
      '<div style="width: 600px; flex: none; background: #FFFFFF; color: %s; border-radius: 24px; padding: 28px; display: flex; flex-direction: column; gap: 18px">' % INK +
      '<div style="display: flex; gap: 16px; align-items: center"><span style="width: 64px; height: 64px; border-radius: 999px; background: %s; color: %s; display: inline-flex; align-items: center; justify-content: center; font-weight: 900; font-size: 24px">B</span>' % (VOLT, INK) +
      '<span style="display: flex; flex-direction: column; gap: 4px"><span style="font-size: 26px; font-weight: 900; letter-spacing: -0.02em">Best</span><span style="%s; font-size: 15px; color: %s">Move Pass #NMV-03842 · session #03842</span></span></div>' % (MONO, INK2) +
      '<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px 24px; font-size: 15px; line-height: 21px">' +
      ''.join('<div style="display: flex; flex-direction: column; gap: 2px"><span style="font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; color: %s; font-weight: 700">%s</span><span>%s</span></div>' % (INK30, k, v)
              for k, v in [('Interest', 'Running · Lifestyle'), ('Move type', 'SPEED'),
                           ('Media', '4 photos + GIF · 2 AI (image, video)'), ('Result', 'On Live Gallery · best game 8,420 · marketing consent: yes')]) +
      '</div></div></div>' +
      journey_grid() +
      # quest types
      '<div style="display: flex; flex-direction: column; gap: 20px">'
      '<div style="display: flex; justify-content: space-between; align-items: flex-end; gap: 24px"><div style="display: flex; flex-direction: column; gap: 8px"><span style="%s">Quest types, grouped by stage</span>' % EB +
      '<h2 style="margin: 0; font-size: 40px; font-weight: 900; letter-spacing: -0.03em; text-transform: uppercase">Five stage types, eight stages</h2></div>'
      '<span style="font-size: 15px; color: %s; max-width: 760px; text-align: right">Each stage that is a quest uses one of the shared quest types — same shell, same Quest Attempt record. Solid cards sit on the main path; Explore missions were archived on 22 Oct 2026.</span></div>' % INK50 +
      '<div style="display: grid; grid-template-columns: repeat(%d, minmax(0, 1fr)); gap: 16px">' % len(TYPES) + ''.join(type_card(t) for t in TYPES) + '</div></div>'
      # theming
      '<div style="display: flex; flex-direction: column; gap: 20px">'
      '<div style="display: flex; flex-direction: column; gap: 8px"><span style="%s">Look & feel</span><h2 style="margin: 0; font-size: 40px">One look: CAPTURES soft UI</h2></div>' % EB +
      '<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)) 1.4fr; gap: 16px">' + theme_rules() + mini_swatches() + '</div></div>'
      '</div>')

# ----------------------------------------------------------------------------- DS participant themes
ROLES = [
    ('bg', 'Page (paper)'), ('surface', 'Cards, rows'), ('surface-2', 'Covers, AI placeholders (teal wash)'), ('field', 'Inputs'),
    ('line', 'Hairlines, input borders'), ('fg', 'Text, primary buttons (ink)'), ('fg-2', 'Body and small text (ink 2)'),
    ('lime', 'Dots, highlight band, selected pill — about 5%'), ('accent', 'Soft panels (lime wash)'), ('cta-bg', 'Primary pill button'),
    ('prog', 'Progress, done stamps'), ('track', 'Progress track'), ('ok-fg', 'State dot: ok'), ('warn-fg', 'State dot: warn'), ('bad-fg', 'State dot: stop'),
]

def sw(v):
    return '<span style="width: 40px; height: 28px; border-radius: 8px; background: %s; border: 1px solid %s; display: inline-block; box-sizing: border-box"></span>' % (v, LINE2)

def ds_table():
    head = ('<tr style="text-align: left">' + ''.join('<th style="padding: 0 16px; height: 48px; %s">%s</th>' % (EB, h) for h in ['Token', 'Role', 'Value']) + '</tr>')
    rows = ''.join('<tr style="border-top: 1px solid %s"><td style="padding: 0 16px; height: 56px; font-size: 15px; font-weight: 500">--%s</td><td style="padding: 0 16px; font-size: 15px; color: %s">%s</td>'
                   '<td style="padding: 0 16px"><span style="display: inline-flex; align-items: center; gap: 10px">%s<span style="font-size: 14px; color: %s">%s</span></span></td></tr>'
                   % (LINE, k, INK2, role, sw(SOFT[k]), INK50, SOFT[k]) for k, role in ROLES)
    return '<table style="width: 100%%; border-collapse: collapse; background: #FFFFFF; border-radius: 24px; overflow: hidden"><thead>%s</thead><tbody>%s</tbody></table>' % (head, rows)

DS = ('<div style="width: 1440px; background: %s; padding: 64px; box-sizing: border-box; display: flex; flex-direction: column; gap: 32px">' % G2 +
      '<div style="display: flex; flex-direction: column; gap: 10px"><span style="%s">01 · Design system · participant app</span>' % EB +
      '<h1 style="margin: 0; font-size: 56px">Participant tokens — CAPTURES soft UI</h1>'
      '<p style="margin: 0; font-size: 17px; line-height: 1.6; color: %s; max-width: 70ch">One light theme for every participant and booth screen. Source: the captures-soft-ui skill (.claude/skills). Names on the left are the CSS variables the screens use.</p></div>' % INK2 +
      '<div style="display: flex; gap: 32px; align-items: flex-start">'
      '<div style="flex: 1; min-width: 0">' + ds_table() + '</div>'
      '<div style="width: 360px; flex: none; display: flex; flex-direction: column; gap: 16px">' +
      ''.join('<div style="background: #FFFFFF; border-radius: 24px; padding: 24px; display: flex; flex-direction: column; gap: 6px"><span style="font-size: 20px; font-weight: 500">%s</span><span style="font-size: 15px; line-height: 1.5; color: %s">%s</span></div>' % (a, INK2, b)
              for a, b in [('Type', 'Headings Neulis Alt 500 (Figtree stand-in, Anuphan for Thai). Body Google Sans (DM Sans stand-in, IBM Plex Sans Thai).'),
                           ('Shape', 'Cards 24px · inputs 16px · thumbnails 14px · buttons and chips full pill. No shadows except stickers.'),
                           ('Contrast', 'Small text uses ink 2 (6.4:1). Ink 3 only at 19px and up. Only ink sits on lime.'),
                           ('Thai', 'No tracking or capitals on Thai; line-height 1.5 so marks above and below never collide.')]) +
      '<a href="P3-Pass.dc.html" style="height: 48px; border-radius: 999px; background: %s; color: #FFFFFF; display: flex; align-items: center; justify-content: center; font-weight: 500; font-size: 15px; text-decoration: none">See the Move Pass</a>' % INK +
      '</div></div></div>')

def build(j0_h=2420, ds_h=1380):
    write_doc('J0-CustomerJourney', 'Customer journey — Best at NIKE Unlock Your Move', J0, W, j0_h)
    write_doc('DS-ParticipantThemes', 'Participant tokens — soft UI', DS, 1440, ds_h)

if __name__ == '__main__':
    build()
