"""The MVP cut (11 Nov 2026, src/lib/phase.ts): with phase 2 off, guests never see or use Play, Game, AI or Live Gallery, the server refuses them,
and the admin side shows them as "Coming soon". Run it against the app started WITHOUT PHASE2=on; test-all.py and test-games.py need PHASE2=on.
Needs the app (APP_URL, default http://localhost:3000) and Python Playwright.   usage: python code/scripts/test-mvp.py"""
import os, sys, time
from playwright.sync_api import sync_playwright
from thai import thai_first  # the app opens in English; these checks read the Thai copy

BASE = os.environ.get('APP_URL', 'http://localhost:3000')
NIKE = 'nike-move-bkk'
E, A = '/e/' + NIKE, '/admin/e/' + NIKE
CODE = os.environ.get('DEV_OTP_CODE', '123456')
fails, passed = [], 0

def check(ok, what):
    global passed
    print(('  ok   ' if ok else '  FAIL ') + what)
    if ok: passed += 1
    else: fails.append(what)

def act(ctx, **a): return ctx.post('/api/act', data=a).json()

with sync_playwright() as p:
    guest = p.request.new_context(base_url=BASE)
    if act(guest, type='reset', mode='best') is None or guest.get('/api/state').json().get('phase2'):
        sys.exit('Phase 2 is on: start the app without PHASE2=on to test the MVP.')
    s = guest.get('/api/state').json()
    print('A · the server')
    check(s['signedIn'] and s['phase2'] is False and s['points'][NIKE] == 40, 'State says phase 2 is off; Best is signed in with 40 points (2 booth sessions)')
    check(not act(guest, type='play.scan', slug=NIKE, token='x')['ok'], 'Play: the staff QR scan is refused')
    r = act(guest, type='game.result', slug=NIKE, key='tap', display='99', value=99)
    check(not r['ok'] and s['points'][NIKE] == guest.get('/api/state').json()['points'][NIKE], 'Game: a result is refused and earns nothing')
    act(guest, type='consent.set', slug=NIKE, kind='display', on=True); act(guest, type='gallery.pick', slug=NIKE, photo=1)
    check(not act(guest, type='gallery.send', slug=NIKE)['ok'], 'Live Gallery: sending a photo is refused')
    r = guest.post('/api/booth/identify', data={'boothCode': 'B-04', 'event': NIKE, 'sessionId': 'mvp-ai-check', 'token': s['joined'][NIKE]['passToken']}).json()
    check(r['ok'] and r['ai'] is False, 'Booth: identify tells the booth to make no AI photos')

    staff = p.request.new_context(base_url=BASE)
    act(staff, type='staff.request', email='krit@captures.co'); act(staff, type='staff.verify', email='krit@captures.co', code=CODE)
    check(staff.get(f'/api/admin/play-qr?event={NIKE}&game=touch&score=10').status == 404, 'Play Booth staff QR is not there')
    kinds = [k['kind'] for k in staff.get(f'/api/admin/export?event={NIKE}&log=1').json()['kinds']]
    check('gallery' not in kinds and 'guests' in kinds and staff.get(f'/api/admin/export?event={NIKE}&kind=gallery').status == 400, 'Export: no Live Gallery list, the rest is there')
    parts = staff.get(f'/api/admin/participants?event={NIKE}').json()
    fin = staff.get(f'/api/admin/reports?event={NIKE}').json()['finishedAll']
    hub = next(e for e in staff.get('/api/admin/events').json()['events'] if e['slug'] == NIKE)['finishedAll']
    check(parts['stages'] == 4 and parts['stats']['finishedAll'] == fin == hub and fin >= 1, f'Finished all stages counts the 4 MVP stages, the same everywhere ({fin})')
    rules0 = {r['stage']: r for r in s['pointRules'][NIKE]}
    r = act(staff, type='admin.pointRules.save', slug=NIKE, rules=[{'stage': '04', 'points': rules0['04']['points'], 'limitKind': 'per_session', 'cap': rules0['04']['cap']}])
    rules1 = {r['stage']: r for r in guest.get('/api/state').json()['pointRules'][NIKE]}
    check(r['ok'] and rules1.get('03') == rules0.get('03') and rules1.get('05') == rules0.get('05'), 'Point rules: saving Captures leaves the phase 2 rules as they were')

    # ---- sign-in codes (13 Nov 2026): asking again within a minute gives back the same code; 5 wrong tries kill a code
    print('A3 · staff delete a guest')
    dp = '05' + str(int(time.time()))[-8:]
    dg = p.request.new_context(base_url=BASE)
    act(dg, type='auth.request', phone=dp); act(dg, type='auth.verify', phone=dp, code=CODE); act(dg, type='member.create', nickname='DelTest')
    jr = act(dg, type='event.join', slug=NIKE, answers={'distance': '10k', 'freq': '3-4', 'interests': []}, share=True, marketing=False)
    row = next((r for r in staff.get(f'/api/admin/participants?event={NIKE}').json()['rows'] if r['nick'] == 'DelTest'), None)
    check(jr['ok'] and row is not None, 'A test guest joined Nike')
    check(act(staff, type='admin.participant.remove', slug=NIKE, id=row['id'], confirm='wrong')['ok'] is False, 'Remove from event: a wrong confirmation is refused')
    check(act(staff, type='admin.participant.remove', slug=NIKE, id=row['id'], confirm=row['passNo'].lstrip('#'))['ok'], 'Remove from event: typing the pass number removes the guest from the event')
    check(not any(r['nick'] == 'DelTest' for r in staff.get(f'/api/admin/participants?event={NIKE}').json()['rows']) and dg.get('/api/state').json()['signedIn'], 'The guest is gone from the event; their CAPTURES ID stays')
    team = p.request.new_context(base_url=BASE)
    act(team, type='staff.request', email='fah.j@nike.example'); act(team, type='staff.verify', email='fah.j@nike.example', code=CODE)
    mem = next((m for m in staff.get('/api/admin/members').json()['rows'] if m['nick'] == 'DelTest'), None)
    check(mem is not None and not act(team, type='admin.member.delete', id=mem['id'], confirm=mem['cid'])['ok'], 'Delete CAPTURES ID: an event team may not')
    check(act(staff, type='admin.member.delete', id=mem['id'], confirm=mem['cid'])['ok'] and not dg.get('/api/state').json()['signedIn'], 'Delete CAPTURES ID: CAPTURES staff can, after typing the code')

    print('A4 · guest actions (simple links)')
    acts0 = guest.get('/api/state').json()['journey'][NIKE].get('actions', [])
    check(not act(staff, type='admin.actions.save', slug=NIKE, actions=[{'id': 'x', 'kind': 'web', 'th': 'เว็บ', 'en': 'Web', 'url': 'not a link', 'on': True}])['ok'], 'Guest actions: a link that is not https:// is refused')
    r = act(staff, type='admin.actions.save', slug=NIKE, actions=[{'id': 'fb', 'kind': 'facebook', 'th': 'ไลก์เพจ', 'en': 'Like us', 'url': 'https://www.facebook.com/nike', 'on': True}, {'id': 'off', 'kind': 'web', 'th': 'ปิดอยู่', 'en': 'Hidden', 'url': 'https://example.com', 'on': False}])
    check(r['ok'], 'Guest actions: staff save two links (one switched off)')
    check(act(guest, type='action.tap', slug=NIKE, id='fb')['ok'] and not act(guest, type='action.tap', slug=NIKE, id='off')['ok'], 'A guest tap is recorded; a hidden action cannot be tapped')
    act(guest, type='action.tap', slug=NIKE, id='fb')
    rep = staff.get(f'/api/admin/reports?event={NIKE}').json()['actions']
    check(guest.get('/api/state').json()['extra'][f'actions:{NIKE}'] == ['fb'] and rep == [{'id': 'fb', 'kind': 'facebook', 'label': 'Like us', 'taps': 1}], f'Taps count once per guest and only for links that are on ({rep})')
    act(staff, type='admin.actions.save', slug=NIKE, actions=acts0)

    print('A2 · sign-in codes')
    cp = '06' + str(int(time.time()))[-8:]
    c1 = p.request.new_context(base_url=BASE)
    r1 = act(c1, type='auth.request', phone=cp); r2 = act(c1, type='auth.request', phone=cp)
    check(r1['ok'] and r1.get('resendIn') == 60 and r2['ok'] and 0 < r2.get('resendIn', 0) <= 60, 'Code: asking again within a minute gives the same code and says when a new one can be sent')
    errs = [act(c1, type='auth.verify', phone=cp, code='000000').get('error') for _ in range(5)]
    check(errs == ['code'] * 4 + ['locked'], f'Code: 4 wrong tries say "wrong", the 5th locks the code ({errs})')
    check(act(c1, type='auth.verify', phone=cp, code=CODE).get('error') == 'locked', 'Code: a locked code is refused even when it is right')
    r3 = act(c1, type='auth.request', phone=cp)
    check(r3['ok'] and r3.get('resendIn') == 60 and act(c1, type='auth.verify', phone=cp, code=CODE)['ok'], 'Code: a new code can be asked for at once after a lock, and it works')
    se = f'nobody{cp}@example.com'
    act(c1, type='staff.request', email=se)
    serrs = [act(c1, type='staff.verify', email=se, code='000000').get('error') for _ in range(5)]
    check(serrs[-1] == 'locked', 'Team sign-in: 5 wrong tries lock the code too')

    # ---- R1: the standard profile fields an event asks for (nickname + phone are always there)
    r = act(staff, type='admin.profileAsk.save', slug=NIKE, fields=['birthYear', 'email', 'nonsense'])
    check(r['ok'] and guest.get('/api/state').json()['journey'][NIKE].get('profileAsk') == ['email', 'birthYear'], 'R1: the event asks for email + birth year (an unknown field is dropped)')
    ph = '09' + str(int(time.time()))[-8:]
    new = p.request.new_context(base_url=BASE)
    act(new, type='auth.request', phone=ph); act(new, type='auth.verify', phone=ph, code=CODE)
    check(not act(new, type='member.create', nickname='AskTest', email='not-an-email')['ok'], 'CAPTURES ID: an email that is not an email is refused')
    act(new, type='member.create', nickname='AskTest')
    ANS = {'distance': '10k', 'freq': '3-4', 'interests': ['Running']}
    r = act(new, type='event.join', slug=NIKE, answers=ANS, share=True, marketing=False)
    check(not r['ok'] and 'email' in r['error'] and 'birth year' in r['error'], f'Join is refused until the asked fields are on the CAPTURES ID ({r.get("error")})')
    check(not act(new, type='member.update', birthYear='41')['ok'], 'CAPTURES ID: a birth year must be 4 digits')
    act(new, type='member.update', email='ask@example.test', birthYear='2541')
    r = act(new, type='event.join', slug=NIKE, answers=ANS, share=True, marketing=False)
    check(r['ok'] and NIKE in new.get('/api/state').json()['joined'], 'With email + birth year filled, the guest joins')
    r = act(guest, type='event.join', slug=NIKE, share=True, marketing=False)
    check(r['ok'], 'A guest who joined before the switch is not blocked')
    head = staff.get(f'/api/admin/export?event={NIKE}&kind=guests').text().splitlines()[0]
    check('birth_year' in head and 'email' in head, 'Export: the guest list carries the asked fields')
    # the event team is given only the standard fields the event asks for (11 Nov 2026)
    pid = next(r['id'] for r in staff.get(f'/api/admin/participants?event={NIKE}').json()['rows'] if r['nick'] == 'AskTest')
    det = lambda: staff.get(f'/api/admin/participants?event={NIKE}&id={pid}').json()
    d = det()
    check(d['profileAsk'] == ['email', 'birthYear'] and d['email'] == 'ask@example.test' and d['birthYear'] == '2541' and d['gender'] == '', 'R4: the team sees the asked fields (email, birth year) and not gender, which the event does not ask')
    check('ask@example.test' in staff.get(f'/api/admin/export?event={NIKE}&kind=guests').text(), 'Export: the email is in the file while the event asks for it')
    act(staff, type='admin.profileAsk.save', slug=NIKE, fields=['gender'])
    d = det()
    check(d['email'] == '' and d['birthYear'] == '' and d['gender'] != '', 'R4: the event now asks only for gender — email and birth year are no longer given to the team')
    act(staff, type='admin.profileAsk.save', slug=NIKE, fields=[])
    d = det()
    check(d['profileAsk'] == [] and d['email'] == '' and d['birthYear'] == '' and d['gender'] == '' and d['nick'] == 'AskTest', 'R4: the event asks for nothing extra — the team sees nickname + phone only')
    check('ask@example.test' not in staff.get(f'/api/admin/export?event={NIKE}&kind=guests').text(), 'Export: the email is left out when the event does not ask for it')
    act(staff, type='admin.profileAsk.save', slug=NIKE, fields=['email', 'birthYear'])
    act(staff, type='admin.profileAsk.save', slug=NIKE, fields=[])
    check('birth_year' not in staff.get(f'/api/admin/export?event={NIKE}&kind=guests').text().splitlines()[0], 'R1: switched off again — back to nickname + phone only')
    act(new, type='auth.request', phone=ph, purpose='delete'); act(new, type='auth.verify', phone=ph, code=CODE, purpose='delete'); act(new, type='member.delete')

    b = thai_first(p.chromium.launch())
    print('B · guest screens (390×844)')
    pg = b.new_page(viewport={'width': 390, 'height': 844})
    pg.context.add_cookies([{'name': c['name'], 'value': c['value'], 'url': BASE} for c in guest.storage_state()['cookies']])
    pg.goto(BASE + E + '/pass', wait_until='networkidle'); pg.wait_for_timeout(400)
    bar = pg.locator('nav.tabbar')
    check(bar.get_by_role('link', name='Quest').count() == 0 and bar.get_by_role('link', name='Captures booth').count() == 1, 'Bottom menu: Pass · Captures booth · Profile, no Quest')
    check(pg.locator(f'a[href="{E}/captures"]').filter(has_text='Captures booth').count() >= 1 and pg.locator(f'a[href="{E}/play"]').count() == 0, 'Pass: the next step is the Captures booth, not Play')
    for path in ['/play', '/play/quiz', '/games', '/games/tap', '/games/results']:
        pg.goto(BASE + E + path, wait_until='networkidle')
        check(pg.url.endswith(E + '/pass'), f'{path} is not there in the MVP (lands on the pass)')
    pg.goto(BASE + E + '/captures', wait_until='networkidle'); pg.wait_for_timeout(400)
    t = pg.locator('main').inner_text()
    check('ถ่ายแล้ว' in t and 'วิดีโอ 0:06' not in t and 'Live Gallery' not in t, 'Captures booth: photos only, no AI video or Live Gallery')
    # booth tab (13 Nov 2026): the booth event's name on top; no QR until a frame is picked; then a real QR with the pass token + frame
    pg.request.post(BASE + '/api/act', data={'type': 'pref.set', 'slug': NIKE, 'key': 'frame', 'value': ''})
    pg.goto(BASE + E + '/captures', wait_until='networkidle'); pg.wait_for_timeout(500)
    check('NIKE MOVE BKK' in pg.get_by_test_id('booth-event').inner_text() and pg.locator('[data-qr]').count() == 0, 'Captures booth: shows the linked booth event; no QR before a frame is picked')
    pg.get_by_role('radio').nth(1).click(); pg.wait_for_timeout(1200)
    qr = pg.locator('[data-qr]').first.get_attribute('data-qr') if pg.locator('[data-qr]').count() else ''
    check(qr == 'CID:' + s['joined'][NIKE]['passToken'] + ':speed' and pg.locator('[data-qr] svg').count() == 1, f'Captures booth: picking a frame makes a real QR with the pass token + frame ({qr[:12]}…)')
    pg.goto(BASE + E + '/points', wait_until='networkidle'); pg.wait_for_timeout(400)
    t = pg.locator('main').inner_text()
    how = t.split('ทำอะไรได้แต้ม')[-1]
    check('ตู้ CAPTURES' in how and 'Play Booth' not in how and 'เล่นเกม' not in how and '05 Game' not in t and '03 Play' not in t, 'Points: earn only from the CAPTURES booth; Best has no Play or Game points in the MVP')
    pg.goto(BASE + E + '/profile', wait_until='networkidle'); pg.wait_for_timeout(400)
    t = pg.locator('main').inner_text()
    check('ไปเล่นเกม' not in t and 'Play Booth' not in t, 'Profile: no Play or Game cards')
    pg.goto(BASE + E, wait_until='networkidle')
    lt = pg.locator('main').inner_text()
    check('ถ่ายรูปที่ตู้' in lt and 'เล่นที่บูธ' not in lt and 'เล่นเกม' not in lt, 'Landing: what is on follows the stages that are on (Captures booth, no Play or Game)')
    # not joined (signed out): the Captures booth tab and the points page say so and offer the way in
    out = b.new_page(viewport={'width': 390, 'height': 844})
    for path, what in [('/captures', 'Captures booth'), ('/points', 'Points')]:
        out.goto(BASE + E + path, wait_until='networkidle'); out.wait_for_timeout(400)
        t = out.locator('main').inner_text()
        check('ยังไม่ได้เข้าร่วมงานนี้' in t and out.locator(f'main a[href="{E}/register"]').count() == 1 and 'ยื่น QR' not in t and 'แลกคูปอง' not in t,
              f'{what}: someone who has not joined is told so and sent to register')
    out.close()
    pg.goto(BASE + '/booth/game', wait_until='networkidle')
    check(pg.url.endswith('/booth/attract'), 'Game Booth big screen (K4) is not there (lands on Attract)')

    print('C · admin screens (1366×900)')
    ad = b.new_page(viewport={'width': 1366, 'height': 900})
    ad.context.add_cookies([{'name': c['name'], 'value': c['value'], 'url': BASE} for c in staff.storage_state()['cookies']])
    ad.goto(BASE + A, wait_until='networkidle'); ad.get_by_text('Coming soon · phase 2').first.wait_for(timeout=15000)
    side = ad.locator('nav[aria-label="Event workspace"]')
    soon = side.get_by_role('group', name='Coming soon')
    check([side.get_by_role('group', name=g).count() for g in ('Set up', 'Event day', 'Results', 'Coming soon')] == [1, 0, 1, 1], 'Sidebar by function: Set up · Results, then Coming soon (no Event day group in the MVP)')
    check(soon.inner_text().split('\n')[1:] == ['Play (offline)', 'Online game', 'Live Gallery', 'Play Booth staff'] and soon.get_by_role('link').count() == 0 and all(side.get_by_role('link', name=n, exact=True).count() == 0 for n in ['Play setup', 'Play Booth staff', 'Live Gallery', 'Game setup']),
          'Coming soon: Play, Online game, Live Gallery, Play Booth staff — greyed, not links')
    check(side.get_by_role('link', name='Event settings & theme', exact=True).count() == 1 and side.get_by_role('link', name='Coupon check', exact=True).count() == 0 and side.get_by_role('link', name='Booth sessions', exact=True).count() == 0, 'Sidebar: the theme is in "Event settings & theme"; Booth sessions and Coupon check are gone')
    check(ad.request.get(BASE + A + '/booths/sessions').status == 404 and ad.request.get(BASE + A + '/points/redemptions').status == 404, 'Booth sessions and Coupon check pages are removed')
    check(side.get_by_role('link', name='Capture setup', exact=True).count() == 1 and side.get_by_role('link', name='Points & coupons', exact=True).count() == 1, 'Sidebar: Captures and Points & coupons work')
    check(ad.locator('main').get_by_text('Coming soon · phase 2').count() == 2, 'Overview: Play and Game stages say "Coming soon"')
    check(ad.get_by_text('Points on · 1 earn rule', exact=True).count() == 1, 'Overview checklist counts only the Captures point rule')
    for path in ['/journey/play', '/journey/game', '/booths/play-staff', '/booths/live-gallery']:
        ad.goto(BASE + A + path, wait_until='networkidle')
        check(ad.url.endswith(A), f'Admin {path} lands on the overview')
    ad.goto(BASE + A + '/journey/capture', wait_until='networkidle'); ad.get_by_text('Frames guests can pick').wait_for(timeout=15000)
    check(ad.locator('main').get_by_text('Coming soon').count() == 2 and ad.get_by_role('switch', name='Make AI photos at the booth').count() == 0, 'Capture setup: AI and Live Gallery are "Coming soon", no switches')
    ad.goto(BASE + A + '/points', wait_until='networkidle'); ad.get_by_label('Capture points').wait_for(timeout=15000)
    check(ad.get_by_label('Play points').count() == 0 and ad.locator('main').get_by_text('Coming soon · phase 2').count() == 2, 'Point rules: only Captures is editable; Play and Game are "Coming soon"')
    ad.goto(BASE + A + '/participants', wait_until='networkidle'); ad.wait_for_timeout(600)
    t = ad.locator('main').inner_text()
    check('Move Type' not in t and 'Waiting for Live Gallery' not in t and '/4' in t, 'Profiles: no Move Type or Live Gallery; stages out of 4')
    ad.goto(BASE + A + '/reports', wait_until='networkidle'); ad.wait_for_timeout(800)
    t = ad.locator('main').inner_text()
    check('Quiz answers' not in t and 'Finished all 4 stages' in t and '03 Play' not in t, 'Reports: no quiz, Play or Game; finished all 4 stages')
    print('D · standard profile fields asked by the event')
    ad.goto(BASE + A + '/registration', wait_until='networkidle'); sw = ad.get_by_role('switch', name='Ask for email'); sw.wait_for(timeout=15000)
    check(ad.get_by_role('switch', name='Ask for birth year').count() == 1 and ad.get_by_role('switch', name='Ask for gender').count() == 1 and 'Always' in ad.locator('main').inner_text(), 'R1: nickname + phone always; switches for email, birth year, gender')
    with ad.expect_response(lambda r: '/api/act' in r.url): sw.click()
    ad.get_by_text('Saved — guests who join from now are asked.').wait_for(timeout=15000)
    check(guest.get('/api/state').json()['journey'][NIKE].get('profileAsk') == ['email'], 'R1: the switch saves')
    ph2 = '09' + str(int(time.time()) + 7)[-8:]
    g2 = b.new_page(viewport={'width': 390, 'height': 844})
    g2.goto(BASE + E + '/register', wait_until='networkidle')
    g2.get_by_role('button', name='Let’s go').click()
    g2.locator('input[type=tel]').fill(ph2)
    with g2.expect_response(lambda r: '/api/act' in r.url): g2.get_by_role('button', name='ส่งรหัส').click()
    g2.locator('input[autocomplete=one-time-code]').first.fill(CODE)
    with g2.expect_response(lambda r: '/api/act' in r.url): g2.get_by_role('button', name='Next').click()
    g2.get_by_text('Create your CAPTURES ID').wait_for(timeout=15000)
    g2.locator('input[autocomplete=nickname]').fill('AskUi'); g2.locator('input[type=checkbox]').first.check()
    check(g2.get_by_role('button', name='Next').is_disabled() and 'งานนี้ขอ อีเมล ด้วย' in g2.locator('main').inner_text(), 'P2 (new guest): email is part of the sign-up when the event asks for it')
    g2.locator('input[type=email]').fill('askui@example.test')
    check(g2.get_by_role('button', name='Next').is_enabled(), 'P2: with the email typed, the guest can go on')
    g2.close()
    # a member who already has a CAPTURES ID without an email: asked once, on the "welcome back" step
    old = p.request.new_context(base_url=BASE); ph3 = '09' + str(int(time.time()) + 13)[-8:]
    act(old, type='auth.request', phone=ph3); act(old, type='auth.verify', phone=ph3, code=CODE); act(old, type='member.create', nickname='OldMember')
    g3 = b.new_page(viewport={'width': 390, 'height': 844})
    g3.context.add_cookies([{'name': c['name'], 'value': c['value'], 'url': BASE} for c in old.storage_state()['cookies']])
    g3.goto(BASE + E + '/register', wait_until='networkidle'); g3.get_by_role('button', name='Let’s go').click(); g3.get_by_role('button', name='Next').click()
    g3.get_by_text('งานนี้ขอข้อมูลเพิ่ม').first.wait_for(timeout=15000)
    nxt = g3.get_by_role('button', name='ใช่ ข้อมูลถูกต้อง')
    check(nxt.is_disabled(), 'P2 (returning member): the missing email is asked before going on')
    g3.locator('input[type=email]').fill('old@example.test')
    with g3.expect_response(lambda r: '/api/act' in r.url): nxt.click()
    g3.wait_for_timeout(300)
    check(old.get('/api/state').json()['member']['email'] == 'old@example.test', 'P2: the answer is saved to the CAPTURES ID (the next event will not ask)')
    g3.close()
    with ad.expect_response(lambda r: '/api/act' in r.url): ad.get_by_role('switch', name='Ask for email').click()
    ad.wait_for_timeout(300)
    check(guest.get('/api/state').json()['journey'][NIKE].get('profileAsk') == [], 'R1: switched back off')
    act(old, type='auth.request', phone=ph3, purpose='delete'); act(old, type='auth.verify', phone=ph3, code=CODE, purpose='delete'); act(old, type='member.delete')
    print('F · language')
    en = p.chromium.launch().new_page(viewport={'width': 390, 'height': 844})   # a plain browser: no Thai set by the test helper
    en.goto(BASE + '/', wait_until='networkidle'); en.wait_for_timeout(400)
    check('Events' in en.locator('h1').first.inner_text() and en.get_by_role('button', name='EN').count() == 0, 'The app opens in English; the hub has no language switch')
    en.goto(BASE + '/id/me', wait_until='networkidle'); en.wait_for_timeout(400)
    check(en.get_by_role('button', name='ไทย').count() == 1, 'My CAPTURES ID has the ไทย | EN switch')
    en.get_by_role('button', name='ไทย').click(); en.wait_for_timeout(300)
    en.goto(BASE + '/', wait_until='networkidle'); en.wait_for_timeout(400)
    check('งานทั้งหมด' in en.locator('h1').first.inner_text() or 'สวัสดี' in en.locator('h1').first.inner_text(), 'Picking ไทย there changes the hub too')
    en.context.browser.close()

    print('E · events hub: which events show')
    def hub_links(page):
        page.goto(BASE + '/id', wait_until='networkidle'); page.wait_for_timeout(400)
        # event tiles only: a tile carries the event's name (the "scan a QR" button also links to the sample event)
        return page.locator('main a').evaluate_all('els => els.filter(e => /Nike Move Bangkok|Hub Test|Trailhead|Kinetic/.test(e.innerText)).map(e => e.getAttribute("href"))')
    anon = b.new_page(viewport={'width': 390, 'height': 844})
    check(E in hub_links(anon), 'H1 signed out: Nike is open to join')
    mem = p.request.new_context(base_url=BASE); ph4 = '09' + str(int(time.time()) + 29)[-8:]
    act(mem, type='auth.request', phone=ph4); act(mem, type='auth.verify', phone=ph4, code=CODE); act(mem, type='member.create', nickname='HubTest')
    hp = b.new_page(viewport={'width': 390, 'height': 844})
    hp.context.add_cookies([{'name': c['name'], 'value': c['value'], 'url': BASE} for c in mem.storage_state()['cookies']])
    check(E in hub_links(hp), 'H1 signed in, not joined yet: Nike is still there to join (it used to vanish)')
    slug = act(staff, type='admin.event.create', event={'name': 'Hub Test ' + ph4[-4:], 'brand': 'Tester', 'status': 'open', 'look': {'bg': '#223344', 'fg': '#FFFFFF', 'accent': '#FFCC00', 'mark': 'word', 'word': 'TEST', 'cover': ''}})['slug']
    check(f'/e/{slug}' in hub_links(hp), 'H1: an event made in the admin (published, listed) shows on the hub')
    act(staff, type='admin.event.save', slug=slug, patch={'isPublic': False})
    check(f'/e/{slug}' not in hub_links(hp), 'H1: a private event is not listed (link or QR only)')
    act(staff, type='admin.event.delete', slug=slug)
    act(staff, type='admin.event.save', slug=NIKE, patch={'isPublic': False})
    check(E not in hub_links(hp), 'H1: Nike switched to private disappears for someone who has not joined')
    bp = b.new_page(viewport={'width': 390, 'height': 844})
    bp.context.add_cookies([{'name': c['name'], 'value': c['value'], 'url': BASE} for c in guest.storage_state()['cookies']])
    check(E + '/pass' in hub_links(bp), 'H1: Best, who joined, keeps Nike under "my events" even when it is private')
    act(staff, type='admin.event.save', slug=NIKE, patch={'isPublic': True})
    check(E in hub_links(hp), 'H1: listed again → back on the hub')
    act(mem, type='auth.request', phone=ph4, purpose='delete'); act(mem, type='auth.verify', phone=ph4, code=CODE, purpose='delete'); act(mem, type='member.delete')
    b.close()

print(f'\n{passed} passed · {len(fails)} failed')
for f in fails: print('  FAIL', f)
sys.exit(1 if fails else 0)
