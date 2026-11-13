"""Click the guest journey as a brand-new guest: start fresh → register (new CAPTURES ID) → Move Pass → quests → Captures booth → points → redeem.
Prints each page's heading and stops on the first error. Needs the dev server on http://localhost:3000 and Python Playwright.
usage: python code/scripts/walk-new-guest.py"""
import os
from playwright.sync_api import sync_playwright
from thai import thai_first  # the app opens in English; these checks read the Thai copy

BASE = os.environ.get('APP_URL', 'http://localhost:3000')  # set APP_URL if the app runs on another port
errs = []

def btn(pg, name):
    pg.get_by_role('button', name=name, exact=False).first.click()
    pg.wait_for_timeout(100)
    pg.wait_for_load_state('networkidle')   # most buttons run an action on the server; wait for it to come back

def step(pg, label):
    hs = pg.locator('h1, h2')
    h = (hs.first.inner_text() if hs.count() else pg.locator('body').inner_text()).replace('\n', ' · ')
    print(f'{label:24} {pg.url.replace(BASE, ""):40} {h[:60]}')

with sync_playwright() as p:
    b = thai_first(p.chromium.launch())
    pg = b.new_page(viewport={'width': 390, 'height': 844})
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.on('console', lambda m: errs.append(m.text[:200]) if m.type == 'error' else None)
    pg.context.request.post(BASE + '/api/act', data={'type': 'auth.signOut'})   # a signed-out visitor; other guests in the database are left alone
    pg.goto(BASE + '/', wait_until='networkidle'); step(pg, 'H1 front door (/)')
    pg.goto(BASE + '/e/nike-move-bkk', wait_until='networkidle'); step(pg, 'P1 attract')
    pg.get_by_role('link', name='Start your move').click(); pg.wait_for_url('**/register'); pg.wait_for_timeout(300); step(pg, 'P2 intro')
    btn(pg, 'Let’s go'); step(pg, 'P2 phone')
    pg.locator('input[type=tel]').fill('089-999-0000')
    btn(pg, 'ส่งรหัส')                                       # send code — dev: no SMS, the test code shows on screen (DEV_OTP_CODE)
    pg.locator('input[autocomplete=one-time-code]').fill('123456')
    with pg.expect_response(lambda r: '/api/act' in r.url):     # the code is checked on the server — wait for it
        pg.get_by_role('button', name='Next').first.click()
    pg.get_by_text('Create your CAPTURES ID').wait_for(timeout=20000); step(pg, 'P2 create ID')
    pg.locator('input').first.fill('Mint')
    pg.locator('input[type=checkbox]').first.check()
    with pg.expect_response(lambda r: '/api/act' in r.url):     # the CAPTURES ID is created on the server
        pg.get_by_role('button', name='Next').first.click()
    pg.get_by_role('radiogroup').first.wait_for(timeout=20000); step(pg, 'P2 question 1')                # one screen per question of the event's form (R1)
    pg.get_by_role('radio').nth(2).click()
    btn(pg, 'Next'); step(pg, 'P2 question 2')
    pg.get_by_role('radio', name='3–4 ครั้ง').click()
    btn(pg, 'Next'); step(pg, 'P2 question 3')
    pg.get_by_role('checkbox', name='Running').click()
    btn(pg, 'Next'); step(pg, 'P2 consents')
    boxes = pg.locator('input[type=checkbox]')
    print('   consents start ticked:', [boxes.nth(i).is_checked() for i in range(boxes.count())])
    boxes.first.check()
    btn(pg, 'Create my Move Pass'); pg.wait_for_timeout(1500); step(pg, 'P2 done / pass')
    for path, label in [('/e/nike-move-bkk/pass', 'P3 pass'), ('/e/nike-move-bkk/quests', 'P4 quests'), ('/e/nike-move-bkk/captures', 'P6 captures'),
                        ('/e/nike-move-bkk/points', 'C1 points'), ('/e/nike-move-bkk/profile', 'P7 profile'), ('/id', 'H1 hub'), ('/id/me', 'H3 my ID')]:
        pg.goto(BASE + path, wait_until='networkidle'); pg.wait_for_timeout(300); step(pg, label)
        if label == 'P4 quests': print('   ', pg.locator('main').inner_text()[:160].replace('\n', ' · '))
        if label == 'C1 points': print('   ', pg.locator('main').inner_text()[:160].replace('\n', ' · '))
    state = pg.evaluate("fetch('/api/state').then((r) => r.json())")
    print('server state:', {k: state[k] for k in ('signedIn', 'joined', 'points')}, 'nickname', state['member']['nickname'])
    # tidy up: delete the CAPTURES ID this walk made, so no test guest stays in the database
    gone = pg.evaluate("""async ([ph, code]) => {
      const post = (b) => fetch('/api/act', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then((r) => r.json());
      await post({ type: 'auth.request', phone: ph, purpose: 'delete' });
      await post({ type: 'auth.verify', phone: ph, code, purpose: 'delete' });
      return (await post({ type: 'member.delete' })).ok;
    }""", [state['member']['phone'], os.environ.get('DEV_OTP_CODE', '123456')])
    print('test guest deleted:', gone)
    b.close()
print('errors:', errs or 'none')
