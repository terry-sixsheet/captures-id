"""Open every screen route of the local app and report page errors, console errors and sideways overflow.
Guest + booth routes at 390×844, admin + docs at 1280×900. Needs the dev server on http://localhost:3000 and Python Playwright.
usage: python web/scripts/check-routes.py [--fresh]   (--fresh: click "Start fresh" first, so every page is seen by a signed-out new guest)"""
import re, os, sys
BASE = os.environ.get('APP_URL', 'http://localhost:3000')  # set APP_URL if the app runs on another port
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, '..', 'src', 'data', 'screens.ts'), encoding='utf-8').read()
E, A = '/e/nike-move-bkk', '/admin/e/nike-move-bkk'
routes = []
for side_block in re.split(r"\{ name: '", src)[1:]:
    side = re.search(r"side: '(\w+)'", side_block).group(1)
    for code, route in re.findall(r"code: '([^']+)'.*?route: ([^,]+),", side_block):
        r = route.strip()
        r = r.replace('`${E}', E).replace('`${A}', A).replace('`', '').replace("'", '')
        if r == 'E': r = E
        if r == 'A': r = A
        routes.append((code, side, r))
extra = [('C2q', 'guest', E + '/points/redeem?c=c20'), ('C3q', 'guest', E + '/points/code?code=NMV20-7K2M-Q9'), ('home', 'docs', '/')]
routes += extra
bad = 0
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context()
    code = os.environ.get('DEV_OTP_CODE', '123456')               # admin pages are seen signed in as CAPTURES staff (A2)
    ctx.request.post(BASE + '/api/act', data={'type': 'staff.request', 'email': 'krit@captures.co'})
    ctx.request.post(BASE + '/api/act', data={'type': 'staff.verify', 'email': 'krit@captures.co', 'code': code})
    if '--fresh' in sys.argv:
        home = ctx.new_page()
        home.goto(BASE + '/', wait_until='networkidle')
        with home.expect_response(lambda r: '/api/act' in r.url):   # the reset runs on the server; wait for it
            home.get_by_role('button', name='Start fresh (new guest)').click()
        home.wait_for_timeout(300)
        home.close()
    for code, side, r in routes:
        w, h = (390, 844) if side in ('guest', 'booth') else (1280, 900)
        pg = ctx.new_page()
        pg.set_viewport_size({'width': w, 'height': h})
        errs = []
        pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)[:160]))
        pg.on('console', lambda m: errs.append('console: ' + m.text[:160]) if m.type == 'error' else None)
        resp = pg.goto(BASE + r, wait_until='networkidle', timeout=60000)
        pg.wait_for_timeout(400)
        sw = pg.evaluate('document.documentElement.scrollWidth')
        issues = []
        if not resp or resp.status != 200: issues.append(f'HTTP {resp.status if resp else "none"}')
        if sw > w + 1 and code not in ('H11', 'P9', 'J0', 'Cover', 'K1', 'K4'): issues.append(f'sideways {sw}px')
        issues += errs
        if issues:
            bad += 1
            print(f'{code:6} {r}\n    ' + '\n    '.join(issues[:4]))
        pg.close()
    b.close()
print(f'{len(routes)} routes checked · {bad} with issues')
