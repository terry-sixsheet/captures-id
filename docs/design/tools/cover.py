"""Cover — CAPTURES ID, the ERM platform (26 Oct 2026). One poster for the canvas, decks and the client brief.
CAPTURES soft UI: paper and ink, lime as one highlight band + one stamp, 24px cards. Exported as PNG by export_cover() below."""
import os
from lib import write_screen, ic, qr, captures_logo, captures_mark, nike_logo, ROOT, FONT_HEAD, MONO

W, H = 1600, 900
INK, INK2, PAPER, LINE, LIME, WASH, TEAL, PEACH = '#231F20', '#5A5654', '#F5F4EF', '#E4E1DA', '#DEFF4C', '#F2F8D9', '#E7EDED', '#F3E6D8'

def pillar(icon, title, sub, bg):
    return (f'<div style="flex: 1; min-width: 0; background: {bg}; border-radius: 24px; padding: 22px; display: flex; flex-direction: column; gap: 10px">'
            f'<span style="width: 44px; height: 44px; border-radius: 999px; background: #FFFFFF; display: flex; align-items: center; justify-content: center; color: {INK}">{ic(icon, 22, 2)}</span>'
            f'<b style="font-family: {FONT_HEAD}; font-size: 22px; font-weight: 500; letter-spacing: -0.01em">{title}</b>'
            f'<span style="font-size: 15px; line-height: 1.45; color: {INK2}">{sub}</span></div>')

def tile(name, when, bg, fg, mark, pill_bg, pill_fg, pill):
    return (f'<div style="background: {bg}; color: {fg}; border-radius: 18px; padding: 12px 14px; display: flex; flex-direction: column; gap: 8px">'
            f'<span style="display: flex; justify-content: space-between; align-items: center">{mark}'
            f'<span style="font-size: 10px; font-weight: 600; padding: 3px 8px; border-radius: 999px; background: {pill_bg}; color: {pill_fg}">{pill}</span></span>'
            f'<b style="font-size: 17px; font-weight: 600; line-height: 1.15">{name}</b><span style="font-size: 10px; opacity: 0.8">{when}</span></div>')

def word(text, color):
    return f'<span style="font-size: 11px; font-weight: 700; letter-spacing: 0.06em; color: {color}">{text}</span>'

PHONE = (
    f'<div style="position: absolute; left: 70px; top: 40px; width: 300px; height: 620px; background: {INK}; border-radius: 44px; padding: 10px; box-sizing: border-box; transform: rotate(-4deg); '
    'box-shadow: 0 30px 60px rgba(35,31,32,.18)">'
    f'<div style="width: 100%; height: 100%; background: {PAPER}; border-radius: 36px; padding: 34px 16px 16px; box-sizing: border-box; display: flex; flex-direction: column; gap: 10px; overflow: hidden">'
    f'<div style="display: flex; justify-content: space-between; align-items: center">{captures_logo(22)}'
    f'<span style="width: 30px; height: 30px; border-radius: 999px; background: #FFFFFF; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600">B</span></div>'
    f'<span style="font-family: {FONT_HEAD}; font-size: 24px; font-weight: 500">Hi Best</span>'
    f'<span style="font-size: 10px; color: {INK2}">My events</span>' +
    tile('Nike Move Bangkok', 'Sat 24 Oct 2026 · Siam Square', '#111111', '#FFFFFF', nike_logo(16).replace('color: var(--fg)', 'color: #FFFFFF'), '#CEFF00', '#111111', 'On now') +
    tile('Kinetic Night Run', 'Sat 17 Oct 2026 · Benjakitti Park', '#1F2A44', '#FFFFFF', word('KINETIC', '#FF8A4C'), '#FFFFFF', '#1F2A44', 'Ended') +
    f'<span style="font-size: 10px; color: {INK2}">Open to join</span>' +
    tile('Trailhead Expo 2026', 'Sat 14 Nov 2026 · BITEC', '#2E3B2A', '#F2EAD3', word('TRAILHEAD', '#E8D9B5'), '#E8D9B5', '#2E3B2A', 'Open') +
    '</div></div>'
)

PASS = (
    '<div style="position: absolute; left: 330px; top: 300px; width: 250px; background: #FFFFFF; border-radius: 24px; padding: 18px; box-sizing: border-box; transform: rotate(3deg); '
    'box-shadow: 0 24px 48px rgba(35,31,32,.14); display: flex; flex-direction: column; gap: 10px">'
    f'<div style="display: flex; justify-content: space-between; align-items: center">{nike_logo(22)}<span style="font-size: 11px; color: {INK2}">Move Pass</span></div>'
    f'<div style="display: flex; gap: 12px; align-items: center">{qr(84, "Move Pass QR (sample)", 0)}'
    f'<span style="display: flex; flex-direction: column; gap: 2px"><b style="font-size: 18px; font-weight: 600">Best</b><span style="font-size: 12px; color: {INK2}; {MONO}">#NMV-03842</span>'
    f'<span style="font-size: 11px; color: {INK2}">Half · zone B</span></span></div>'
    f'<div style="display: flex; justify-content: space-between; align-items: center; background: {WASH}; border-radius: 14px; padding: 8px 12px">'
    f'<span style="font-size: 12px; display: inline-flex; align-items: center; gap: 6px">{ic("star", 14, 2)}<b style="font-weight: 600">70 points</b></span>'
    f'<span style="font-size: 11px; color: {INK2}">+20 from the booth</span></div></div>'
)

BOOTH = (
    f'<div style="position: absolute; left: 560px; top: 30px; width: 190px; height: 270px; background: {INK}; color: #FFFFFF; border-radius: 26px; padding: 18px; box-sizing: border-box; '
    'display: flex; flex-direction: column; gap: 10px; box-shadow: 0 24px 48px rgba(35,31,32,.16)">'
    f'<span style="display: flex; align-items: center; gap: 8px">{captures_mark(18)}<b style="font-size: 13px; font-weight: 600">CAPTURES booth</b></span>'
    '<span style="font-size: 11px; color: #D4D4D4">Touchless · scan to start</span>'
    '<div style="flex: 1; border-radius: 16px; background: #3A3637; position: relative; display: flex; align-items: center; justify-content: center">'
    + ''.join(f'<span style="position: absolute; {v}: 12px; {h}: 12px; width: 22px; height: 22px; border-color: {LIME}; border-style: solid; border-width: {bw}"></span>'
              for v, h, bw in [('top', 'left', '3px 0 0 3px'), ('top', 'right', '3px 3px 0 0'), ('bottom', 'left', '0 0 3px 3px'), ('bottom', 'right', '0 3px 3px 0')]) +
    f'<span style="color: #FFFFFF">{ic("camera", 34, 1.8)}</span></div>'
    '<span style="font-size: 11px; color: #D4D4D4">Shoot → upload → done</span></div>'
)

API = (
    '<svg width="760" height="660" viewBox="0 0 760 660" aria-hidden="true" style="position: absolute; left: 0; top: 0">'
    f'<path d="M560 200 C 470 230, 450 260, 470 310" fill="none" stroke="{INK}" stroke-width="2" stroke-dasharray="6 7" stroke-linecap="round"/>'
    f'<path d="M370 180 C 450 120, 500 110, 556 120" fill="none" stroke="{INK}" stroke-width="2" stroke-dasharray="6 7" stroke-linecap="round"/></svg>'
    f'<span style="position: absolute; left: 418px; top: 88px; background: #FFFFFF; border: 1px solid {LINE}; border-radius: 999px; padding: 6px 12px; font-size: 12px; font-weight: 600">API · pre-config</span>'
    f'<span style="position: absolute; left: 402px; top: 240px; background: #FFFFFF; border: 1px solid {LINE}; border-radius: 999px; padding: 6px 12px; font-size: 12px; font-weight: 600">photos + data</span>'
)

STAMP = (
    f'<div style="position: absolute; left: 600px; top: 470px; width: 150px; height: 150px; border-radius: 999px; background: {LIME}; color: {INK}; transform: rotate(-10deg); '
    'box-shadow: 0 6px 18px rgba(35,31,32,.12); display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 2px">'
    f'<span style="font-family: {FONT_HEAD}; font-size: 30px; font-weight: 600; line-height: 1">1 ID</span>'
    '<span style="font-size: 13px; font-weight: 600; line-height: 1.2">every event<br>every booth</span></div>'
)

COVER = (
    f'<div style="--lime: {LIME}; --fg: {INK}; width: {W}px; height: {H}px; background: {PAPER}; color: {INK}; font-family: \'Google Sans\', \'DM Sans\', \'IBM Plex Sans Thai\', sans-serif; '
    'box-sizing: border-box; padding: 64px 72px; display: flex; gap: 40px; overflow: hidden; position: relative">'
    # left
    '<div style="flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; gap: 28px">'
    f'<div style="display: flex; align-items: center; gap: 14px">{captures_logo(40)}'
    f'<span style="height: 34px; padding: 0 14px; border-radius: 999px; border: 1px solid {LINE}; background: #FFFFFF; display: inline-flex; align-items: center; gap: 8px; font-size: 14px; color: {INK2}">'
    f'<span style="width: 8px; height: 8px; border-radius: 999px; background: {LIME}"></span>Engagement Relationship Management for events</span></div>'
    f'<h1 style="margin: 0; font-family: {FONT_HEAD}; font-weight: 500; letter-spacing: -0.03em; line-height: 0.98">'
    '<span style="display: block; font-size: 88px; white-space: nowrap">CAPTURES ID</span>'
    f'<span style="display: block; font-size: 60px; margin-top: 12px">the <span style="background: {LIME}; padding: 0 12px; border-radius: 14px">ERM</span> platform</span></h1>'
    f'<p style="margin: 0; max-width: 44ch; font-size: 20px; line-height: 1.5; color: {INK2}">One account for every guest. Every event in one place, each with its own look. '
    'Every CAPTURES booth turns a photo into customer data.</p>'
    f'<p style="margin: 0; font-size: 17px; color: {INK2}">บัญชีเดียวทุกงาน · รวมทุกอีเวนต์ · ตู้ CAPTURES เก็บข้อมูลลูกค้าได้จริง</p>'
    '<div style="margin-top: auto; display: flex; gap: 14px">' +
    pillar('users', 'Real customer accounts', 'Phone + SMS code. A common profile filled once, shared across events.', '#FFFFFF') +
    pillar('map', 'Events hub', 'Every event in one place, with its own look, link and questions.', TEAL) +
    pillar('scan', 'Touchless booth data', 'Scan, shoot, upload by API — photos, points and coupons per event.', PEACH) +
    '</div></div>'
    # right
    '<div style="flex: none; width: 760px; height: 660px; position: relative; align-self: center">' + API + PHONE + BOOTH + PASS + STAMP + '</div>'
    '</div>'
)

def build():
    write_screen('Cover', 'CAPTURES ID — the ERM platform (cover)', COVER, w=W, h=H, raw_root=True)

def export_cover():
    """PNG at 2x for decks and the brief: design/exports/CAPTURES-ID-cover.png"""
    import pathlib, subprocess, json
    from playwright.sync_api import sync_playwright
    here = os.path.dirname(os.path.abspath(__file__))
    tmp = os.path.join(here, '..', 'previews', '_cover.html')
    subprocess.run(['node', os.path.join(here, 'preview.js'), ROOT, 'Cover.dc.html', tmp, '{}'], check=True)
    out = os.path.join(here, '..', 'exports', 'CAPTURES-ID-cover.png')
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': W, 'height': H}, device_scale_factor=2)
        pg.goto(pathlib.Path(tmp).resolve().as_uri()); pg.wait_for_timeout(1200)
        pg.screenshot(path=out, clip={'x': 0, 'y': 0, 'width': W, 'height': H}); b.close()
    os.remove(tmp)
    print('saved', out)

if __name__ == '__main__':
    build()
