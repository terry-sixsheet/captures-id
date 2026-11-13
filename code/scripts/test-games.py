"""Play every 05 Game for real in a browser and check what gets saved.
Tap challenge (3-2-1, 10 s of taps, new best) · Reaction (3 rounds + a too-early press) · Memory (solves the 12 cards) · Spin wheel ·
results page leaderboards · K4 booth game · points: +5 per game, max 25 per event, none for a guest who has not joined.
Needs the dev server (APP_URL, default http://localhost:3000) and Python Playwright.  usage: python web/scripts/test-games.py"""
import os, sys, json, time
from playwright.sync_api import sync_playwright
from thai import thai_first  # the app opens in English; these checks read the Thai copy

BASE = os.environ.get('APP_URL', 'http://localhost:3000')
E = BASE + '/e/nike-move-bkk'
fails, errs = [], []

def need_phase2():
    """Play, games, AI and Live Gallery are phase 2: this test needs the app started with PHASE2=on (src/lib/phase.ts). The MVP has test-mvp.py."""
    import urllib.request
    if not json.loads(urllib.request.urlopen(BASE + '/api/state').read()).get('phase2'):
        sys.exit('Phase 2 is off: start the app with PHASE2=on to run this test (for the MVP run test-mvp.py).')
need_phase2()

def check(ok, what):
    print(('  ok   ' if ok else '  FAIL ') + what)
    if not ok:
        fails.append(what)

def store(pg):
    return pg.evaluate("fetch('/api/state').then((r) => r.json())")

def reset(pg, fresh=False):
    pg.context.request.post(BASE + '/api/act', data={'type': 'reset', 'mode': 'fresh' if fresh else 'best'})   # the buttons on /admin/project do the same
    pg.goto(BASE + '/', wait_until='networkidle')
    pg.wait_for_timeout(200)

def play_tap(pg, taps):
    pg.goto(E + '/games/tap', wait_until='networkidle')
    pad = pg.get_by_test_id('tap-pad')
    pad.click()                                   # start → 3-2-1
    pg.wait_for_timeout(2400)
    pad = pg.get_by_test_id('tap-pad')
    for _ in range(taps):
        pad.click(delay=5)
    pg.get_by_text('ผลรอบนี้').wait_for(timeout=15000)
    return pg.locator('main').inner_text()

def play_reaction(pg, early=False):
    pg.goto(E + '/games/reaction', wait_until='networkidle')
    pad = pg.get_by_test_id('reaction-pad')
    did_early = False
    for rnd in range(3):
        pad.click()                               # arm the round (ready / between)
        if early and not did_early:
            pad.click()                           # press while waiting → "too soon"
            check(pad.get_attribute('data-phase') == 'early', 'Reaction: pressing before lime says "too soon"')
            did_early = True
            pad.click()                           # re-arm the same round
        pg.wait_for_selector('[data-testid=reaction-pad][data-phase=go]', timeout=6000)
        pg.wait_for_timeout(120)
        pg.get_by_test_id('reaction-pad').click()
    pg.get_by_text('ผลรอบนี้').wait_for(timeout=5000)
    return pg.locator('main').inner_text()

def play_memory(pg):
    pg.goto(E + '/games/memory', wait_until='networkidle')
    grid = pg.locator("main div[style*='repeat(3']").first
    cell = lambda i: grid.locator(':scope > *').nth(i)
    known, done = {}, set()
    def flip(i):
        cell(i).click()
        pg.wait_for_timeout(60)
        return cell(i).get_attribute('aria-label')
    i = 0
    while len(done) < 12 and i < 12:
        if i in done:
            i += 1
            continue
        name = flip(i)
        partner = next((j for j, n in known.items() if n == name and j != i and j not in done), None)
        if partner is not None:
            flip(partner)
            done |= {i, partner}
            pg.wait_for_timeout(350)
            i += 1
            continue
        known[i] = name
        j = next(k for k in range(i + 1, 12) if k not in done and k not in known)
        name2 = flip(j)
        known[j] = name2
        if name2 == name:
            done |= {i, j}
            pg.wait_for_timeout(350)
        else:
            pg.wait_for_timeout(800)              # wrong pair turns back
            p2 = next((k for k, n in known.items() if n == name2 and k != j and k not in done), None)
            if p2 is not None:
                flip(j); flip(p2); done |= {j, p2}; pg.wait_for_timeout(350)
        i += 1
    pg.get_by_text('ผลรอบนี้').wait_for(timeout=5000)
    return pg.locator('main').inner_text()

with sync_playwright() as p:
    b = thai_first(p.chromium.launch())
    ctx = b.new_context(viewport={'width': 390, 'height': 844})
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.on('console', lambda m: errs.append(m.text[:200]) if m.type == 'error' else None)

    print('Best (joined, 70 points, 15 game points so far)')
    reset(pg)
    t = play_tap(pg, 70)
    s = store(pg)
    check(s['games']['tap'] == '9,800', f"Tap: 70 taps → 9,800 saved as new best (got {s['games']['tap']})")
    check('สถิติใหม่' in t, 'Tap: says "new best"')
    check(s['points']['nike-move-bkk'] == 75 and '+5 แต้ม' in t, f"Tap: +5 points → 75 (got {s['points']['nike-move-bkk']})")
    t = play_tap(pg, 20)
    s = store(pg)
    check(s['games']['tap'] == '9,800' and 'ดีที่สุดของคุณ' in t, 'Tap: a lower score keeps the best')
    check(s['points']['nike-move-bkk'] == 80, f"Tap again: +5 → 80 (got {s['points']['nike-move-bkk']})")
    t = play_reaction(pg, early=True)
    s = store(pg)
    check(s['games']['reaction'].endswith(' ms') and 'เฉลี่ย' in t, f"Reaction: best saved ({s['games']['reaction']}) and average shown")
    check(s['points']['nike-move-bkk'] == 80 and '+5 แต้ม' not in t, f"Reaction: game points capped at 25 → still 80 (got {s['points']['nike-move-bkk']})")
    t = play_memory(pg)
    s = store(pg)
    check(':' in s['games'].get('memory', ''), f"Memory: all 6 pairs found, time saved ({s['games'].get('memory')})")
    pg.goto(E + '/games/spin', wait_until='networkidle')
    pg.get_by_role('button', name='หมุนวงล้อ').click()
    pg.wait_for_timeout(3600)
    check('วันนี้คุณคือสาย' in pg.get_by_test_id('spin-result').inner_text(), 'Spin wheel: lands on a Move type')
    meta = store(pg)['extra'].get('gameMeta', {})
    check(meta.get('spin', {}).get('plays', 0) >= 1 and meta.get('tap', {}).get('plays', 0) >= 2, 'Plays are counted per game')

    pg.goto(E + '/games/results', wait_until='networkidle')
    pg.get_by_text('คุณ ·').first.wait_for(timeout=5000)     # my row on the leaderboard
    txt = pg.locator('main').inner_text()
    check('9,800' in txt and 'คุณ · Best' in txt, 'Results: Tap leaderboard shows you with 9,800')
    pg.get_by_role('tab', name='Reaction').click()
    check(' ms' in pg.locator('main').inner_text(), 'Results: Reaction leaderboard in ms')
    pg.get_by_role('tab', name='Memory').click()
    pg.get_by_role('button', name='ดูทั้ง').click()
    check(pg.locator('main').inner_text().count('Mew S.') >= 1, 'Results: Memory leaderboard, all 10 rows')

    print('Booth K4 (big screen)')
    pg.set_viewport_size({'width': 720, 'height': 1280})
    pg.goto(BASE + '/booth/game', wait_until='networkidle')
    pg.get_by_test_id('booth-start').click()
    pg.wait_for_timeout(2400)
    for _ in range(25):
        pg.get_by_test_id('booth-pad').click(delay=5)
    pg.get_by_test_id('booth-result').wait_for(timeout=15000)
    check(pg.get_by_test_id('booth-result').inner_text() == '3,500', 'Booth: 25 taps → 3,500 on the big screen')
    check(store(pg)['extra']['gameMeta']['tap']['last'] == '3,500', 'Booth: result reaches the guest profile (last Tap result)')
    pg.set_viewport_size({'width': 390, 'height': 844})

    print('New guest (not joined)')
    reset(pg, fresh=True)
    t = play_tap(pg, 10)
    s = store(pg)
    check('tap' not in s['games'] and not s['points'] and '1,400' in t, f"Not joined: played for fun, nothing kept, no points (games {s['games']}, points {s['points']})")
    b.close()

print('console / page errors:', errs or 'none')
print('RESULT:', 'all passed' if not fails and not errs else f'{len(fails)} failed')
sys.exit(1 if fails or errs else 0)
