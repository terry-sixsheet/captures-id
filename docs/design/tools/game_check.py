"""Play the game boards in the clickable viewer (play.js runs onClick + setState): T6b (3-2-1 → taps → result),
K4 (START → same on the big screen), T6c leaderboard tabs. The canvas runtime may differ slightly; this checks the board logic.
usage: node play.js  (in another window)  then  python game_check.py      VIEWER_URL defaults to http://localhost:4173"""
import os, sys
from playwright.sync_api import sync_playwright

fails = []

VIEWER = os.environ.get('VIEWER_URL', 'http://localhost:4173')

def page_for(b, board, w, h):
    pg = b.new_page(viewport={'width': w, 'height': h})
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:160]))
    pg.goto(f'{VIEWER}/view/{board}.dc.html?guest=1', wait_until='networkidle')
    pg.wait_for_timeout(400)
    return pg, errs

def check(ok, what):
    print(('  ok   ' if ok else '  FAIL ') + what)
    if not ok:
        fails.append(what)

def play(pg, start, pad, taps, board):
    start()
    pg.wait_for_timeout(250)
    check('เตรียมตัว' in pg.inner_text('body'), f'{board}: 3-2-1 shows')
    pg.wait_for_timeout(2300)
    for _ in range(taps):
        pad().click()
    pg.wait_for_timeout(10600)
    txt = pg.inner_text('body')
    check('ผลรอบนี้' in txt and f'{taps * 140:,}' in txt, f'{board}: {taps} taps → {taps * 140:,} on the result')

with sync_playwright() as p:
    b = p.chromium.launch()
    pg, errs = page_for(b, 'T6b-Game-Play', 390, 844)
    play(pg, lambda: pg.get_by_role('button', name='เริ่มใหม่ (นับ 3-2-1)').click(), lambda: pg.get_by_role('button', name='แตะเร็วๆ'), 12, 'T6b')
    check(not errs, f'T6b: no script errors {errs}')
    pg, errs = page_for(b, 'K4-Game', 720, 1280)
    play(pg, lambda: pg.get_by_role('button', name='START').click(), lambda: pg.locator('button:has-text("Tap!")'), 9, 'K4')
    check(not errs, f'K4: no script errors {errs}')
    pg, errs = page_for(b, 'T6c-Game-Score', 390, 1240)
    pg.get_by_role('tab', name='Reaction').click(); pg.wait_for_timeout(150)
    check('198 ms' in pg.inner_text('body'), 'T6c: Reaction tab shows the Reaction board')
    pg.get_by_role('tab', name='Memory').click(); pg.wait_for_timeout(150)
    t = pg.inner_text('body')
    check('0:21' in t and '9,120' not in t, 'T6c: Memory tab shows only the Memory board')
    check(not errs, f'T6c: no script errors {errs}')
    b.close()
print('RESULT:', 'all passed' if not fails else f'{len(fails)} failed')
sys.exit(1 if fails else 0)
