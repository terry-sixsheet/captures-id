"""Admin side for the 8-stage customer journey (22 Oct 2026). Generates:
J1 Journey (stage builder) · J2 Attract · J3 Play · J4 Capture · J5 AI · J6 Game · J7 Profile setups · Main (cover) · IA-ConnectedFlow.
Look: CAPTURES soft UI since 25 Oct 2026 (kit below + admin_soft.soft() on every written page).
Sample: Nike Move Bangkok, Sat 24 Oct 2026, Siam Square. No rewards or prize draws; points + coupons per event (W1–W3)."""
import json, os
from lib import ROOT, QR_PATH
from admin_soft import soft
# Measured board heights (admin_heights.json, refreshed after the soft UI move) win over the numbers in the code.
ADMIN_H = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'admin_heights.json'))) if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'admin_heights.json')) else {}

INK, BG, LINE, BORDER, MUTED, MUTED2, VOLT = '#0B0B0C', '#F4F4F1', '#E3E3E0', '#C9C9C4', '#5C5C66', '#A4A4AC', '#CCFF00'
VTINT, VTEXT, G3 = '#EDFFAD', '#3B5200', '#ECECE8'
MONO = "font-family: 'JetBrains Mono', monospace"
CAPS = 'font-size: 11px; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase'
H = lambda k: '{{' + k + '}}'           # a hole for renderVals

# ------------------------------------------------------------------ icons
ICON = {
    'cal': '<rect x="3" y="5" width="18" height="14"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    'booth': '<rect x="4" y="3" width="16" height="12"/><path d="M12 15v6M8 21h8"/>',
    'lock': '<rect x="5" y="11" width="14" height="10"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    'gear': '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
    'ext': '<path d="M14 4h6v6M20 4l-9 9"/><path d="M19 14v6H4V5h6"/>',
    'grip': '<path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01"/>',
    'arrow': '<path d="M5 12h14M13 6l6 6-6 6"/>', 'chev': '<path d="M9 6l6 6-6 6"/>',
    'check': '<path d="M5 12l5 5L20 7"/>', 'plus': '<path d="M12 5v14M5 12h14"/>', 'x': '<path d="M6 6l12 12M18 6L6 18"/>',
    'pencil': '<path d="M4 20h4L19 9l-4-4L4 16z"/>', 'up': '<path d="M12 20V9M7 14l5-5 5 5M4 4h16"/>',
    'info': '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
    'qr': '<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4"/><path d="M7 12h10"/>',
    'users': '<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.5"/><path d="M15.5 14.2A5 5 0 0 1 21 19"/>',
    'eye': '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    'game': '<rect x="3" y="8" width="18" height="10" rx="3"/><path d="M8 11v4M6 13h4M15 12h.01M17 14h.01"/>',
    'camera': '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    'ai': '<path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>', 'screen': '<rect x="3" y="4" width="18" height="12"/><path d="M12 16v4M8 20h8"/>',
    'flag': '<path d="M5 21V4h11l-2 4 2 4H5"/>', 'quiz': '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 1-1 1.7"/><path d="M12 17h.01"/>',
    'pass': '<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4"/><path d="M4 12h16"/>', 'bag': '<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    'chat': '<path d="M4 5h16v11H9l-5 4z"/>', 'video': '<rect x="3" y="6" width="13" height="12"/><path d="M16 10l5-3v10l-5-3z"/>',
    'bolt': '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', 'clock': '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    'print': '<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8"/><path d="M7 14h10v7H7z"/>',
    'data': '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
}
def svg(name, size=16, sw=2):
    return (f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="{sw}" stroke-linecap="round" '
            f'stroke-linejoin="round" aria-hidden="true" style="flex: none">{ICON[name]}</svg>')

# ------------------------------------------------------------------ chrome
HELMET = ('<helmet>\n<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400..900&family=JetBrains+Mono:wght@400..700'
          '&family=IBM+Plex+Sans+Thai:wght@400;500;600&display=swap" rel="stylesheet">\n<style>\n'
          "body{margin:0;background:#F4F4F1;color:#0B0B0C;font-family:'Archivo','IBM Plex Sans Thai',ui-sans-serif,system-ui,sans-serif;-webkit-font-smoothing:antialiased}\n"
          'a{color:#0B0B0C}a:hover{color:#4D6600}\n:focus-visible{outline:2px solid #0B0B0C;outline-offset:2px}\nbutton,input,select,textarea{font:inherit;color:inherit}\n'
          '</style>\n</helmet>')

def rail(current='Events'):
    item = lambda href, label, icon, cur=False: (
        f'<a href="{href}" aria-label="{label}"{" aria-current=\"page\"" if cur else ""} style="width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; '
        f'{"background: #F2F8D9; color: #231F20" if cur else "color: #5A5654"}; border-radius: 14px">{svg(icon, 20)}</a>')
    return ('<nav aria-label="Organization" style="width: 64px; flex: none; background: #FFFFFF; border-right: 1px solid #E4E1DA; display: flex; flex-direction: column; align-items: center; padding: 12px 0; gap: 4px; align-self: stretch">'
            '<a href="E1-EventsOverview.dc.html" aria-label="{{productName}} home" style="width: 40px; height: 40px; background: #231F20; border-radius: 12px; display: flex; align-items: center; justify-content: center; '
            'font-weight: 600; font-size: 20px; color: #DEFF4C; text-decoration: none; margin-bottom: 12px">C</a>'
            + item('E1-EventsOverview.dc.html', 'Event hub', 'cal', current in ('Events', 'Event hub'))
            + item('A1-Members.dc.html', 'Users', 'users', current in ('Members', 'Users')) +
            '<a href="#account" aria-label="Account: Krit C." style="margin-top: auto; width: 36px; height: 36px; border-radius: 50%; background: #231F20; color: #FFFFFF; display: flex; align-items: center; justify-content: center; font-weight: 600; font-size: 13px; text-decoration: none">KC</a></nav>')

# The event sidebar by function (Krit, 11 Nov 2026 — as in the app): set up, event day, results; phase 2 waits under "Coming soon".
NAV = [(None, [('Overview', 'E3-EventOverview')]),
       ('Set up', [('Event settings & theme', 'E4-EventSettings'), ('Landing page', 'J2-AttractSetup'), ('Registration', 'R1-FormBuilder'), ('Capture setup', 'J4-CaptureSetup'), ('Points & coupons', 'W1-PointRules')]),
       ('Event day', [('Booth sessions', 'B5-CaptureSessions'), ('Coupon check', 'W3-Redemptions')]),
       ('Results', [('Profiles', 'R3-Participants'), ('Reports', 'D1-EventDashboard'), ('Media gallery', 'D2-MediaGallery'), ('Export', 'D3-ExportCenter')])]
SOON = ['Play (offline)', 'Online game', 'Live Gallery', 'Play Booth staff']
# which item a board lights up (boards that are not listed light up nothing)
NAV_OF = {'E3-EventOverview': 'Overview', 'E2-CreateEventWizard': '', 'E4-EventSettings': 'Event settings & theme', 'J2-AttractSetup': 'Landing page', 'R1-FormBuilder': 'Registration',
          'J4-CaptureSetup': 'Capture setup', 'W1-PointRules': 'Points & coupons', 'W2-Coupons': 'Points & coupons', 'W3-Redemptions': 'Coupon check', 'B5-CaptureSessions': 'Booth sessions',
          'R3-Participants': 'Profiles', 'R4-Participant360': 'Profiles', 'D1-EventDashboard': 'Reports', 'D2-MediaGallery': 'Media gallery', 'D3-ExportCenter': 'Export'}

def sidebar(stem=''):
    current = NAV_OF.get(stem, '')
    head = lambda g: f'<span style="font-size: 11px; font-weight: 600; color: #77726F; padding: 8px 12px 2px; text-transform: uppercase; letter-spacing: 0.06em">{g}</span>'
    rows = ''
    for group, items in NAV:
        rows += head(group) if group else ''
        for label, st_ in items:
            cur = label == current
            st = 'background: #0B0B0C; color: #FFFFFF; font-weight: 700' if cur else 'color: #0B0B0C'
            rows += (f'<a href="{st_}.dc.html"{" aria-current=\"page\"" if cur else ""} style="display: flex; align-items: center; height: 34px; padding: 0 12px; '
                     f'text-decoration: none; {st}; border-radius: 2px">{label.replace("&", "&amp;")}</a>')
    rows += head('Coming soon') + ''.join(f'<span aria-disabled="true" style="display: flex; align-items: center; height: 30px; padding: 0 12px; color: #9A9591">{l}</span>' for l in SOON)
    return ('<nav aria-label="Event workspace" style="width: 240px; flex: 0 0 240px; background: #FFFFFF; border-right: 1px solid #E3E3E0; display: flex; flex-direction: column; align-self: stretch">'
            '<div style="padding: 20px 16px 16px; border-bottom: 1px solid #E3E3E0; display: flex; flex-direction: column; gap: 8px">'
            '<a href="E1-EventsOverview.dc.html" style="font-size: 12px; color: #5C5C66; text-decoration: none">← Event hub</a>'
            '<div style="font-weight: 800; font-size: 15px; line-height: 20px">Nike Move Bangkok</div>'
            f'<div style="display: flex; align-items: center; gap: 8px"><span style="display: inline-flex; align-items: center; gap: 6px; height: 22px; padding: 0 8px; background: #CCFF00; {CAPS}">'
            '<span style="width: 6px; height: 6px; background: #0B0B0C; border-radius: 50%"></span>Live</span><span style="font-size: 12px; color: #5C5C66">Sat 24 Oct 2026 · Siam Square</span></div>'
            f'<a href="P1-Landing.dc.html" style="margin-top: 6px; height: 36px; border: 1px solid #0B0B0C; border-radius: 2px; display: inline-flex; align-items: center; justify-content: center; gap: 8px; font-size: 13px; font-weight: 600; text-decoration: none; color: #0B0B0C">Open guest view{svg("ext", 14)}</a></div>'
            f'<div style="padding: 8px; display: flex; flex-direction: column; gap: 2px; font-size: 14px">{rows}</div></nav>')

# Stage tabs on every setup screen: (code, label, file)
STAGE_TABS = [('01', 'Attract', 'J2-AttractSetup'), ('02', 'Register', 'R1-FormBuilder'), ('03', 'Play', 'J3-PlaySetup'), ('04', 'Capture', 'J4-CaptureSetup'),
              ('05', 'AI', 'J5-AISetup'), ('06', 'Live Gallery', 'B6-LiveGallery'), ('07', 'Game', 'J6-GameSetup'), ('08', 'Profile', 'J7-ProfileSetup')]

SETTINGS_NAV = [('Team & roles', 'S1-TeamRoles', '5'), ('Consent & privacy', 'S2-ConsentPrivacy', ''), ('Integrations & API', 'S3-Integrations', ''),
                ('Audit log', '#audit', ''), ('Organization & brand', '#org', '')]

def settings_sidebar(current):
    rows = ''
    for label, stem, count in SETTINGS_NAV:
        cur = label == current
        href = stem if stem.startswith('#') else stem + '.dc.html'
        st = 'background: #0B0B0C; color: #FFFFFF; font-weight: 700' if cur else 'color: #0B0B0C'
        c = f'<span style="{MONO}; font-size: 12px; color: {"#A4A4AC" if cur else MUTED}">{count}</span>' if count else ''
        rows += (f'<a href="{href}"{" aria-current=\"page\"" if cur else ""} style="display: flex; align-items: center; justify-content: space-between; height: 40px; padding: 0 12px; '
                 f'text-decoration: none; {st}; border-radius: 2px">{label.replace("&", "&amp;")}{c}</a>')
    rows += (f'<span style="display: flex; align-items: center; justify-content: space-between; height: 40px; padding: 0 12px; color: {MUTED2}">Billing'
             f'<span style="{CAPS}; font-size: 10px">Later</span></span>')
    return ('<nav aria-label="Settings sections" style="width: 240px; flex: 0 0 240px; background: #FFFFFF; border-right: 1px solid #E3E3E0; display: flex; flex-direction: column; align-self: stretch">'
            f'<div style="padding: 20px 16px 16px; border-bottom: 1px solid #E3E3E0; display: flex; flex-direction: column; gap: 4px">{caps("Settings")}'
            '<div style="font-weight: 800; font-size: 15px; line-height: 20px">Nike Thailand</div><span style="font-size: 12px; color: #5C5C66">Organization · 1 live event · 7 booths</span></div>'
            f'<div style="padding: 8px; display: flex; flex-direction: column; gap: 2px; font-size: 14px">{rows}</div></nav>')

REG_TABS = [('Form & runner groups', 'R1-FormBuilder'), ('Move Pass & messages', 'R2-RegistrationSettings'), ('Participants', 'R3-Participants'), ('Registration report', 'D1-EventDashboard')]

def header(crumb, right='', tabs=None, subtabs=None, base=True):
    t = ''
    if subtabs is not None:
        items, cur = subtabs
        t = ('<div role="tablist" aria-label="Sections" style="display: flex; gap: 24px; padding: 0 32px; font-size: 14px; font-weight: 600">'
             + ''.join(f'<a href="{s}.dc.html" role="tab" aria-selected="{"true" if s == cur else "false"}" style="padding: 10px 0 12px; border-bottom: 2px solid {INK if s == cur else "transparent"}; '
                       f'margin-bottom: -1px; text-decoration: none; color: {INK if s == cur else MUTED}; white-space: nowrap">{l.replace("&", "&amp;")}</a>' for l, s in items) + '</div>')
    if tabs is not None and False:   # the stage tabs were removed on 2 Nov 2026 — the sidebar does that job
        t = ('<div role="tablist" aria-label="Stages" style="display: flex; gap: 22px; padding: 0 32px; font-size: 14px; font-weight: 600; overflow: hidden">'
             f'<a href="J1-Journey.dc.html" role="tab" aria-selected="false" style="padding: 10px 0 12px; border-bottom: 2px solid transparent; margin-bottom: -1px; text-decoration: none; color: {MUTED}; white-space: nowrap">All stages</a>'
             + ''.join(f'<a href="{f}.dc.html" role="tab" aria-selected="{"true" if c == tabs else "false"}" style="padding: 10px 0 12px; border-bottom: 2px solid {INK if c == tabs else "transparent"}; '
                       f'margin-bottom: -1px; text-decoration: none; color: {INK if c == tabs else MUTED}; white-space: nowrap"><span style="{MONO}; font-size: 12px; margin-right: 4px">{c}</span>{l}</a>'
                       for c, l, f in STAGE_TABS) + '</div>')
    return (f'<header style="background: #FFFFFF; border-bottom: 1px solid {LINE}; display: flex; flex-direction: column">'
            f'<div style="min-height: 56px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; padding: 8px 32px; gap: 12px">'
            f'<nav aria-label="Breadcrumb" style="display: flex; align-items: center; gap: 8px; font-size: 13px; color: {MUTED}">'
            + (f'<a href="E1-EventsOverview.dc.html" style="color: {MUTED}; text-decoration: none">Event hub</a><span>/</span>'
               f'<a href="E3-EventOverview.dc.html" style="color: {MUTED}; text-decoration: none">Nike Move Bangkok</a><span>/</span>' if base else '') + f'{crumb}</nav>'
            f'<div style="display: flex; align-items: center; gap: 8px; font-size: 13px">{right}</div></div>{t}</header>')

def crumb(*parts):
    out = []
    for i, p in enumerate(parts):
        if isinstance(p, tuple):
            out.append(f'<a href="{p[1]}.dc.html" style="color: {MUTED}; text-decoration: none">{p[0]}</a>')
        else:
            out.append(f'<span style="color: {INK}; font-weight: 600">{p}</span>')
    return '<span>/</span>'.join(out)

# ------------------------------------------------------------------ atoms
def btn(label, kind='secondary', href=None, handler=None, icon=None, extra=''):
    st = {'primary': f'background: {INK}; color: #FFFFFF; border: 1px solid {INK}', 'volt': f'background: {INK}; color: #FFFFFF; border: 1px solid {INK}',
          'secondary': f'background: #FFFFFF; color: {INK}; border: 1px solid {BORDER}'}[kind]
    base = (f'height: 40px; padding: 0 16px; {st}; border-radius: 999px; font-weight: 500; font-size: 14px; display: inline-flex; align-items: center; '
            f'justify-content: center; gap: 6px; box-sizing: border-box; white-space: nowrap; text-decoration: none{extra}')
    inner = (svg(icon, 14) if icon else '') + label
    if href:
        return f'<a href="{href}" style="{base}">{inner}</a>'
    on = f' onClick="{H(handler)}"' if handler else ''
    return f'<button type="button"{on} style="{base}; cursor: pointer">{inner}</button>'

def chip(text, kind='line'):
    """Pill tag (soft UI). State kinds (ok / warn / blue) are a coloured dot + the word in ink, never a coloured pill."""
    dots = {'ok': '#2F6B4F', 'warn': '#8A5A17', 'blue': '#5A5654'}
    st = {'line': f'background: #FFFFFF; border: 1px solid {LINE}; color: {INK}', 'muted': f'background: {BG}; color: {MUTED}',
          'volt': f'background: {VTINT}; color: {INK}', 'ink': f'background: {INK}; color: #FFFFFF'}.get(kind, f'background: #FFFFFF; border: 1px solid {LINE}; color: {INK}')
    d = (f'<span style="width: 7px; height: 7px; border-radius: 999px; background: {dots[kind]}; flex: none"></span>') if kind in dots else ''
    return (f'<span style="display: inline-flex; align-items: center; gap: 6px; height: 26px; padding: 0 10px; border-radius: 999px; {st}; font-size: 12px; font-weight: 500; '
            f'white-space: nowrap; box-sizing: border-box">{d}{text}</span>')

def caps(text, color=MUTED):
    return f'<span style="{CAPS}; color: {color}">{text}</span>'

def field(label, value, mono=False, hint='', wide=True):
    return (f'<label style="display: flex; flex-direction: column; gap: 4px; {"flex: 1; min-width: 0" if wide else ""}"><span style="font-size: 12px; color: {MUTED}">{label}</span>'
            f'<input type="text" value="{value}" style="height: 42px; padding: 0 12px; border: 1px solid {BORDER}; border-radius: 14px; background: {BG}; font-size: 13px; min-width: 0{"; " + MONO + "; font-size: 12px" if mono else ""}">'
            + (f'<span style="font-size: 12px; color: {MUTED}">{hint}</span>' if hint else '') + '</label>')

def select(label, value, hint=''):
    return (f'<label style="display: flex; flex-direction: column; gap: 4px; flex: 1; min-width: 0"><span style="font-size: 12px; color: {MUTED}">{label}</span>'
            f'<span style="height: 42px; padding: 0 12px; border: 1px solid {BORDER}; border-radius: 14px; background: {BG}; display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 13px; box-sizing: border-box">'
            f'<span style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis">{value}</span><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true" style="flex: none"><path d="M6 9l6 6 6-6"/></svg></span>'
            + (f'<span style="font-size: 12px; color: {MUTED}">{hint}</span>' if hint else '') + '</label>')

def toggle(key, label='', sub=''):
    """Interactive switch bound to state.on[key] (see JS_KIT)."""
    sw = (f'<button type="button" role="switch" aria-checked="{H("on." + key)}" aria-label="{label or key}" onClick="{H("tg." + key)}" style="{H("ts." + key)}">'
          f'<span style="{H("tk." + key)}"></span></button>')
    if not label:
        return sw
    return (f'<div style="display: flex; justify-content: space-between; align-items: center; gap: 12px"><span style="display: flex; flex-direction: column; gap: 2px; min-width: 0">'
            f'<span style="font-size: 14px; font-weight: 600">{label}</span>' + (f'<span style="font-size: 12px; color: {MUTED}">{sub}</span>' if sub else '') + f'</span>{sw}</div>')

def static_toggle(on=True):
    return (f'<span role="switch" aria-checked="{"true" if on else "false"}" style="width: 44px; height: 26px; border-radius: 999px; background: {INK if on else BORDER}; position: relative; flex: none; display: inline-block">'
            f'<span style="position: absolute; top: 3px; {"right" if on else "left"}: 3px; width: 20px; height: 20px; border-radius: 999px; background: {VOLT if on else "#FFFFFF"}"></span></span>')

def setting(label, sub, value_html):
    return (f'<div style="display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 10px 0; border-top: 1px solid {LINE}">'
            f'<span style="display: flex; flex-direction: column; gap: 2px; min-width: 0"><span style="font-size: 14px; font-weight: 600">{label}</span>'
            + (f'<span style="font-size: 12px; color: {MUTED}">{sub}</span>' if sub else '') + f'</span><span style="flex: none; display: flex; align-items: center; gap: 8px">{value_html}</span></div>')

def section(title, sub, inner, num=None, extra=''):
    n = f'<span style="width: 26px; height: 26px; border-radius: 999px; background: {INK}; color: #FFFFFF; display: inline-flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600; flex: none">{num}</span>' if num else ''
    return (f'<section style="background: #FFFFFF; border-radius: 24px; padding: 22px 24px; display: flex; flex-direction: column; gap: 12px{"; " + extra if extra else ""}">'
            f'<div style="display: flex; gap: 10px; align-items: flex-start">{n}<div style="display: flex; flex-direction: column; gap: 2px"><h2 style="margin: 0; font-size: 17px; font-weight: 800; letter-spacing: -0.01em">{title}</h2>'
            + (f'<span style="font-size: 13px; color: {MUTED}; line-height: 18px">{sub}</span>' if sub else '') + f'</div></div>{inner}</section>')

def note(text, icon='info'):
    return f'<div style="display: flex; gap: 8px; align-items: flex-start; font-size: 12px; line-height: 17px; color: {MUTED}">{svg(icon, 14)}<span>{text}</span></div>'

def title_block(title, sub, right=''):
    return (f'<div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 12px">'
            f'<div style="display: flex; flex-direction: column; gap: 6px; max-width: 720px"><h1 style="margin: 0; font-size: 28px; line-height: 32px; font-weight: 800; letter-spacing: -0.03em">{title}</h1>'
            f'<div style="font-size: 14px; color: {MUTED}; line-height: 20px">{sub}</div></div><div style="display: flex; gap: 8px">{right}</div></div>')

def qr(size):
    return f'<svg viewBox="0 0 33 33" width="{size}" height="{size}" shape-rendering="crispEdges" role="img" aria-label="QR (sample)" style="display: block; flex: none"><path fill="{INK}" d="{QR_PATH}"/></svg>'

# guest-side mini phone (soft UI colours, as the guest sees it)
SOFT = "font-family: 'DM Sans', 'IBM Plex Sans Thai', sans-serif; color: #231F20"
def phone(inner, label='Guest preview', h=None):
    hh = f'; height: {h}px' if h else ''
    return (f'<div style="display: flex; flex-direction: column; gap: 8px">{caps(label)}'
            f'<div style="width: 300px; align-self: center; background: #F5F4EF; border: 8px solid {INK}; border-radius: 28px; padding: 16px 14px; box-sizing: border-box; display: flex; flex-direction: column; gap: 10px; overflow: hidden; {SOFT}{hh}">{inner}</div></div>')

def soft_card(inner, extra=''):
    return f'<div style="background: #FFFFFF; border-radius: 16px; padding: 10px 12px; display: flex; flex-direction: column; gap: 6px{"; " + extra if extra else ""}">{inner}</div>'

# ------------------------------------------------------------------ JS kit: toggles from state.on
TON = 'width: 44px; height: 26px; background: #231F20; border: 0; border-radius: 999px; padding: 0; position: relative; cursor: pointer; flex: none'
TOFF = 'width: 44px; height: 26px; background: #E4E1DA; border: 0; border-radius: 999px; padding: 0; position: relative; cursor: pointer; flex: none'
KON = 'position: absolute; top: 3px; right: 3px; width: 20px; height: 20px; border-radius: 999px; background: #DEFF4C'
KOFF = 'position: absolute; top: 3px; left: 3px; width: 20px; height: 20px; border-radius: 999px; background: #FFFFFF'
JS_KIT = (
    f"    const TON = '{TON}', TOFF = '{TOFF}', KON = '{KON}', KOFF = '{KOFF}';\n"
    "    const st = this.state, onS = st.on || {};\n"
    "    const on = {}, tg = {}, ts = {}, tk = {}, vis = {}, dim = {}, is = {};\n"
    "    Object.keys(onS).forEach((k) => { const v = !!onS[k]; is[k] = v; on[k] = v ? 'true' : 'false'; ts[k] = v ? TON : TOFF; tk[k] = v ? KON : KOFF;\n"
    "      vis[k] = v ? 'flex' : 'none'; dim[k] = v ? '' : 'opacity: 0.45';\n"
    "      tg[k] = () => this.setState({ on: Object.assign({}, onS, { [k]: !v }) }); });\n"
    "    const nOn = Object.keys(onS).filter((k) => onS[k]).length;\n")

def write(stem, title, current, crumb_html, main, aside='', w=1440, h=1240, state=None, js='', ret='', tabs=None, right='', subtabs=None, nav='event'):
    # nav: 'event' (event sidebar) · 'settings' (settings sidebar) · 'org-events' / 'org-booths' (organization level: rail only)
    h = max(h, ADMIN_H.get(stem, 0))
    side = settings_sidebar(current) if nav == 'settings' else ('' if nav.startswith('org') else sidebar(stem))
    rail_cur = {'settings': 'Settings', 'org-booths': 'Booths', 'org-members': 'Members'}.get(nav, 'Events')
    page = ('<div style="min-height: 100vh; display: flex; flex-wrap: wrap; background: #F4F4F1">' + rail(rail_cur) + side +
            '<main style="flex: 999 1 560px; min-width: 0; display: flex; flex-direction: column">' + header(crumb_html, right, tabs, subtabs, nav == 'event') +
            '<div style="padding: 24px 32px 32px; display: flex; flex-wrap: wrap; gap: 24px; align-items: flex-start; max-width: 1280px; width: 100%; box-sizing: border-box">'
            f'<div style="flex: 1 1 560px; min-width: 0; display: flex; flex-direction: column; gap: 16px">{main}</div>'
            + (f'<aside style="flex: 0 1 360px; min-width: 320px; display: flex; flex-direction: column; gap: 16px">{aside}</aside>' if aside else '') +
            '</div></main></div>')
    props = {"productName": {"editor": "text", "default": "CAPTURES ID", "section": "Brand"}, "$preview": {"width": w, "height": h}}
    st = state or {}
    body = (JS_KIT + js) if st else js
    html = ('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<title>%s</title>\n<script src="./support.js"></script>\n</head>\n<body>\n<x-dc>\n%s\n%s\n</x-dc>\n'
            "<script type=\"text/x-dc\" data-dc-script data-props='%s'>\nclass Component extends DCLogic {\n"
            "  constructor(props) {\n    super(props);\n    this.state = %s;\n  }\n"
            "  renderVals() {\n%s    return { productName: this.props.productName ?? 'CAPTURES ID'%s };\n  }\n}\n</script>\n</body>\n</html>\n"
            % (title, HELMET, page, json.dumps(props, ensure_ascii=False), json.dumps(st, ensure_ascii=False), body,
               (', on, tg, ts, tk, vis, dim, is, nOn' if st else '') + ((', ' + ret) if ret else '')))
    open(os.path.join(ROOT, stem + '.dc.html'), 'w', encoding='utf-8').write(soft(html))
    return stem

# =================================================================== J1 Journey — stage builder
# code, stage, campaign name, what the guest does, done when, done today, setup file, setup label, can be turned off
STAGES = [
    ('01', 'Attract', 'Enter the Nike world', 'Static page: landing + LED portal (K1) · no logic', 'Landing opened', 6980, 'J2-AttractSetup', 'Static page', False),
    ('02', 'Register', 'Create your Move Pass', '6 steps · each question has a type · Move Pass by SMS', 'Move Pass issued', 2418, 'R1-FormBuilder', 'Form & question types', False),
    ('03', 'Play', 'Find your move', 'Pick a game from a fixed list → play offline at the booth → quiz → scan staff QR', 'Staff QR scanned', 1902, 'J3-PlaySetup', 'Game list & quiz', True),
    ('04', 'Capture', 'Capture your move', 'CAPTURES booth: show QR → booth scans → photos → in the Captures booth tab', 'First photo ready', 1650, 'J4-CaptureSetup', 'Booth & steps', True),
    ('05', 'Game', 'Move & play', '4 game types: speed, reaction, memory, fun · result after each game', 'One game played', 1388, 'J6-GameSetup', '4 game types', True),
    ('06', 'Profile', 'Your Nike profile', 'Registration details (read-only) + results per stage + points', 'Profile opened', 1104, 'R3-Participants', 'Profiles', False),
]
REG = 2418

def stage_row(code, stage, name, does, done_when, n, setup, setup_label, can_off):
    k = 's' + code
    pct = round(n / REG * 100) if code != '01' else 100
    tog = (toggle(k) if can_off else
           f'<span title="Always on" style="display: inline-flex; align-items: center; gap: 4px; font-size: 12px; color: {MUTED}">{svg("lock", 13)}Always</span>')
    dim_style = H('dim.' + k) if can_off else ''
    return (f'<div role="row" style="background: #FFFFFF; border: 1px solid {LINE}; padding: 10px 14px; display: grid; '
            f'grid-template-columns: {ROW_COLS}; gap: 12px; align-items: center">'
            f'<span style="color: {MUTED2}; cursor: grab" aria-label="Drag to reorder">{svg("grip", 16, 3)}</span>'
            f'<span style="width: 34px; height: 34px; background: {INK}; color: {VOLT}; display: flex; align-items: center; justify-content: center; {MONO}; font-size: 13px; font-weight: 700; {dim_style}">{code}</span>'
            f'<div style="min-width: 0; display: flex; flex-direction: column; gap: 2px; {dim_style}">'
            f'<span style="display: flex; align-items: center; gap: 6px"><b style="font-size: 15px">{name}</b><span style="color: {MUTED2}">{svg("pencil", 12)}</span></span>'
            f'<span style="font-size: 12px; color: {MUTED}; line-height: 16px"><b style="color: {INK}">{stage}</b> · {does}</span>'
            f'<span style="font-size: 12px; color: {MUTED}">Done when: <b style="color: {INK}">{done_when}</b></span></div>'
            f'<div style="display: flex; flex-direction: column; gap: 4px; {dim_style}"><span style="font-size: 12px; color: {MUTED}"><b style="{MONO}; font-size: 13px; color: {INK}">{n:,}</b> {"opens" if code == "01" else "done"}</span>'
            f'<span style="height: 6px; background: {G3}; display: flex"><span style="width: {pct}%; background: {INK if code != "01" else MUTED2}"></span></span></div>'
            + btn(setup_label, 'secondary', href=setup + '.dc.html', icon='gear', extra='; width: 100%') +
            f'<div style="display: flex; justify-content: flex-end">{tog}</div></div>')

ROW_COLS = '16px 34px minmax(0, 1fr) 112px 132px 56px'

def mini_map():
    rows = ''
    for code, stage, name, *_rest in STAGES:
        k = 's' + code
        can_off = _rest[-1]
        disp = H('vis.' + k) if can_off else 'flex'
        rows += (f'<div style="display: {disp}; align-items: center; gap: 10px; background: #FFFFFF; border-radius: 14px; padding: 8px 10px">'
                 f'<span style="width: 26px; height: 26px; border-radius: 999px; background: {"#231F20" if code in ("01", "02") else "#E7EDED"}; color: {"#FFFFFF" if code in ("01", "02") else "#231F20"}; '
                 f'display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 600; flex: none">{code}</span>'
                 f'<span style="display: flex; flex-direction: column; line-height: 1.25"><b style="font-size: 13px; font-weight: 600">{name}</b><span style="font-size: 11px; color: #5A5654">{stage}</span></span></div>')
    return phone('<div style="display: flex; justify-content: space-between; align-items: baseline"><b style="font-size: 18px; font-weight: 500">Your journey</b>'
                 f'<span style="font-size: 11px; color: #5A5654">{H("stagesOn")} stages</span></div>' + rows, 'Guest Quest map')

J1_MAIN = (
    title_block('Journey',
                'The stages guests walk through, in this order. One Move Pass joins them. Each stage has its own setup; '
                'turn a stage off and it disappears from the guest’s Quest map and Profile summary.',
                btn('Preview as guest', 'secondary', href='P4-Quests.dc.html', icon='eye') + btn('Save order', 'primary', icon='check')) +
    '<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1px; background: #E3E3E0; border: 1px solid #E3E3E0">'
    + ''.join(f'<div style="background: #FFFFFF; padding: 12px 14px; display: flex; flex-direction: column; gap: 2px">{caps(k)}<span style="font-size: 24px; font-weight: 800; letter-spacing: -0.03em">{v}</span>'
              f'<span style="font-size: 12px; color: {MUTED}">{s}</span></div>'
              for k, v, s in [('Stages on', H('stagesOn') + ' of 8', '01 Attract and 02 Register are always on'), ('Registered', '2,418', 'Move Passes issued'),
                              ('Finished all stages', '486', '20% of registered'), ('Live now', '14:52', 'Siam Square · 11:00–21:00')]) + '</div>'
    f'<div style="display: grid; grid-template-columns: {ROW_COLS}; gap: 12px; padding: 0 15px; {CAPS}; font-size: 10px; color: {MUTED}">'
    '<span></span><span></span><span>Name guests see · stage · done when</span><span>Today</span><span>Setup</span><span style="text-align: right">On</span></div>'
    '<div role="table" aria-label="Stages" style="display: flex; flex-direction: column; gap: 8px">' + ''.join(stage_row(*s) for s in STAGES) + '</div>'
    + note('Drag to change the order guests see. Guests can do 03–08 in any order on the day; the Quest map only suggests this one. '
           'Turning a stage off hides it for guests from now on — anything already collected stays in their profile and in reports. Changes during a live event are logged.')
)
J1_ASIDE = (
    mini_map() +
    section('Points, not prizes', '', note('A stage is simply done or not. If points are on for this event (W1), only Captures booth photos, Play and Game add points, which guests spend on coupons. Promotions live in the Profile page and only reach guests with marketing consent.', 'info')) +
    section('Booths on this journey', '',
            ''.join(setting(n, s, chip(c, k)) for n, s, c, k in [
                ('K1 LED portal', 'Entrance · 01 Attract', 'Online', 'ok'), ('B-06 Play Booth', 'Staff phone B7 · 03 Play', 'Online', 'ok'),
                ('B-04 Captures booth', 'Frames + print · 04 Capture', 'Online', 'ok'), ('AI page (phones)', '05 AI', 'Busy · 3 in queue', 'warn'),
                ('K4 Game Booth', 'B-05 · 07 Game', 'Online', 'ok')]) +
            btn('Assign booths', 'secondary', href='B2-BoothAssignment.dc.html', icon='booth'))
)
J1_JS = "    const stagesOn = nOn + 2;\n"
J1_STATE = {'on': {'s03': True, 's04': True, 's05': True, 's06': True, 's07': True, 's08': True}}

def build_j1():
    write('J1-Journey', 'Journey — stage builder', 'Journey', crumb('Journey'), J1_MAIN, J1_ASIDE, h=1300, state=J1_STATE, js=J1_JS, ret='stagesOn')

# =================================================================== Main — admin cover & sitemap
def link_chip(stem, code, label, dark=False):
    st = f'background: {INK}; color: #FFFFFF; border: 1px solid {INK}' if dark else f'background: #FFFFFF; color: {INK}; border: 1px solid {BORDER}'
    return (f'<a href="{stem}.dc.html" style="display: inline-flex; align-items: center; gap: 6px; height: 28px; padding: 0 9px; {st}; font-size: 12px; font-weight: 600; '
            f'text-decoration: none; white-space: nowrap"><span style="{MONO}; font-size: 11px; color: {VOLT if dark else "#4D6600"}; font-weight: 700">{code}</span>{label}</a>')

def doc(stem, title, inner, w=1440, h=1240):
    h = max(h, ADMIN_H.get(stem, 0))
    props = {"productName": {"editor": "text", "default": "CAPTURES ID", "section": "Brand"}, "$preview": {"width": w, "height": h}}
    html = ('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<title>%s</title>\n<script src="./support.js"></script>\n</head>\n<body>\n<x-dc>\n%s\n'
            '<div style="width: %dpx; min-height: %dpx; background: #F4F4F1; padding: 56px 64px; box-sizing: border-box; display: flex; flex-direction: column; gap: 36px">%s</div>\n</x-dc>\n'
            "<script type=\"text/x-dc\" data-dc-script data-props='%s'>\nclass Component extends DCLogic {\n  renderVals() {\n"
            "    return { productName: this.props.productName ?? 'CAPTURES ID' };\n  }\n}\n</script>\n</body>\n</html>\n"
            % (title, HELMET, w, h, inner, json.dumps(props, ensure_ascii=False)))
    open(os.path.join(ROOT, stem + '.dc.html'), 'w', encoding='utf-8').write(soft(html))

def doc_head(eyebrow, title, sub):
    return (f'<div style="display: flex; flex-direction: column; gap: 10px">{caps(eyebrow)}'
            f'<h1 style="margin: 0; font-size: 52px; line-height: 1; font-weight: 900; letter-spacing: -0.04em">{title}</h1>'
            f'<p style="margin: 0; font-size: 17px; line-height: 26px; color: {MUTED}; max-width: 1080px">{sub}</p></div>')

def h2(text, sub=''):
    return (f'<div style="display: flex; align-items: baseline; gap: 14px"><h2 style="margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.02em">{text}</h2>'
            + (f'<span style="font-size: 14px; color: {MUTED}">{sub}</span>' if sub else '') + '</div>')

def box(title, inner, dark=False, extra=''):
    st = f'background: {INK}; color: #FFFFFF; border: 1px solid {INK}' if dark else f'background: #FFFFFF; border: 1px solid {LINE}'
    return (f'<div style="{st}; padding: 18px; display: flex; flex-direction: column; gap: 10px{"; " + extra if extra else ""}">'
            f'<b style="font-size: 15px">{title}</b>{inner}</div>')

def lines(items, color=MUTED):
    return ''.join(f'<span style="font-size: 13px; line-height: 18px; color: {color}">{t}</span>' for t in items)

# (code, stage, guest screens, admin screens, done when)
# 6 stages since 2 Nov 2026; the MVP since 11 Nov 2026 is 01, 02, 04, 06 — Play and Game are phase 2 ("Coming soon" on the admin side).
JOURNEY_MAP = [
    ('01', 'Attract', [('P1-Landing', 'P1', 'Landing'), ('K1-Attract', 'K1', 'LED')], [('J2-AttractSetup', 'J2', 'Landing page')], 'Landing opened'),
    ('02', 'Register', [('P2-Register', 'P2', 'Register'), ('P3-Pass', 'P3', 'Move Pass')], [('R1-FormBuilder', 'R1', 'Registration'), ('E4-EventSettings', 'E4', 'Pass & consent')], 'Move Pass issued'),
    ('03', 'Play · phase 2', [('T5a-Quiz-Intro', 'T5', 'Play'), ('T5c-Quiz-Result', 'T5c', 'Scan')], [('J3-PlaySetup', 'J3', 'Games & quiz'), ('B7-PlayBoothStaff', 'B7', 'Staff phone')], 'Coming soon'),
    ('04', 'Capture', [('P6-Moments', 'P6', 'Captures booth')], [('J4-CaptureSetup', 'J4', 'Capture setup'), ('B5-CaptureSessions', 'B5', 'Booth sessions')], 'First photo ready'),
    ('05', 'Game · phase 2', [('T6a-Game-Intro', 'T6', 'Games'), ('K4-Game', 'K4', 'Booth')], [('J6-GameSetup', 'J6', 'Games')], 'Coming soon'),
    ('06', 'Profile', [('P7-Rewards', 'P7', 'Profile'), ('C1-Points', 'C1', 'Points')], [('R3-Participants', 'R3', 'Profiles'), ('W1-PointRules', 'W1', 'Points')], 'Profile opened'),
]

def journey_col(code, stage, guest, admin, done):
    return (f'<div style="background: #FFFFFF; border: 1px solid {LINE}; display: flex; flex-direction: column; min-width: 0">'
            f'<div style="background: {INK}; color: #FFFFFF; padding: 12px 14px; display: flex; flex-direction: column; gap: 2px">'
            f'<span style="{MONO}; font-size: 12px; color: {VOLT}; font-weight: 700">{code}</span><b style="font-size: 17px">{stage}</b></div>'
            f'<div style="padding: 12px 14px; display: flex; flex-direction: column; gap: 8px; flex: 1">{caps("Guest sees")}'
            f'<div style="display: flex; flex-wrap: wrap; gap: 6px">{"".join(link_chip(*g) for g in guest)}</div>'
            f'{caps("Admin sets up")}<div style="display: flex; flex-wrap: wrap; gap: 6px">{"".join(link_chip(*a, dark=True) for a in admin)}</div>'
            f'<span style="margin-top: auto; padding-top: 8px; border-top: 1px solid {LINE}; font-size: 12px; color: {MUTED}">Done when<br><b style="color: {INK}">{done}</b></span></div></div>')

MAIN = (
    doc_head('{{productName}} · back office · cover', 'One Move Pass, four stages in the MVP.',
             'The admin side mirrors the customer journey: every stage a guest walks has a setup screen here, a staff screen where needed, and shows up in results. '
             'No rewards or prize draws — stages give play data and, when the event turns them on, points per event that guests spend on coupon codes (W1–W3). Sample event: Nike Move Bangkok, Sat 24 Oct 2026, Siam Square.') +
    h2('The journey, stage by stage', 'guest screen ↔ admin setup · click any code') +
    '<div style="display: grid; grid-template-columns: repeat(%d, minmax(0, 1fr)); gap: 10px">' % len(JOURNEY_MAP) + ''.join(journey_col(*j) for j in JOURNEY_MAP) + '</div>' +
    h2('Where things live') +
    '<div style="display: grid; grid-template-columns: 1fr 1.4fr 1.2fr 1.2fr; gap: 14px">' +
    box('Organization rail', lines(['Event hub — every event: create, edit, delete (E1, E2)', 'Users — guests (A1) and the team, CAPTURES staff only'])) +
    box('Event workspace (sidebar)', '<div style="display: flex; flex-wrap: wrap; gap: 6px">' + ''.join(link_chip(s, c, l) for s, c, l in [
        ('E3-EventOverview', 'E3', 'Overview'), ('E4-EventSettings', 'E4', 'Set up'), ('B5-CaptureSessions', 'B5', 'Event day'), ('R3-Participants', 'R3', 'Results')]) + '</div>'
        + lines(['By what you are doing: Set up (settings & theme, landing, registration, Captures, points), Event day (booth sessions, coupon check), Results (profiles, reports, media, export). Phase 2 waits under Coming soon.'])) +
    box('Staff screens', '<div style="display: flex; flex-wrap: wrap; gap: 6px">' + ''.join(link_chip(s, c, l, True) for s, c, l in [
        ('B5-CaptureSessions', 'B5', 'Booth sessions'), ('W3-Redemptions', 'W3', 'Coupon check'), ('B7-PlayBoothStaff', 'B7', 'Play Booth phone · phase 2'), ('B6-LiveGallery', 'B6', 'Live Gallery · phase 2')]) + '</div>'
        + lines(['Booth screens guests see: K1 LED (MVP), K4 Game (phase 2). The CAPTURES booth will make the AI image in phase 2.'])) +
    box('Archived 22 Oct (not in the design any more)', lines(['Old rewards boards · Quest Studio Q1–Q10 · old design-system boards',
                                                    'Guest: old capture flow T1 + K2, Explore T3/T4, P10 old CRM flow, P11 LINE message',
                                                    'All kept in archive/2026-10-22-cleanup']), extra='border-style: dashed') +
    '</div>' +
    h2('Rules that hold everywhere') +
    '<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px">' +
    box('One person, one Member ID', lines(['Member ID (CAP-XXXX-XXXX) per person; Event Participation per event.', 'Move Pass QR = signed, event-bound token, no personal data. Duplicate phone resends the same pass.'])) +
    box('Two consent layers', lines(['CAPTURES ID privacy v1.0 (platform, once) · per event: share with Nike v3.0 (required) · marketing v2.1 (optional, news by SMS / LINE) · Live Gallery display v1.0 (per photo).', 'Versioned, withdrawable from the privacy page; exports check consent and are logged.'])) +
    box('Stages, then points', lines(['A stage is done or not (definitions above). Every stage writes the same Stage Activity record.', 'Points belong to one event and come only from Captures booth photos (once per session ID) in the MVP; Play and Game add points in phase 2. They are spent on one-time coupon codes. No prize draws.'])) +
    box('Booths are safe to retry', lines(['Booth and staff-QR callbacks are idempotent on session ID.', 'A failed capture never blocks the guest; retry is free.'])) +
    '</div>'
)

# =================================================================== IA — connected flow
def flow_step(code, title, sub, stem=None, dark=False):
    st = f'background: {INK}; color: #FFFFFF; border: 1px solid {INK}' if dark else f'background: #FFFFFF; border: 1px solid {LINE}'
    lnk = f'<a href="{stem}.dc.html" style="{MONO}; font-size: 11px; font-weight: 700; color: {VOLT if dark else "#4D6600"}; text-decoration: none">{code}</a>' if stem else f'<span style="{MONO}; font-size: 11px; font-weight: 700; color: {VOLT if dark else "#4D6600"}">{code}</span>'
    return (f'<div style="{st}; padding: 12px 14px; display: flex; flex-direction: column; gap: 3px">{lnk}<b style="font-size: 14px">{title}</b>'
            f'<span style="font-size: 12px; line-height: 17px; color: {"#C9C9C4" if dark else MUTED}">{sub}</span></div>')

def column(title, sub, steps):
    arrow = f'<span aria-hidden="true" style="align-self: center; color: {MUTED2}">{svg("chev", 16, 2.4).replace("M9 6l6 6-6 6", "M6 9l6 6 6-6")}</span>'
    return (f'<div style="display: flex; flex-direction: column; gap: 8px; min-width: 0"><div style="display: flex; flex-direction: column; gap: 2px; padding-bottom: 4px">'
            f'<b style="font-size: 18px; font-weight: 800">{title}</b><span style="font-size: 13px; color: {MUTED}">{sub}</span></div>' + arrow.join(steps) + '</div>')

IA = (
    doc_head('{{productName}} · connected flow', 'Where the data goes.',
             'Four lanes, left to right: what the organizer sets up, what the guest does, what is stored, and where it shows up. '
             'Every stage writes one kind of record (Stage Activity), so the funnel, the Profile page, the participant 360 and exports all read the same data.') +
    f'<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 0; align-items: start">' +
    ''.join(f'<div style="display: flex; gap: 0; min-width: 0"><div style="flex: 1; min-width: 0">{c}</div>'
            + (f'<span aria-hidden="true" style="width: 34px; flex: none; display: flex; justify-content: center; padding-top: 64px; color: {INK}">{svg("arrow", 22, 2.4)}</span>' if i < 3 else '') + '</div>'
            for i, c in enumerate([
                column('1 · Set up', 'organizer, before the event', [
                    flow_step('E2 · E4', 'Event, brand, languages', 'Nike Move Bangkok · TH/EN · brand layer', 'E4-EventSettings'),
                    flow_step('J4', 'Capture setup', 'Frames · the CAPTURES booth · points per session', 'J4-CaptureSetup', True),
                    flow_step('J2', 'Landing page', 'Headline · LED portal', 'J2-AttractSetup'),
                    flow_step('R1 · E4', 'Registration & consents', 'Nickname, phone, distance → group & zone · 3 consents', 'R1-FormBuilder')]),
                column('2 · Guest', 'on the day, one Move Pass', [
                    flow_step('02', 'Register → Move Pass', 'Member ID + signed pass QR (no personal data) by SMS', 'P2-Register', True),
                    flow_step('04', 'Captures booth', 'The booth scans the pass; photos land in the Captures booth tab (Play, Game: phase 2)', 'P6-Moments'),
                    flow_step('08', 'Profile page', 'Summary, quiz answers, interests, LINE follow, offers', 'P7-Rewards'),
                    flow_step('P5', 'Privacy', 'Withdraw marketing or display consent any time', 'P5-Privacy')]),
                column('3 · Stored', 'one record type per stage', [
                    flow_step('Member', 'Member ID', 'Person-level; holds only the ID', None, True),
                    flow_step('Participation', 'Event Participation', 'Nickname, contact, group, start zone, interests, LINE follow'),
                    flow_step('Consent ×3', 'Consent records', 'Privacy · marketing · display — version, given / withdrawn at'),
                    flow_step('Activity', 'Stage Activity', 'Stage, start, done, result: score · quiz answers · Move Type · frame · AI world · game best'),
                    flow_step('Media', 'Media assets', 'Photos, GIF, AI image + video; Live Gallery submissions with status')]),
                column('4 · Shows up in', 'results and staff screens', [
                    flow_step('D1', 'Dashboard', 'Stage funnel, groups, Move Types, quiz answers, game play, promotion taps', 'D1-EventDashboard', True),
                    flow_step('R4', 'Participant 360', 'Everything one guest did, with consents', 'R4-Participant360'),
                    flow_step('B6', 'Live Gallery list', 'Approved photos → export for the projector', 'B6-LiveGallery'),
                    flow_step('D3', 'Exports', 'Consent-checked, purpose-based, audited', 'D3-ExportCenter')]),
            ])) + '</div>' +
    '<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px">' +
    box('Identity & QR', lines(['Member ID per person; Event Participation per event — nothing crosses events unless the org turns it on.',
                                'Move Pass QR is signed and event-bound. Re-issue rotates the token; the Member ID never changes.',
                                'Play result QR (staff phone B7): one scan, 2 minutes, carries the score only.'])) +
    box('When a stage is done', lines([f'<b style="color: {INK}">{c} {s}</b> — {d}' for c, s, _g, _a, d in JOURNEY_MAP])) +
    box('Consent gates', lines(['Marketing messages: marketing consent v2.1.', 'Live Gallery screen: display consent v1.0 per photo; staff check first.',
                                'Exports and the 360 mask contact details unless the role allows it.'])) +
    '</div>'
)

def build_docs():
    doc('Main', 'CAPTURES ID — admin cover, sitemap and journey', MAIN, h=1280)
    doc('IA-ConnectedFlow', 'CAPTURES ID — connected flow', IA, h=1260)

# =================================================================== shared bits for J2–J7
def save_bar(preview_stem, preview_label='Preview as guest'):
    return btn(preview_label, 'secondary', href=preview_stem + '.dc.html', icon='eye') + btn('Save', 'primary', icon='check')

def stats(title, rows):
    """rows: (label, value) or (label, value, pct) for a bar."""
    out = ''
    for r in rows:
        lab, val = r[0], r[1]
        bar = (f'<span style="height: 6px; background: {G3}; display: flex"><span style="width: {r[2]}%; background: {INK}"></span></span>') if len(r) > 2 else ''
        out += (f'<div style="display: flex; flex-direction: column; gap: 4px; padding: 8px 0; border-top: 1px solid {LINE}"><div style="display: flex; justify-content: space-between; font-size: 13px">'
                f'<span style="color: {MUTED}">{lab}</span><b style="{MONO}; font-size: 13px">{val}</b></div>{bar}</div>')
    return section(title, 'Today · Nike Move Bangkok', out)

def toggle_row(key, label, sub=''):
    return f'<div style="padding: 10px 0; border-top: 1px solid {LINE}">{toggle(key, label, sub)}</div>'

def soft_btn(text, dark=True):
    st = 'background: #231F20; color: #FFFFFF' if dark else 'background: transparent; color: #231F20; border: 1px solid #E4E1DA'
    return f'<span style="height: 36px; border-radius: 999px; {st}; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 500; box-sizing: border-box">{text}</span>'

# =================================================================== J2 Attract — landing & LED
BLOCKS_ = [('b_hero', 'Hero', 'Campaign line, highlighted word, date & place', [('Campaign line', 'Unlock your move'), ('Highlighted word', 'move'), ('Date & place', 'Nike Move Bangkok · ส. 24 ต.ค. 2569 · สยามสแควร์')]), ('b_how', 'How it works', '3 short items with an icon', [('1', 'รับ Move Pass · ไม่ถึง 1 นาที'), ('2', 'เล่น · ถ่าย · AI · 7 บูธในงาน'), ('3', 'โปรไฟล์ของคุณ · สรุปที่เล่น')]), (None, 'Buttons', 'Always on — join and open my pass', [('Main', 'Start your move'), ('Second', 'มี CAPTURES ID แล้ว? เข้าสู่ระบบ')]), ('b_logos', 'Partner logos', 'A row of logos', []), ('b_faq', 'FAQ', 'Questions and answers', [])]
J2_MAIN = (
    title_block('01 Attract — static pages (made of blocks)', 'Static pages hold content only — no rules, no calculation, no data collected. Each page is a list of blocks: '
                'turn a block on or off, drag to reorder, edit its text. The look (logo, colours) comes from Event look & link (E6).', chip('Static · blocks', 'ink')) +
    section('Static pages in this event', 'Same block editor for every page.',
            ''.join(setting(t, sub, chip(n, 'ink' if n.startswith('Editing') else 'muted')) for t, sub, n in [
                ('Landing (P1)', 'Hero · how it works · buttons', 'Editing below'), ('LED portal (K1)', 'Headline · live count · register QR', 'Section 3'),
                ('Move Pass card (P3)', 'Logo · group · zone · QR', '3 blocks'), ('Help (P8)', 'FAQ · recover my pass', '2 blocks'), ('Privacy text (P5)', 'Text from Consent & privacy (S2)', '1 block')]) +
            btn('Event look & link (E6)', 'secondary', href='E6-EventLook.dc.html', icon='ext'), 1) +
    section('Landing blocks (P1)', 'Copy in Thai first; English is optional.',
            ''.join(f'<div style="padding: 10px 0; border-top: 1px solid {LINE}; display: flex; flex-direction: column; gap: 8px; {H("dim." + k) if k else ""}">'
                    f'<div style="display: flex; align-items: center; gap: 10px"><span style="color: {MUTED2}">{svg("grip", 16, 3)}</span>'
                    f'<span style="flex: 1; display: flex; flex-direction: column; gap: 2px"><b style="font-size: 14px">{t}</b><span style="font-size: 12px; color: {MUTED}">{sub}</span></span>'
                    + (toggle(k) if k else f'<span style="display: inline-flex; align-items: center; gap: 4px; font-size: 12px; color: {MUTED}">{svg("lock", 13)}Always</span>') + '</div>'
                    + (('<div style="display: flex; gap: 10px; padding-left: 26px">' + ''.join(field(l, v) for l, v in fs) + '</div>') if fs else '') + '</div>'
                    for k, t, sub, fs in BLOCKS_) +
            '<div style="display: flex; gap: 8px; flex-wrap: wrap">' + ''.join(btn(b, 'secondary', icon='plus') for b in ['Text', 'Image', 'Video', 'Logos', 'FAQ', 'Countdown']) + '</div>', 2) +
    section('LED portal at the entrance (K1)', 'Blocks: headline, live count, register QR.',
            '<div style="display: flex; gap: 10px">' + field('Headline', 'How do you move?') + select('Loop length', '20 seconds') + '</div>' +
            toggle_row('led_count', 'Show live count', '“2,418 moves today” — updates every minute') + toggle_row('led_qr', 'Show the register QR', 'Guests scan it with their phone camera'), 3) +
    section('Share the landing', 'The event’s direct link is set in E6.',
            f'<div style="display: flex; gap: 14px; align-items: center">{qr(84)}<div style="display: flex; flex-direction: column; gap: 8px; flex: 1">'
            + field('Direct link', 'captures.id/e/nike-move-bkk', True) + '<div style="display: flex; gap: 8px">' + btn('Download poster QR', 'secondary', icon='up') + btn('Copy link', 'secondary') + '</div></div></div>', 4)
)

J2_ASIDE = (
    phone('<div style="background: #111111; color: #FFFFFF; border-radius: 18px; padding: 14px; display: flex; flex-direction: column; gap: 8px; display: ' + H('vis.b_hero') + '">'
          '<span style="font-size: 10px; color: #BDBDBD">Nike Move Bangkok · ส. 24 ต.ค. 2569 · สยามสแควร์</span>'
          '<span style="font-size: 24px; font-weight: 600; line-height: 1.1">Unlock your <span style="background: #CEFF00; color: #111111; padding: 0 4px">move</span></span>'
          '<span style="font-size: 11px; color: #D4D4D4">บัตรเดียว เล่นได้ทุกบูธ — ไม่ต้องกรอกซ้ำ</span></div>'
          '<div style="display: ' + H('vis.b_hero').replace('{{vis.b_hero}}', '{{plainHero}}') + '; background: #E7EDED; border-radius: 18px; padding: 14px; flex-direction: column; gap: 6px">'
          '<span style="font-size: 24px; font-weight: 500; line-height: 1.1">Unlock your move</span><span style="font-size: 11px; color: #5A5654">Hero block off — plain title only</span></div>'
          '<div style="display: ' + H('vis.b_how').replace('flex', 'grid') + '; grid-template-columns: repeat(3, 1fr); gap: 6px">' +
          ''.join(soft_card(f'<b style="font-size: 11px; font-weight: 600">{t}</b><span style="font-size: 10px; color: #5A5654">{s}</span>', 'padding: 8px')
                  for t, s in [('รับ Move Pass', 'ไม่ถึง 1 นาที'), ('เล่น · ถ่าย · AI', '7 บูธในงาน'), ('โปรไฟล์ของคุณ', 'สรุปที่เล่น')]) + '</div>'
          + soft_btn('Start your move') + soft_btn('มี CAPTURES ID แล้ว? เข้าสู่ระบบ', False), 'Landing preview (P1)') +
    f'<div style="display: flex; flex-direction: column; gap: 8px">{caps("LED preview (K1)")}'
    '<div style="width: 200px; height: 356px; align-self: center; background: #111111; color: #FFFFFF; border: 6px solid #2A2A2E; padding: 16px; box-sizing: border-box; display: flex; flex-direction: column; gap: 10px; ' + SOFT.replace('color: #231F20', 'color: #FFFFFF') + '">'
    '<span style="font-size: 26px; font-weight: 600; line-height: 1.05; margin-top: 30px">How do you move?</span>'
    '<span style="display: ' + H('vis.led_count') + '; font-size: 13px; color: #CEFF00">2,418 moves today</span>'
    '<span style="margin-top: auto; display: ' + H('vis.led_qr') + '; align-items: center; gap: 8px"><span style="background: #FFFFFF; padding: 4px; display: inline-flex">' + qr(56) + '</span>'
    '<span style="font-size: 11px; color: #D4D4D4">Scan to get your Move Pass</span></span></div></div>'
)
J2_STATE = {'on': {'b_hero': True, 'b_how': True, 'b_logos': False, 'b_faq': False, 'led_count': True, 'led_qr': True}}
J2_JS = "    const plainHero = is.b_hero ? 'none' : 'flex';\n"

# =================================================================== J3 Play — booth game, quiz, result QR
from lib import QUIZ
MT = ['Speed', 'Power', 'Energy']
Q4_OPTS = [('a', 'A', QUIZ[3][1]), ('b', 'B', 'ยกเวท เพิ่มแรงระเบิด'), ('c', 'C', 'เต้นหรือเตะบอลกับเพื่อน'), ('d', 'D', 'เดินเล่น ถ่ายรูปสตรีท')]

def quiz_row(n, q, mapping, open_=False):
    head = (f'<div style="display: flex; align-items: center; gap: 10px"><span style="width: 24px; height: 24px; background: {INK}; color: #FFFFFF; display: inline-flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 800; flex: none">{n}</span>'
            f'<b style="font-size: 14px; flex: 1; min-width: 0">{q}</b><span style="display: flex; gap: 4px">{mapping}</span>'
            f'<span style="color: {MUTED2}">{svg("chev", 16).replace("M9 6l6 6-6 6", "M6 9l6 6 6-6") if open_ else svg("chev", 16)}</span></div>')
    body = ''
    if open_:
        body = ('<div style="display: flex; flex-direction: column; gap: 6px; padding-left: 34px">' +
                ''.join(f'<div style="display: flex; align-items: center; gap: 10px"><span style="{MONO}; font-size: 12px; color: {MUTED}; width: 14px">{L}</span>'
                        f'<span style="flex: 1; height: 34px; padding: 0 10px; border: 1px solid {BORDER}; display: flex; align-items: center; font-size: 13px">{t}</span>'
                        f'<span style="font-size: 12px; color: {MUTED}">counts as</span><button type="button" onClick="{H("mtNext." + k)}" style="{H("mtStyle." + k)}">{H("mtLabel." + k)}</button></div>'
                        for k, L, t in Q4_OPTS) +
                f'<span style="font-size: 12px; color: {MUTED}">Click a type to change it. There is no right answer — every option points to a Move Type.</span></div>')
    return f'<div style="border-top: 1px solid {LINE}; padding: 10px 0; display: flex; flex-direction: column; gap: 10px">{head}{body}</div>'

J3_MAIN = (
    title_block('03 Play — offline booth games, quiz, result QR', 'The game itself is offline at the Play Booth. Guests pick it from a fixed list on their phone (T5a), play with staff, '
                'answer the quiz (optional), then scan the staff’s result QR (B7) to see their result. Not for prizes: the result is a Move Type.', chip('Fixed list', 'ink')) +
    section('Booth games — a fixed list guests pick from', 'Each game you turn on is one row in the list on the guest’s phone. Nothing runs online: staff type the score into the staff phone (B7).',
            '<div style="display: flex; gap: 10px">' + select('Booth', 'B-06 Play Booth · staff phone B7') + select('Staff on shift', 'Beam S., Fah J.') + '</div>' +
            f'<div style="padding: 10px 0; border-top: 1px solid {LINE}; display: flex; gap: 12px; align-items: flex-end">{toggle("g_touch")}<b style="font-size: 14px; width: 150px">Touch Reaction</b>{field("Line guests see", "แตะไฟที่ติดให้ทันใน 30 วินาที")}{field("Score", "hits in 30 seconds")}{field("Typical range", "10 – 45")}</div>'
            f'<div style="padding: 10px 0; border-top: 1px solid {LINE}; display: flex; gap: 12px; align-items: flex-end">{toggle("g_move")}<b style="font-size: 14px; width: 150px">Movement tracking</b>{field("Line guests see", "ขยับตามท่าบนจอ 20 วินาที")}{field("Score", "moves in 20 seconds")}{field("Typical range", "20 – 80")}</div>' +
            setting('Score type', 'A whole number typed by staff; higher is better', chip('Number', 'ink')), 1) +
    section('Quiz on the phone (optional)', 'Up to 6 questions, set by you. Guests answer after the booth game, before they scan the result QR.',
            toggle_row('quiz', 'Ask the quiz after the game', 'Off = guests go straight to scanning the staff QR; Move Type then comes from the booth score') +
            setting('Question type', 'One answer per question; every answer points to a Move Type — there is no right answer', chip('Single choice', 'ink')) +
            quiz_row(1, QUIZ[0][0], chip('Speed') + chip('Power') + chip('Energy')) + quiz_row(2, QUIZ[1][0], chip('Energy') + chip('Speed') + chip('Power')) +
            quiz_row(3, QUIZ[2][0], chip('Speed') + chip('Energy')) + quiz_row(4, QUIZ[3][0], '', True) +
            '<div style="display: flex; gap: 8px">' + btn('Add question', 'secondary', icon='plus') + f'<span style="font-size: 12px; color: {MUTED}; align-self: center">Single choice, 2–4 answers · Thai first, English optional</span></div>', 2) +
    section('Move Type — how the result is worked out', 'Passed to Capture (frame) and the Profile page.',
            setting('Rule', 'The most-picked type wins', chip('Most picked')) +
            setting('If two types tie', 'Booth score decides: Touch Reaction 30+ hits → Speed, otherwise Power', chip('Booth score')) +
            setting('Percentages guests see', 'Share of the 4 answers — each answer is 25% (e.g. 3 Speed + 1 Energy = Speed 75%)', chip('Share of answers')) +
            setting('Quiz turned off', 'Touch Reaction 30+ hits → Speed, otherwise Power; shown as 100%', chip('Booth score only')) +
            ''.join(f'<div style="display: flex; gap: 10px; align-items: flex-end; padding-top: 6px">{chip(t, "ink")}{field("Line guests see", l)}</div>'
                    for t, l in [('Speed', 'Fast. Focused. Always moving forward.'), ('Power', 'Strong. Steady. Built to push.'), ('Energy', 'Bright. Social. Moves with the crowd.')]), 3) +
    section('Result QR → the guest sees the result', 'The QR on the staff phone (B7) carries the score only; the guest’s scan links it to them.',
            setting('After the scan', 'Result page (T5c): booth score, Move Type %, quiz answers · also kept in Profile', chip('Result page', 'ink')) +
            setting('QR works for', 'Then it expires and staff show a new one', chip('2 minutes', 'ink')) + setting('Scans per QR', 'A photo of the QR can’t be reused', chip('1 scan', 'ink')) +
            setting('Playing again', 'One Play result per guest', chip('Keep the higher score', 'ink')) +
            toggle_row('fb', 'Fallback: staff scan the Move Pass', 'For guests whose camera won’t open') +
            btn('Open the staff phone (B7)', 'secondary', href='B7-PlayBoothStaff.dc.html', icon='ext'), 4)
)
J3_ASIDE = (
    phone('<div style="display: flex; justify-content: space-between; font-size: 11px; color: #5A5654"><span>Quiz · ข้อ 4 จาก 4</span><span>เล่นที่บูธแล้ว</span></div>'
          '<div style="display: flex; gap: 3px">' + ''.join(f'<span style="flex: 1; height: 4px; border-radius: 9px; background: {"#231F20" if i < 3 else "#DEFF4C"}"></span>' for i in range(4)) + '</div>'
          f'<b style="font-size: 20px; font-weight: 500">{QUIZ[3][0]}</b>' +
          ''.join(soft_card(f'<span style="font-size: 13px">{L} · {t}</span>', 'padding: 9px 12px; border: 1px solid #E4E1DA') for _k, L, t in Q4_OPTS) +
          soft_btn('ส่งคำตอบ · ไปสแกน QR ทีมงาน'), 'Guest preview (T5b)') +
    stats('Play today', [('Stage done (staff QR scanned)', '1,902'), ('Quiz finished', '96%', 96), ('Average Touch Reaction', '27 hits'),
                         ('Speed', '41%', 41), ('Power', '33%', 33), ('Energy', '26%', 26)])
)
J3_STATE = {'on': {'g_touch': True, 'g_move': True, 'quiz': True, 'fb': True}, 'mt': {'a': 'Speed', 'b': 'Power', 'c': 'Energy', 'd': 'Energy'}}
J3_JS = (
    "    const mts = ['Speed', 'Power', 'Energy'], cur = st.mt;\n"
    f"    const MTS = 'height: 30px; min-width: 76px; padding: 0 10px; background: {INK}; color: #FFFFFF; border: 0; font-size: 12px; font-weight: 700; cursor: pointer';\n"
    "    const mtLabel = {}, mtStyle = {}, mtNext = {};\n"
    "    Object.keys(cur).forEach((k) => { mtLabel[k] = cur[k]; mtStyle[k] = MTS + (cur[k] === 'Speed' ? '; background: #CCFF00; color: #0B0B0C' : '');\n"
    "      mtNext[k] = () => this.setState({ mt: Object.assign({}, cur, { [k]: mts[(mts.indexOf(cur[k]) + 1) % 3] }) }); });\n")

# =================================================================== J4 Capture — frames & booth
FRAMES = [('f_half', 'Half 21K', 'band', '#DEFF4C', '#111111'), ('f_mar', 'Marathon 42K', 'band', '#111111', '#DEFF4C'), ('f_fun', 'Fun run', 'band', '#E7EDED', '#111111'),
          ('f_speed', 'Speed', 'border', '#111111', '#DEFF4C'), ('f_power', 'Power', 'border', '#5A5654', '#FFFFFF'), ('f_energy', 'Energy', 'border', '#DEFF4C', '#111111'),
          ('f_nike', 'Nike Move', 'white', '#FFFFFF', '#111111'), ('f_none', 'No frame', 'none', '', '')]

def frame_art(kind, bg, fg, label, w=None):
    ww = f'width: {w}px; ' if w else ''
    if kind == 'band':
        deco = f'<span style="position: absolute; left: 0; right: 0; bottom: 0; height: 24%; background: {bg}; color: {fg}; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700">{label}</span>'
        ring = ''
    elif kind == 'border':
        deco = f'<span style="position: absolute; left: 5px; right: 5px; bottom: 5px; padding: 2px 0; background: {bg}; color: {fg}; text-align: center; font-size: 11px; font-weight: 700">{label}</span>'
        ring = f'box-shadow: inset 0 0 0 5px {bg};'
    elif kind == 'white':
        deco = f'<span style="position: absolute; left: 0; right: 0; bottom: 0; height: 22%; background: #FFFFFF; color: #111111; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 600">{label}</span>'
        ring = 'box-shadow: inset 0 0 0 5px #FFFFFF;'
    else:
        deco, ring = '', ''
    return (f'<span style="{ww}aspect-ratio: 3 / 4; position: relative; display: block; background: #D8D4CB; overflow: hidden; {ring}">'
            f'<span style="position: absolute; left: 50%; top: 30%; transform: translateX(-50%); color: #5A5654">{svg("users", 20, 1.8)}</span>{deco}</span>')

def frame_card(key, label, kind, bg, fg):
    return (f'<div style="border: 1px solid {LINE}; padding: 8px; display: flex; gap: 10px; align-items: center; {H("dim." + key)}">{frame_art(kind, bg, fg, label, 60)}'
            f'<div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 8px; align-items: flex-start"><b style="font-size: 13px">{label}</b>{toggle(key)}</div></div>')

J4_MAIN = (
    title_block('04 Capture — booth photos', 'Guests use the Captures booth tab: they show their QR, the CAPTURES booth scans it, takes the photos, '
                'and the photos come back to the phone to download. AI photos and the Live Gallery are coming in phase 2.') +
    section('Steps the guest sees (Captures booth tab)', 'A 5-step tracker at the top of the tab. Each step moves on by itself when the booth software reports it.',
            ''.join(setting(a, b, chip(c, 'ink')) for a, b, c in [
                ('1 · Show QR', 'Guest opens the Captures QR on the phone and shows it at the booth', 'Guest'),
                ('2 · Booth scans', 'The booth software reads the QR and greets the guest by nickname · or the guest types a phone number (section 5)', 'Scan callback'),
                ('3 · Photo taken', '4 shots with the guest’s frame + GIF', 'Shoot callback'),
                ('4 · Wait for photos', 'Uploading; usually under 30 seconds', 'Upload callback'),
                ('5 · Download', 'Photos + GIF on the phone · download one or all', 'First photo ready')]) +
            note('If the phone is offline the tracker catches up when it reconnects; photos are never lost because they are linked to the session ID.'), 1) +
    section('Frames library', 'Turn off a frame to hide it from guests. Upload PNG 1200 × 1600 with a transparent middle.',
            '<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px">' + ''.join(frame_card(*f) for f in FRAMES) + '</div>' +
            btn('Upload a frame', 'secondary', icon='up'), 2) +
    section('Suggest a frame', 'Shown as “แนะนำจากกลุ่ม …” on the guest’s phone. Guests can always pick another frame or none.',
            ''.join(setting(a, b, chip(c, 'ink')) for a, b, c in [
                ('Runner group: Marathon', 'From 02 Register (42K)', 'Marathon 42K'), ('Runner group: Half', 'From 02 Register (21K)', 'Half 21K'),
                ('Runner group: Fun run', 'From 02 Register (10K or 5K)', 'Fun run'), ('No group yet', 'Use the Move Type from 03 Play', 'Speed / Power / Energy'),
                ('Nothing known', 'Before Register or Play', 'Nike Move')]), 3) +
    section('Captures booth', '',
            '<div style="display: flex; gap: 10px">' + select('Booth', 'B-04 Captures booth · Studio Kiosk') + select('Shots per session', '4 shots') + '</div>' +
            toggle_row('gif', 'Make a GIF from the shots') + toggle_row('print', 'Print one copy', 'Print tray next to the booth') +
            toggle_row('queue', 'Show queue time on the guest’s phone', '“คิว 4 นาที” under the QR') +
            f'<div style="padding-top: 10px; border-top: 1px solid {LINE}; display: flex; flex-direction: column; gap: 4px"><b style="font-size: 14px">CAPTURES booth software</b>'
            f'<span style="font-size: 12px; color: {MUTED}">The booth app talks to {{{{productName}}}} through the booth connector (S3). Proposed — API details are still an open decision.</span></div>' +
            '<div style="display: flex; gap: 10px">' + select('Booth app mode', 'Event mode · booth app 4.8') + select('Pairing', 'Paired with code NMV-4F7Q') + '</div>' +
            ''.join(setting(a, b, chip(c, 'ink')) for a, b, c in [
                ('1 · Scan', 'Booth app reads the Captures QR and asks who this is', 'Guest + frame'),
                ('2 · Shoot', 'Booth app shoots 4 shots with the guest’s frame, makes the GIF', 'Session ID'),
                ('3 · Upload', 'Each photo is sent with the session ID; a repeat never duplicates', 'Safe to retry'),
                ('4 · Done', 'First photo ready → 04 Capture done; photos appear on the phone', 'Callback')]) +
            note('Photos go to the guest’s Captures booth tab as soon as they are ready. The stage counts as done when the first photo is ready.'), 4) +
    section('No Move Pass? Type a phone number at the booth', 'For walk-ins: the guest types a phone number on the booth instead of scanning. Photos and points wait for that number until its owner claims them.',
            toggle_row('phone_entry', 'Offer “ใส่เบอร์มือถือ” on the booth start screen', 'The booth sends the number through the booth API; scanning stays the main, touchless way') +
            setting('How the owner gets them', 'SMS with a link → SMS code → into their CAPTURES ID (new number: quick sign-up + share with Nike) (H10)', chip('SMS link + code', 'ink')) +
            setting('Until claimed', 'Photos stay locked; points are held, not spendable; nothing shows on any screen', chip('Held 7 days', 'ink')) +
            setting('Not claimed in 7 days', 'Photos deleted, points dropped', chip('Deleted', 'muted')) +
            setting('Same number', 'At most 3 booth sessions a day, like the points cap', chip('3 a day', 'ink')) +
            note('Typing someone else’s number never shows them the photos or moves points — only the phone’s owner can claim. One SMS per session (cost to confirm).'), 5) +
    section('AI photos <span style="font-size: 11px; font-weight: 600; color: #5A5654; background: #F5F4EF; border-radius: 999px; padding: 2px 8px; margin-left: 6px">Coming soon</span>',
            'Phase 2: the booth makes an AI image + 6-second video in the same session, and they land with the guest’s photos.', '', 6, extra='opacity: .75') +
    section('Live Gallery <span style="font-size: 11px; font-weight: 600; color: #5A5654; background: #F5F4EF; border-radius: 999px; padding: 2px 8px; margin-left: 6px">Coming soon</span>',
            'Phase 2: guests pick a photo, tick display consent and send it; staff choose what goes on the big screen.', '', 7, extra='opacity: .75')
)
booth_mock = (
    '<div style="display: flex; flex-direction: column; gap: 8px">' + caps('At the booth (CAPTURES booth software)') +
    '<div style="display: flex; gap: 10px; justify-content: center">'
    '<div style="width: 150px; height: 266px; background: #231F20; border-radius: 14px; padding: 12px; box-sizing: border-box; display: flex; flex-direction: column; gap: 8px; color: #FFFFFF">'
    '<b style="font-size: 13px; font-weight: 600">เริ่มถ่ายรูป</b><span style="font-size: 9px; color: #D4D4D4">เลือก 1 ทาง</span>'
    '<div style="background: #FFFFFF; color: #231F20; border-radius: 10px; padding: 8px; display: flex; flex-direction: column; align-items: center; gap: 4px">' + qr(52) +
    '<span style="font-size: 9px; font-weight: 600">สแกน Move Pass</span><span style="font-size: 8px; color: #5A5654">ไม่ต้องแตะจอ</span></div>'
    '<div style="border: 1px solid #5A5654; border-radius: 10px; padding: 8px; display: flex; flex-direction: column; gap: 2px; display: ' + H('vis.phone_entry') + '">'
    '<span style="font-size: 9px; font-weight: 600">ไม่มีบัตร? ใส่เบอร์มือถือ</span><span style="font-size: 8px; color: #D4D4D4">รับรูป + แต้มทาง SMS</span></div></div>'
    '<div style="width: 150px; height: 266px; background: #231F20; border-radius: 14px; padding: 12px; box-sizing: border-box; flex-direction: column; gap: 6px; color: #FFFFFF; display: ' + H('vis.phone_entry') + '">'
    '<b style="font-size: 12px; font-weight: 600">ใส่เบอร์มือถือ</b>'
    '<span style="background: #FFFFFF; color: #231F20; border-radius: 8px; padding: 6px; font-size: 12px; text-align: center; font-variant-numeric: tabular-nums">081-234-4821</span>'
    '<div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px">' + ''.join(f'<span style="height: 22px; border-radius: 6px; background: #3A3637; font-size: 10px; display: flex; align-items: center; justify-content: center">{k}</span>' for k in '123456789·0⌫') + '</div>'
    '<span style="font-size: 8px; color: #D4D4D4; line-height: 1.3">รูปและแต้มจะส่งเป็นลิงก์ SMS ไปที่เบอร์นี้ · เปิดได้หลังใส่รหัสเท่านั้น</span></div></div></div>'
)

J4_ASIDE = (
    phone('<div style="display: flex; justify-content: space-between; align-items: center"><b style="font-size: 15px; font-weight: 600">เลือกกรอบรูป</b>'
          '<span style="font-size: 10px; background: #DEFF4C; padding: 3px 8px; border-radius: 999px">แนะนำจากกลุ่ม Half</span></div>'
          '<div style="display: flex; flex-wrap: wrap; gap: 8px">' +
          ''.join(f'<span style="display: {H("vis." + k)}; width: 60px; flex-direction: column; gap: 4px">{frame_art(kind, bg, fg, l)}<span style="font-size: 10px; text-align: center">{l}</span></span>'
                  for k, l, kind, bg, fg in FRAMES) + '</div>'
          '<div style="background: #231F20; color: #FFFFFF; border-radius: 16px; padding: 10px; display: flex; align-items: center; gap: 10px">'
          f'<span style="background: #FFFFFF; padding: 3px; display: inline-flex">{qr(46)}</span><span style="display: flex; flex-direction: column; font-size: 11px">'
          '<b>กรอบ Half 21K พร้อมแล้ว</b><span style="display: ' + H('vis.queue') + '; color: #E4E1DA">Captures booth B-04 · คิว 4 นาที</span></span></div>'
          '<div style="display: flex; gap: 4px">' + ''.join(f'<span style="flex: 1; display: flex; flex-direction: column; align-items: center; gap: 3px; font-size: 9px; color: #5A5654">'
                                                            f'<span style="width: 18px; height: 18px; border-radius: 999px; background: {"#231F20" if i == 0 else "#E4E1DA"}; color: #FFFFFF; font-size: 9px; display: flex; align-items: center; justify-content: center">{i + 1}</span>{t}</span>'
                                                            for i, t in enumerate(['แสดง QR', 'ตู้สแกน', 'ถ่ายรูป', 'รอรูป', 'ดาวน์โหลด'])) + '</div>'
          '<div style="display: ' + H('vis.lg') + '; background: #FFFFFF; border-radius: 14px; padding: 8px 10px; flex-direction: column; gap: 2px"><b style="font-size: 11px; font-weight: 600">ส่งรูปขึ้น Live Gallery</b>'
          '<span style="font-size: 10px; color: #5A5654">เลือกรูป · ติ๊กยินยอม · ทีมงานเลือกขึ้นจอ</span></div>', 'Guest preview (P6)') +
    booth_mock +
    stats('Capture today', [('Stage done (first photo ready)', '1,650'), ('Photos', '6,600'), ('Prints', '1,412'),
                            ('Half 21K frame', '46%', 46), ('Speed frame', '22%', 22), ('Nike Move frame', '18%', 18), ('No frame', '14%', 14)])
)
J4_STATE = {'on': dict({k: True for k, *_ in FRAMES}, f_power=False, gif=True, print=True, queue=True, lg=True, phone_entry=True)}

# =================================================================== J5 AI — custom AI page
# 23 Oct 2026 (Krit): AI is a fully custom page per event — guests upload a photo and the AI does the rest. No world picker.
AI_INPUTS = [('in_cam', 'Take a photo now', 'Phone camera, front or back'), ('in_album', 'Pick from the album', 'JPG, PNG or HEIC up to 10 MB'),
             ('in_cap', 'Use a Captures booth photo', 'From the guest’s Captures booth tab (04)')]

J5_MAIN = (
    title_block('05 AI — custom AI page', 'A full custom page made for each event by the CAPTURES team: guests upload a photo and the AI makes the result. '
                'The look and the AI style are made to order; here you set what goes in, what comes out and what happens if it fails.', chip('Custom per event', 'ink')) +
    section('The custom page', 'Designed and built by CAPTURES for this event. Changes go through the CAPTURES team.',
            '<div style="display: flex; gap: 10px">' + field('Page title (TH)', 'Create your Nike world') + field('Link', 'nike.mv/ai', True) + '</div>' +
            setting('AI style for this event', 'City Runner — Bangkok at night, Nike Volt light trails', chip('Made to order', 'ink')) +
            setting('Status', 'Version 2 approved by Nike on 20 Oct', chip('Ready', 'ok')) +
            btn('Preview the page', 'secondary', href='T2a-AI-Detail.dc.html', icon='ext'), 1) +
    section('Photo in', 'Ways a guest can give the AI a photo. One photo per run.',
            ''.join(toggle_row(k, t, sub) for k, t, sub in AI_INPUTS) +
            setting('Photo check', 'One clear face; blocks group photos and blank images', chip('Before upload', 'ink')), 2) +
    section('Result out', '',
            setting('AI image', '1080 × 1350 · download + kept in Profile', chip('Always on', 'muted')) +
            toggle_row('video', '6-second vertical video', '1080 × 1920 · made from the same image') +
            '<div style="display: flex; gap: 10px; padding-top: 6px">' + select('Label on AI media', 'Made with AI') + select('Keep the guest’s photo', 'Delete after 24 hours') + '</div>', 3) +
    section('If it goes wrong', '',
            setting('Time-out', 'Then one automatic retry', chip('10 seconds', 'ink')) + setting('Make a new one', 'Guests can try again', chip('Free · any time', 'ink')) +
            toggle_row('safety', 'Content check before showing', 'Blocks unsafe results; the guest gets a free retry') +
            note('The stage counts as done when one AI image is saved. A failed run never uses anything up — there are no chances.'), 4) +
    section('Where it runs', 'Phone only — no AI booth at this event (Nike, 25 Oct).',
            '<div style="display: flex; gap: 10px">' + select('Runs on', 'Guest’s phone') + select('AI provider', 'Not chosen yet — open decision') + '</div>', 5)
)
J5_ASIDE = (
    phone('<span style="font-size: 11px; color: #5A5654">05 AI · custom page</span><b style="font-size: 18px; font-weight: 500">Create your Nike world</b>'
          '<div style="height: 96px; border-radius: 14px; background: #1F2A44; color: #FFFFFF; display: flex; flex-direction: column; justify-content: flex-end; padding: 10px; box-sizing: border-box">'
          '<b style="font-size: 13px">City Runner</b><span style="font-size: 10px; color: #D4D4D4">ธีมของงานนี้</span></div>' +
          ''.join(f'<div style="display: {H("vis." + k)}; align-items: center; gap: 8px; background: #FFFFFF; border-radius: 14px; padding: 8px 10px; font-size: 12px">{svg(i, 14)}{t}</div>'
                  for (k, _t, _s), i, t in zip(AI_INPUTS, ['camera', 'up', 'pass'], ['ถ่ายรูปตอนนี้', 'เลือกจากอัลบั้ม', 'ใช้รูปจาก Captures booth'])) +
          '<span style="display: ' + H('vis.video') + '; font-size: 11px; color: #5A5654">ได้ทั้งรูป AI และวิดีโอแนวตั้ง 6 วินาที</span>' + soft_btn('สร้างรูป AI'), 'Guest preview (T2a)') +
    stats('AI today', [('Stage done (AI image saved)', '1,214'), ('Average wait', '7.8 s'), ('Made again at least once', '18%', 18),
                       ('Captures booth photo', '52%', 52), ('Camera', '31%', 31), ('Album', '17%', 17)])
)
J5_STATE = {'on': {'in_cam': True, 'in_album': True, 'in_cap': True, 'video': True, 'safety': True}}

# =================================================================== J6 Game — 4 game types, free play
# key, name, icon, type (EN), type (TH), setting label, setting value, result, better
GAMES = [('gm_tap', 'Tap challenge', 'bolt', 'Speed', 'ความเร็ว', 'Length', '10 seconds', 'Taps in 10 s', 'Higher'),
         ('gm_react', 'Reaction', 'clock', 'Reaction', 'ความไว', 'Rounds', '3 rounds', 'Fastest time (ms)', 'Lower'),
         ('gm_mem', 'Memory', 'quiz', 'Memory', 'ความจำ', 'Pairs', '6 pairs', 'Time to match all', 'Lower'),
         ('gm_spin', 'Spin wheel', 'game', 'Fun', 'เล่นสนุก', 'Slices', '8 slices', 'No score', '—')]

J6_MAIN = (
    title_block('05 Game — 4 game types, free play (phase 2)', 'Online mini-games on the guest’s phone, plus the Game Booth (K4). There are 4 game types, one game each. '
                'Free play: no chances, no prizes. Guests see their result after every game, and the best of each game is kept in their profile.', chip('4 types', 'ink')) +
    section('Games in this event', 'Each game is custom-built for this event by CAPTURES on one of the platform game types below. Turn a game off to remove it from the guest’s list.',
            f'<div style="display: grid; grid-template-columns: 40px 34px 1.1fr 1fr 1fr 1.2fr 70px; gap: 10px; {CAPS}; font-size: 10px; color: {MUTED}">'
            '<span>On</span><span></span><span>Game</span><span>Type</span><span>Setting</span><span>Result</span><span>Better</span></div>' +
            ''.join(f'<div style="padding: 10px 0; border-top: 1px solid {LINE}; display: grid; grid-template-columns: 40px 34px 1.1fr 1fr 1fr 1.2fr 70px; gap: 10px; align-items: center; {H("dim." + k)}">'
                    f'{toggle(k)}<span style="width: 34px; height: 34px; background: {G3}; display: flex; align-items: center; justify-content: center">{svg(ic, 18)}</span>'
                    f'<b style="font-size: 14px">{n}</b><span style="display: flex; flex-direction: column; gap: 2px">{chip(t, "ink")}<span style="font-size: 12px; color: {MUTED}">{th}</span></span>'
                    f'{select(lab, val)}<span style="font-size: 13px">{res}</span><span style="font-size: 13px; color: {MUTED}">{better}</span></div>'
                    for k, n, ic, t, th, lab, val, res, better in GAMES) +
            setting('Build status', 'All 4 games delivered by CAPTURES on 20 Oct · Nike approved', chip('Ready', 'ok')), 1) +
    section('Game types (CAPTURES ID platform list)', 'A type fixes how the result is worked out and shown, so results, Profile and reports work the same for any custom game.',
            ''.join(setting(f'{t} · {th}', rule, chip(unit, 'ink')) for t, th, rule, unit in [
                ('Speed', 'ความเร็ว', 'Count in a fixed time — higher wins', 'Count'), ('Reaction', 'ความไว', 'Fastest time over rounds — lower wins', 'Milliseconds'),
                ('Memory', 'ความจำ', 'Time to finish — lower wins', 'Seconds'), ('Fun', 'เล่นสนุก', 'Shows what happened; nothing is scored or kept', 'No score')]) +
            btn('Ask CAPTURES for a new game type', 'secondary', icon='plus'), 2) +
    section('Results guests see', '',
            setting('After each game', 'Result screen: this score, best score so far, play again', chip('Result screen', 'ink')) +
            setting('My results (T6c)', 'One line per game type with the best result', chip('All 4 types', 'ink')) +
            setting('In Profile (06)', 'Best per game, under 05 Game', chip('Best per game', 'ink')) +
            setting('Spin wheel', 'Shows what the wheel landed on; nothing is scored or kept', chip('Fun only', 'muted')), 3) +
    section('Play rules', '',
            setting('Plays per guest', 'Play as often as they like', chip('Unlimited', 'ink')) +
            setting('Counts as done', '05 Game is done after one game', chip('One game played', 'ink')) +
            toggle_row('lb', 'Leaderboard', 'On for Nike Move Bangkok: top 10 per game, nickname + first letter only, no prizes') +
            note('Scores are timed on the server; impossible scores are rejected.'), 4) +
    section('Game Booth (K4)', '',
            '<div style="display: flex; gap: 10px">' + select('Booth', 'K4 Game Booth · B-05') + select('Game at the booth', 'Tap challenge') + '</div>' +
            toggle_row('k4score', 'Show the guest’s best and last score', 'After they scan their Move Pass'), 5)
)
J6_ASIDE = (
    phone('<span style="font-size: 11px; color: #5A5654">05 Game · 4 ประเภท</span><b style="font-size: 18px; font-weight: 500">เลือกเกมที่อยากเล่น</b>' +
          ''.join(f'<div style="display: {H("vis." + k)}; align-items: center; gap: 8px; background: #FFFFFF; border-radius: 14px; padding: 8px 10px">'
                  f'<span style="width: 30px; height: 30px; border-radius: 10px; background: #F2F8D9; display: flex; align-items: center; justify-content: center; flex: none">{svg(ic, 15)}</span>'
                  f'<span style="flex: 1; display: flex; flex-direction: column"><b style="font-size: 12px; font-weight: 600">{n}</b><span style="font-size: 10px; color: #5A5654">ประเภท: {th}</span></span>'
                  f'<span style="height: 26px; padding: 0 10px; border-radius: 999px; background: #231F20; color: #FFFFFF; font-size: 11px; display: flex; align-items: center">เล่น</span></div>'
                  for k, n, ic, _t, th, *_ in GAMES) +
          '<span style="font-size: 10px; color: #5A5654">เล่นได้ไม่จำกัด · จบเกมแล้วดูผลได้ทันที</span>', 'Guest preview (T6a)') +
    stats('Game today', [('Stage done (one game played)', '1,388'), ('Plays', '4,980'), ('Tap challenge best', '9,120'), ('Reaction fastest', '198 ms'),
                         ('Speed · Tap', '58% of plays', 58), ('Reaction', '24%', 24), ('Memory', '11%', 11), ('Fun · Spin', '7%', 7)])
)
J6_STATE = {'on': {'gm_tap': True, 'gm_react': True, 'gm_mem': True, 'gm_spin': True, 'lb': True, 'k4score': True}}

# =================================================================== J7 Profile — registration details + results per quest
# 23 Oct 2026 (Krit): fixed to what the guest registered (read-only) + one result card per quest that is on. No questions here.
INTERESTS = ['Running', 'Sneakers', 'Football', 'Training', 'Nike events']
REG_FIELDS = [('Nickname', 'Short text', 'Best'), ('Move Pass', 'Made by the system', '#NMV-03842'), ('Phone', 'Phone · masked', '081-•••-4821'),
              ('Distance + how often', 'Single choice × 2', 'Half 21K · 3–4 a week'), ('Runner group · zone', 'From distance', 'Half · Zone B'),
              ('Interests', 'Multiple choice', 'Running, Sneakers, Nike events')]
QUEST_RESULTS = [('q03', '03 Play', 'Move Type % + booth score + quiz answers', 'Speed 75% · 32 hits'),
                 ('q04', '04 Capture', 'Photo count + download link', '4 photos + GIF'),
                 ('q05', '05 AI', 'AI image + video, download', 'City Runner'),
                 ('q06', '06 Live Gallery', 'Sent / on screen', 'On screen'),
                 ('q07', '07 Game', 'Best result per game type', 'Tap 8,420 · 241 ms')]

J7_MAIN = (
    title_block('08 Profile — registration details + results per quest', 'One page that is both the Profile tab and stage 08. Top: what the guest registered, read-only. '
                'Then one result card for each quest that is switched on. Then offers for guests who opted in. No questions on this page.') +
    section('Registration details (read-only)', 'Taken from the answers in 02 Register (R1). Guests can’t edit them here; staff fix mistakes at the Register Booth (R4).',
            f'<div style="display: grid; grid-template-columns: 1.2fr 1fr 1.4fr; gap: 10px; {CAPS}; font-size: 10px; color: {MUTED}"><span>Field</span><span>Question type</span><span>Example</span></div>' +
            ''.join(f'<div style="display: grid; grid-template-columns: 1.2fr 1fr 1.4fr; gap: 10px; align-items: center; padding: 8px 0; border-top: 1px solid {LINE}">'
                    f'<b style="font-size: 14px; display: flex; align-items: center; gap: 6px"><span style="color: {MUTED2}">{svg("lock", 13)}</span>{f}</b>{chip(t)}<span style="font-size: 13px">{v}</span></div>'
                    for f, t, v in REG_FIELDS) +
            '<div style="display: flex; gap: 10px; padding-top: 6px">' + field('Line under the card (TH)', 'ข้อมูลผิด? แจ้งทีมงานที่ Register Booth') + '</div>', 1) +
    section('Results per quest', 'A card shows only when that stage is on in Journey (J1). Before the guest plays it, the card says what to do.',
            ''.join(f'<div style="padding: 10px 0; border-top: 1px solid {LINE}; display: flex; align-items: center; gap: 12px; {H("dim." + k)}">'
                    f'<span style="flex: 1; display: flex; flex-direction: column; gap: 2px"><b style="font-size: 14px">{t}</b><span style="font-size: 12px; color: {MUTED}">{sub}</span></span>'
                    f'{chip(ex, "muted")}{toggle(k)}</div>' for k, t, sub, ex in QUEST_RESULTS), 2) +
    section('Finishing stage 08', '',
            setting('Counts as done', 'When the guest opens the Profile page', chip('Profile opened', 'ink')), 3)
)
J7_ASIDE = (
    phone('<b style="font-size: 20px; font-weight: 500">โปรไฟล์ของฉัน</b>' +
          soft_card('<span style="display: flex; justify-content: space-between; font-size: 12px"><b style="font-weight: 600">ข้อมูลจากการลงทะเบียน</b><span style="color: #5A5654">แก้ไขไม่ได้</span></span>'
                    '<span style="font-size: 10px; color: #5A5654; line-height: 15px">Best · #NMV-03842 · 081-•••-4821<br>Half 21K · 3–4 ครั้ง/สัปดาห์ · โซน B<br>Running · Sneakers · Nike events</span>') +
          soft_card('<b style="font-size: 12px; font-weight: 600">ผลจากแต่ละ Quest</b>' +
                    ''.join(f'<span style="display: {H("vis." + k)}; justify-content: space-between; font-size: 10px; color: #5A5654"><span>{t}</span><b style="color: #231F20; font-weight: 600">{ex}</b></span>'
                            for k, t, _s, ex in QUEST_RESULTS)) +
          '<div style="display: ' + H('vis.p_offers') + '; background: #111111; color: #FFFFFF; border-radius: 14px; padding: 10px; flex-direction: column"><span style="font-size: 10px; color: #BDBDBD">สำหรับคุณ</span><b style="font-size: 13px">Nike Pegasus 41</b></div>'
          '<span style="display: ' + H('vis.line') + '; font-size: 10px; color: #5A5654">ติดตาม Nike ทาง LINE ●</span>',
          'Guest preview (P7)') +
    stats('Profile today', [('Stage done (profile opened)', '1,104'), ('LINE follows', '642'), ('Running', '62%', 62), ('Sneakers', '48%', 48), ('Nike events', '35%', 35)])
)
J7_STATE = {'on': {'q03': True, 'q04': True, 'q05': True, 'q06': True, 'q07': True, 'p_offers': True, 'line': True}}

SETUPS = [
    ('J2-AttractSetup', '01 Attract setup — static page', '01', J2_MAIN, J2_ASIDE, J2_STATE, J2_JS, 'plainHero', 'P1-Landing', 1920),
    ('J3-PlaySetup', '03 Play setup — game list, quiz, result QR', '03', J3_MAIN, J3_ASIDE, J3_STATE, J3_JS, 'mtLabel, mtStyle, mtNext', 'T5a-Quiz-Intro', 2480),
    ('J4-CaptureSetup', '04 Capture setup — booth photos (AI, Live Gallery coming soon)', '04', J4_MAIN, J4_ASIDE, J4_STATE, '', '', 'P6-Moments', 2640),
    ('J5-AISetup', '05 AI setup — custom AI page', '05', J5_MAIN, J5_ASIDE, J5_STATE, '', '', 'T2a-AI-Detail', 1810),
    ('J6-GameSetup', '05 Game setup — 4 game types (phase 2)', '05', J6_MAIN, J6_ASIDE, J6_STATE, '', '', 'T6a-Game-Intro', 2170),
    ('J7-ProfileSetup', '08 Profile setup — registration details + results', '08', J7_MAIN, J7_ASIDE, J7_STATE, '', '', 'P7-Rewards', 1680),
]

def build_setups():
    for stem, title, code, main, aside, state, js, ret, preview, h in SETUPS:
        label = title.split(' setup')[0][3:]
        write(stem, title, 'Journey', crumb(NAV_OF.get(stem) or label), main, aside, h=h, state=state, js=js, ret=ret, tabs=code, right=save_bar(preview))   # the crumb is the menu item

# =================================================================== R1 Registration — form & runner groups
def step_row(n, title, what, chips_html, extra=''):
    return (f'<div style="padding: 12px 0; border-top: 1px solid {LINE}; display: flex; gap: 12px; align-items: flex-start">'
            f'<span style="color: {MUTED2}; padding-top: 4px">{svg("grip", 16, 3)}</span>'
            f'<span style="width: 26px; height: 26px; background: {INK}; color: #FFFFFF; display: inline-flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 800; flex: none">{n}</span>'
            f'<div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 6px"><div style="display: flex; justify-content: space-between; gap: 10px; align-items: center">'
            f'<b style="font-size: 15px">{title}</b>{btn("Edit", "secondary", icon="pencil")}</div>'
            f'<span style="font-size: 13px; color: {MUTED}; line-height: 18px">{what}</span><div style="display: flex; flex-wrap: wrap; gap: 6px">{chips_html}</div>{extra}</div></div>')

GROUPS = [('Marathon 42K', 'Marathon', 'Zone A', 'Marathon 42K', '12%'), ('Half 21K', 'Half', 'Zone B', 'Half 21K', '38%'),
          ('10K', 'Fun run', 'Zone C', 'Fun run', '27%'), ('Fun run 5K', 'Fun run', 'Zone C', 'Fun run', '23%')]

QTYPES = [('Short text', 'One line', 'Nickname'), ('Long text', 'A few lines', 'Comments'), ('Phone', 'Number pad · Thai mobile', 'Contact'),
          ('Email', 'Email keyboard', 'Contact (option)'), ('Number', 'Number pad', 'Age, bib'), ('Single choice', 'Pick one', 'Distance, how often'),
          ('Multiple choice', 'Pick any number', 'Interests'), ('Dropdown', 'Pick one from a long list', 'Province'), ('Date', 'Date picker', 'Birthday'),
          ('Consent checkbox', 'Tick to agree · versioned', 'Privacy, marketing')]

def qtype(t):
    return chip('Type: ' + t, 'blue')

R1_MAIN = (
    title_block('02 Register — form, question types & runner groups', 'Six short steps: guests sign in with CAPTURES ID (common profile, asked once per person), then answer this event’s own questions. Every question has a type that sets how guests answer on the phone and how the answer is stored and filtered. '
                'Phone is the main contact (Move Pass by SMS). Distance becomes a runner group and a start zone.') +
    section('The 6 steps guests see', 'Steps 2–3 belong to CAPTURES ID (common profile, same for every event). Steps 4–6 are this event’s own — drag to reorder 4–5. Event answers show read-only on the guest’s Profile page (08).',
            step_row(1, 'Welcome', 'Shows the Move Pass they are about to get. No question.', chip('No question', 'muted')) +
            step_row(2, 'Sign in with CAPTURES ID', 'Phone + 6-digit SMS code. A returning member is recognised here; a new phone creates a CAPTURES ID.',
                     qtype('Phone') + chip('SMS code (OTP)', 'ink') + chip('Common · CAPTURES ID', 'volt')) +
            step_row(3, 'CAPTURES ID profile', 'Returning members see their common profile filled in and just confirm. New members give a nickname and accept the CAPTURES ID privacy notice once (table below).',
                     chip('Common · CAPTURES ID', 'volt') + chip('Not asked again in later events', 'muted')) +
            step_row(4, 'Distance + how often', 'Sets the runner group and start zone (table below).',
                     qtype('Single choice') + ''.join(chip(d) for d, *_ in GROUPS) + chip('required', 'ink'),
                     toggle_row('freq', 'Also ask how often they run (type: Single choice)', '1–2 times a week · 3–4 · 5+  (optional answer)')) +
            step_row(5, 'Interests', '“What do you want to see?” Used for offers (M1), the dashboard and exports.',
                     qtype('Multiple choice') + ''.join(chip(i) for i in ['Running', 'Sneakers', 'Football', 'Training', 'Nike events']) + chip('optional', 'muted')) +
            step_row(6, 'Event consents', 'Two separate, versioned consents for this brand. Wording and versions live in Consent & privacy.',
                     qtype('Consent checkbox') + chip('Share with Nike v3.0 · required', 'ink') + chip('Nike marketing v2.1 · optional') +
                     f'<a href="S2-ConsentPrivacy.dc.html" style="font-size: 12px; font-weight: 600; align-self: center">Edit wording →</a>') +
            btn('Add an event question', 'secondary', icon='plus'), 1) +
    section('Standard profile — CAPTURES ID', 'The guest’s common profile: filled once per person and reused at every event. Nickname and phone are always there. Switch on what Nike also needs — a guest whose CAPTURES ID already has it is not asked again, and Nike’s team sees only the fields switched on here.',
            f'<div style="display: grid; grid-template-columns: 1.1fr 1fr 0.8fr 1.4fr; gap: 10px; {CAPS}; font-size: 10px; color: {MUTED}"><span>Field</span><span>Type</span><span>When on</span><span>Ask for it · Nike sees it</span></div>' +
            ''.join(f'<div style="display: grid; grid-template-columns: 1.1fr 1fr 0.8fr 1.4fr; gap: 10px; align-items: center; padding: 8px 0; border-top: 1px solid {LINE}">'
                    f'<b style="font-size: 14px; display: flex; align-items: center; gap: 6px"><span style="color: {MUTED2}">{svg("lock", 13)}</span>{f}</b><span>{qtype(t)}</span>'
                    f'<span style="font-size: 13px; color: {MUTED}">{req}</span><span style="display: flex; align-items: center; gap: 8px">{share}</span></div>'
                    for f, t, req, share in [('Nickname', 'Short text', 'Always', chip('Always', 'ink')), ('Phone', 'Phone + SMS code', 'Always · sign-in', chip('Always · masked for most roles', 'ink')),
                                             ('Email', 'Email', 'Must be filled to join', toggle('c_email')), ('Birth year', 'Number', 'Must be filled to join', toggle('c_birth')),
                                             ('Gender', 'Single choice', '“Prefer not to say” is an answer', toggle('c_gender'))]) +
            note('These answers live on the CAPTURES ID, not in this event’s questions — add an event question above only for something that belongs to this event alone. Guests who joined before a switch was turned on are not asked again; switching a field off hides it from Nike’s team again.'), 2) +
    section('Question types you can use', 'Pick a type when you add or edit a question. Choice types keep a fixed list of answers, so they can be counted and used for targeting.',
            f'<div style="display: grid; grid-template-columns: 1fr 1.3fr 1.2fr; gap: 10px; {CAPS}; font-size: 10px; color: {MUTED}"><span>Type</span><span>Guest sees</span><span>Used here for</span></div>' +
            ''.join(f'<div style="display: grid; grid-template-columns: 1fr 1.3fr 1.2fr; gap: 10px; align-items: center; padding: 6px 0; border-top: 1px solid {LINE}">'
                    f'<span>{chip(t, "blue")}</span><span style="font-size: 13px">{g}</span><span style="font-size: 13px; color: {MUTED}">{u}</span></div>' for t, g, u in QTYPES), 3) +
    section('Runner groups & start zones', 'From the distance answer. Guests see their group and zone on the Move Pass (P3).',
            f'<div style="display: grid; grid-template-columns: 1.2fr 1fr 1fr 1.2fr 80px; gap: 10px; {CAPS}; font-size: 10px; color: {MUTED}; padding-top: 4px">'
            '<span>Distance answer</span><span>Runner group</span><span>Start zone</span><span>Suggested frame (04)</span><span style="text-align: right">Guests</span></div>' +
            ''.join(f'<div style="display: grid; grid-template-columns: 1.2fr 1fr 1fr 1.2fr 80px; gap: 10px; align-items: center; padding-top: 6px; border-top: 1px solid {LINE}">'
                    f'<b style="font-size: 14px">{d}</b>{select("", g)}{select("", z)}{select("", f)}<span style="{MONO}; font-size: 13px; text-align: right">{n}</span></div>'
                    for d, g, z, f, n in GROUPS).replace('<span style="font-size: 12px; color: #5C5C66"></span>', '') +
            toggle_row('change', 'Guests can change their group later', 'From the Move Pass page; the start zone follows the group'), 4)
)
R1_ASIDE = (
    phone('<div style="display: flex; justify-content: space-between; font-size: 11px; color: #5A5654"><span>ขั้น 4 จาก 6</span><span>Nike</span></div>'
          '<b style="font-size: 20px; font-weight: 500">What’s your distance?</b>'
          '<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px">' +
          ''.join(f'<span style="border-radius: 14px; padding: 8px; font-size: 12px; {"border: 2px solid #231F20; background: #F2F8D9" if d == "Half 21K" else "border: 1px solid #E4E1DA; background: #FFFFFF"}"><b style="font-weight: 600">{d}</b></span>' for d, *_ in GROUPS) + '</div>'
          '<div style="display: ' + H('vis.freq') + '; flex-direction: column; gap: 4px"><span style="font-size: 12px; font-weight: 500">วิ่งบ่อยแค่ไหน?</span><div style="display: flex; gap: 4px">'
          + ''.join(f'<span style="font-size: 10px; padding: 4px 8px; border-radius: 999px; {"background: #231F20; color: #FFFFFF" if t == "3–4 ครั้ง" else "border: 1px solid #E4E1DA"}">{t}</span>' for t in ['1–2 ครั้ง/สัปดาห์', '3–4 ครั้ง', '5+ ครั้ง']) + '</div></div>'
          + soft_card('<span style="font-size: 10px; color: #5A5654">บน Move Pass</span><b style="font-size: 14px; font-weight: 600">Half · โซนปล่อยตัว B</b>') + soft_btn('Next'), 'Guest preview (P2, step 4)') +
    stats('Registration today', [('Started', '2,690'), ('Got a Move Pass', '2,418 · 90%', 90), ('Phone as contact', '94%', 94), ('Email instead', '6%', 6),
                                 ('Half', '38%', 38), ('Fun run (10K + 5K)', '50%', 50), ('Marathon', '12%', 12), ('Picked at least one interest', '81%', 81)])
)
R1_STATE = {'on': {'freq': True, 'change': True, 'c_email': True, 'c_birth': True, 'c_gender': False}}

# =================================================================== R2 Registration — Move Pass & messages
def template(name, channel, text, count, vars_):
    return (f'<div style="border-top: 1px solid {LINE}; padding: 12px 0; display: flex; flex-direction: column; gap: 8px">'
            f'<div style="display: flex; justify-content: space-between; align-items: center; gap: 8px"><b style="font-size: 14px">{name}</b><span style="display: flex; gap: 6px">{chip(channel, "ink")}{chip(count, "muted")}</span></div>'
            f'<div style="min-height: 38px; padding: 9px 12px; border: 1px solid {BORDER}; background: #FFFFFF; font-size: 13px; line-height: 19px">{text}</div>'
            f'<div style="display: flex; flex-wrap: wrap; gap: 6px; align-items: center"><span style="font-size: 12px; color: {MUTED}">Fills in:</span>{"".join(chip(v, "blue") for v in vars_)}</div></div>')

R2_MAIN = (
    title_block('02 Register — Move Pass & messages', 'The pass guests get, the SMS that brings it, and what happens on a duplicate or a lost phone.') +
    section('Move Pass', 'One pass per guest for this event; the Member ID stays the same across events.',
            '<div style="display: flex; gap: 10px">' + field('Pass number', '#NMV-·····', True, 'Prefix + 5 digits, e.g. #NMV-03842') + select('Shows on the pass', 'Nickname · group · start zone') + '</div>' +
            setting('QR code', 'Signed, works only at this event, no personal data inside', chip('Signed token', 'ink')) +
            setting('Re-issue', 'Makes a new QR and link; the old ones stop working', chip('Rotates token', 'ink')) +
            toggle_row('save', 'Show “บันทึกบัตร” (save the pass to the phone)') +
            toggle_row('bright', 'Show “เพิ่มความสว่าง” (brighter screen for scanning)'), 1) +
    section('Messages', 'SMS is the default. Thai SMS fits 70 characters; longer messages cost two.',
            '<div style="display: flex; gap: 10px">' + field('SMS sender name', 'Nike', hint='Approved by the SMS gateway') + select('Cost', '฿0.90 per SMS') + '</div>' +
            template('Move Pass ready', 'SMS', 'Nike: Move Pass ของ {nickname} พร้อมแล้ว ✓ เปิดบัตร: {link}', '58 / 70 · 1 SMS', ['{nickname}', '{link}']) +
            template('Sent again (duplicate)', 'SMS', 'Nike: นี่คือ Move Pass เดิมของ {nickname} — เปิดบัตร: {link}', '55 / 70 · 1 SMS', ['{nickname}', '{link}']) +
            template('Recovery code', 'SMS', 'รหัส {code} ใช้กู้คืน Move Pass ภายใน 5 นาที — ห้ามบอกใคร', '50 / 70 · 1 SMS', ['{code}']) +
            toggle_row('email', 'Email versions for guests who chose email', 'Same wording, with the pass QR as an image'), 2) +
    section('Rules', '',
            setting('Same phone registers again', 'No second record — the same pass is sent again', chip('Resend existing pass', 'ink')) +
            setting('Lost the pass', 'P8 Help: 6-digit SMS code, expires in 5 minutes, resend after 60 s', chip('SMS code', 'ink')) +
            setting('Registration window', 'Sat 24 Oct 2026', chip('11:00 – 21:00', 'ink')) +
            toggle_row('pre', 'Open pre-registration from Tue 20 Oct', 'Guests get the pass early; booths open at 11:00') +
            toggle_row('kiosk', 'Kiosk mode at the Register Booth', 'A shared tablet that resets after each guest'), 3)
)
R2_ASIDE = (
    phone('<span style="font-size: 10px; color: #5A5654; align-self: center">SMS · Nike</span>'
          '<div style="align-self: flex-start; max-width: 88%; background: #FFFFFF; border-radius: 16px 16px 16px 4px; padding: 10px 12px; font-size: 12px">Nike: Move Pass ของ Best พร้อมแล้ว ✓<br><span style="color: #5A5654">เปิดบัตร: nike.mv/03842</span></div>'
          '<div style="background: #111111; color: #FFFFFF; border-radius: 18px; padding: 12px; display: flex; flex-direction: column; align-items: center; gap: 8px">'
          '<span style="align-self: stretch; display: flex; justify-content: space-between; font-size: 11px"><b>Move Pass</b><span style="color: #CEFF00">● พร้อมใช้</span></span>'
          f'<span style="background: #FFFFFF; padding: 6px; display: inline-flex">{qr(96)}</span><b style="font-size: 15px">#NMV-03842</b>'
          '<span style="font-size: 10px; color: #BDBDBD">Best · Half · โซน B</span>'
          '<span style="display: ' + H('vis.save') + '; height: 26px; padding: 0 12px; border-radius: 999px; background: #CEFF00; color: #111111; font-size: 11px; align-items: center">บันทึกบัตร</span></div>',
          'Guest preview (SMS → P3)') +
    stats('Messages today', [('SMS sent', '2,486'), ('Delivered', '99.2%', 99), ('Duplicates resent', '68'), ('Recovery codes', '41'), ('Email passes', '146')])
)
R2_STATE = {'on': {'save': True, 'bright': True, 'email': True, 'pre': True, 'kiosk': False}}

# =================================================================== S1 Team & roles
ROLES = ['Event Admin', 'Organizer', 'Booth Staff', 'Live Gallery Reviewer', 'Viewer']
MEMBERS = [('KC', 'Krit C.', 'krit@captures.co', ['Event Admin'], 'All events', 'Active'),
           ('PA', 'Ploy A.', 'ploy@captures.co', ['Organizer'], 'Nike Move Bangkok', 'Active'),
           ('BS', 'Beam S.', 'beam@captures.co', ['Booth Staff'], 'Play Booth · Captures booth', 'On shift'),
           ('FJ', 'Fah J.', 'fah@captures.co', ['Booth Staff', 'Live Gallery Reviewer'], 'Play Booth · Live Gallery', 'On shift'),
           ('TL', 'Ton L.', 'ton@agency.example', ['Viewer'], 'Nike Move Bangkok · reports only', 'Active')]
# capability, then one mark per role: y = yes, m = masked / limited, - = no
CAPS_MATRIX = [
    ('Set up the journey and stage setups (J1–J7)', 'yy---'), ('Edit the registration form and messages (R1, R2)', 'yy---'),
    ('Run booth and staff screens (B3, B7)', 'yyy--'), ('Review the Live Gallery and export for the projector (B6)', 'yy-y-'),
    ('See nicknames, Member IDs and stage progress', 'yymy-'),
    ('See phone numbers and emails', 'ym---'), ('See reports and the dashboard', 'yy--y'), ('Export participant data (consent-checked)', 'ym---'),
    ('Manage the team and roles', 'y----')]

def mark(c):
    return {'y': f'<span style="color: {VTEXT}">{svg("check", 16, 3)}</span>', 'm': chip('masked', 'muted'), '-': f'<span style="color: {MUTED2}">—</span>'}[c]

S1_MAIN = (
    title_block('Team & roles', 'Who can do what, with the least access each job needs. Contact details stay masked unless a role allows them. Every grant is logged.',
                btn('Invite someone', 'primary', icon='plus')) +
    section('People', '6 people · Nike Thailand',
            f'<div style="display: grid; grid-template-columns: minmax(0, 1.6fr) minmax(0, 1.6fr) minmax(0, 1.4fr) 110px; gap: 12px; {CAPS}; font-size: 10px; color: {MUTED}"><span>Name</span><span>Role</span><span>Where</span><span>Status</span></div>' +
            ''.join(f'<div style="display: grid; grid-template-columns: minmax(0, 1.6fr) minmax(0, 1.6fr) minmax(0, 1.4fr) 110px; gap: 12px; align-items: center; padding-top: 10px; border-top: 1px solid {LINE}">'
                    f'<span style="display: flex; align-items: center; gap: 10px; min-width: 0"><span style="width: 32px; height: 32px; border-radius: 50%; background: {G3}; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 800; flex: none">{ini}</span>'
                    f'<span style="display: flex; flex-direction: column; min-width: 0"><b style="font-size: 14px">{n}</b><span style="font-size: 12px; color: {MUTED}; overflow: hidden; text-overflow: ellipsis">{e}</span></span></span>'
                    f'<span style="display: flex; flex-wrap: wrap; gap: 4px">{"".join(chip(r, "ink") for r in roles)}</span><span style="font-size: 13px; color: {MUTED}">{where}</span>'
                    f'{chip(stt, "ok" if stt in ("Active", "On shift") else "warn")}</div>' for ini, n, e, roles, where, stt in MEMBERS), 1) +
    section('What each role can do', 'Reward Staff was removed with rewards (22 Oct 2026).',
            f'<div style="display: grid; grid-template-columns: minmax(0, 2.4fr) repeat(6, minmax(0, 1fr)); gap: 8px; align-items: end; {CAPS}; font-size: 10px; color: {MUTED}">'
            '<span>Can…</span>' + ''.join(f'<span style="text-align: center; line-height: 13px">{r}</span>' for r in ROLES) + '</div>' +
            ''.join(f'<div style="display: grid; grid-template-columns: minmax(0, 2.4fr) repeat(6, minmax(0, 1fr)); gap: 8px; align-items: center; padding: 8px 0; border-top: 1px solid {LINE}">'
                    f'<span style="font-size: 13px">{cap}</span>' + ''.join(f'<span style="display: flex; justify-content: center">{mark(c)}</span>' for c in marks) + '</div>'
                    for cap, marks in CAPS_MATRIX), 2)
)
S1_ASIDE = (
    section('New roles for this journey', '',
            ''.join(setting(r, s, '') for r, s in [('Booth Staff', 'Captures console (B3) and the Play Booth phone (B7). Sees nicknames only.'),
                                                   ('Live Gallery Reviewer', 'Approves, hides and exports photos (B6). Sees the photo, nickname and initial.')])) +
    section('Staff sign-in on the day', '', note('Booth Staff open B3 / B7 with a 6-digit shift code from the Event Admin; codes end at 21:30. Lost phone → revoke the code here.', 'lock'))
)

# =================================================================== S2 Consent & privacy
def consent_card(title, version, need, text, bullets, status):
    return (f'<section style="background: #FFFFFF; border: 1px solid {LINE}; padding: 18px 20px; display: flex; flex-direction: column; gap: 10px">'
            f'<div style="display: flex; justify-content: space-between; align-items: center; gap: 10px"><div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap">'
            f'<h2 style="margin: 0; font-size: 17px; font-weight: 800">{title}</h2>{chip(version, "ink")}{chip(need, "muted")}</div>{chip(status, "ok")}</div>'
            f'<div style="padding: 10px 12px; border: 1px solid {BORDER}; font-size: 13px; line-height: 20px; background: #FFFFFF">{text}</div>'
            + ''.join(f'<span style="font-size: 12px; color: {MUTED}; line-height: 17px">• {b}</span>' for b in bullets) +
            f'<div style="display: flex; gap: 8px">{btn("Edit wording", "secondary", icon="pencil")}{btn("Version history", "secondary")}</div></section>')

S2_MAIN = (
    title_block('Consent & privacy', 'Two layers. CAPTURES ID asks its own privacy notice once per person (the same for every event). This event asks its own consents for Nike. '
                'Each is versioned; new wording makes a new version and guests are asked again next time.') +
    consent_card('CAPTURES ID privacy notice', 'v1.0', 'Platform · once at sign-up', 'CAPTURES ID เก็บข้อมูลกลาง (ชื่อเล่น เบอร์ อีเมล ปีเกิด เพศ) เพื่อให้คุณใช้บัญชีเดียวเข้าได้หลายงาน · แต่ละงานจะขอแยกว่าจะแชร์อะไร · ลบบัญชีได้ทุกเมื่อ',
                 ['Owned by CAPTURES; read-only here. Brands can’t change it.', 'Deleting a CAPTURES ID removes the common profile and leaves every event.'], 'Accepted · 12,840 members') +
    consent_card('Share with Nike', 'v3.0', 'Required to join this event', 'ใช้ข้อมูลเพื่อจัดกิจกรรมนี้ ส่งรูป และสรุปสิ่งที่คุณเล่น · ข้อมูลเก็บถึง 24 ม.ค. 2570 แล้วลบอัตโนมัติ',
                 ['Asked at registration step 6. Nike receives the common fields chosen in R1 + this event’s answers and results — never other events.', 'Withdrawing = leaving the event (delete request). QR codes carry no personal data.'], 'Given · 2,418') +
    consent_card('Marketing', 'v2.1', 'Optional', 'รับข่าวสารและข้อเสนอจาก Nike ทาง SMS / LINE · ปิดได้ทุกเมื่อ',
                 ['Gates marketing messages from the brand (SMS, LINE, email).', 'Channels: SMS, LINE (when connected), email. Withdrawing stops messages at once.'], 'Given · 1,624 · 67%') +
    consent_card('Live Gallery display', 'v1.0', 'Optional · per photo', 'ยินยอมให้แสดงรูปนี้บนจอ Live Gallery · คนในงานจะเห็นรูปนี้บนจอใหญ่ · ไม่แสดงชื่อเต็มหรือเบอร์ · ถอนได้ทุกเมื่อ',
                 ['Asked each time a guest sends a photo (stage 06). Staff check photos before they show (B6).', 'Withdrawing takes the photo off the list at once; the next export leaves it out.'], 'Given · 612 photos') +
    section('Keeping and deleting data', '',
            setting('Event data and photos', 'Deleted automatically after this date', chip('24 Jan 2027 · 24 ม.ค. 2570', 'ink')) +
            setting('Consent records', 'Kept as proof of consent, without photos', chip('5 years', 'ink')) +
            setting('Copy or delete requests', 'From the guest’s privacy page (P5); answer within 30 days', chip('2 open', 'warn')) +
            setting('Across events', 'The common profile belongs to CAPTURES ID and is reused by every event; event data never crosses events', chip('Fixed rule', 'ink')) +
            toggle_row('ask', 'Ask again after a new version', 'Guests confirm the new wording next time they open their pass'))
)
S2_ASIDE = (
    phone('<b style="font-size: 18px; font-weight: 500">ข้อมูลของคุณใช้ทำอะไรบ้าง</b>' +
          soft_card('<b style="font-size: 12px; font-weight: 600">แชร์ข้อมูลให้ Nike v3.0</b><span style="font-size: 10px; color: #5A5654">จำเป็นสำหรับงานนี้ · เก็บถึง 24 ม.ค. 2570</span>') +
          ''.join(soft_card(f'<div style="display: flex; justify-content: space-between; align-items: center; gap: 8px"><span style="display: flex; flex-direction: column"><b style="font-size: 12px; font-weight: 600">{t}</b>'
                            f'<span style="font-size: 10px; color: #5A5654">{s}</span></span><span style="width: 32px; height: 18px; border-radius: 9px; background: {"#231F20" if on else "#E4E1DA"}; flex: none"></span></div>')
                  for t, s, on in [('รับข่าวสารและข้อเสนอจาก Nike', 'v2.1 · ไม่บังคับ', True), ('แสดงรูปบนจอ Live Gallery', 'v1.0 · ไม่บังคับ', False)]) +
          soft_card('<b style="font-size: 12px; font-weight: 600">ขอสำเนาหรือขอลบข้อมูล</b><span style="font-size: 10px; color: #5A5654">ตอบกลับภายใน 30 วัน</span>'), 'Guest preview (P5)') +
    stats('Consents today', [('Share with Nike v3.0', '2,418 · 100%', 100), ('Joined with an existing CAPTURES ID', '412 · 17%', 17), ('Marketing v2.1', '1,624 · 67%', 67), ('Marketing withdrawn', '23'), ('Live Gallery photos sent', '612'), ('Display consent withdrawn', '9')])
)
S2_STATE = {'on': {'ask': True}}

# =================================================================== S3 Integrations & API
def integration(icon, name, sub, status, kind, body, action):
    return (f'<section style="background: #FFFFFF; border: 1px solid {LINE}; padding: 16px 18px; display: flex; flex-direction: column; gap: 10px">'
            f'<div style="display: flex; gap: 10px; align-items: center"><span style="width: 36px; height: 36px; background: {INK}; color: {VOLT}; display: flex; align-items: center; justify-content: center; flex: none">{svg(icon, 18)}</span>'
            f'<span style="flex: 1; min-width: 0; display: flex; flex-direction: column"><b style="font-size: 15px">{name}</b><span style="font-size: 12px; color: {MUTED}">{sub}</span></span>{chip(status, kind)}</div>'
            f'<div style="display: flex; flex-direction: column; gap: 4px; font-size: 13px; color: {MUTED}; line-height: 18px">{body}</div><div style="display: flex; gap: 8px">{action}</div></section>')

S3_MAIN = (
    title_block('Integrations & API', 'The services the journey depends on. Booth and staff-QR calls are safe to retry: each one carries a session ID, so a repeat never double-counts.') +
    '<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px">' +
    integration('chat', 'SMS gateway', 'Move Pass, duplicates, recovery codes', 'Connected', 'ok',
                '<span>Sender name “Nike” approved · ฿0.90 per SMS</span><span>Today 2,486 sent · 99.2% delivered</span>', btn('Settings', 'secondary') + btn('Send a test SMS', 'secondary')) +
    integration('users', 'LINE Official Account', 'LINE follow on the Profile page · marketing by LINE', 'Not connected', 'warn',
                '<span>Needed for the follow switch in 08 Profile (J7).</span><span>Connect with the brand’s LINE OA admin login.</span>', btn('Connect LINE OA', 'primary')) +
    integration('booth', 'Captures booths', 'Booth connector · heartbeat every 30 s', '5 online · 1 busy', 'ok',
                '<span>K1 LED · B-06 Play (staff phone) · B-04 Captures · K4 Game · AI on phones</span><span>Offline after 90 s without a heartbeat; sessions sync when back.</span>', btn('Open booth registry', 'secondary', href='B1-BoothRegistry.dc.html')) +
    integration('ai', 'AI provider', '05 AI worlds, image + 6 s video', 'Not chosen', 'muted',
                '<span>Open decision: provider, time-out and data terms.</span><span>Until then the AI stage runs on sample output.</span>', btn('See AI setup', 'secondary', href='J5-AISetup.dc.html')) +
    integration('screen', 'Live Gallery → projector', 'The slideshow runs outside {{productName}}', 'File export', 'blue',
                '<span>ZIP of approved photos + order.csv; removed.csv lists withdrawn ones.</span><span>Last export 14:30 · 81 photos.</span>', btn('Open Live Gallery', 'secondary', href='B6-LiveGallery.dc.html')) +
    integration('chat', 'Email', 'Only for guests who chose email', 'Connected', 'ok',
                '<span>From “Nike Move Bangkok” · 146 passes sent today.</span>', btn('Settings', 'secondary')) +
    '</div>' +
    section('Webhooks', 'Send events to your own systems. No reward or points events exist any more.',
            ''.join(setting(f'<span style="{MONO}; font-size: 13px">{e}</span>', d, chip(s, k)) for e, d, s, k in [
                ('member.registered', 'A guest got a Move Pass', 'On', 'ok'), ('stage.done', 'A guest finished a stage (01–08), with the result', 'On', 'ok'),
                ('consent.changed', 'Marketing or display consent given / withdrawn', 'On', 'ok'), ('gallery.approved', 'A Live Gallery photo was approved or hidden', 'Off', 'muted')]) +
            '<div style="display: flex; gap: 10px; padding-top: 6px">' + field('Endpoint', 'https://crm.nike-th.example/hooks/captures', True) + '</div>')
)
S3_ASIDE = (
    section('API keys', '', ''.join(setting(n, s, chip(c, 'muted')) for n, s, c in [('Booth connector', 'Used by booths and staff phones', '••••4F7Q'), ('Reporting (read-only)', 'Agency dashboard', '••••9K2D')]) +
            btn('Create a key', 'secondary', icon='plus')) +
    section('Recent errors', 'Last 24 hours', ''.join(setting(t, d, chip(k, kind)) for t, d, k, kind in [
        ('14:21', 'AI page time-out → retried, saved', 'Recovered', 'ok'), ('13:58', 'SMS to 08•-•••-1290 not delivered', 'Resent', 'warn'),
        ('12:40', 'Staff QR scanned twice · same session', 'Ignored', 'muted')]))
)

REG_SETTINGS = [
    ('R1-FormBuilder', 'Registration — form & runner groups', 'Registration', crumb(('Registration', 'R1-FormBuilder'), 'Form & runner groups'), R1_MAIN, R1_ASIDE, R1_STATE, 'event', (REG_TABS, 'R1-FormBuilder'), 'P2-Register', 2800),
    ('R2-RegistrationSettings', 'Registration — Move Pass & messages', 'Registration', crumb(('Registration', 'R1-FormBuilder'), 'Move Pass & messages'), R2_MAIN, R2_ASIDE, R2_STATE, 'event', (REG_TABS, 'R2-RegistrationSettings'), 'P3-Pass', 1800),
    ('S1-TeamRoles', 'Settings — team & roles', 'Team & roles', crumb(('Settings', 'S1-TeamRoles'), 'Team & roles'), S1_MAIN, S1_ASIDE, None, 'settings', None, None, 1480),
    ('S2-ConsentPrivacy', 'Settings — consent & privacy', 'Consent & privacy', crumb(('Settings', 'S1-TeamRoles'), 'Consent & privacy'), S2_MAIN, S2_ASIDE, S2_STATE, 'settings', None, 'P5-Privacy', 1620),
    ('S3-Integrations', 'Settings — integrations & API', 'Integrations & API', crumb(('Settings', 'S1-TeamRoles'), 'Integrations & API'), S3_MAIN, S3_ASIDE, None, 'settings', None, None, 1400),
]

def build_reg_settings():
    for stem, title, current, cr, main, aside, state, nav, sub, preview, h in REG_SETTINGS:
        right = save_bar(preview) if preview else btn('Save', 'primary', icon='check')
        write(stem, title, current, cr, main, aside, h=h, state=state, subtabs=sub, nav=nav, right=right)

# =================================================================== A1 Members — CAPTURES ID (platform, CAPTURES staff only) · 24 Oct 2026
MEMBERS = [('Best', 'CAP-7K2M-Q9X4', '081-•••-4821', 'Nike Move Bangkok · Kinetic Night Run', '2', '17 Oct 2026'),
           ('Nattaya', 'CAP-3H8D-L2W7', '086-•••-1190', 'Kinetic Night Run · Sunrise Yoga Fest', '2', '28 Sep 2026'),
           ('Nat', 'CAP-9P4Q-T6M1', '089-•••-1172', 'Nike Move Bangkok', '1', '24 Oct 2026'),
           ('Pond', 'CAP-5R2V-K8J3', '086-•••-5530', 'Nike Move Bangkok · Court Kings 3x3', '2', '12 Sep 2026'),
           ('Fai', 'CAP-1X7N-B4C9', '092-•••-0418', 'Nike Move Bangkok', '1', '24 Oct 2026'),
           ('Ton', 'CAP-8L3F-W5Z2', '084-•••-7765', 'Trailhead Expo 2026', '1', '22 Oct 2026')]
A1_COLS = '1fr 1.2fr 1fr 2.2fr 60px 1fr'
A1_MAIN = (
    title_block('Members — CAPTURES ID', 'Everyone with a CAPTURES ID, across all events. The common profile lives here; each event keeps its own answers, results and consents. '
                'Only CAPTURES staff see this page — brand teams see their own event’s participants (R3).', chip('CAPTURES staff only', 'ink')) +
    '<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px">' +
    ''.join(f'<div style="background: #FFFFFF; border: 1px solid {LINE}; padding: 14px 16px; display: flex; flex-direction: column; gap: 4px"><span style="font-size: 12px; color: {MUTED}">{l}</span>'
            f'<b style="{MONO}; font-size: 22px">{v}</b><span style="font-size: 12px; color: {MUTED}">{sub}</span></div>'
            for l, v, sub in [('Members', '12,840', 'all time'), ('New this week', '2,106', 'mostly Nike Move'), ('In 2+ events', '1,930', '15% come back'), ('Deleted this month', '14', 'by the member')]) + '</div>' +
    section('All members', 'Search by nickname, phone or CAPTURES ID. Opening a member is logged.',
            '<div style="display: flex; gap: 10px">' + field('Search', 'Nickname, phone or CAP-…') + select('Event', 'All events') + select('Joined', 'Any time') + '</div>' +
            f'<div style="display: grid; grid-template-columns: {A1_COLS}; gap: 10px; {CAPS}; font-size: 10px; color: {MUTED}; padding-top: 6px">'
            '<span>Member</span><span>CAPTURES ID</span><span>Phone</span><span>Events</span><span>#</span><span>Since</span></div>' +
            ''.join(f'<div style="display: grid; grid-template-columns: {A1_COLS}; gap: 10px; align-items: center; padding: 9px 0; border-top: 1px solid {LINE}; {"background: #F7FBE6" if i == 0 else ""}">'
                    f'<b style="font-size: 14px">{n}</b><span style="{MONO}; font-size: 12px">{cid}</span><span style="{MONO}; font-size: 12px">{ph}</span>'
                    f'<span style="font-size: 13px; color: {MUTED}">{ev}</span><span style="{MONO}; font-size: 13px">{k}</span><span style="font-size: 13px; color: {MUTED}">{since}</span></div>'
                    for i, (n, cid, ph, ev, k, since) in enumerate(MEMBERS)), 1) +
    section('Who sees what', '',
            setting('CAPTURES staff', 'Common profile + list of events joined (not the answers inside an event)', chip('A1', 'ink')) +
            setting('Brand team (e.g. Nike)', 'Their own participants only: common fields chosen in R1 + their event’s data', chip('R3 · R4', 'ink')) +
            setting('The member', 'Everything about themselves, in My CAPTURES ID', chip('H3', 'ink')), 2)
)
A1_ASIDE = (
    section('Best', 'CAP-7K2M-Q9X4 · since 17 Oct 2026',
            ''.join(setting(k, '', f'<span style="font-size: 13px">{v}</span>') for k, v in [('Nickname', 'Best'), ('Phone', '081-•••-4821 · verified'), ('Email', 'best.k@example.com'),
                                                                                         ('Birth year', '2541'), ('Gender', 'Not given')]) +
            btn('Show full phone (logged)', 'secondary', icon='eye')) +
    section('Events joined', 'Event data stays inside each event',
            setting('Nike Move Bangkok', '24 Oct · share v3.0 ✓ · marketing v2.1 ✓', btn('Open R4', 'secondary', href='R4-Participant360.dc.html')) +
            setting('Kinetic Night Run', '17 Oct · share v2.0 ✓ · marketing ✗', chip('Completed', 'muted'))) +
    section('Platform consent & requests', '', setting('CAPTURES ID privacy', 'v1.0 · accepted 17 Oct 2026', chip('Given', 'ok')) +
            setting('Copy / delete requests', 'None', '') +
            note('Deleting a CAPTURES ID removes the common profile and leaves every event; each event deletes its own data on its own date.', 'lock'))
)

# =================================================================== A2 Team sign-in (25 Oct 2026) — CAPTURES staff and brand teams use the same door
A2 = (
    '<div style="display: grid; grid-template-columns: 480px minmax(0, 1fr); gap: 48px; align-items: start">'
    f'<section style="background: #FFFFFF; border: 1px solid {LINE}; padding: 32px; display: flex; flex-direction: column; gap: 16px">'
    '<div style="width: 44px; height: 44px; background: #CCFF00; display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: 24px">C</div>'
    '<h1 style="margin: 0; font-size: 30px; font-weight: 800; letter-spacing: -0.03em">Sign in to {{productName}}</h1>'
    f'<span style="font-size: 14px; color: {MUTED}">For CAPTURES staff and brand teams. Guests never sign in here.</span>' +
    field('Work email', 'ploy@captures.co') +
    f'<span style="font-size: 13px; color: {MUTED}">We send a 6-digit code to this email. No passwords.</span>' +
    '<div style="display: flex; gap: 8px">' + ''.join(f'<span style="flex: 1; height: 48px; border: 1px solid {BORDER}; display: flex; align-items: center; justify-content: center; {MONO}; font-size: 20px; font-weight: 700">{c}</span>' for c in '3071  ') + '</div>' +
    btn('Sign in', 'primary', href='E1-EventsOverview.dc.html') +
    note('Optional for CAPTURES staff: sign in with the company Google account. Two-step check is on for Event Admins.', 'lock') +
    '</section>'
    '<div style="display: flex; flex-direction: column; gap: 16px">' +
    section('Who lands where', 'One sign-in, then each person sees only what their role allows (S1).',
            ''.join(setting(a, b, chip(c, 'ink')) for a, b, c in [
                ('CAPTURES staff (krit@captures.co)', 'All events, Members (A1), booths, settings', 'Events E1'),
                ('Agency viewer (ton@agency.example)', 'Only Nike Move Bangkok reports', 'Reports D1')])) +
    section('Brand teams', 'Invited by CAPTURES from Team & roles (S1).',
            setting('Sees', 'Their own event only — never Members (A1) or other brands', chip('Event scope', 'ink')) +
            setting('Contact details', 'Masked unless the role allows them', chip('Masked', 'muted')) +
            setting('Every sign-in', 'Written to the audit log', chip('Logged', 'muted'))) + '</div></div>'
)

# =================================================================== M2 Promotions approval (25 Oct 2026)
PROMOS = [('Nike Pegasus 41 — try at Nike Store Siam', 'Featured · Speed · Running', 'Mint W.', '14:05', 'Waiting', 'warn'),
          ('Nike Run Club — Thursday night run', 'Card · all groups', 'Mint W.', '12:40', 'Approved · live', 'ok'),
          ('Store 15% off until 30 Nov', 'Card · everyone in the event', 'Mint W.', '11:20', 'Approved · live', 'ok'),
          ('Air Max day pre-order', 'Card · Sneakers', 'Mint W.', '10:02', 'Changes asked', 'warn')]
M2_MAIN = (
    title_block('Promotions — approval', 'Every offer is checked by the brand’s approver before guests see it. Editors (M1) send it here; approvers approve or ask for changes. '
                'CAPTURES staff can pause any offer at any time.', btn('Back to promotions (M1)', 'secondary', href='M1-Promotions.dc.html')) +
    section('Waiting and recent', '1 waiting · 3 decided today',
            ''.join(f'<div style="display: grid; grid-template-columns: minmax(0, 2fr) 1.2fr 0.8fr 0.6fr 1fr; gap: 12px; align-items: center; padding: 10px 0; border-top: 1px solid {LINE}; {"background: #FFF8E8" if i == 0 else ""}">'
                    f'<b style="font-size: 14px">{t}</b><span style="font-size: 13px; color: {MUTED}">{w}</span><span style="font-size: 13px">{who}</span>'
                    f'<span style="{MONO}; font-size: 12px; color: {MUTED}">{at}</span><span>{chip(st, k)}</span></div>'
                    for i, (t, w, who, at, st, k) in enumerate(PROMOS)), 1) +
    section('Review: Nike Pegasus 41', 'Sent by Mint W. at 14:05 · featured slot',
            setting('Shown to', 'Move Type Speed · interest Running · marketing consent v2.1 only', chip('≈ 610 guests', 'ink')) +
            setting('Runs', 'Now until the event data is deleted (24 Jan 2027)', chip('Until 24 Jan 2027', 'ink')) +
            setting('Link', 'nike.com/th/pegasus · opens outside CAPTURES ID', chip('Checked', 'ok')) +
            '<div style="display: flex; gap: 10px">' + field('Note to the editor (optional)', 'Looks good — keep the store name in Thai') + '</div>' +
            '<div style="display: flex; gap: 8px">' + btn('Approve and go live', 'primary', icon='check') + btn('Ask for changes', 'secondary', icon='pencil') + '</div>', 2) +
    section('Rules', '',
            setting('Who approves', 'Promotions Approver of the brand (S1); Event Admin can stand in', chip('Nok P.', 'ink')) +
            setting('After an edit', 'A live offer that is edited goes back to waiting', chip('Re-approve', 'ink')) +
            setting('Report to the brand', 'Views and taps per offer, every day at 09:00 by email', chip('Daily', 'ink')), 3)
)
M2_ASIDE = (
    phone('<b style="font-size: 12px; color: #5A5654">Preview · P7 Profile</b>'
          '<div style="background: #111111; color: #FFFFFF; border-radius: 16px; padding: 12px; display: flex; flex-direction: column; gap: 4px">'
          '<span style="font-size: 10px; color: #BDBDBD">แนะนำสำหรับสาย Speed</span><b style="font-size: 16px">Nike Pegasus 41</b>'
          '<span style="font-size: 10px; color: #D4D4D4">ลองวิ่งได้ที่ Nike Store สยาม</span></div>', 'Guest preview (P7)') +
    stats('Offers today', [('Live', '2'), ('Waiting', '1'), ('Changes asked', '1'), ('Views', '3,120'), ('Taps', '412 · 13%', 13)])
)

def build_platform():
    write('A1-Members', 'Members — CAPTURES ID (platform)', '', crumb('Members'), A1_MAIN, A1_ASIDE, h=1180, nav='org-members')
    doc('A2-TeamSignIn', 'Team sign-in — CAPTURES staff and brand teams', A2, h=900)
    # M2 hidden 27 Oct 2026 (promotions on hold) — re-enable to bring it back:
    # write('M2-PromotionApproval', 'Promotions — approval', 'Promotions', crumb(('Promotions', 'M1-Promotions'), 'Approval'), M2_MAIN, M2_ASIDE, h=1240)

def build():
    build_j1()
    build_docs()
    build_setups()
    build_reg_settings()
    build_platform()

if __name__ == '__main__':
    build()
    print('stages ok')
