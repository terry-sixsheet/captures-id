"""Admin side, part 2 (22 Oct 2026): results (D1–D3, R3, R4), booths (B1–B5) and events (E1–E5) rebuilt for the 8-stage
customer journey with the Nike Move Bangkok sample. Uses the shared admin kit in stages.py."""
from stages import *          # admin kit: write, section, setting, chip, btn, field, select, toggle, toggle_row, stats, phone, ...
from stages import STAGES as JSTAGES
from lib import QUIZ

# ------------------------------------------------------------------ shared sample data (keep consistent)
REG, CAP = 2418, 3000
FUNNEL = [(c, {'Share': 'Live Gallery', 'CRM': 'Profile'}.get(s, s), n) for c, s, _n, _d, _w, n, *_r in JSTAGES]          # (code, stage, count)
GROUPS = [('Marathon', 290, 12), ('Half', 919, 38), ('Fun run', 1209, 50)]
MOVE_TYPES = [('Speed', 41), ('Power', 33), ('Energy', 26)]
REPORT_TABS = [('Dashboard', 'D1-EventDashboard'), ('Media gallery', 'D2-MediaGallery'), ('Export center', 'D3-ExportCenter')]
BOOTH_TABS = [('Assignment', 'B2-BoothAssignment'), ('Capture sessions', 'B5-CaptureSessions'), ('Media gallery', 'D2-MediaGallery'),
              ('Live Gallery', 'B6-LiveGallery'), ('Play Booth staff', 'B7-PlayBoothStaff')]
# nickname, phone (masked), group, zone, Move Type, stages done, Live Gallery, marketing, last activity
PEOPLE = [
    ('Best', '081-•••-4821', 'Half', 'B', 'Speed', 7, 'On screen', True, '14:38 · tapped Pegasus offer'),
    ('Nat', '089-•••-1172', 'Fun run', 'C', 'Energy', 5, 'Waiting', True, '14:42 · sent a photo'),
    ('Pond', '086-•••-5530', 'Marathon', 'A', 'Power', 8, 'On screen', False, '14:40 · saved profile'),
    ('Fai', '092-•••-0418', 'Half', 'B', 'Speed', 3, '—', True, '14:31 · AI image saved'),
    ('Bow', '081-•••-7765', 'Fun run', 'C', 'Energy', 6, 'Hidden', True, '14:29 · played Memory'),
    ('Mew', '083-•••-2290', 'Half', 'B', 'Power', 2, '—', False, '14:12 · Play result saved'),
    ('Art', '095-•••-3001', 'Marathon', 'A', 'Speed', 8, 'Withdrawn', True, '14:40 · withdrew display consent'),
    ('Jane', 'jane@•••.com', 'Fun run', 'C', '—', 1, '—', True, '14:47 · got Move Pass'),
    ('Gift', '080-•••-6614', 'Half', 'B', 'Energy', 4, '—', True, '14:35 · first photo ready'),
    ('Ton', '082-•••-9930', 'Fun run', 'C', 'Speed', 6, 'On screen', False, '14:44 · played Tap challenge'),
]

def kpis(items):
    return ('<div style="display: grid; grid-template-columns: repeat(%d, minmax(0, 1fr)); gap: 1px; background: #E3E3E0; border: 1px solid #E3E3E0">' % len(items)
            + ''.join(f'<div style="background: #FFFFFF; padding: 12px 14px; display: flex; flex-direction: column; gap: 2px">{caps(k)}'
                      f'<span style="font-size: 26px; font-weight: 800; letter-spacing: -0.03em; line-height: 1.1">{v}</span><span style="font-size: 12px; color: {MUTED}">{s}</span></div>'
                      for k, v, s in items) + '</div>')

def hbar(label, value, pct, strong=True, sub='', lw=170, vw=90):
    return (f'<div style="display: grid; grid-template-columns: {lw}px minmax(0, 1fr) {vw}px; gap: 12px; align-items: center; padding: 6px 0">'
            f'<span style="font-size: 13px; line-height: 16px"><b>{label}</b>{"<br><span style=\"color: " + MUTED + "; font-size: 12px\">" + sub + "</span>" if sub else ""}</span>'
            f'<span style="height: 14px; background: {G3}; display: flex"><span style="width: {pct}%; background: {INK if strong else MUTED2}"></span></span>'
            f'<span style="{MONO}; font-size: 13px; text-align: right">{value}</span></div>')

def table(cols, rows, widths):
    """cols: header labels; rows: list of cell-html lists; widths: CSS grid template."""
    head = (f'<div style="display: grid; grid-template-columns: {widths}; gap: 12px; padding: 0 14px 6px; {CAPS}; font-size: 10px; color: {MUTED}">'
            + ''.join(f'<span>{c}</span>' for c in cols) + '</div>')
    body = ''.join(f'<div role="row" style="display: grid; grid-template-columns: {widths}; gap: 12px; align-items: center; padding: 10px 14px; background: #FFFFFF; border-top: 1px solid {LINE}; font-size: 13px">'
                   + ''.join(f'<span style="min-width: 0">{c}</span>' for c in r) + '</div>' for r in rows)
    return f'<div style="display: flex; flex-direction: column; border: 1px solid {LINE}; background: #FFFFFF">{head}{body}</div>'

def dot(color):
    return f'<span style="width: 8px; height: 8px; border-radius: 50%; background: {color}; display: inline-block; flex: none"></span>'

def status(text):
    tone = {'On screen': 'ok', 'Online': 'ok', 'Ready': 'ok', 'Active': 'ok', 'Done': 'ok', 'Approved': 'ok', 'Live': 'volt', 'Waiting': 'warn', 'Busy': 'warn', 'Processing': 'blue',
            'Hidden': 'muted', 'Withdrawn': 'warn', 'Offline': 'warn', 'Retried': 'blue', 'Spare': 'muted', 'Draft': 'muted', 'Published': 'blue', 'Completed': 'muted'}.get(text.split(' ·')[0], 'line')
    return chip(text, tone)

def mini_media(label, bg='#2A2A2E', band=None, ai=False):
    b = (f'<span style="position: absolute; left: 0; right: 0; bottom: 0; height: 22%; background: {band[0]}; color: {band[1]}; display: flex; align-items: center; justify-content: center; '
         f'font-size: 10px; font-weight: 800">{band[2]}</span>') if band else ''
    return (f'<span style="position: relative; display: block; aspect-ratio: 3 / 4; background: {bg}; overflow: hidden">'
            f'<span style="position: absolute; left: 8px; top: 8px; {CAPS}; font-size: 9px; background: #FFFFFF; color: {INK}; padding: 2px 5px">{label}</span>'
            f'<span style="position: absolute; left: 50%; top: 38%; transform: translate(-50%, -50%); color: {"#CCFF00" if ai else "#8A8A94"}">{svg("ai" if ai else "users", 22, 1.8)}</span>{b}</span>')

HALF = ('#DEFF4C', '#111111', 'HALF 21K')

# =================================================================== D1 Event dashboard
D1_MAIN = (
    title_block('Event dashboard', 'Nike Move Bangkok · live since 11:00 · numbers refresh every minute. Stages give play data, not prizes — this is the whole journey at a glance.',
                btn('Export', 'secondary', href='D3-ExportCenter.dc.html', icon='up')) +
    kpis([('Registered', '2,418', 'of 3,000 · 81%'), ('Finished all 8 stages', '486', '20% of registered'), ('Photos & videos', '10,584', '6,600 photos · 1,214 AI · 1,120 videos'),
          ('Live Gallery', '480', 'on the list · 612 sent'), ('Coupons redeemed', '918', '604 used')]) +
    section('Stage funnel', 'Guests who finished each stage. 01 counts landing-page opens; the rest count Move Pass holders.',
            ''.join(hbar(f'{c} {s}', f'{n:,}', round(min(n, REG) / REG * 100), c != '01', 'landing opens' if c == '01' else f'{round(n / REG * 100)}% of registered')
                    for c, s, n in FUNNEL) +
            f'<a href="J1-Journey.dc.html" style="font-size: 13px; font-weight: 600">Open Journey (J1) →</a>') +
    '<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px">' +
    section('Registrations per hour', 'Sat 24 Oct',
            '<div style="display: flex; align-items: flex-end; gap: 10px; height: 140px; padding-top: 6px">' +
            ''.join(f'<div style="flex: 1; display: flex; flex-direction: column; align-items: center; gap: 6px; justify-content: flex-end; height: 100%">'
                    f'<span style="{MONO}; font-size: 11px">{v}</span><span style="width: 100%; height: {round(v / 720 * 100)}px; background: {INK if h != "14:00" else VOLT}; border: 1px solid {INK}"></span>'
                    f'<span style="font-size: 11px; color: {MUTED}">{h}</span></div>' for h, v in [('Pre-reg', 402), ('11:00', 488), ('12:00', 610), ('13:00', 720), ('14:00', 198)]) + '</div>'
            + note('14:00 is still running. Pre-registration opened Tue 20 Oct.')) +
    section('Runner groups & Move Types', 'From 02 Register and 03 Play',
            ''.join(hbar(g, f'{n:,}', p, True, f'{p}%', 80, 54) for g, n, p in GROUPS) +
            ''.join(hbar(t, f'{p}%', p, False, '', 80, 54) for t, p in MOVE_TYPES)) +
    '</div>' +
    '<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px">' +
    section('Quiz answers (03 Play)', 'Top answer per question · 1,826 finished the quiz',
            ''.join(f'<div style="padding: 8px 0; border-top: 1px solid {LINE}; display: flex; flex-direction: column; gap: 4px"><span style="font-size: 12px; color: {MUTED}">{i + 1} · {q}</span>'
                    f'<div style="display: flex; justify-content: space-between; gap: 8px"><b style="font-size: 13px">{a}</b><span style="{MONO}; font-size: 12px">{p}%</span></div></div>'
                    for i, ((q, a), p) in enumerate(zip(QUIZ, [46, 38, 52, 41])))) +
    section('Media, games, profile', '',
            ''.join(setting(a, b, chip(c, 'ink')) for a, b, c in [
                ('Captures booth', '4 shots per session · 1,412 prints', '6,600 photos'), ('AI worlds', 'City Runner most picked (44%)', '1,214 images'),
                ('Live Gallery', '612 sent · 9 withdrawn · 3 hidden today', '480 on the list'), ('Games', '4,980 plays · best Tap challenge 9,120', '1,388 players'),
                ('Profile', 'Opened · top interest Running 62% · LINE follows 642', '1,104 opened'), ('Marketing consent', 'News by SMS / LINE', '67%')])) +
    '</div>'
)
D1_ASIDE = (
    section('Live now', '14:52', ''.join(setting(n, s, status(st)) for n, s, st in [
        ('K1 LED portal', 'Entrance', 'Online'), ('B-06 Play Booth', '2 staff phones', 'Online'), ('B-04 Captures booth', 'Queue 4 min', 'Online'),
        ('AI page (phones)', '3 in queue · avg 7.8 s', 'Busy'), ('K4 Game Booth', 'Tap challenge', 'Online')]) +
            btn('Booths & Media', 'secondary', href='B2-BoothAssignment.dc.html', icon='booth')) +
    section('Definitions', '', note('Registered = Move Passes issued for this event. A stage is done as defined in Journey (J1). Guests can do 03–08 in any order, so stages don’t add up like a classic funnel. '
                                   'Numbers are illustrative.'))
)

# =================================================================== D2 Media gallery
TILES = [('Photo', '#2A2A2E', HALF, False), ('Photo', '#2A2A2E', HALF, False), ('GIF', '#3D3D44', HALF, False), ('AI', '#1F2A44', None, True),
         ('Video', '#1F2A44', None, True), ('Photo', '#2A2A2E', ('#111111', '#DEFF4C', 'SPEED'), False), ('Upload', '#3D3D44', None, False),
         ('Photo', '#2A2A2E', ('#FFFFFF', '#111111', 'NIKE MOVE'), False), ('AI', '#2E3B2A', None, True), ('Photo', '#2A2A2E', ('#E7EDED', '#111111', 'FUN RUN'), False),
         ('GIF', '#3D3D44', ('#111111', '#DEFF4C', 'MARATHON 42K'), False), ('Photo', '#2A2A2E', HALF, False)]
D2_MAIN = (
    title_block('Media gallery', '<b style="color: #0B0B0C">10,584</b> assets · 6,600 photos · 1,650 GIFs · 1,214 AI images · 1,120 AI videos · newest first') +
    '<div style="display: flex; flex-wrap: wrap; gap: 8px">' + ''.join(
        f'<span style="height: 36px; padding: 0 12px; background: #FFFFFF; border: 1px solid {INK if on else BORDER}; display: inline-flex; align-items: center; gap: 8px; font-size: 13px">'
        f'<span style="color: {MUTED}">{k}</span><b>{v}</b></span>' for k, v, on in [('Stage', '04 Capture', True), ('Frame', 'All', False), ('AI world', 'All', False),
                                                                                   ('Type', 'All', False), ('Live Gallery', 'Any', False), ('Guest', 'Any', False)]) + '</div>'
    '<div style="display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 10px">' +
    ''.join(f'<span style="{"outline: 3px solid #CCFF00; outline-offset: -3px; " if i == 0 else ""}display: block">{mini_media(l, bg, band, ai)}</span>' for i, (l, bg, band, ai) in enumerate(TILES)) +
    '</div>' + note('Showing 12 of 6,600 · thumbnails are blurred for roles without media access (S1). Downloads are logged.')
)
D2_ASIDE = (
    f'<section style="background: #FFFFFF; border: 1px solid {INK}; display: flex; flex-direction: column">'
    f'<div style="padding: 14px; display: flex; gap: 12px; align-items: flex-start"><span style="width: 110px; flex: none">{mini_media("Photo", "#2A2A2E", HALF)}</span>'
    f'<div style="display: flex; flex-direction: column; gap: 4px"><b style="{MONO}; font-size: 13px">MA-20261024-03842-3</b><span style="font-size: 12px; color: {MUTED}">4000 × 5333 · JPEG · 4.1 MB · 14:15:41</span>'
    f'<span style="display: flex; gap: 4px; flex-wrap: wrap">{chip("Ready", "ok")}{chip("Half 21K frame")}{chip("Picked shot", "volt")}</span></div></div>'
    f'<div style="padding: 0 14px 14px; display: flex; flex-direction: column">' +
    ''.join(setting(a, b, c) for a, b, c in [
        ('Guest', 'Member ID CAP-7K2M-Q9X4', f'<a href="R4-Participant360.dc.html" style="font-weight: 700">Best</a>'),
        ('Stage · booth', 'Session CS-20261024-03842-1', chip('04 · B-04')), ('Frame', 'Picked on the phone (suggested from Half)', chip('Half 21K')),
        ('Used for', '05 AI source photo · Live Gallery photo', chip('AI · Live Gallery', 'blue')),
        ('Live Gallery', 'Display consent v1.0 · 14:24 · approved 14:28', status('On screen')), ('Printed', '1 copy · 14:16', chip('1', 'muted')),
        ('Deleted on', 'Event retention (S2)', chip('24 Jan 2027', 'ink'))]) +
    '<div style="display: flex; gap: 8px; flex-wrap: wrap; padding-top: 10px">' + btn('Download (logged)', 'primary', icon='up') + btn('Resend to guest', 'secondary') + btn('Hide', 'secondary') + '</div></div></section>'
    + section('Marketing reuse', '', note('Photos are not used in ads. Reuse needs a separate ask — marketing consent v2.1 covers messages and offers, not photos.'))
)

# =================================================================== D3 Export center
EXPORT_FIELDS = [('f_nick', 'Nickname', True), ('f_contact', 'Phone / email', False), ('f_member', 'Member ID', True), ('f_group', 'Runner group + start zone', True),
                 ('f_type', 'Move Type', True), ('f_quiz', 'Quiz answers (4)', True), ('f_stages', 'Stages done + times', True), ('f_game', 'Best game scores', False),
                 ('f_int', 'Interests (02 Register) + LINE follow', True), ('f_cons', 'Consents (3, with versions)', True), ('f_gallery', 'Live Gallery status', False)]
D3_MAIN = (
    title_block('Export center', 'Every export has a purpose, checks consent and the role’s access, and is written to the audit log.') +
    section('What to export', '',
            '<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px">' + ''.join(
                f'<div style="border: {"2px solid " + INK if on else "1px solid " + LINE}; padding: 12px; display: flex; flex-direction: column; gap: 4px"><b style="font-size: 14px">{t}</b>'
                f'<span style="font-size: 12px; color: {MUTED}; line-height: 16px">{s}</span></div>'
                for t, s, on in [('Guests & profile', 'One row per guest: group, Move Type, quiz, interests, consents', True), ('Stage activity', 'One row per stage a guest finished, with the result', False),
                                 ('Media list', 'Photos, GIFs, AI image + video, with frame / world', False), ('Live Gallery list', 'Approved photos for the projector (B6)', False),
                                 ('Coupon redemptions', 'Codes given and used per coupon — never per person', False), ('Consent log', 'Given / withdrawn, with versions', False)]) + '</div>', 1) +
    section('Fields', 'Contact details need the Event Admin role; they stay masked for everyone else.',
            '<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 24px">' +
            ''.join(f'<div style="padding: 8px 0; border-top: 1px solid {LINE}">{toggle(k, l)}</div>' for k, l, _on in EXPORT_FIELDS) + '</div>'
            + f'<span style="font-size: 13px"><b>{H("nOn")}</b> of 12 fields</span>', 2) +
    section('Purpose & consent', '',
            '<div style="display: flex; gap: 10px">' + select('Purpose', 'Event report for Nike (no contact details)') + select('Only guests who gave', 'Share with Nike v3.0 (all)') + '</div>' +
            note('For marketing, pick “Marketing consent v2.1” — guests who withdrew are left out automatically. Withdrawn Live Gallery photos never export.') +
            '<div style="display: flex; gap: 8px">' + btn('Export CSV', 'primary', icon='up') + btn('Export to Excel', 'secondary') + '</div>', 3)
)
D3_ASIDE = (
    section('Recent exports', 'Audit log', ''.join(setting(a, b, chip(c, 'muted')) for a, b, c in [
        ('Guests & profile', 'Ploy A. · event report · 2,301 rows', '14:05'), ('Live Gallery list', 'Fah J. · projector · 479 photos', '14:30'),
        ('Coupon redemptions', 'Ploy A. · stock check', '13:40'), ('Consent log', 'Krit C. · audit', '12:10')]) +
            btn('Open audit log', 'secondary', href='#audit')) +
    section('Rules', '', note('Exports never include photos of guests who withdrew display consent. Marketing exports include only marketing-consent guests. Files expire after 7 days.', 'lock'))
)
D3_STATE = {'on': {k: on for k, _l, on in EXPORT_FIELDS}}

# =================================================================== R3 Participants
def person_row(p):
    nick, contact, grp, zone, mt, done, gal, mkt, last = p
    return [f'<a href="R4-Participant360.dc.html" style="display: flex; flex-direction: column; text-decoration: none"><b style="font-size: 14px">{nick}</b><span style="font-size: 12px; color: {MUTED}">{contact}</span></a>',
            chip(f'{grp} · {zone}'), chip(mt, 'ink' if mt != '—' else 'muted'),
            f'<span style="display: flex; flex-direction: column; gap: 4px"><span style="{MONO}; font-size: 12px">{done}/8</span><span style="height: 5px; background: {G3}; display: flex"><span style="width: {done / 8 * 100}%; background: {INK}"></span></span></span>',
            status(gal) if gal != '—' else f'<span style="color: {MUTED2}">—</span>', chip('Yes', 'ok') if mkt else chip('No', 'muted'),
            f'<span style="font-size: 12px; color: {MUTED}">{last}</span>']

R3_COLS = 'minmax(0, 1fr) 100px 78px 66px 96px 84px minmax(0, 1.3fr)'
R3_MAIN = (
    title_block('Participants', '<b style="color: #0B0B0C">2,418</b> with a Move Pass · 486 finished all stages · contact details masked unless your role allows them',
                btn('Resend pass (SMS)', 'secondary', icon='chat') + btn('Export', 'secondary', href='D3-ExportCenter.dc.html', icon='up')) +
    '<div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center">'
    f'<span style="height: 36px; width: 240px; padding: 0 12px; border: 1px solid {BORDER}; background: #FFFFFF; display: inline-flex; align-items: center; gap: 8px; font-size: 13px; color: {MUTED}">{svg("eye", 14)}Nickname, phone or #NMV-</span>' +
    ''.join(f'<button type="button" onClick="{H("fg." + k)}" style="{H("fs." + k)}">{l}</button>' for k, l in [('all', 'All groups'), ('Marathon', 'Marathon'), ('Half', 'Half'), ('Fun run', 'Fun run')]) +
    ''.join(f'<span style="height: 36px; padding: 0 12px; background: #FFFFFF; border: 1px solid {BORDER}; display: inline-flex; align-items: center; gap: 6px; font-size: 13px"><span style="color: {MUTED}">{k}</span><b>Any</b></span>'
            for k in ['Move Type', 'Stages done', 'Live Gallery', 'Marketing']) + '</div>' +
    f'<div style="display: flex; flex-direction: column; border: 1px solid {LINE}; background: #FFFFFF">'
    f'<div style="display: grid; grid-template-columns: {R3_COLS}; gap: 12px; padding: 10px 14px 6px; {CAPS}; font-size: 10px; color: {MUTED}">'
    + ''.join(f'<span>{c}</span>' for c in ['Guest', 'Group · zone', 'Move Type', 'Stages', 'Live Gallery', 'Marketing', 'Last activity']) + '</div>' +
    ''.join(f'<div role="row" style="display: {H("rv.r" + str(i))}; grid-template-columns: {R3_COLS}; gap: 12px; align-items: center; padding: 10px 14px; border-top: 1px solid {LINE}; font-size: 13px">'
            + ''.join(f'<span style="min-width: 0">{c}</span>' for c in person_row(p)) + '</div>' for i, p in enumerate(PEOPLE)) + '</div>'
    + note('Showing 10 of 2,418. Marking two records as the same person merges their Event Participations under one Member ID (logged).')
)
R3_ASIDE = (
    section('Saved views', '', ''.join(setting(a, b, chip(c, 'muted')) for a, b, c in [
        ('Finished all stages', 'Stages done = 8', '486'), ('Stuck after Register', 'Only 01–02 done', '312'), ('Waiting for Live Gallery review', 'Sent, not approved', '18'),
        ('Marketing opt-in, Speed', 'For news by SMS / LINE', '664')])) +
    section('Pass actions', 'Pick guests in the list first', ''.join(setting(a, b, '') for a, b in [
        ('Resend pass', 'Same pass again by SMS (or email)'), ('Re-issue pass', 'New QR + link; the old one stops working'), ('Mark as same person', 'Merge duplicates under one Member ID')]))
)
R3_STATE = {'grp': 'all'}
R3_JS = (
    f"    const G = {json.dumps([p[2] for p in PEOPLE])};\n"
    f"    const ON = 'height: 36px; padding: 0 12px; background: #0B0B0C; color: #FFFFFF; border: 1px solid #0B0B0C; font-size: 13px; font-weight: 600; cursor: pointer';\n"
    f"    const OFF = 'height: 36px; padding: 0 12px; background: #FFFFFF; color: #0B0B0C; border: 1px solid #C9C9C4; font-size: 13px; font-weight: 600; cursor: pointer';\n"
    "    const grp = this.state.grp, fg = {}, fs = {}, rv = {};\n"
    "    ['all', 'Marathon', 'Half', 'Fun run'].forEach((k) => { fs[k] = grp === k ? ON : OFF; fg[k] = () => this.setState({ grp: k }); });\n"
    "    G.forEach((g, i) => { rv['r' + i] = (grp === 'all' || grp === g) ? 'grid' : 'none'; });\n")

# =================================================================== R4 Participant 360 — Best
TIMELINE = [('01', 'Attract', '13:58', 'Opened the landing page from the LED QR'), ('02', 'Register', '14:02', 'Move Pass #NMV-03842 by SMS · Half · zone B'),
            ('03', 'Play', '14:09', 'Touch Reaction 32 hits · quiz 4/4 · Move Type Speed · staff QR by Beam S.'),
            ('04', 'Capture', '14:15', '4 photos · Half 21K frame · 1 print · B-04'), ('05', 'AI', '14:20', 'City Runner · image + 6 s video · 1 recreate'),
            ('06', 'Live Gallery', '14:24', 'Sent photo 3 · display consent v1.0 · approved 14:28 · on screen'),
            ('07', 'Game', '14:34', 'Tap challenge 8,420 (speed) · Reaction 241 ms (reaction)'), ('08', 'Profile', '14:36', 'Opened the Profile page · registration details + 6 quest results')]

R4_MAIN = (
    '<section style="background: #FFFFFF; border: 1px solid #E3E3E0; padding: 18px 20px; display: flex; gap: 16px; align-items: center">'
    f'<span style="width: 56px; height: 56px; border-radius: 50%; background: {VOLT}; display: flex; align-items: center; justify-content: center; font-size: 22px; font-weight: 900; flex: none">B</span>'
    f'<div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px"><div style="display: flex; align-items: baseline; gap: 10px"><h1 style="margin: 0; font-size: 28px; font-weight: 800; letter-spacing: -0.03em">Best</h1>'
    f'<span style="{MONO}; font-size: 13px; color: {MUTED}">CAP-7K2M-Q9X4 · #NMV-03842</span></div>'
    f'<div style="display: flex; gap: 6px; flex-wrap: wrap">{chip("Half · zone B")}{chip("Speed", "ink")}{chip("8 of 8 stages")}{chip("Marketing: yes", "ok")}{chip("Live Gallery: on screen", "ok")}</div></div>'
    + btn('Resend pass', 'secondary', icon='chat') + btn('Re-issue pass', 'secondary') + '</section>' +
    section('Journey', 'Sat 24 Oct · every stage writes one Stage Activity record',
            ''.join(f'<div style="display: grid; grid-template-columns: 34px 110px 54px minmax(0, 1fr); gap: 12px; align-items: center; padding: 9px 0; border-top: 1px solid {LINE}; {"opacity: 0.5" if t == "—" else ""}">'
                    f'<span style="width: 30px; height: 30px; background: {INK if t != "—" else G3}; color: {VOLT if t != "—" else MUTED}; display: flex; align-items: center; justify-content: center; {MONO}; font-size: 12px; font-weight: 700">{c}</span>'
                    f'<b style="font-size: 14px">{s}</b><span style="{MONO}; font-size: 12px; color: {MUTED}">{t}</span><span style="font-size: 13px; line-height: 18px">{d}</span></div>' for c, s, t, d in TIMELINE)) +
    '<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px">' +
    section('Quiz answers (03 Play)', '', ''.join(f'<div style="padding: 7px 0; border-top: 1px solid {LINE}; display: flex; flex-direction: column"><span style="font-size: 12px; color: {MUTED}">{i + 1} · {q}</span>'
                                                  f'<b style="font-size: 13px">{a}</b></div>' for i, (q, a) in enumerate(QUIZ))) +
    section('Media', '7 assets · deleted on 24 Jan 2027',
            '<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px">' +
            ''.join(mini_media(l, bg, band, ai) for l, bg, band, ai in [('Photo', '#2A2A2E', HALF, False), ('Photo', '#2A2A2E', HALF, False), ('Photo', '#2A2A2E', HALF, False),
                                                                        ('Photo', '#2A2A2E', HALF, False), ('GIF', '#3D3D44', HALF, False), ('AI', '#1F2A44', None, True), ('Video', '#1F2A44', None, True)]) +
            '</div>' + btn('Open in media gallery', 'secondary', href='D2-MediaGallery.dc.html')) + '</div>'
)
R4_ASIDE = (
    section('Common profile · CAPTURES ID', 'Shared with Nike (v3.0) · masked for your role', setting('CAPTURES ID', 'Also in 1 other event — details stay in that event', f'<span style="{MONO}; font-size: 13px">CAP-7K2M-Q9X4</span>') +
            setting('Phone', 'Verified with an SMS code', f'<span style="{MONO}; font-size: 13px">081-•••-4821</span>') + setting('Email · birth year', 'Shared as set in R1', '<span style="font-size: 13px">best.k@example.com · 2541</span>') +
            btn('Show full number (logged)', 'secondary', icon='eye')) +
    section('Consents', '', ''.join(setting(a, b, chip(c, k)) for a, b, c, k in [
        ('CAPTURES ID privacy v1.0', 'Platform · accepted 17 Oct 2026', 'Given', 'ok'), ('Share with Nike v3.0', 'Given 14:02 at registration', 'Given', 'ok'), ('Marketing v2.1', 'Given 14:02 · SMS / LINE', 'Given', 'ok'),
        ('Live Gallery display v1.0', 'Given 14:24 for photo 3', 'Given', 'ok')])) +
    section('Profile (08)', '', setting('Interests', 'From 02 Register · multiple choice', chip('Running · Sneakers · Nike events')) + setting('LINE follow', 'Not yet', chip('No', 'muted'))) +
    section('Requests', '', setting('Copy of my data', 'None', '') + setting('Delete my data', 'None', '') +
            note('Delete removes the Event Participation, media and consents for this event; the Member ID stays only if other events use it.', 'lock'))
)

def build_results():
    write('D1-EventDashboard', 'Reports — event dashboard', 'Reports', crumb(('Reports', 'D1-EventDashboard'), 'Dashboard'), D1_MAIN, D1_ASIDE, h=1920, subtabs=(REPORT_TABS, 'D1-EventDashboard'))
    write('D2-MediaGallery', 'Reports — media gallery', 'Reports', crumb(('Reports', 'D1-EventDashboard'), 'Media gallery'), D2_MAIN, D2_ASIDE, h=1100, subtabs=(REPORT_TABS, 'D2-MediaGallery'))
    write('D3-ExportCenter', 'Reports — export center', 'Reports', crumb(('Reports', 'D1-EventDashboard'), 'Export center'), D3_MAIN, D3_ASIDE, h=1200, state=D3_STATE, subtabs=(REPORT_TABS, 'D3-ExportCenter'))
    write('R3-Participants', 'Registration — participants', 'Participants', crumb(('Registration', 'R1-FormBuilder'), 'Participants'), R3_MAIN, R3_ASIDE, h=1100,
          state=R3_STATE, js=R3_JS, ret='fg, fs, rv', subtabs=(REG_TABS, 'R3-Participants'))
    write('R4-Participant360', 'Participant 360 — Best', 'Participants', crumb(('Participants', 'R3-Participants'), 'Best'), R4_MAIN, R4_ASIDE, h=1360)

# =================================================================== B1 Booth registry (organization)
DEVICES = [('K1 LED portal', 'LED-01', 'LED attract screen', 'Online', '01 Attract', '3 s ago', '—', '2.4.1'),
           ('B-06 Play Booth', '2 staff phones', 'Staff phones (B7)', 'Online', '03 Play', '5 s ago', '1,902 results', 'web'),
           ('B-04 Captures booth', 'SK-0412', 'Studio Kiosk · camera + printer', 'Online', '04 Capture', '2 s ago', '1,650 sessions', '4.8.0'),
           ('B-02 Spare kiosk', 'AI-0207', 'Kiosk · screen + camera', 'Spare', '—', '2 h ago', '—', '4.8.0'),
           ('K4 Game Booth', 'GK-0503', 'Game kiosk · touch screen', 'Online', '07 Game', '6 s ago', '2,140 plays', '1.3.2'),
           ('B-07 Register kiosk', 'TK-0701', 'Tablet kiosk', 'Spare', '—', '1 min ago', '—', 'web'),
           ('B-03 Roamer', 'RM-0301', 'Mobile booth · camera', 'Offline', '—', 'last seen 12:10', '—', '4.7.2')]
B1_MAIN = (
    title_block('Booth registry', 'Every device Nike Thailand owns, across events. Assign them to an event’s stages in Booths & Media.',
                btn('Pair a booth', 'primary', icon='plus')) +
    table(['Booth', 'Type', 'Status', 'Serves', 'Heartbeat', 'Today', 'Version'],
          [[f'<b style="font-size: 14px">{n}</b><br><span style="{MONO}; font-size: 11px; color: {MUTED}">{i}</span>', f'<span style="color: {MUTED}">{t}</span>', status(s),
            (chip('Nike Move Bangkok · ' + st, 'line') if st != '—' else f'<span style="color: {MUTED2}">Not assigned</span>'),
            f'<span style="{MONO}; font-size: 12px">{hb}</span>', f'<span style="font-size: 12px">{tdy}</span>', f'<span style="{MONO}; font-size: 12px; color: {MUTED}">{v}</span>']
           for n, i, t, s, st, hb, tdy, v in DEVICES], 'minmax(0, 1.4fr) minmax(0, 1.4fr) 80px minmax(0, 1.6fr) 104px 104px 56px') +
    section('Booth types', 'What each type does on the journey', ''.join(setting(a, b, chip(c, 'ink')) for a, b, c in [
        ('LED attract screen', 'Loops the campaign at the entrance; register QR (J2)', '01 Attract'), ('Staff phones', 'Record a game score and show the result QR (B7)', '03 Play'),
        ('Captures booth', 'Scans the guest’s Captures QR, shoots with their frame, prints (B3)', '04 Capture'), ('AI booth', 'Picks a world and makes the AI image + video (J5)', '05 AI'),
        ('Game kiosk', 'Tap challenge on a big screen; shows best and last score (J6)', '07 Game'), ('Tablet kiosk', 'Shared registration at the Register Booth (R2)', '02 Register')]))
)
B1_ASIDE = (
    section('Pair a new booth', 'Type this code on the booth', f'<div style="display: flex; gap: 14px; align-items: center">{qr(88)}<div style="display: flex; flex-direction: column; gap: 4px">'
            f'<b style="{MONO}; font-size: 24px; letter-spacing: 0.08em">NMV-4F7Q</b><span style="font-size: 12px; color: {MUTED}">Works once · expires in 10 min</span></div></div>') +
    section('Health', '', ''.join(setting(a, b, '') for a, b in [('Online', 'Heartbeat within 30 s'), ('Offline', 'No heartbeat for 90 s → booth staff and Event Admins are told'),
                                                                ('While offline', 'Sessions are kept on the booth and sync when it is back; nothing is lost')]))
)

# =================================================================== B2 Booths & Media — assignment by stage
def booth_card(code, stage, booth, st, rows, setup):
    return (f'<section style="background: #FFFFFF; border: 1px solid {LINE}; padding: 16px 18px; display: flex; flex-direction: column; gap: 8px">'
            f'<div style="display: flex; align-items: center; gap: 10px"><span style="width: 34px; height: 34px; background: {INK}; color: {VOLT}; display: flex; align-items: center; justify-content: center; {MONO}; font-size: 13px; font-weight: 700; flex: none">{code}</span>'
            f'<span style="flex: 1; display: flex; flex-direction: column"><b style="font-size: 15px">{stage}</b><span style="font-size: 12px; color: {MUTED}">{booth}</span></span>{status(st)}'
            f'{btn("Stage setup", "secondary", href=setup + ".dc.html", icon="gear")}</div>'
            + ''.join(setting(a, b, c) for a, b, c in rows) + '</section>')

B2_MAIN = (
    title_block('Booths by stage', 'Which booth serves which stage, and what it does when a guest arrives. Every booth scans the Move Pass and greets the guest by nickname.',
                btn('Add a booth to a stage', 'primary', icon='plus')) +
    booth_card('01', 'Attract · LED portal', 'K1 LED portal · entrance', 'Online', [
        ('Loop', 'Campaign + live count + register QR (set in J2)', chip('20 s', 'ink'))], 'J2-AttractSetup') +
    booth_card('03', 'Play · Play Booth', 'B-06 · staff phones: Beam S., Fah J.', 'Online', [
        ('Booth game', 'Touch Reaction wall; staff type the score on B7', chip('Touch Reaction', 'ink')), ('Result QR', 'One scan, 2 minutes; fallback: scan the Move Pass', chip('2 min', 'ink'))], 'J3-PlaySetup') +
    booth_card('04', 'Capture · Captures booth', 'B-04 · Studio Kiosk · console B3', 'Online', [
        ('Guest arrives with', 'The QR from their Captures booth tab (frame already picked)', chip('Captures QR', 'ink')), ('Session', '4 shots · GIF · print 1 copy', chip('4 shots', 'ink')),
        ('Idle screen', '“Show your Captures QR to start”', chip('On', 'ok'))], 'J4-CaptureSetup') +
    booth_card('07', 'Game · Game Booth', 'K4 · B-05', 'Online', [
        ('Game', 'Tap challenge on the big screen; best and last score shown', chip('Tap challenge', 'ink'))], 'J6-GameSetup') +
    note('02 Register, 05 AI (custom page), 06 Live Gallery and 08 Profile happen on the guest’s phone — no booth needed. A Register Booth kiosk (B-07) can be added for walk-ins.')
)
B2_ASIDE = (
    section('At every booth', '', toggle_row('greet', 'Greet by nickname', '“Welcome back, Best” after the Move Pass scan') +
            toggle_row('mt', 'Show the Move Type', 'Speed / Power / Energy chip next to the name') +
            note('Booth screens show the nickname only — never the full name or phone number.', 'lock')) +
    section('Booths in this event', '5 assigned · 1 spare', ''.join(setting(n, s, status(st)) for n, s, st in [
        ('K1 LED portal', '01 Attract', 'Online'), ('B-06 Play Booth', '03 Play', 'Online'), ('B-04 Captures booth', '04 Capture', 'Online'),
        ('K4 Game Booth', '07 Game', 'Online'), ('B-07 Register kiosk', 'Not assigned', 'Spare')]) +
            btn('Booth registry', 'secondary', href='B1-BoothRegistry.dc.html'))
)
B2_STATE = {'on': {'greet': True, 'mt': True}}

# =================================================================== B5 Capture sessions & processing
SESSIONS = [('CS-20261024-04811', 'Ton', '04', 'B-04', 'Half 21K', '4 photos · GIF', 'Ready', '14:51'),
            ('CS-20261024-04810', 'Nat', '05', 'Phone', 'Air World', 'Image · video', 'Processing', '14:51'),
            ('CS-20261024-04809', 'Gift', '04', 'B-04', 'Fun run', '4 photos · GIF', 'Ready', '14:48'),
            ('CS-20261024-04808', 'Mew', '05', 'Phone', 'City Runner', 'Image · video', 'Retried · time-out', '14:46'),
            ('CS-20261024-04807', 'Bow', '04', 'B-04', 'No frame', '4 photos', 'Ready', '14:44'),
            ('CS-20261024-04806', 'Fai', '05', 'Phone', 'City Runner', 'Image only', 'Ready', '14:31'),
            ('CS-20261024-04805', 'Pond', '04', 'B-04', 'Marathon 42K', '3 of 4 uploaded', 'Processing · upload', '14:29'),
            ('CS-20261024-03842', 'Best', '04', 'B-04', 'Half 21K', '4 photos · GIF', 'Ready', '14:15')]
B5_MAIN = (
    title_block('Capture sessions', 'One session per guest per booth visit. Calls from booths carry the session ID, so a repeat never makes a second session.') +
    kpis([('Sessions today', '2,864', '04 Capture 1,650 · 05 AI 1,214'), ('Processing now', '7', 'avg 7.8 s for AI'), ('Retried', '23', 'AI time-outs, all saved'), ('Failed', '0', 'nothing waiting for staff')]) +
    '<div style="display: flex; flex-wrap: wrap; gap: 8px">' + ''.join(
        f'<span style="height: 36px; padding: 0 12px; background: #FFFFFF; border: 1px solid {BORDER}; display: inline-flex; align-items: center; gap: 8px; font-size: 13px"><span style="color: {MUTED}">{k}</span><b>{v}</b></span>'
        for k, v in [('Stage', '04 + 05'), ('Booth', 'All'), ('Status', 'All'), ('Guest', 'Any')]) + '</div>' +
    table(['Session', 'Guest', 'Stage', 'Booth', 'Frame / world', 'Assets', 'Status', 'Time'],
          [[f'<span style="{MONO}; font-size: 12px">{i}</span>', f'<b>{g}</b>', chip(st, 'ink'), b, f, f'<span style="color: {MUTED}">{a}</span>', status(s), f'<span style="{MONO}; font-size: 12px">{t}</span>']
           for i, g, st, b, f, a, s, t in SESSIONS], 'minmax(0, 1.5fr) 56px 50px 56px minmax(0, 1fr) minmax(0, 1fr) 130px 50px')
)
B5_ASIDE = (
    section('AI queue (phones)', 'Live', ''.join(setting(a, b, chip(c, k)) for a, b, c, k in [('Waiting', 'Guests see the wait on their phone', '3', 'warn'),
                                                                                          ('Average', 'Image + 6 s video', '7.8 s', 'ink'), ('Time-out', 'Then one automatic retry', '10 s', 'ink')]) +
            btn('Retry selected', 'secondary', icon='bolt')) +
    section('If a booth goes offline', '', note('Photos stay on the booth and upload when it is back. The guest’s phone shows “กำลังส่งรูป” until then. See B4 for every state.', 'info') +
            btn('Console states (B4)', 'secondary', href='B4-OperatorStates.dc.html'))
)

# =================================================================== B3 Operator console — Captures booth tablet (1180 x 820)
def console_shell(inner):
    return ('<div style="width: 1180px; height: 820px; background: #0B0B0C; color: #FFFFFF; display: flex; flex-direction: column; box-sizing: border-box; overflow: hidden">'
            f'<div style="height: 56px; flex: none; display: flex; align-items: center; justify-content: space-between; padding: 0 24px; border-bottom: 1px solid #2A2A2E">'
            f'<span style="display: flex; align-items: center; gap: 12px"><span style="{CAPS}; color: {MUTED2}">B-04 Captures booth</span><b style="font-size: 16px">Nike Move Bangkok · 04 Capture</b></span>'
            f'<span style="display: flex; align-items: center; gap: 16px; font-size: 13px; color: {MUTED2}"><span style="display: inline-flex; align-items: center; gap: 6px">{dot(VOLT)}Online</span>'
            f'<span>Queue 4</span><span>Printer: 212 sheets</span><span>Beam S.</span></span></div>'
            f'<div style="flex: 1; min-height: 0; display: flex">{inner}</div>'
            f'<div style="flex: none; background: #2A2A2E; border-top: 1px solid #3D3D44; padding: 10px 16px; display: flex; gap: 8px; align-items: center">'
            f'<span style="{CAPS}; font-size: 9px; color: {MUTED2}; margin-right: 6px">Prototype · simulate</span>'
            + ''.join(f'<button type="button" onClick="{H(h)}" style="height: 32px; padding: 0 12px; background: {"#CCFF00; color: #0B0B0C; border: 0" if i == 0 else "transparent; color: #FFFFFF; border: 1px solid #5C5C66"}; font-weight: 700; font-size: 12px; cursor: pointer">{l}</button>'
                      for i, (h, l) in enumerate([('goMatched', 'Guest scanned Captures QR'), ('goCapture', 'Start'), ('goReview', 'Shots done'), ('goDone', 'Send'), ('goScan', 'Next guest')]))
            + f'<a href="B4-OperatorStates.dc.html" style="margin-left: auto; color: {MUTED2}; font-size: 12px">Error states (B4) →</a></div></div>')

def cam_box(inner):
    corner = lambda pos: f'<span style="position: absolute; {pos}; width: 44px; height: 44px; border-color: {VOLT}; border-style: solid"></span>'
    return (f'<div style="flex: 1; margin: 24px; background: #141416; position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px">'
            + corner('left: 28px; top: 28px; border-width: 5px 0 0 5px') + corner('right: 28px; top: 28px; border-width: 5px 5px 0 0')
            + corner('left: 28px; bottom: 28px; border-width: 0 0 5px 5px') + corner('right: 28px; bottom: 28px; border-width: 0 5px 5px 0') + inner + '</div>')

shot_tile = lambda n, sel=False: (f'<span style="display: block; flex: 1; aspect-ratio: 3 / 4; background: #2A2A2E; position: relative; {"outline: 4px solid #CCFF00; outline-offset: -4px" if sel else ""}">'
                                  f'<span style="position: absolute; left: 0; right: 0; bottom: 0; height: 20%; background: #DEFF4C; color: #111; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 800">HALF 21K</span>'
                                  f'<span style="position: absolute; left: 10px; top: 10px; {MONO}; font-size: 12px">{n}</span></span>')

B3_INNER = (
    '<sc-if value="{{isScan}}" hint-placeholder-val="{{true}}">' + cam_box(
        '<span style="font-size: 36px; font-weight: 900; letter-spacing: -0.03em">Show your Captures QR</span>'
        f'<span style="font-size: 16px; color: {MUTED2}; text-align: center; max-width: 520px; line-height: 24px">Guests open the Captures booth tab, pick a frame and tap “Open QR for photobooth”. Hold it up to the camera.</span>') + '</sc-if>'
    '<sc-if value="{{isMatched}}" hint-placeholder-val="{{false}}"><div style="flex: 1; padding: 32px 40px; display: flex; flex-direction: column; gap: 22px">'
    f'<span style="display: inline-flex; align-self: flex-start; align-items: center; gap: 8px; height: 28px; padding: 0 12px; background: {VOLT}; color: {INK}; {CAPS}">{svg("check", 14, 3)}Move Pass matched · this event</span>'
    '<span style="font-size: 64px; font-weight: 900; letter-spacing: -0.04em; line-height: 1">Welcome back, Best</span>'
    f'<div style="display: flex; gap: 10px">{chip("Half · zone B", "line").replace(INK, "#FFFFFF")}{chip("Speed", "volt")}{chip("Frame: Half 21K · picked on phone", "line").replace(INK, "#FFFFFF")}</div>'
    f'<div style="display: flex; gap: 14px; align-items: flex-end"><span style="width: 150px">{shot_tile("")}</span><span style="font-size: 15px; color: {MUTED2}; line-height: 22px; max-width: 460px">'
    'The guest’s frame comes from their phone. Change it only if they ask — they can always pick again on the phone.</span></div>'
    f'<button type="button" onClick="{H("goCapture")}" style="margin-top: auto; height: 72px; background: {VOLT}; color: {INK}; border: 0; font-size: 22px; font-weight: 900; text-transform: uppercase; cursor: pointer">Start · 4 shots</button></div></sc-if>'
    '<sc-if value="{{isCapture}}" hint-placeholder-val="{{false}}">' + cam_box(
        f'<span style="{CAPS}; color: {MUTED2}">Shot 3 of 4 · look at the booth screen</span><span style="font-size: 200px; font-weight: 900; line-height: 1; color: {VOLT}">2</span>') + '</sc-if>'
    '<sc-if value="{{isReview}}" hint-placeholder-val="{{false}}"><div style="flex: 1; padding: 32px 40px; display: flex; flex-direction: column; gap: 18px">'
    '<span style="font-size: 36px; font-weight: 900; letter-spacing: -0.03em">4 shots · Half 21K</span>'
    f'<div style="display: flex; gap: 14px; max-width: 760px">{shot_tile(1)}{shot_tile(2)}{shot_tile(3, True)}{shot_tile(4)}</div>'
    f'<span style="font-size: 15px; color: {MUTED2}">All 4 go to Best’s phone. Shot 3 is printed (the guest’s favourite) and becomes the AI source photo.</span>'
    f'<button type="button" onClick="{H("goDone")}" style="margin-top: auto; height: 72px; background: {VOLT}; color: {INK}; border: 0; font-size: 22px; font-weight: 900; text-transform: uppercase; cursor: pointer">Send to Best + print shot 3</button></div></sc-if>'
    '<sc-if value="{{isDone}}" hint-placeholder-val="{{false}}"><div style="flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px; text-align: center">'
    f'<span style="width: 96px; height: 96px; background: {VOLT}; color: {INK}; display: flex; align-items: center; justify-content: center">{svg("check", 52, 3)}</span>'
    '<span style="font-size: 56px; font-weight: 900; letter-spacing: -0.04em">Sent to Best’s phone</span>'
    f'<span style="font-size: 16px; color: {MUTED2}; line-height: 24px">04 Capture done · 4 photos + GIF · printing shot 3<br><span style="{MONO}">CS-20261024-03842 · 14:15:41</span></span>'
    f'<button type="button" onClick="{H("goScan")}" style="height: 64px; padding: 0 40px; background: #FFFFFF; color: {INK}; border: 0; font-size: 20px; font-weight: 900; text-transform: uppercase; cursor: pointer">Next guest</button></div></sc-if>'
)

def write_device(stem, title, html_inner, w, h, state, js):
    props = {"productName": {"editor": "text", "default": "CAPTURES ID", "section": "Brand"}, "$preview": {"width": w, "height": h}}
    html = ('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<title>%s</title>\n<script src="./support.js"></script>\n</head>\n<body>\n<x-dc>\n%s\n%s\n</x-dc>\n'
            "<script type=\"text/x-dc\" data-dc-script data-props='%s'>\nclass Component extends DCLogic {\n  constructor(props) {\n    super(props);\n    this.state = %s;\n  }\n"
            "  renderVals() {\n%s  }\n}\n</script>\n</body>\n</html>\n"
            % (title, HELMET, html_inner, json.dumps(props), json.dumps(state), js))
    open(os.path.join(ROOT, stem + '.dc.html'), 'w', encoding='utf-8').write(html)

B3_JS = ("    const v = this.state.view, go = (view) => () => this.setState({ view });\n"
         "    return { productName: this.props.productName ?? 'CAPTURES ID', isScan: v === 'scan', isMatched: v === 'matched', isCapture: v === 'capture', isReview: v === 'review', isDone: v === 'done',\n"
         "      goScan: go('scan'), goMatched: go('matched'), goCapture: go('capture'), goReview: go('review'), goDone: go('done') };\n")

# =================================================================== B4 Console states (spec sheet)
CONSOLE_STATES = [
    ('Pass from another event', 'warn', 'This Move Pass is for a different event.', 'Ask the guest to open the Nike Move Bangkok pass. Nothing is recorded.'),
    ('Old QR · pass re-issued', 'warn', 'This QR was replaced at 14:20.', 'Ask the guest to refresh their pass page; the new QR works straight away.'),
    ('Same QR twice', 'muted', 'Already in this session — ignored.', 'Booth calls carry the session ID, so a double scan never makes a second session.'),
    ('No frame picked', 'blue', 'Using the suggested frame: Half 21K.', 'From the runner group. The guest can change it on their phone afterwards.'),
    ('Upload failed', 'warn', '2 of 4 photos waiting to upload.', 'Kept on the booth and retried every 30 s. The guest’s phone shows “กำลังส่งรูป”.'),
    ('Booth offline', 'warn', 'No network · sessions saved on this booth.', 'Keep shooting. Everything syncs when the booth is back; admins are told after 90 s.'),
    ('Printer out of paper', 'warn', 'Photos still go to phones.', 'Load paper; queued prints restart automatically.'),
    ('Guest hasn’t registered', 'blue', 'No Move Pass found.', 'Point them to the Register QR on the LED portal (K1) — it takes under a minute.'),
]
def state_card(title, tone, screen, todo):
    fg = {'warn': '#FFD27A', 'muted': '#A4A4AC', 'blue': '#8FB0FF'}[tone]
    return (f'<div style="background: #FFFFFF; border: 1px solid {LINE}; display: flex; flex-direction: column">'
            f'<div style="height: 150px; background: #0B0B0C; color: #FFFFFF; padding: 16px; display: flex; flex-direction: column; justify-content: center; gap: 8px">'
            f'<span style="{CAPS}; font-size: 10px; color: {fg}">{title}</span><span style="font-size: 20px; font-weight: 800; line-height: 1.15">{screen}</span></div>'
            f'<div style="padding: 12px 14px; display: flex; flex-direction: column; gap: 4px">{caps("What to do")}<span style="font-size: 13px; line-height: 18px">{todo}</span></div></div>')

B4 = (doc_head('B4 · Captures booth console · states', 'When something goes wrong at the booth.',
               'What the console (B3) shows and what staff do. The guest never loses a photo and never has to register twice; nothing here uses up anything — there are no chances.') +
      '<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px">' + ''.join(state_card(*s) for s in CONSOLE_STATES) + '</div>' +
      '<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px">' +
      box('Privacy on the booth screen', lines(['Nickname and Move Type only.', 'Never the full name, phone or Member ID on screen.'])) +
      box('Records', lines(['Each session writes one Stage Activity for 04 Capture when the first photo is ready.', 'Media are linked to the guest, the session and the frame.'])) +
      box('Staff sign-in', lines(['Booth Staff open the console with their shift code (S1).', 'Codes end at 21:30; lost tablet → revoke the code.'])) + '</div>')

def build_booths():
    write('B1-BoothRegistry', 'Booths — registry', '', crumb('Booths'), B1_MAIN, B1_ASIDE, h=1120, nav='org-booths')
    write('B2-BoothAssignment', 'Booths & Media — booths by stage', 'Booths & Media', crumb(('Booths & Media', 'B2-BoothAssignment'), 'Booths by stage'), B2_MAIN, B2_ASIDE,
          h=1340, state=B2_STATE, subtabs=(BOOTH_TABS, 'B2-BoothAssignment'))
    write('B5-CaptureSessions', 'Booths & Media — capture sessions', 'Booths & Media', crumb(('Booths & Media', 'B2-BoothAssignment'), 'Capture sessions'), B5_MAIN, B5_ASIDE,
          h=1000, subtabs=(BOOTH_TABS, 'B5-CaptureSessions'))
    write_device('B3-OperatorConsole', 'Captures booth console', console_shell(B3_INNER), 1180, 820, {'view': 'scan'}, B3_JS)
    doc('B4-OperatorStates', 'Captures booth console — states', B4, h=1000)

# =================================================================== E1 Events overview (organization)
EVENTS = [('Nike Move Bangkok', 'Live', 'Sat 24 Oct 2026 · 11:00–21:00', 'Siam Square', '2,418 registered', '8 stages · 5 booths'),
          ('Nike Run Club Night — Lumpini', 'Published', 'Fri 7 Nov 2026 · 18:00–21:00', 'Lumpini Park', '412 pre-registered', '6 stages · 3 booths'),
          ('Nike Pop-up — Chiang Mai', 'Draft', 'Sat 28 Nov 2026', 'Nimman, Chiang Mai', 'Setup 3 of 6', '8 stages · not assigned'),
          ('Nike Move — test run', 'Completed', 'Sun 18 Oct 2026', 'CAPTURES studio', '86 registered', 'Data kept until 18 Apr 2027')]
E1_MAIN = (
    title_block('Events', 'Nike Thailand · 4 events', btn('Create event', 'primary', href='E2-CreateEventWizard.dc.html', icon='plus')) +
    f'<a href="E3-EventOverview.dc.html" style="background: {INK}; color: #FFFFFF; padding: 22px 24px; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.3fr); gap: 24px; text-decoration: none">'
    f'<div style="display: flex; flex-direction: column; gap: 8px"><span style="display: inline-flex; align-self: flex-start; align-items: center; gap: 6px; height: 22px; padding: 0 8px; background: {VOLT}; color: {INK}; {CAPS}">'
    f'<span style="width: 6px; height: 6px; border-radius: 50%; background: {INK}"></span>Live now</span><b style="font-size: 30px; letter-spacing: -0.03em">Nike Move Bangkok</b>'
    f'<span style="font-size: 14px; color: {MUTED2}">Sat 24 Oct 2026 · 11:00–21:00 · Siam Square</span>'
    f'<span style="font-size: 14px; color: {MUTED2}"><b style="color: #FFFFFF">2,418</b> registered · <b style="color: #FFFFFF">486</b> finished all stages · 5 booths online</span>'
    f'<span style="margin-top: 8px; font-size: 14px; font-weight: 700; color: {VOLT}">Open workspace →</span></div>'
    '<div style="display: flex; flex-direction: column; gap: 6px">' +
    ''.join(f'<div style="display: grid; grid-template-columns: 110px minmax(0, 1fr) 54px; gap: 10px; align-items: center; font-size: 12px"><span style="color: {MUTED2}">{c} {s}</span>'
            f'<span style="height: 8px; background: #2A2A2E; display: flex"><span style="width: {round(min(n, REG) / REG * 100)}%; background: {VOLT if c != "01" else MUTED2}"></span></span>'
            f'<span style="{MONO}; text-align: right">{n:,}</span></div>' for c, s, n in FUNNEL) + '</div></a>' +
    '<div style="display: flex; gap: 8px">' + ''.join(chip(t, 'ink' if i == 0 else 'line') for i, t in enumerate(['All 4', 'Live 1', 'Published 1', 'Draft 1', 'Completed 1'])) + '</div>' +
    table(['Event', 'Status', 'When', 'Where', 'Guests', 'Journey'],
          [[f'<a href="{"E3-EventOverview.dc.html" if i == 0 else "#event"}" style="font-weight: 700; text-decoration: none">{n}</a>', status(st), w, f'<span style="color: {MUTED}">{v}</span>', g, f'<span style="color: {MUTED}">{j}</span>']
           for i, (n, st, w, v, g, j) in enumerate(EVENTS)], 'minmax(0, 1.6fr) 96px minmax(0, 1.4fr) minmax(0, 1fr) 130px minmax(0, 1.1fr)')
)
E1_ASIDE = (
    section('Start from a template', '', ''.join(setting(a, b, chip(c, 'ink')) for a, b, c in [
        ('Nike Move — 8 stages', 'Attract → Register → Play → Capture → AI → Live Gallery → Game → Profile', '8'),
        ('Run club night', 'Register, Capture, Live Gallery, Profile', '4'), ('Pop-up store', 'Register, Capture, AI, Profile', '4')]) +
            btn('Create from template', 'secondary', href='E2-CreateEventWizard.dc.html')) +
    section('Across events', '', note('Each event stands alone: a guest who attends two events keeps one Member ID but has two separate event records. Cross-event matching is off (S2).', 'lock'))
)

# =================================================================== E2 Create event wizard (interactive)
WIZ = ['Basics', 'Brand & landing', 'Journey', 'Registration', 'Booths', 'Review & publish']
def wiz_step(n, inner):
    return f'<sc-if value="{H("w" + str(n))}" hint-placeholder-val="{{{{{"true" if n == 3 else "false"}}}}}"><div style="display: flex; flex-direction: column; gap: 14px">{inner}</div></sc-if>'

E2_MAIN = (
    title_block('Create event', 'Six short steps. Everything can be changed later; nothing goes live until you publish.') +
    '<div style="display: grid; grid-template-columns: 220px minmax(0, 1fr); gap: 16px; align-items: start">'
    f'<div style="background: #FFFFFF; border: 1px solid {LINE}; padding: 10px; display: flex; flex-direction: column; gap: 4px">' +
    ''.join(f'<button type="button" onClick="{H("go" + str(i + 1))}" style="{H("ws" + str(i + 1))}"><span style="{MONO}; font-size: 12px; width: 18px">{i + 1}</span>{t}</button>' for i, t in enumerate(WIZ)) + '</div>'
    f'<section style="background: #FFFFFF; border: 1px solid {LINE}; padding: 20px; display: flex; flex-direction: column; gap: 14px">' +
    wiz_step(1, '<h2 style="margin: 0; font-size: 20px; font-weight: 800">Basics</h2>' + '<div style="display: flex; gap: 10px">' + field('Event name', 'Nike Pop-up — Chiang Mai') + field('Capacity', '1,500') + '</div>'
             + '<div style="display: flex; gap: 10px">' + field('Date', 'Sat 28 Nov 2026') + field('Time', '11:00 – 20:00') + field('Venue', 'Nimman, Chiang Mai') + '</div>') +
    wiz_step(2, '<h2 style="margin: 0; font-size: 20px; font-weight: 800">Brand & landing</h2>' + '<div style="display: flex; gap: 10px">' + field('Campaign line', 'Unlock your move') + select('Brand layer', 'Nike (black / white / Volt)') + '</div>'
             + '<div style="display: flex; gap: 10px">' + select('Language', 'Thai first · English optional') + field('Short link', 'nike.mv/cnx', True) + '</div>' + note('Landing copy and the LED portal are finished later in Journey → 01 Attract (J2).')) +
    wiz_step(3, '<h2 style="margin: 0; font-size: 20px; font-weight: 800">Journey</h2><span style="font-size: 13px; color: #5C5C66">Template: Nike Move — 8 stages. Turn off what this event doesn’t need.</span>' +
             ''.join(f'<div style="padding: 9px 0; border-top: 1px solid {LINE}; display: flex; align-items: center; gap: 12px; {"" if k is None else H("dim." + k)}">'
                     f'<span style="width: 30px; height: 30px; background: {INK}; color: {VOLT}; display: flex; align-items: center; justify-content: center; {MONO}; font-size: 12px; font-weight: 700; flex: none">{c}</span>'
                     f'<span style="flex: 1; display: flex; flex-direction: column"><b style="font-size: 14px">{n}</b><span style="font-size: 12px; color: {MUTED}">{s}</span></span>'
                     + (toggle(k) if k else f'<span style="font-size: 12px; color: {MUTED}; display: inline-flex; gap: 4px; align-items: center">{svg("lock", 13)}Always</span>') + '</div>'
                     for c, n, s, k in [('01', 'Attract', 'Landing page + LED portal', None), ('02', 'Register', 'Move Pass by SMS', None), ('03', 'Play', 'Booth game + quiz', 's03'),
                                        ('04', 'Capture', 'Captures booth + frames', 's04'), ('05', 'AI', 'AI worlds', 's05'), ('06', 'Live Gallery', 'Event screen', 's06'),
                                        ('07', 'Game', 'Phone games', 's07'), ('08', 'Profile', 'Details + results + offers', 's08')]) +
             f'<span style="font-size: 13px"><b>{H("nOn")} + 2</b> stages on</span>') +
    wiz_step(4, '<h2 style="margin: 0; font-size: 20px; font-weight: 800">Registration</h2>' + ''.join(setting(a, b, chip(c, 'ink')) for a, b, c in [
        ('Form', 'Nickname · phone first · distance → runner group', 'Copy from Nike Move Bangkok'), ('Pass', '#CNX-····· by SMS', 'Signed QR'),
        ('Consents', 'CAPTURES ID v1.0 · share with Nike v3.0 · marketing v2.1 · Live Gallery v1.0', 'From S2'), ('Same phone again', 'Resend the existing pass', 'No duplicates')])) +
    wiz_step(5, '<h2 style="margin: 0; font-size: 20px; font-weight: 800">Booths</h2>' + ''.join(setting(a, b, status(c)) for a, b, c in [
        ('B-04 Captures booth', '04 Capture', 'Online'), ('B-02 Spare kiosk', 'Not used', 'Spare'), ('B-03 Roamer', 'Spare — needs a check before 28 Nov', 'Offline')]) +
             note('Booths can be paired and assigned later in Booths & Media.')) +
    wiz_step(6, '<h2 style="margin: 0; font-size: 20px; font-weight: 800">Review & publish</h2>' + ''.join(setting(a, b, chip(c, k)) for a, b, c, k in [
        ('Basics', 'Sat 28 Nov · Nimman · 1,500', 'Done', 'ok'), ('Brand & landing', 'Nike layer · TH', 'Done', 'ok'), ('Journey', 'Stages chosen', 'Done', 'ok'),
        ('Registration', 'Copied form · 3 consents', 'Done', 'ok'), ('Booths', '2 of 3 ready', 'Check', 'warn')]) +
             btn('Publish — open registration', 'primary', icon='check')) +
    f'<div style="display: flex; justify-content: space-between; padding-top: 8px; border-top: 1px solid {LINE}">{btn("Back", "secondary", handler="back")}{btn("Next", "primary", handler="next", icon="arrow")}</div>'
    '</section></div>'
)
E2_ASIDE = (
    section('This event', 'Draft', ''.join(setting(a, b, '') for a, b in [('Nike Pop-up — Chiang Mai', 'Sat 28 Nov 2026 · Nimman'), ('Saved', 'Automatically, every change')])) +
    section('After publishing', '', note('Guests can register from the short link and get their Move Pass straight away. Booths start working on the day, at the start time.'))
)
E2_STATE = {'step': 3, 'on': {'s03': True, 's04': True, 's05': True, 's06': False, 's07': False, 's08': True}}
E2_JS = (f"    const S = st.step, ON = 'height: 40px; padding: 0 10px; display: flex; align-items: center; gap: 8px; border: 0; text-align: left; font-size: 14px; font-weight: 700; cursor: pointer; background: #0B0B0C; color: #FFFFFF';\n"
         f"    const OFF = 'height: 40px; padding: 0 10px; display: flex; align-items: center; gap: 8px; border: 0; text-align: left; font-size: 14px; font-weight: 600; cursor: pointer; background: transparent; color: #0B0B0C';\n"
         "    const wiz = { next: () => this.setState({ step: Math.min(6, S + 1) }), back: () => this.setState({ step: Math.max(1, S - 1) }) };\n"
         "    for (let i = 1; i <= 6; i++) { wiz['w' + i] = S === i; wiz['ws' + i] = S === i ? ON : OFF; wiz['go' + i] = ((n) => () => this.setState({ step: n }))(i); }\n")

# =================================================================== E3 Event overview (workspace home)
CHECK = [('ok', 'Landing & LED portal', 'J2-AttractSetup'), ('ok', 'Registration form & runner groups', 'R1-FormBuilder'), ('ok', 'Move Pass SMS', 'R2-RegistrationSettings'),
         ('ok', 'Stage setups 03–08', 'J1-Journey'), ('ok', 'Three consents', 'S2-ConsentPrivacy'), ('ok', 'Team & shift codes', 'S1-TeamRoles'),
         ('warn', 'LINE OA not connected — follow switch hidden', 'S3-Integrations'), ('warn', 'AI provider not chosen — sample output', 'J5-AISetup')]
FEED = [('14:52', 'Ton played Tap challenge · 6,980', '07 Game'), ('14:51', '4 Live Gallery photos waiting for review', '06 Live Gallery'),
        ('14:47', 'Jane got a Move Pass by email', '02 Register'), ('14:44', 'AI queue is 3 · about 4 min', '05 AI'),
        ('14:40', 'Art withdrew display consent · photo removed from the list', '06 Live Gallery'), ('14:38', 'Best tapped “Nike Pegasus 41”', '08 Profile'),
        ('14:36', 'Pond opened their profile · finished all 8 stages', '08 Profile')]
E3_MAIN = (
    title_block('Overview', 'Nike Move Bangkok · Live · Sat 24 Oct 2026 · 11:00–21:00 · Siam Square', btn('Open dashboard', 'secondary', href='D1-EventDashboard.dc.html') + btn('Journey', 'primary', href='J1-Journey.dc.html')) +
    kpis([('Registered', '2,418', 'of 3,000'), ('Finished all stages', '486', '20%'), ('Booths', '5 / 5', '1 busy'), ('Live Gallery', '4', 'waiting for review'), ('Coupons redeemed', '918', 'today')]) +
    section('Stages today', 'Click a stage to open its setup', ''.join(
        f'<a href="{f}.dc.html" style="display: grid; grid-template-columns: 34px 140px minmax(0, 1fr) 70px; gap: 12px; align-items: center; padding: 7px 0; border-top: 1px solid {LINE}; text-decoration: none; color: {INK}">'
        f'<span style="width: 30px; height: 30px; background: {INK}; color: {VOLT}; display: flex; align-items: center; justify-content: center; {MONO}; font-size: 12px; font-weight: 700">{c}</span>'
        f'<b style="font-size: 14px">{s}</b><span style="height: 10px; background: {G3}; display: flex"><span style="width: {round(min(n, REG) / REG * 100)}%; background: {INK if c != "01" else MUTED2}"></span></span>'
        f'<span style="{MONO}; font-size: 13px; text-align: right">{n:,}</span></a>'
        for (c, s, n), f in zip(FUNNEL, ['J2-AttractSetup', 'R1-FormBuilder', 'J3-PlaySetup', 'J4-CaptureSetup', 'J5-AISetup', 'B6-LiveGallery', 'J6-GameSetup', 'J7-ProfileSetup']))) +
    section('Activity', 'Latest first', ''.join(setting(f'<span style="{MONO}; font-size: 12px; color: {MUTED}; margin-right: 8px">{t}</span>{d}', '', chip(s, 'muted')) for t, d, s in FEED))
)
E3_ASIDE = (
    section('Setup checklist', '6 of 8 ready', ''.join(
        f'<a href="{f}.dc.html" style="display: flex; gap: 10px; align-items: center; padding: 9px 0; border-top: 1px solid {LINE}; text-decoration: none; color: {INK}; font-size: 13px">'
        f'<span style="width: 22px; height: 22px; background: {VTINT if k == "ok" else "#FFF1D6"}; color: {VTEXT if k == "ok" else "#9A5B00"}; display: flex; align-items: center; justify-content: center; flex: none">{svg("check" if k == "ok" else "info", 13, 2.6)}</span>'
        f'<span style="flex: 1">{t}</span>{svg("chev", 14)}</a>' for k, t, f in CHECK)) +
    section('Booths', '', ''.join(setting(n, s, status(st)) for n, s, st in [('K1 LED portal', '01 Attract', 'Online'), ('B-06 Play Booth', '03 Play', 'Online'),
                                                                            ('B-04 Captures booth', '04 Capture', 'Online'), ('AI page (phones)', '05 AI · 3 in queue', 'Busy'), ('K4 Game Booth', '07 Game', 'Online')]))
)

# =================================================================== E4 Event settings
E4_MAIN = (
    title_block('Event settings', 'Nike Move Bangkok') +
    section('Status', '', setting('Live', 'Registration and booths are open until 21:00', status('Live')) +
            '<div style="display: flex; gap: 8px">' + btn('End event now', 'secondary') + btn('See status rules (E5)', 'secondary', href='E5-EventStatusStates.dc.html') + '</div>', 1) +
    section('Basics', '', '<div style="display: flex; gap: 10px">' + field('Event name', 'Nike Move Bangkok') + field('Capacity', '3,000') + '</div>' +
            '<div style="display: flex; gap: 10px">' + field('Date', 'Sat 24 Oct 2026') + field('Open', '11:00 – 21:00 (ICT)') + field('Venue', 'ลานกิจกรรมสยามสแควร์') + '</div>', 2) +
    section('Language, brand, links', '', setting('Language', 'Thai and English · guests switch in the header', chip('TH · EN', 'ink')) +
            setting('Look', 'Nike black / white / Volt on key moments', btn('Event look & link (E6)', 'secondary', href='E6-EventLook.dc.html')) +
            setting('Direct link', 'Public · listed on the CAPTURES ID events hub', f'<span style="{MONO}; font-size: 13px">captures.id/e/nike-move-bkk</span>'), 3) +
    section('Guest media', '', toggle_row('dl', 'Guests can download their photos and videos', 'From the Captures booth tab; originals kept until 24 Jan 2027') +
            toggle_row('wm', 'Small event mark on downloads', 'Bottom corner, Nike Move Bangkok') +
            note('Social sharing was removed from the journey; guests share by saving their own files.'), 4) +
    section('Data & consent', '', setting('Consents', 'Share with Nike v3.0 · marketing v2.1 · Live Gallery v1.0 (CAPTURES ID privacy is platform-wide)', btn('Consent & privacy', 'secondary', href='S2-ConsentPrivacy.dc.html')) +
            setting('Delete event data on', 'Photos, profiles, stage activity', chip('24 Jan 2027', 'ink')), 5) +
    section('Danger zone', 'Event Admin only · logged', '<div style="display: flex; gap: 8px">' + btn('Archive event', 'secondary') +
            '<button type="button" style="height: 36px; padding: 0 12px; background: #FFFFFF; color: #C2102A; border: 1px solid #C2102A; font-weight: 600; font-size: 13px">Delete all event data…</button></div>', 6)
)
E4_ASIDE = section('Change log', 'This event', ''.join(setting(t, d, chip(w, 'muted')) for t, d, w in [
    ('14:20', 'AI page: time-out 8 s → 10 s', 'Krit C.'), ('13:05', 'Live Gallery: export settings', 'Fah J.'), ('12:40', 'Coupon “Nike Run Club tee” stock 100 → 120', 'Ploy A.'),
    ('11:00', 'Status → Live', 'System'), ('Thu 22 Oct', 'Journey: 8 stages, order saved', 'Ploy A.')]))
E4_STATE = {'on': {'dl': True, 'wm': True}}

# =================================================================== E6 Event look & link (24 Oct 2026) — each event has its own look and direct link
E6_MAIN = (
    title_block('Event look & link', 'How this event looks to guests and where they find it. CAPTURES ID pages (events hub, sign-in, My CAPTURES ID) keep the CAPTURES look; '
                'the event’s own pages use the look set here. Static content is edited as blocks in J2.') +
    section('Direct link & who can join', '',
            '<div style="display: flex; gap: 10px; align-items: flex-end">' + field('Direct link', 'captures.id/e/nike-move-bkk', True) +
            btn('Copy link', 'secondary') + btn('Download QR', 'secondary', icon='up') + '</div>' +
            setting('Short link', 'Points to the same page — for posters and LED', f'<span style="{MONO}; font-size: 13px">nike.mv/bkk</span>') +
            toggle_row('public', 'List this event on the CAPTURES ID events hub', 'Off = private: only people with the link or QR can find and join it') +
            toggle_row('invite', 'Ask for an invite code', 'For VIP or staff-only events · off for Nike Move Bangkok') +
            note('Every event gets a link of its own the moment it is created; changing the slug keeps the old link working.'), 1) +
    section('Brand', 'Swap these to white-label another event. Platform pages are not affected.',
            '<div style="display: flex; gap: 16px; align-items: flex-end">'
            f'<div style="display: flex; flex-direction: column; gap: 4px"><span style="font-size: 12px; color: {MUTED}">Logo</span><span style="height: 38px; padding: 0 12px; border: 1px dashed {BORDER}; display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 600">{svg("up", 14)}nike-swoosh.svg</span></div>'
            f'<div style="display: flex; flex-direction: column; gap: 4px"><span style="font-size: 12px; color: {MUTED}">Colours</span><div style="display: flex; gap: 6px">'
            + ''.join(f'<span title="{n}" style="width: 38px; height: 38px; background: {c}; border: 1px solid {BORDER}"></span>' for n, c in [('Black', '#111111'), ('White', '#FFFFFF'), ('Volt', '#CEFF00')]) +
            '</div></div>' + select('Headline font', 'Figtree (stand-in for the brand font)') + '</div>' +
            '<div style="display: flex; gap: 10px">' + field('Name on the events hub', 'Nike Move Bangkok') + field('One line under it (TH)', 'บัตรเดียว เล่นได้ทุกบูธ') + '</div>' +
            f'<div style="display: flex; gap: 10px; align-items: center"><span style="width: 120px; height: 68px; background: #111111; display: flex; align-items: center; justify-content: center; color: #CEFF00; font-size: 11px; font-weight: 700">hero-bkk.jpg</span>'
            + btn('Replace hero image', 'secondary', icon='up') + f'<span style="font-size: 12px; color: {MUTED}">1600 × 900 · used on the hub card and the landing hero</span></div>', 2) +
    section('Where the look is used', 'Key moments only; everything else stays CAPTURES soft UI.',
            toggle_row('l_hub', 'Event card on the events hub (H1)') + toggle_row('l_hero', 'Landing hero (P1)') + toggle_row('l_pass', 'Move Pass card (P3)') +
            toggle_row('l_type', 'Move Type result (03 Play)') + toggle_row('l_booth', 'Booth screens (K1, K4)'), 3) +
    section('Language', '', setting('Guest pages', 'Thai and English · guests switch language in the header (TH | EN)', chip('TH · EN', 'ink')), 4)
)
E6_ASIDE = (
    phone('<span style="font-size: 11px; color: #5A5654">CAPTURES ID · events hub (H1)</span>'
          '<div style="display: ' + H('vis.l_hub') + '; flex-direction: column; border-radius: 16px; overflow: hidden; background: #FFFFFF">'
          '<div style="background: #111111; color: #FFFFFF; padding: 10px 12px; display: flex; flex-direction: column; gap: 8px">'
          '<span style="display: flex; justify-content: space-between; align-items: center"><span style="font-size: 10px; font-weight: 700">NIKE</span>'
          '<span style="font-size: 9px; background: #CEFF00; color: #111111; padding: 2px 6px; border-radius: 999px">กำลังจัด · วันนี้</span></span>'
          '<b style="font-size: 15px; font-weight: 600">Nike Move Bangkok</b></div>'
          '<span style="padding: 8px 12px; font-size: 10px; color: #5A5654">ส. 24 ต.ค. 2569 · สยามสแควร์</span></div>'
          '<span style="font-size: 11px; color: #5A5654; padding-top: 6px">Landing (P1) · captures.id/e/nike-move-bkk</span>'
          '<div style="display: ' + H('vis.l_hero') + '; background: #111111; color: #FFFFFF; border-radius: 16px; padding: 12px; flex-direction: column; gap: 4px">'
          '<span style="font-size: 20px; font-weight: 600">Unlock your <span style="background: #CEFF00; color: #111111; padding: 0 4px">move</span></span>'
          '<span style="font-size: 10px; color: #D4D4D4">บัตรเดียว เล่นได้ทุกบูธ</span></div>', 'Guest preview') +
    stats('Where guests came from', [('Direct link / QR', '1,475 · 61%', 61), ('Booth QR at the venue', '726 · 30%', 30), ('CAPTURES ID events hub', '217 · 9%', 9)])
)
E6_STATE = {'on': {'public': True, 'invite': False, 'l_hub': True, 'l_hero': True, 'l_pass': True, 'l_type': True, 'l_booth': True}}

# =================================================================== E5 Event status states
STATUS_ROWS = [('Draft', 'muted', 'Setup 3 of 6 · Nike Pop-up — Chiang Mai', 'Nothing is public. Finish setup, then publish.', 'Publish'),
               ('Published', 'blue', 'Registration open · Nike Run Club Night — Lumpini · 412 passes', 'Guests can register and get a Move Pass; booths wait for the start time (P9 “not started yet”).', 'Go live early'),
               ('Live', 'volt', '2,418 registered · 486 finished all stages · 5 booths online', 'Everything works. Stages and booths can still change — every change is logged.', 'End event'),
               ('Completed', 'muted', '86 registered · Nike Move — test run', 'Booths stop; guests keep their photos and profile page until the delete date.', 'Export · Archive')]
E5 = (doc_head('E5 · event status', 'Draft → Published → Live → Completed.',
               'What the event header shows in each status, and what guests and staff can do. Points and coupons (if on) work while the event is Live; coupons can be redeemed until their end date.') +
      ''.join(f'<div style="background: #FFFFFF; border: 1px solid {LINE}; display: grid; grid-template-columns: 150px minmax(0, 1.4fr) minmax(0, 1.6fr) 150px; gap: 18px; align-items: center; padding: 18px 20px">'
              f'{chip(s, k)}<b style="font-size: 15px">{h}</b><span style="font-size: 13px; color: {MUTED}; line-height: 18px">{d}</span>{btn(a, "primary" if s != "Completed" else "secondary")}</div>'
              for s, k, h, d, a in STATUS_ROWS) +
      '<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px">' +
      box('Archived', lines(['After Completed. Read-only; reports and exports still work.', 'Data is deleted on the event’s delete date (S2).'])) +
      box('Never blocking', lines(['A missing LINE OA or AI provider never blocks publishing — the stage shows sample output or hides the switch.'])) +
      box('Who can change status', lines(['Event Admin and Organizer (S1). Ending or deleting is logged.'])) + '</div>')

# =================================================================== B6 Live Gallery: switch the hand-written screen to the Nike sample
B6_SWAPS = [('Kinetic Night Run — Bangkok', 'Nike Move Bangkok'), ('Sat 17 Oct 2026', 'Sat 24 Oct 2026 · Siam Square'),
            ('B-01 Volt Wall', 'B-04 Captures booth'), ('B-02 Finish Arch · AI', 'AI page (phone)'), ('B-04 Studio Kiosk', 'B-04 Captures booth'),
            ('Volt frame', 'Half 21K'), ('Neon Finish', 'City Runner'), ('Last export 18:30', 'Last export 14:30'), ('81 photos · Fah J.', '479 photos · Fah J.'),
            ('18:42', '14:42'), ('18:41', '14:41'), ('18:39', '14:39'), ('18:37', '14:37'), ('18:31', '14:31'), ('18:28', '14:28'), ('18:20', '14:20'),
            ('18:15', '14:15'), ('18:40', '14:40'), ('const total = 80 + n.approved;', 'const total = 478 + n.approved;')]

def swap_b6():
    p = os.path.join(ROOT, 'B6-LiveGallery.dc.html')
    s = open(p, encoding='utf-8').read()
    for a, b in B6_SWAPS:
        s = s.replace(a, b)
    open(p, 'w', encoding='utf-8').write(s)

def build_events():
    write('E1-EventsOverview', 'Events', '', crumb('Events'), E1_MAIN, E1_ASIDE, h=760, nav='org-events')
    write('E2-CreateEventWizard', 'Create event', 'Overview', crumb(('Events', 'E1-EventsOverview'), 'Create event'), E2_MAIN, E2_ASIDE, h=920, state=E2_STATE, js=E2_JS,
          ret='...wiz', nav='org-events')
    write('E3-EventOverview', 'Event workspace — overview', 'Overview', crumb('Overview'), E3_MAIN, E3_ASIDE, h=1380)
    write('E4-EventSettings', 'Event settings', 'Event settings', crumb('Event settings'), E4_MAIN, E4_ASIDE, h=1500, state=E4_STATE)
    write('E6-EventLook', 'Event look & link', 'Event settings', crumb(('Event settings', 'E4-EventSettings'), 'Look & link'), E6_MAIN, E6_ASIDE, h=1500, state=E6_STATE)
    doc('E5-EventStatusStates', 'Event status — states', E5, h=900)
    swap_b6()

def build():
    build_results()
    build_booths()
    build_events()

if __name__ == '__main__':
    build()
    print('admin2 ok')
