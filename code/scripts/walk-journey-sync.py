"""Admin journey + customer journey on one brand-new event, checking that both sides stay in sync (18 Nov 2026).

ADMIN (CAPTURES staff, signed in through the sign-in page): create the event → landing headline → registration questions → point rules
→ coupon → Play mission → promotion → guest action. CUSTOMER (a new guest, phone-size browser, real clicks): hub → landing → register
→ pass → booth session (booth API, as the CAPTURES booth would) → scan the mission QR → profile (promotion + action) → redeem a coupon.
Then the admin side must show all of it (event hub, profiles, reports, exports), and live changes on either side must reach the other.
Everything it makes is removed at the end (the guest's CAPTURES ID and the event). MVP mode (PHASE2 off).
usage: python code/scripts/walk-journey-sync.py   (APP_URL if the app is not on http://localhost:3000)"""
import os, sys, time
from urllib.parse import urlparse, parse_qs
from playwright.sync_api import sync_playwright
from thai import thai_first

BASE = os.environ.get('APP_URL', 'http://localhost:3000')
CODE = os.environ.get('DEV_OTP_CODE', '123456')
STAMP = str(int(time.time()))[-7:]
NAME = f'Sync Run {STAMP}'
PHONE = f'089{STAMP}'
fails, passed, errs = [], 0, []

def check(ok, what):
    global passed
    print(('  ok   ' if ok else '  FAIL ') + what)
    if ok: passed += 1
    else: fails.append(what)

def act(ctx, **a): return ctx.post(BASE + '/api/act', data=a).json()

with sync_playwright() as p:
    b = thai_first(p.chromium.launch())

    # ================================================================ ADMIN JOURNEY — set the event up
    print('1 · admin: sign in and set up a new event')
    ad = b.new_page(viewport={'width': 1366, 'height': 900})
    ad.on('pageerror', lambda e: errs.append('admin: ' + str(e)[:160]))
    act(ad.context.request, type='staff.signOut')
    ad.goto(BASE + '/admin/sign-in', wait_until='networkidle'); ad.wait_for_timeout(500)
    ad.locator('input[type=email]').fill('krit@captures.co')
    with ad.expect_response(lambda r: '/api/act' in r.url): ad.get_by_role('button', name='Send code').click()
    ad.locator('input[autocomplete=one-time-code]').wait_for(timeout=15000)
    ad.locator('input[autocomplete=one-time-code]').fill(CODE)
    ad.get_by_role('button', name='Sign in').click()
    ad.wait_for_url('**/admin/events**', timeout=20000); ad.wait_for_load_state('networkidle')
    staff = ad.context.request
    check(staff.get(BASE + '/api/admin/events').json().get('ok'), 'Admin signs in through the sign-in page (work email + code)')
    # leftovers of an earlier run that stopped half-way
    for m in staff.get(BASE + '/api/admin/members').json()['rows']:
        if m['nick'].startswith('Sync Guest'): act(staff, type='admin.member.delete', id=m['id'], confirm=m['cid'])
    for e in staff.get(BASE + '/api/admin/events').json()['events']:
        if e['name'].startswith('Sync Run '): act(staff, type='admin.event.purge', slug=e['slug'], confirm=e['name']); act(staff, type='admin.event.delete', slug=e['slug'])

    r = act(staff, type='admin.event.create', event={'name': NAME, 'brand': 'Sync Brand', 'dateEn': '30 Nov 2026', 'dateTh': '30 พ.ย. 2569', 'placeEn': 'Siam Square', 'placeTh': 'สยามสแควร์',
                                                      'look': {}, 'passName': 'Run Pass', 'passPrefix': 'SYN', 'status': 'open'})
    slug = r.get('slug', '')
    check(r['ok'] and slug, f'E2: event created and published ({slug})')
    E, A = f'/e/{slug}', f'/admin/e/{slug}'
    check(act(staff, type='admin.attract.save', slug=slug, attract={'title': 'Run the city tonight', 'highlight': 'tonight', 'sub': 'วิ่งด้วยกัน', 'subEn': 'Run together'})['ok'], 'Landing page: headline saved')
    FORM = [{'id': 'dist', 'th': 'ระยะที่วิ่ง', 'en': 'Distance', 'type': 'single', 'required': True, 'options': [{'key': '5k', 'th': '5K', 'en': '5K'}, {'key': '10k', 'th': '10K', 'en': '10K'}]},
            {'id': 'likes', 'th': 'สนใจอะไร', 'en': 'Interests', 'type': 'multi', 'required': False, 'options': [{'key': 'shoes', 'th': 'รองเท้า', 'en': 'Shoes'}, {'key': 'apparel', 'th': 'เสื้อผ้า', 'en': 'Apparel'}]}]
    check(act(staff, type='admin.form.save', slug=slug, form=FORM)['ok'], 'Registration: 2 questions saved (single + multiple choice)')
    check(act(staff, type='admin.pointRules.save', slug=slug, rules=[{'stage': '04', 'points': 25, 'limitKind': 'per_session', 'cap': 3}])['ok'], 'Points: Captures booth = 25 per session (max 3)')
    CID = f'sync-{STAMP}-c1'
    check(act(staff, type='admin.coupons.save', slug=slug, coupons=[{'id': CID, 'th': 'ส่วนลด 10%', 'en': '10% off', 'whereTh': 'ร้านในงาน', 'whereEn': 'At the event shop', 'cost': 40, 'stock': 5, 'perPerson': 1, 'on': True}])['ok'], 'Coupons: "10% off" for 40 points, 5 in stock')
    check(act(staff, type='admin.missions.save', slug=slug, missions=[{'id': 'new-1', 'nameTh': 'ยิงลูกโทษ', 'nameEn': 'Penalty', 'howTh': 'ยิง 3 ลูก', 'howEn': 'Take 3 shots', 'whereTh': 'โซน B', 'whereEn': 'Zone B', 'image': '', 'on': True,
                                                                     'results': [{'id': 'r1', 'labelTh': 'เข้า 3 ลูก', 'labelEn': '3 goals', 'points': 30}, {'id': 'r2', 'labelTh': 'ร่วมสนุก', 'labelEn': 'Took part', 'points': 10}]}])['ok'], 'Play missions: "Penalty" with 2 results (+30 / +10)')
    PROMO = {'id': 'new-p1', 'titleTh': 'รองเท้ารุ่นใหม่', 'titleEn': 'New shoes', 'lineTh': 'ลองได้ที่บูธ', 'lineEn': 'Try them at the booth', 'labelTh': 'สำหรับคนชอบรองเท้า', 'labelEn': 'For shoe fans',
             'image': '', 'url': 'https://example.com/shoes', 'placement': 'featured', 'audience': {'likes': ['shoes']}, 'status': 'live', 'start': '', 'end': ''}
    PROMO2 = {**PROMO, 'id': 'new-p2', 'titleTh': 'เสื้อวิ่ง', 'titleEn': 'Running tee', 'placement': 'card', 'audience': {'likes': ['apparel']}, 'url': 'https://example.com/tee'}
    check(act(staff, type='admin.promos.save', slug=slug, promos=[PROMO, PROMO2])['ok'], 'Promotions: a featured one for shoe fans, a card for apparel fans')
    check(act(staff, type='admin.actions.save', slug=slug, actions=[{'id': 'web', 'kind': 'web', 'th': 'ดูเว็บไซต์', 'en': 'Visit our site', 'url': 'https://example.com', 'on': True}])['ok'], 'Guest actions: one website link')
    ma = staff.get(BASE + f'/api/admin/missions?event={slug}').json()['missions'][0]
    qr = {r['labelEn']: r['url'] for r in ma['results']}
    check(all(f'{E}/missions/claim?c=' in u for u in qr.values()), 'Mission QR links are ready to print')
    # the admin screens show what was set up
    for path, text, what in [('/missions', 'ยิงลูกโทษ', 'Play missions page'), ('/promotions', 'รองเท้ารุ่นใหม่', 'Promotions page'), ('/points/coupons', 'ส่วนลด 10%', 'Coupons page'),
                             ('/registration', 'ระยะที่วิ่ง', 'Registration page'), ('/actions', 'ดูเว็บไซต์', 'Guest actions page')]:
        ad.goto(BASE + A + path, wait_until='networkidle')
        seen = False
        for _ in range(20):   # the text may be on the page or inside an edit box
            seen = ad.evaluate("(t) => document.body.innerText.includes(t) || [...document.querySelectorAll('input, textarea')].some((x) => x.value.includes(t))", text)
            if seen: break
            ad.wait_for_timeout(500)
        check(seen, f'Admin {what} shows it')

    # ================================================================ CUSTOMER JOURNEY — a new guest, real clicks
    print('2 · customer: hub → landing → register → pass')
    ctx = b.new_context(viewport={'width': 390, 'height': 844})
    g = ctx.new_page()
    g.on('pageerror', lambda e: errs.append('guest: ' + str(e)[:160]))
    g.on('console', lambda m: errs.append('guest console: ' + m.text[:160]) if m.type == 'error' else None)
    gq = ctx.request
    g.goto(BASE + '/', wait_until='networkidle'); g.wait_for_timeout(400)
    check(g.get_by_text(NAME).count() >= 1, 'Events hub: the new event is listed (public + open)')
    g.goto(BASE + E, wait_until='networkidle'); g.wait_for_timeout(300)
    check(g.get_by_text('Run the city', exact=False).count() >= 1, 'Landing page: the headline the admin wrote')
    g.get_by_role('link', name='เข้าร่วมงาน').first.click(); g.wait_for_url('**/register'); g.wait_for_timeout(300)
    g.get_by_role('button', name='เริ่มเลย').first.click(); g.wait_for_timeout(200)
    g.locator('input[type=tel]').fill(PHONE)
    g.get_by_role('button', name='ส่งรหัส').first.click(); g.wait_for_load_state('networkidle'); g.wait_for_timeout(600)  # the code box resets when the server answers
    g.locator('input[autocomplete=one-time-code]').fill(CODE)
    with g.expect_response(lambda r: '/api/act' in r.url): g.get_by_role('button', name='ถัดไป').first.click()
    g.get_by_text('สร้าง CAPTURES ID ของคุณ').wait_for(timeout=20000)
    g.locator('input').first.fill('Sync Guest')
    g.locator('input[type=checkbox]').first.check()
    with g.expect_response(lambda r: '/api/act' in r.url): g.get_by_role('button', name='ถัดไป').first.click()
    g.get_by_role('radiogroup').first.wait_for(timeout=20000)
    check(g.get_by_text('ระยะที่วิ่ง').count() >= 1, 'Register: question 1 is the one the admin wrote')
    g.get_by_role('radio', name='10K').click(); g.get_by_role('button', name='ถัดไป').first.click(); g.wait_for_timeout(300)
    g.get_by_role('checkbox', name='รองเท้า').click(); g.get_by_role('button', name='ถัดไป').first.click(); g.wait_for_timeout(300)
    boxes = g.locator('input[type=checkbox]')
    for i in range(boxes.count()): boxes.nth(i).check()   # share with the brand + marketing news (promotions need it)
    with g.expect_response(lambda r: '/api/act' in r.url): g.get_by_role('button', name='สร้าง Run Pass').first.click()
    g.wait_for_timeout(1500)
    st = gq.get(BASE + '/api/state').json()
    j = st['joined'].get(slug)
    check(j and j['passNo'].startswith('#SYN-') and j['shareWithBrand'] and j['marketing'], f'Pass made with the prefix the admin set ({j and j["passNo"]}), both consents given')
    g.goto(BASE + E + '/pass', wait_until='networkidle'); g.wait_for_timeout(300)
    check(g.get_by_text(j['passNo']).count() >= 1, 'Pass page shows the pass number')
    rows = staff.get(BASE + f'/api/admin/participants?event={slug}').json()['rows']
    me = next((r for r in rows if r['nick'] == 'Sync Guest'), None)
    check(me is not None and me['passNo'] == j['passNo'], 'ADMIN SYNC: the guest appears in Profiles right away, same pass number')
    det = staff.get(BASE + f'/api/admin/participants?event={slug}&id={me["id"]}').json() if me else {}
    check('10K' in str(det) and 'รองเท้า' in str(det) or 'Shoes' in str(det), 'ADMIN SYNC: the guest answers (10K, shoes) are on the profile')

    print('3 · customer: booth session, mission QR, profile, coupon')
    sid = f'sync-{STAMP}-s1'
    r1 = gq.post(BASE + '/api/booth/identify', data={'boothCode': 'B-01', 'event': slug, 'sessionId': sid, 'token': j['passToken']}).json()
    for k in (1, 2): gq.post(BASE + f'/api/booth/session/{sid}/media', data={'kind': 'photo', 'index': k})
    r2 = gq.post(BASE + f'/api/booth/session/{sid}/done').json()
    r3 = gq.post(BASE + f'/api/booth/session/{sid}/done').json()
    st = gq.get(BASE + '/api/state').json()
    check(r1['ok'] and r1['nickname'] == 'Sync Guest' and r2['ok'] and r2['points'] == 25 and r3['ok'] and r3['points'] == 0 and st['points'][slug] == 25, f'Booth: the pass is recognised, 2 photos, done → +25 (the event rule, told to the booth too); sent twice still +25 ({st["points"][slug]})')
    g.goto(BASE + E + '/captures', wait_until='networkidle'); g.wait_for_timeout(400)
    check(g.locator(f'a[href="{E}/captures/result/1"]').count() >= 1, 'Captures booth tab shows the session')
    g.goto(BASE + E + '/missions', wait_until='networkidle'); g.wait_for_timeout(300)
    check(g.get_by_text('ยิงลูกโทษ').count() >= 1 and g.get_by_text('ได้สูงสุด +30 แต้ม').count() >= 1, 'Mission tab: the mission the admin made, up to +30')
    g.goto(qr['3 goals'], wait_until='networkidle'); g.wait_for_timeout(800)   # = scanning the printed QR with the camera app
    check(g.get_by_text('เข้า 3 ลูก').count() >= 1 and g.get_by_text('+30 แต้ม').count() >= 1, 'Scanning the "3 goals" QR: result page says 3 goals, +30')
    g.goto(qr['Took part'], wait_until='networkidle'); g.wait_for_timeout(800)
    st = gq.get(BASE + '/api/state').json()
    check(g.get_by_text('คุณรับผลภารกิจนี้ไปแล้ว', exact=False).count() == 1 and st['points'][slug] == 55, f'A second QR for the same mission changes nothing (points stay {st["points"][slug]})')
    g.goto(BASE + E + '/profile', wait_until='networkidle'); g.wait_for_timeout(600)
    check(g.locator('a[data-promo]').count() == 1 and g.get_by_text('รองเท้ารุ่นใหม่').count() == 1 and g.get_by_text('เสื้อวิ่ง').count() == 0, 'Profile: สำหรับคุณ shows only the shoe promotion (the guest picked shoes, not apparel)')
    with ctx.expect_page() as pop: g.locator('a[data-promo]').first.click()
    tab = pop.value; tab.wait_for_load_state('commit'); promo_url = tab.url; tab.close()
    check('utm_source=captures-id' in promo_url and f'utm_campaign={slug}' in promo_url, 'Tapping it opens the brand link with campaign tags')
    with ctx.expect_page() as pop: g.get_by_text('ดูเว็บไซต์').first.click()
    pop.value.close()
    g.goto(BASE + E + f'/points/redeem?c={CID}', wait_until='networkidle'); g.wait_for_timeout(300)
    with g.expect_response(lambda r: '/api/act' in r.url): g.get_by_role('button', name='แลก 40 แต้ม').click()
    g.wait_for_timeout(1000)
    st = gq.get(BASE + '/api/state').json()
    mine = [x for x in st['redemptions'] if x['slug'] == slug]
    check(len(mine) == 1 and st['points'][slug] == 15 and len(mine[0]['code']) >= 6, f'Redeem: 40 points spent (55 → {st["points"][slug]}), one code ({mine and mine[0]["code"]})')
    code = mine[0]['code'] if mine else ''
    check(act(staff, type='code.used', code=code)['ok'] and not act(staff, type='code.used', code=code)['ok'], 'Staff mark the code used; a second time is refused')
    check([x['used'] for x in gq.get(BASE + '/api/state').json()['redemptions'] if x['slug'] == slug] == [True], 'GUEST SYNC: the guest sees the code as used')

    # ================================================================ ADMIN sees everything the guest did
    print('4 · admin: hub, profiles, reports, exports show it all')
    hub = next(e for e in staff.get(BASE + '/api/admin/events').json()['events'] if e['slug'] == slug)
    check(hub['registered'] == 1, 'Event hub: 1 registered')
    rp = staff.get(BASE + f'/api/admin/reports?event={slug}').json()
    check(rp['registered'] == 1 and rp['sessions']['done'] == 1 and rp['media']['photos'] == 2, 'Reports: 1 guest, 1 booth session, 2 photos')
    check(rp['coupons'] == {'issued': 1, 'used': 1}, f'Reports: coupons 1 given, 1 used ({rp["coupons"]})')
    check(rp['missions'][0]['players'] == 1 and [x['n'] for x in rp['missions'][0]['results']] == [1, 0], 'Reports: mission played once, result "3 goals"')
    pr = {x['title']: x for x in rp['promos']}
    check(pr['New shoes']['views'] >= 1 and pr['New shoes']['taps'] == 1 and pr['Running tee']['views'] == 0, 'Reports: shoe promotion seen and tapped once; the apparel one never shown')
    check(rp['actions'] == [{'id': 'web', 'kind': 'web', 'label': 'Visit our site', 'taps': 1}], 'Reports: the website link tapped once')
    check(rp['points']['given'] == 55 and rp['points']['spent'] == 40, f'Reports: 55 points given (25 booth + 30 mission), 40 spent ({rp["points"]["given"]} / {rp["points"]["spent"]})')
    ex = lambda kind: staff.get(BASE + f'/api/admin/export?event={slug}&kind={kind}').text()
    gcsv = ex('guests')
    check(j['passNo'] in gcsv and 'Sync Guest' in gcsv and '10K' in gcsv, 'Export guests: the guest, the pass and the answers')
    check('Penalty' in ex('missions') and '3 goals' in ex('missions'), 'Export Play missions: the result')
    check(code in ex('redemptions') and 'used' in ex('redemptions'), 'Export coupon redemptions: the code, used')
    check('รองเท้ารุ่นใหม่' in ex('promotions') and 'unique_viewers' in ex('promotions'), 'Export promotions: the numbers')
    ad.goto(BASE + A + '/reports', wait_until='networkidle'); ad.get_by_text('Play missions').first.wait_for(timeout=15000)
    check(ad.get_by_text('Promotions', exact=True).count() >= 1 and ad.get_by_text('1 played').count() >= 1, 'Reports page shows the Play missions and Promotions sections')
    ad.goto(BASE + A + '/participants', wait_until='networkidle')
    try: ad.get_by_text('Sync Guest').first.wait_for(timeout=10000); seen = True
    except Exception: seen = False
    check(seen, 'Profiles page lists the guest')

    # ================================================================ live changes reach the other side
    print('5 · live changes: admin → guest and guest → admin')
    act(staff, type='admin.attract.save', slug=slug, attract={'title': 'Night run is on', 'highlight': '', 'sub': '', 'subEn': ''})
    g.goto(BASE + E, wait_until='networkidle'); g.wait_for_timeout(300)
    check(g.get_by_text('Night run is on').count() >= 1, 'Admin changes the headline → the landing page shows it')
    act(staff, type='admin.promos.save', slug=slug, promos=[{**PROMO, 'id': staff.get(BASE + f'/api/admin/promotions?event={slug}').json()['promos'][0]['id'], 'titleTh': 'รองเท้ารุ่นใหม่ ลด 20%'}])
    g.goto(BASE + E + '/profile', wait_until='networkidle'); g.wait_for_timeout(500)
    check(g.get_by_text('รองเท้ารุ่นใหม่ ลด 20%').count() == 1 and g.get_by_text('เสื้อวิ่ง').count() == 0, 'Admin edits the promotion → the guest sees the new title')
    m0 = staff.get(BASE + f'/api/admin/missions?event={slug}').json()['missions'][0]
    keep = {k: m0[k] for k in ['id', 'nameTh', 'nameEn', 'howTh', 'howEn', 'whereTh', 'whereEn', 'image']}
    act(staff, type='admin.missions.save', slug=slug, missions=[{**keep, 'on': False, 'results': [{k: r[k] for k in ['id', 'labelTh', 'labelEn', 'points']} for r in m0['results']]}])
    g.goto(BASE + E + '/missions', wait_until='networkidle'); g.wait_for_timeout(300)
    check(g.get_by_text('ยิงลูกโทษ').count() == 0, 'Admin switches the mission off → it leaves the Mission tab')
    act(staff, type='admin.event.save', slug=slug, patch={'isPublic': False})
    anon = p.request.new_context(base_url=BASE)
    check(slug not in [e['slug'] for e in anon.get('/api/state').json()['events']] and slug in [e['slug'] for e in gq.get(BASE + '/api/state').json()['events']], 'Admin makes the event private → off the hub for strangers; the joined guest still has it')
    act(staff, type='admin.event.save', slug=slug, patch={'isPublic': True})
    act(gq, type='member.update', nickname='Sync Guest 2')
    act(gq, type='consent.set', slug=slug, kind='brand_marketing', on=False)
    me2 = next((r for r in staff.get(BASE + f'/api/admin/participants?event={slug}').json()['rows'] if r['passNo'] == j['passNo']), {})
    check(me2.get('nick') == 'Sync Guest 2' and me2.get('marketing') is False, 'Guest renames and withdraws marketing → the admin sees the new name and marketing off')
    g.goto(BASE + E + '/profile', wait_until='networkidle'); g.wait_for_timeout(400)
    check(g.locator('a[data-promo]').count() == 0, 'No marketing consent → no promotions on the profile')
    check(staff.get(BASE + f'/api/admin/promotions?event={slug}').json()['consenting'] == 0, 'Promotions page: 0 guests can see promotions now')

    # ================================================================ tidy up
    print('6 · tidy up')
    mem = next((m for m in staff.get(BASE + '/api/admin/members').json()['rows'] if m['nick'] == 'Sync Guest 2'), None)
    check(mem is not None and act(staff, type='admin.member.delete', id=mem['id'], confirm=mem['cid'])['ok'], 'The test guest’s CAPTURES ID is deleted')
    r = act(staff, type='admin.event.purge', slug=slug, confirm=NAME)
    r2 = act(staff, type='admin.event.delete', slug=slug)
    check(r2['ok'] and staff.get(BASE + f'/api/admin/events?event={slug}').status == 404, 'The test event is deleted')
    b.close()

print(f'\n{passed} passed · {len(fails)} failed')
for f in fails: print('  FAIL', f)
print('page errors:', errs or 'none')
sys.exit(1 if fails or errs else 0)
