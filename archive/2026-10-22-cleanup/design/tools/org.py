"""Organizer setup samples for the remaining quest types (Quest Studio, page 04): Q6–Q10."""
import json, os, re
from lib import ROOT, FONTS, ic, QR_PATH

INK, INK2, INK70, INK50, LINE, LINE2, G2, G3, VOLT = '#0B0B0C', '#2A2A2E', '#3D3D44', '#5C5C66', '#E3E3E0', '#C9C9C4', '#F4F4F1', '#ECECE8', '#CCFF00'
MONO = "font-family: 'JetBrains Mono', monospace"
EB = 'font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; color: #5C5C66; font-weight: 700'

q4 = open(os.path.join(ROOT, 'Q4-EStampConfig.dc.html'), encoding='utf-8').read()
RAIL = re.search(r'(  <nav aria-label="Organization".*?</nav>)', q4, re.S).group(1)
HELMET = re.search(r'<helmet>.*?</helmet>', q4, re.S).group(0)

def badge(text, kind='live'):
    st = {
        'live': 'background: #CCFF00; color: #0B0B0C',
        'draft': 'background: #ECECE8; color: #3D3D44',
        'beta': 'color: #9A5B00; border: 1px solid #9A5B00',
        'concept': 'color: #3D3D44; border: 1px dashed #5C5C66',
    }[kind]
    dot = '<span style="width: 6px; height: 6px; background: #0B0B0C; border-radius: 50%"></span>' if kind == 'live' else ''
    return ('<span style="display: inline-flex; align-items: center; gap: 6px; height: 20px; padding: 0 8px; %s; font-size: 11px; font-weight: 800; '
            'letter-spacing: 0.1em; text-transform: uppercase; box-sizing: border-box">%s%s</span>' % (st, dot, text))

def header(name, badges, right):
    return ('    <header style="min-height: 56px; background: #FFFFFF; border-bottom: 1px solid #E3E3E0; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; padding: 8px 32px; gap: 12px">\n'
            '      <nav aria-label="Breadcrumb" style="display: flex; align-items: center; gap: 8px; font-size: 13px; color: #5C5C66; flex-wrap: wrap"><a href="E3-EventOverview.dc.html" style="color: #5C5C66; text-decoration: none">Kinetic Night Run — Bangkok</a><span>/</span><a href="Q1-QuestList.dc.html" style="color: #5C5C66; text-decoration: none">Quests</a><span>/</span><span style="color: #0B0B0C; font-weight: 600">%s</span>%s</nav>\n'
            '      <div style="display: flex; align-items: center; gap: 8px; font-size: 13px; flex-wrap: wrap">%s</div>\n'
            '    </header>\n' % (name, ''.join(badges), right))

def btn(label, kind='secondary', href=None, disabled=False):
    st = {'primary': 'background: #0B0B0C; color: #FFFFFF; border: 1px solid #0B0B0C',
          'secondary': 'background: #FFFFFF; color: #0B0B0C; border: 1px solid #0B0B0C',
          'quiet': 'background: #FFFFFF; color: #0B0B0C; border: 1px solid #C9C9C4',
          'disabled': 'background: #ECECE8; color: #6B6B74; border: 1px solid #ECECE8'}[kind]
    base = 'height: 36px; padding: 0 14px; %s; border-radius: 2px; font-weight: 600; font-size: 13px; display: inline-flex; align-items: center; gap: 6px; box-sizing: border-box; white-space: nowrap' % st
    if href:
        return '<a href="%s" style="%s; text-decoration: none">%s</a>' % (href, base, label)
    return '<button type="button"%s style="%s; cursor: %s">%s</button>' % (' disabled' if disabled else '', base, 'default' if disabled else 'pointer', label)

def core(cells):
    """cells: list of (label, value) — 6 items, shared core summary."""
    out = []
    for i, (k, v) in enumerate(cells):
        br = 'border-right: 1px solid #E3E3E0; ' if i % 3 != 2 else ''
        bb = 'border-bottom: 1px solid #E3E3E0; ' if i < 3 else ''
        out.append('<div style="padding: 12px 20px; %s%sdisplay: flex; flex-direction: column; gap: 2px"><span style="color: #5C5C66">%s</span><span style="font-weight: 600">%s</span></div>' % (br, bb, k, v))
    return ('        <div style="background: #FFFFFF; border: 1px solid #E3E3E0; display: flex; flex-direction: column">\n'
            '          <div style="padding: 14px 20px; border-bottom: 1px solid #E3E3E0; display: flex; justify-content: space-between; align-items: center"><span style="%s">Shared core · same for every quest type</span><button type="button" style="height: 28px; padding: 0 10px; background: #FFFFFF; border: 1px solid #C9C9C4; border-radius: 2px; font-size: 12px; font-weight: 600; cursor: pointer">Expand</button></div>\n'
            '          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%%), 1fr)); gap: 0; font-size: 13px">%s</div>\n'
            '        </div>\n' % (EB, ''.join(out)))

def module_label(text):
    return ('        <div style="display: flex; align-items: center; gap: 10px; padding: 8px 0 0"><span style="width: 10px; height: 10px; background: #CCFF00; border: 1px solid #0B0B0C"></span>'
            '<span style="%s">%s</span></div>\n' % (EB, text))

def section(title, inner, right=''):
    head = ('<div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap"><h2 style="margin: 0; font-size: 16px; font-weight: 800">%s</h2>%s</div>' % (title, right))
    return ('        <div style="background: #FFFFFF; border: 1px solid #E3E3E0; padding: 24px; display: flex; flex-direction: column; gap: 16px">%s%s</div>\n' % (head, inner))

def grid(items, minw=200):
    return '<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(%dpx, 100%%), 1fr)); gap: 16px">%s</div>' % (minw, ''.join(items))

def select(fid, label, options, help_=''):
    h = '<span style="font-size: 12px; color: #5C5C66">%s</span>' % help_ if help_ else ''
    return ('<div style="display: flex; flex-direction: column; gap: 6px"><label for="%s" style="font-size: 13px; font-weight: 600">%s</label>'
            '<select id="%s" style="height: 40px; padding: 0 12px; border: 1px solid #C9C9C4; border-radius: 2px; background: #FFFFFF; font-size: 14px">%s</select>%s</div>'
            % (fid, label, fid, ''.join('<option>%s</option>' % o for o in options), h))

def textin(fid, label, value, help_='', mono=False):
    h = '<span style="font-size: 12px; color: #5C5C66">%s</span>' % help_ if help_ else ''
    m = '; ' + MONO if mono else ''
    return ('<div style="display: flex; flex-direction: column; gap: 6px"><label for="%s" style="font-size: 13px; font-weight: 600">%s</label>'
            '<input id="%s" type="text" value="%s" style="height: 40px; padding: 0 12px; border: 1px solid #C9C9C4; border-radius: 2px; background: #FFFFFF; font-size: 14px; box-sizing: border-box%s">%s</div>'
            % (fid, label, fid, value, m, h))

def toggle(title, help_, on=True):
    sw = ('<button type="button" role="switch" aria-checked="%s" aria-label="%s" style="width: 44px; height: 24px; border-radius: 999px; background: %s; border: 0; position: relative; cursor: pointer; padding: 0; flex: none">'
          '<span style="position: absolute; top: 3px; left: %dpx; width: 18px; height: 18px; border-radius: 50%%; background: %s"></span></button>'
          % ('true' if on else 'false', title, INK if on else LINE2, 23 if on else 3, VOLT if on else '#FFFFFF'))
    return ('<div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap"><span style="display: flex; flex-direction: column; gap: 2px; max-width: 560px">'
            '<span style="font-size: 14px; font-weight: 700">%s</span><span style="font-size: 12px; color: #5C5C66">%s</span></span>'
            '<span style="display: flex; align-items: center; gap: 10px; font-size: 14px">%s%s</span></div>' % (title, help_, sw, 'On' if on else 'Off'))

def radio_cards(name, items):
    out = []
    for i, (title, help_, on) in enumerate(items):
        out.append('<label style="display: flex; gap: 10px; align-items: flex-start; padding: 10px 12px; border: %s; cursor: pointer; font-size: 14px">'
                   '<input type="radio" name="%s"%s style="width: 18px; height: 18px; margin: 1px 0 0; accent-color: #0B0B0C"><span><b>%s</b><br><span style="font-size: 12px; color: #5C5C66">%s</span></span></label>'
                   % ('2px solid #0B0B0C' if on else '1px solid #C9C9C4', name, ' checked' if on else '', title, help_))
    return '<div style="display: flex; flex-direction: column; gap: 8px">%s</div>' % ''.join(out)

def table(headers, rows, minw=640):
    th = ''.join('<th style="padding: 0 %s; height: 36px; font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase; color: #5C5C66; font-weight: 700%s">%s</th>'
                 % ('20px' if i == 0 else '12px', '; text-align: right' if h.endswith('→') else '', h.rstrip(' →')) for i, h in enumerate(headers))
    tr = ''
    for r in rows:
        tr += '<tr style="border-top: 1px solid #E3E3E0">' + ''.join('<td style="padding: 0 %s; height: 44px%s">%s</td>' % ('20px' if i == 0 else '12px', '; font-weight: 600' if i == 0 else '', c) for i, c in enumerate(r)) + '</tr>'
    return ('<div style="overflow-x: auto; margin: 0 -24px"><table style="width: 100%%; border-collapse: collapse; font-size: 13px; min-width: %dpx"><thead><tr style="background: #F4F4F1; text-align: left">%s</tr></thead><tbody>%s</tbody></table></div>'
            % (minw, th, tr))

def aside_card(title, inner, border='#E3E3E0', color='#5C5C66'):
    return ('        <section style="background: #FFFFFF; border: 1px solid %s; padding: 16px; display: flex; flex-direction: column; gap: 10px; font-size: 13px; line-height: 18px">'
            '<span style="font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; color: %s; font-weight: 700">%s</span>%s</section>\n' % (border, color, title, inner))

def stat(k, v, warn=False):
    return '<div style="display: flex; justify-content: space-between; gap: 12px"><span style="color: #5C5C66">%s</span><b%s>%s</b></div>' % (k, ' style="color: #9A5B00"' if warn else '', v)

def preview(label, inner, link, link_label):
    return ('        <section style="display: flex; flex-direction: column; gap: 8px">'
            '<span style="%s">Participant preview · %s</span>'
            '<div style="background: #0B0B0C; color: #FFFFFF; padding: 20px; display: flex; flex-direction: column; gap: 14px">%s</div>'
            '<a href="%s" style="font-size: 12px; font-weight: 600; align-self: flex-end">%s →</a></section>\n' % (EB, label, inner, link, link_label))

def page(stem, title, crumb, badges, right, h1, summary, core_cells, module_title, sections, aside, h):
    root = ('<div style="min-height: 100vh; display: flex; flex-wrap: wrap; background: #F4F4F1">\n\n' + RAIL + '\n\n'
            '  <main style="flex: 999 1 560px; min-width: 0; display: flex; flex-direction: column">\n' + header(crumb, badges, right) +
            '\n    <div style="padding: 32px; display: flex; flex-wrap: wrap; gap: 24px; align-items: flex-start; max-width: 1280px; width: 100%%; box-sizing: border-box">\n'
            '      <section style="flex: 1 1 560px; min-width: 0; max-width: 800px; display: flex; flex-direction: column; gap: 16px">\n'
            '        <div style="display: flex; flex-direction: column; gap: 6px"><h1 style="margin: 0; font-size: 32px; line-height: 36px; font-weight: 800; letter-spacing: -0.03em">%s</h1><div style="font-size: 14px; color: #5C5C66">%s</div></div>\n' % (h1, summary) +
            core(core_cells) + module_label(module_title) + ''.join(sections) +
            '      </section>\n\n      <aside style="flex: 0 1 320px; min-width: 260px; display: flex; flex-direction: column; gap: 16px">\n' + ''.join(aside) +
            '      </aside>\n    </div>\n  </main>\n</div>')
    props = {'productName': {'editor': 'text', 'default': 'CAPTURES ID', 'section': 'Brand'}, '$preview': {'width': 1440, 'height': h}}
    html = ('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<title>%s</title>\n<script src="./support.js"></script>\n</head>\n<body>\n<x-dc>\n%s\n%s\n</x-dc>\n'
            "<script type=\"text/x-dc\" data-dc-script data-props='%s'>\nclass Component extends DCLogic {\n  renderVals() {\n"
            "    return { productName: this.props.productName ?? 'CAPTURES ID' };\n  }\n}\n</script>\n</body>\n</html>\n"
            % (title, HELMET, root, json.dumps(props)))
    open(os.path.join(ROOT, stem + '.dc.html'), 'w', encoding='utf-8').write(html)

CONCEPT_NOTE = lambda txt: aside_card('Concept · not in MVP', '<span>%s</span>' % txt, '#5C5C66', '#3D3D44')

# =================================================================== Q6 AI photo
def style_card(name, desc, on=False, note=''):
    tile = ('<span style="aspect-ratio: 4 / 3; background: #0B0B0C; position: relative; overflow: hidden; display: flex; align-items: center; justify-content: center; color: %s">'
            '<span aria-hidden="true" style="position: absolute; left: -20%%; top: 40%%; width: 140%%; height: 2px; background: %s; opacity: 0.6; transform: rotate(-14deg)"></span>%s</span>'
            % ('#CCFF00' if on else '#A4A4AC', '#CCFF00' if on else '#5C5C66', ic('ai', 22, 1.6)))
    return ('<label style="display: flex; flex-direction: column; gap: 8px; padding: 10px; border: %s; cursor: pointer">%s'
            '<span style="display: flex; gap: 8px; align-items: flex-start"><input type="radio" name="ai-style"%s style="width: 18px; height: 18px; margin: 1px 0 0; accent-color: #0B0B0C">'
            '<span style="display: flex; flex-direction: column; gap: 2px"><b style="font-size: 14px">%s</b><span style="font-size: 12px; color: #5C5C66">%s</span>%s</span></span></label>'
            % ('2px solid #0B0B0C' if on else '1px solid #C9C9C4', tile, ' checked' if on else '', name, desc, note))

Q6 = dict(
    stem='Q6-AIPhotoConfig', title='AI photo mission configuration', crumb='Finish Line Frame',
    badges=[badge('Live')],
    right='<span style="color: #5C5C66">Editing a live quest — changes apply on save</span>' + btn('Pause quest') + btn('Save changes', 'primary'),
    h1='Finish Line Frame', summary='AI photo mission · Finish Arch B-02 · style “Neon Finish” · 702 started · 611 completed · 30 pts',
    core_cells=[('Schedule', 'Whole event · 16:00–22:00'), ('Eligibility', 'Registered + checked in'), ('Points', '30 when the participant keeps it'),
                ('Attempts', '1 · AI failures don’t count'), ('Success message', '“Neon Finish is yours.”'), ('Instructions', 'Show your pass at the Finish Arch.')],
    module='AI photo module · settings only this type needs',
    sections=[
        section('Booth & capture', grid([
            select('ai-booth', 'Booth', ['Finish Arch · B-02 · Booth AI', 'Volt Wall · B-01 (no AI)'], 'Only booths with Booth AI enabled are listed as ready.'),
            select('ai-cap', 'Capture', ['Single photo · 3-2-1 countdown', 'Short video · 4 s']),
            select('ai-group', 'People per session', ['1 pass', 'Up to 4 passes (group)']),
        ])),
        section('AI style', '<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px">' +
                style_card('Neon Finish', 'Volt speed lines, night grade', True, '<span style="font-size: 11px; color: #3B5200; font-weight: 700">Median 118 s</span>') +
                style_card('Chrome Sprint', 'Metallic, high contrast') + style_card('Night Grain', 'Film grain, warm streetlight') + '</div>' +
                toggle('Let participants choose the style at the booth', 'Adds a step at the booth; keep off when queues are long.', False) +
                toggle('Keep the original photo', 'Saved next to the styled one in My Moments. Required for redo.', True) +
                select('ai-timeout', 'If styling takes longer than', ['180 s — mark failed, attempt not used', '120 s — mark failed, attempt not used', '300 s — keep waiting'])),
        section('Approval & delivery', radio_cards('ai-approve', [
            ('Participant approves before it’s saved', 'Recommended. Points land on “Keep it”; one free redo within 10 minutes.', True),
            ('Save automatically', 'Fastest; no redo. Use for very short queues only.', False)]) +
                grid([select('ai-deliver', 'Delivery', ['Digital only · My Moments', 'Digital + print']),
                      select('ai-redo', 'Free redo window', ['10 minutes', '5 minutes', 'No redo'])]) +
                '<div style="background: #F4F4F1; padding: 12px 14px; font-size: 13px; line-height: 18px; display: flex; gap: 10px">%s<span><b>AI disclosure shown to participants:</b> “An AI style service makes the frame from your photo. The original is kept too; delete both any time.” <a href="S2-ConsentPrivacy.dc.html" style="font-weight: 600">Privacy settings</a></span></div>' % ic('info', 16)),
    ],
    aside=[
        preview('confirm step',
                '<span style="font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase; color: #A4A4AC">Ready · 18:22</span>'
                '<span style="font-size: 22px; font-weight: 900; letter-spacing: -0.03em; text-transform: uppercase; line-height: 1">Keep this one?</span>'
                '<span style="aspect-ratio: 4 / 3; background: #161618; position: relative; overflow: hidden; display: flex; align-items: center; justify-content: center; color: #CCFF00">'
                '<span aria-hidden="true" style="position: absolute; left: -20%; top: 42%; width: 140%; height: 3px; background: #CCFF00; opacity: 0.55; transform: rotate(-14deg)"></span>' + ic('ai', 28, 1.6) + '</span>'
                '<span style="height: 44px; background: #CCFF00; color: #0B0B0C; font-weight: 800; display: inline-flex; align-items: center; justify-content: center; text-transform: uppercase; letter-spacing: 0.02em; font-size: 13px">Keep it · +30 pts</span>',
                'T2a-AI-Detail.dc.html', 'Participant flow'),
        aside_card('Live today', stat('Started', '702') + stat('Completed', '611 · 87.0%') + stat('AI failures · attempts returned', '33') + stat('Redos used', '41') + stat('Median scan → ready', '118 s') +
                   '<a href="B5-CaptureSessions.dc.html" style="font-size: 12px; font-weight: 600; border-top: 1px solid #E3E3E0; padding-top: 10px">Capture sessions →</a>'),
        aside_card('Watch', '<span>Since 18:00, 6% of sessions took longer than 150 s. Participants walked away from 4 of them; they can still keep the photo from My Moments until 22:00.</span>', '#9A5B00', '#9A5B00'),
    ], h=1540)

# =================================================================== Q7 QR checkpoint
QR_TILE = ('<span style="background: #FFFFFF; border: 1px solid #E3E3E0; padding: 8px; display: inline-flex; flex: none">'
           '<svg viewBox="0 0 33 33" width="112" height="112" shape-rendering="crispEdges" role="img" aria-label="Checkpoint QR HYD-C (illustrative)" style="display: block"><path fill="#0B0B0C" d="%s"/></svg></span>' % QR_PATH)

Q7 = dict(
    stem='Q7-QRCheckpointConfig', title='QR checkpoint configuration', crumb='Hydration Check-in',
    badges=[badge('Live')],
    right='<span style="color: #5C5C66">Editing a live quest — changes apply on save</span>' + btn('Pause quest') + btn('Save changes', 'primary'),
    h1='Hydration Check-in', summary='QR checkpoint · Zone C hydration tent · self-scan · 1,509 check-ins · 10 pts',
    core_cells=[('Schedule', 'Whole event · 16:00–22:00'), ('Eligibility', 'Registered + checked in'), ('Points', '10 on check-in'),
                ('Attempts', '1 · repeats ignored'), ('Success message', '“Hydrated. +10.”'), ('Instructions', 'Scan the poster on the tent pole.')],
    module='QR checkpoint module · settings only this type needs',
    sections=[
        section('Checkpoint', '<div style="display: flex; gap: 20px; align-items: flex-start; flex-wrap: wrap">' + QR_TILE +
                '<div style="flex: 1; min-width: 260px; display: flex; flex-direction: column; gap: 14px">' +
                grid([textin('qr-loc', 'Location shown to participants', 'Zone C · hydration tent'), textin('qr-code', 'Manual code', 'HYD-C', 'Printed under the QR for when cameras struggle.', True)], 200) +
                '<div style="display: flex; gap: 8px; flex-wrap: wrap">' + btn(ic('print', 14) + 'Print poster (A3)', 'quiet') + btn(ic('download', 14) + 'Download PNG', 'quiet') + btn(ic('refresh', 14) + 'Replace code', 'quiet') + '</div></div></div>'),
        section('How a check-in is verified', radio_cards('qr-verify', [
            ('Participant scans the poster with their phone', 'Fastest. The pass page knows who they are; no staff needed.', True),
            ('Staff scan the participant’s pass', 'Use when it must be proven they were there — e.g. it unlocks a physical reward.', False),
            ('Both — self-scan, staff as fallback', 'Staff use the Checkpoint app when a phone can’t scan.', False)]) +
                toggle('Ask for a photo as evidence', 'Adds a camera step; staff review photos later in Participants.', False) +
                toggle('Check the phone’s location', 'Needs location permission and fails indoors. Not recommended for MVP.', False)),
        section('Repeat scans', grid([select('qr-dup', 'If someone scans again', ['Ignore and show “Already checked in”', 'Count again (laps, visits)']),
                                      select('qr-window', 'Open', ['Whole event', 'Only 18:00–21:00'])])),
    ],
    aside=[
        preview('scanner',
                '<span style="font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase; color: #A4A4AC">Hydration Check-in</span>'
                '<span style="aspect-ratio: 1; background: #161618; position: relative; display: flex; align-items: center; justify-content: center; text-align: center; font-size: 13px; color: #A4A4AC; padding: 32px; box-sizing: border-box">'
                '<span aria-hidden="true" style="position: absolute; left: 16px; top: 16px; width: 28px; height: 28px; border-top: 3px solid #CCFF00; border-left: 3px solid #CCFF00"></span>'
                '<span aria-hidden="true" style="position: absolute; right: 16px; bottom: 16px; width: 28px; height: 28px; border-bottom: 3px solid #CCFF00; border-right: 3px solid #CCFF00"></span>'
                'Point at the QR poster on the tent pole.</span>',
                'T3a-QR-Detail.dc.html', 'Participant flow'),
        aside_card('Live today', stat('Check-ins', '1,509') + stat('Repeat scans ignored', '212') + stat('Manual code used', '64') + stat('Staff scans', '0') +
                   '<a href="R3-Participants.dc.html" style="font-size: 12px; font-weight: 600; border-top: 1px solid #E3E3E0; padding-top: 10px">Participants →</a>'),
        aside_card('Trade-off', '<span>A static poster can be photographed and scanned from anywhere. That’s fine for a 10-pt hydration nudge; switch to staff verification for anything that unlocks a physical reward.</span>', '#9A5B00', '#9A5B00'),
    ], h=1240)

# =================================================================== Q8 Quiz (concept)
CONCEPT_RIGHT = '<span style="color: #5C5C66">Concept for review · not buildable yet</span>' + btn('Save draft', 'quiet') + btn('Publish', 'disabled', disabled=True)

Q8 = dict(
    stem='Q8-QuizConfig', title='Quiz configuration — concept', crumb='Night Run Trivia',
    badges=[badge('Draft', 'draft'), badge('Planned type · MVP 3', 'concept')], right=CONCEPT_RIGHT,
    h1='Night Run Trivia', summary='Quiz · 5 questions from a bank of 12 · 60 s · pass at 4 of 5 · 15 pts',
    core_cells=[('Schedule', '18:30–22:00'), ('Eligibility', 'Registered · check-in not needed'), ('Points', '15 on pass'),
                ('Attempts', '2 · best result counts'), ('Success message', '“Course expert. +15.”'), ('Instructions', 'Five quick questions about tonight.')],
    module='Quiz module · settings only this type needs',
    sections=[
        section('Rules', grid([
            select('qz-n', 'Questions per play', ['5, drawn from the bank', '10', 'All 12']),
            select('qz-time', 'Time limit', ['60 s for the whole quiz', '15 s per question', 'No limit']),
            select('qz-pass', 'Pass mark', ['4 of 5', '3 of 5', '5 of 5']),
            select('qz-show', 'Show the right answer', ['After each question', 'At the end', 'Never']),
        ]) + toggle('Shuffle questions and answers', 'Each play draws a fresh order so answers can’t be passed along by position.', True)),
        section('Question bank · 12', table(['#', 'Question', 'Type', 'Correct answer', ''], [
            [str(i), q, 'Single choice', a, btn('Edit', 'quiet')] for i, (q, a) in enumerate([
                ('How many lap flags are on tonight’s course?', 'Five'),
                ('Which gate leads to the start village?', 'Gate B'),
                ('Where is the last lap flag tonight?', 'Finish village'),
                ('Where is the Volt Wall photo booth?', 'Start village'),
                ('How many points unlock the Finisher Tee?', '50'),
                ('Which zone has the hydration tent?', 'Zone C')], 1)]) +
                '<div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; font-size: 13px; color: #5C5C66"><span>+ 6 more questions</span><span style="display: flex; gap: 8px">' + btn('Import CSV', 'quiet') + btn('+ Add question', 'primary') + '</span></div>'),
        section('Fair play', '<div style="display: flex; flex-direction: column; gap: 10px; font-size: 14px; line-height: 20px">'
                '<span>Questions are sent one at a time and answers are checked on the server, so the page source never contains the answers.</span>'
                '<span>The clock runs on the server; reloading the page doesn’t restart it.</span></div>'),
    ],
    aside=[
        preview('question',
                '<div style="display: flex; justify-content: space-between; font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase; color: #A4A4AC"><span>Question 3 of 5</span><span style="color: #CCFF00">0:41</span></div>'
                '<span style="font-size: 18px; font-weight: 900; line-height: 1.15">Where is the last lap flag tonight?</span>' +
                ''.join('<span style="height: 36px; border: %s; display: flex; align-items: center; padding: 0 10px; font-size: 13px; font-weight: 700%s">%s</span>'
                        % ('2px solid #CCFF00' if k == 'Finish village' else '1px solid #3D3D44', '; background: rgba(204,255,0,0.14)' if k == 'Finish village' else '', k)
                        for k in ['Skywalk', 'Forest loop', 'Finish village', 'Gate B']),
                'T5a-Quiz-Intro.dc.html', 'Participant flow'),
        CONCEPT_NOTE('Shown to agree the shape of the quiz type before MVP 3. Open questions: multi-language banks, image questions, and whether a pass mark below 100% should allow a second try.'),
    ], h=1360)

# =================================================================== Q9 Online game (concept)
def game_tile(name, desc, on=False, note=''):
    return ('<label style="display: flex; flex-direction: column; gap: 6px; padding: 12px; border: %s; cursor: pointer">'
            '<span style="display: flex; gap: 8px; align-items: center"><input type="radio" name="gm-type"%s style="width: 18px; height: 18px; margin: 0; accent-color: #0B0B0C"><b style="font-size: 14px">%s</b></span>'
            '<span style="font-size: 12px; color: #5C5C66; line-height: 16px">%s</span>%s</label>'
            % ('2px solid #0B0B0C' if on else '1px solid #C9C9C4', ' checked' if on else '', name, desc, note))

Q9 = dict(
    stem='Q9-GameConfig', title='Online game configuration — concept', crumb='Volt Reaction',
    badges=[badge('Draft', 'draft'), badge('Planned type · MVP 3', 'concept')], right=CONCEPT_RIGHT,
    h1='Volt Reaction', summary='Online game · reaction tap · best of 3 rounds · 10 pts for a best under 300 ms',
    core_cells=[('Schedule', '18:30–22:00'), ('Eligibility', 'Registered · check-in not needed'), ('Points', '10 if best < 300 ms'),
                ('Attempts', '1 play per hour · best counts'), ('Success message', '“Lightning. +10.”'), ('Instructions', 'Tap the moment the screen turns volt.')],
    module='Game module · settings only this type needs',
    sections=[
        section('Game', '<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(160px, 100%), 1fr)); gap: 12px">' +
                game_tile('Reaction', 'Tap when the screen turns volt. Skill-based, 30 s.', True) +
                game_tile('Tap challenge', 'Most taps in 10 s.') + game_tile('Memory', 'Match pairs of event photos.') +
                game_tile('Spin wheel', 'Chance-based prize wheel.', False, '<span style="font-size: 11px; color: #9A5B00; font-weight: 700">Check promotion rules</span>') + '</div>'),
        section('Scoring', grid([
            select('gm-rounds', 'Rounds', ['3', '5', '1']),
            select('gm-score', 'Score', ['Best round', 'Average of rounds']),
            select('gm-points', 'Points rule', ['+10 when best is under 300 ms', '+10 for any finished game', 'Top 50 tonight get +20']),
        ]) + toggle('Show a leaderboard', 'First name and initial only. Participants can hide themselves.', True) +
                toggle('Show their rank after playing', '“#38 of 912 tonight”.', True)),
        section('Anti-abuse', '<div style="display: flex; flex-direction: column; gap: 10px; font-size: 14px; line-height: 20px">' +
                ''.join('<label style="display: flex; gap: 10px; align-items: flex-start; cursor: pointer"><input type="checkbox" checked style="width: 18px; height: 18px; margin: 1px 0 0; accent-color: #0B0B0C">%s</label>' % t for t in [
                    'Time rounds on the server, not the phone',
                    'Reject reaction times under 100 ms as impossible',
                    'One active device per pass at a time',
                    'Flag scores far outside tonight’s range for review']) + '</div>'),
    ],
    aside=[
        preview('playing',
                '<div style="display: flex; justify-content: space-between; font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase; color: #A4A4AC"><span>Volt Reaction</span><span>2 / 3</span></div>'
                '<span style="aspect-ratio: 1; background: #CCFF00; color: #0B0B0C; display: flex; align-items: center; justify-content: center; font-size: 48px; font-weight: 900; letter-spacing: -0.04em">TAP!</span>',
                'T6a-Game-Intro.dc.html', 'Participant flow'),
        CONCEPT_NOTE('A spin wheel is a prize of chance, not a skill game — check local promotion rules before offering it. Accessibility: staff can award this quest to anyone who prefers not to play a speed game.'),
    ], h=1140)

# =================================================================== Q10 Social action (concept)
def chipv(text, verified):
    st = 'background: #EDFFAD; color: #3B5200' if verified else 'border: 1px solid #C9C9C4; color: #5C5C66'
    return '<span style="display: inline-flex; align-items: center; height: 22px; padding: 0 8px; %s; font-size: 11px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; box-sizing: border-box">%s</span>' % (st, text)

Q10 = dict(
    stem='Q10-SocialConfig', title='Social action configuration — concept', crumb='Share your finish',
    badges=[badge('Draft', 'draft'), badge('Later', 'concept')], right=CONCEPT_RIGHT,
    h1='Share your finish', summary='Social action · 1 verified + 2 self-reported actions · up to 5 pts',
    core_cells=[('Schedule', 'Event day + 7 days'), ('Eligibility', 'Registered'), ('Points', '5 · verified actions only'),
                ('Attempts', '1 per action'), ('Success message', '“Thanks for sharing.”'), ('Instructions', 'Follow us or share a moment.')],
    module='Social module · settings only this type needs',
    sections=[
        section('Actions', table(['Action', 'How it’s checked', 'Earns', ''], [
            ['Follow Kinetic on LINE', chipv('Verified', True) + ' <span style="color: #5C5C66">LINE Login friendship check</span>', '+5 pts', btn('Edit', 'quiet')],
            ['Share a moment to Instagram story', chipv('Self-reported', False), 'Badge · Night Run Sharer', btn('Edit', 'quiet')],
            ['Open the campaign page', chipv('Verified', True) + ' <span style="color: #5C5C66">tracked link</span>', 'Badge only', btn('Edit', 'quiet')],
        ], 720) + '<div>' + btn('+ Add action', 'primary') + '</div>'),
        section('Verification rules', '<div style="background: #0B0B0C; color: #FFFFFF; padding: 16px; display: flex; gap: 12px; font-size: 14px; line-height: 20px"><span style="color: #CCFF00">%s</span><span><b>Only verified actions can earn points or unlock rewards.</b> Self-reported actions earn badges and are counted separately in reports, so engagement numbers stay honest.</span></div>' % ic('check', 18, 3) +
                toggle('Count share-link opens', 'Totals only — we never learn who opened a link.', True) +
                toggle('Add a small Kinetic mark to shared photos', 'Set per event in Media settings.', True)),
        section('Connections', '<div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; font-size: 14px"><span style="display: flex; flex-direction: column; gap: 2px"><b>LINE Official Account · Kinetic Run Club</b><span style="font-size: 12px; color: #5C5C66">Needed to verify follows. Not connected.</span></span>' + btn('Connect in Integrations', 'secondary', 'S3-Integrations.dc.html') + '</div>'),
    ],
    aside=[
        preview('task',
                '<span style="font-size: 18px; font-weight: 900; text-transform: uppercase; letter-spacing: -0.02em; line-height: 1">Share your finish</span>'
                '<div style="background: #161618; padding: 10px; display: flex; justify-content: space-between; align-items: center; gap: 8px; font-size: 13px"><b>Follow on LINE</b><span style="font-size: 10px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; background: rgba(204,255,0,0.14); color: #CCFF00; padding: 3px 6px">Verified · +5</span></div>'
                '<div style="background: #161618; padding: 10px; display: flex; justify-content: space-between; align-items: center; gap: 8px; font-size: 13px"><b>Share to story</b><span style="font-size: 10px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; border: 1px solid #3D3D44; color: #A4A4AC; padding: 2px 6px">Self-reported</span></div>',
                'T7a-Social-Task.dc.html', 'Participant flow'),
        CONCEPT_NOTE('Depends on each platform’s API. Instagram can’t confirm story shares, so they stay self-reported. Needs legal review of incentivised posting rules before launch.'),
    ], h=1180)

def build():
    for d in (Q6, Q7, Q8, Q9, Q10):
        page(d['stem'], d['title'], d['crumb'], d['badges'], d['right'], d['h1'], d['summary'], d['core_cells'], d['module'], d['sections'], d['aside'], d['h'])

if __name__ == '__main__':
    build()
