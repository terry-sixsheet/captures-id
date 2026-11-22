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
    acts_tapped0 = guest.get('/api/state').json()['extra'].get(f'actions:{NIKE}', [])
    taps0 = next((x['taps'] for x in staff.get(f'/api/admin/reports?event={NIKE}').json()['actions'] if x['id'] == 'fb'), 0) # other test guests may have tapped before
    check(act(guest, type='action.tap', slug=NIKE, id='fb')['ok'] and not act(guest, type='action.tap', slug=NIKE, id='off')['ok'], 'A guest tap is recorded; a hidden action cannot be tapped')
    act(guest, type='action.tap', slug=NIKE, id='fb')
    rep = staff.get(f'/api/admin/reports?event={NIKE}').json()['actions']
    check(guest.get('/api/state').json()['extra'][f'actions:{NIKE}'] == ['fb'] and rep == [{'id': 'fb', 'kind': 'facebook', 'label': 'Like us', 'taps': taps0 + (0 if 'fb' in (acts_tapped0 or []) else 1)}], f'Taps count once per guest and only for links that are on ({rep})')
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

    # ---- 15 Nov 2026: uploads, the message outbox, and the security review fixes
    print('A5 · uploads (cover / logo)')
    PNG = bytes.fromhex('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d49444154789c6360f8cf00000301010018dd8db40000000049454e44ae426082')
    up = staff.post(f'/api/admin/upload?event={NIKE}&kind=logo', data=PNG, headers={'content-type': 'image/png'}).json()
    check(up.get('ok') and up['url'].startswith('/api/files/'), f'Upload: a small PNG is saved ({up.get("url")})')
    got = guest.get(up['url']) if up.get('ok') else None
    check(got is not None and got.status == 200 and got.headers.get('content-type') == 'image/png' and got.body() == PNG, 'Upload: the file can be opened at its address, as an image')
    bad = staff.post(f'/api/admin/upload?event={NIKE}&kind=logo', data=b'<svg onload="alert(1)"></svg>', headers={'content-type': 'image/svg+xml'})
    check(bad.status >= 400 and not bad.json().get('ok'), 'Upload: a file that is not PNG / JPEG / WebP (an SVG) is refused')
    check(guest.post(f'/api/admin/upload?event={NIKE}&kind=logo', data=PNG).status in (401, 403), 'Upload: a guest cannot upload')
    check(guest.get('/api/files/covers/..%2F..%2F.env').status == 404, 'Files: a path outside the store is not served')
    look0 = staff.get(f'/api/admin/events?event={NIKE}').json()['look']
    check(not act(staff, type='admin.event.save', slug=NIKE, patch={'look': {**look0, 'cover': 'javascript:alert(1)'}})['ok'], 'Look: a cover address that is not ours is refused')
    check(not act(staff, type='admin.event.save', slug=NIKE, patch={'look': {**look0, 'mark': 'image', 'logo': ''}})['ok'], 'Look: "uploaded logo" without a logo is refused')
    r = act(staff, type='admin.event.save', slug=NIKE, patch={'look': {**look0, 'mark': 'image', 'logo': up.get('url', '')}})
    check(r['ok'] and guest.get('/api/state').json()['events'] and any(e['slug'] == NIKE and e['look'].get('logo') == up.get('url') for e in guest.get('/api/state').json()['events']), 'Look: an uploaded logo is saved and guests get it')
    act(staff, type='admin.event.save', slug=NIKE, patch={'look': look0})

    print('A6 · messages (mock SMS / email)')
    ob = staff.get('/api/admin/outbox').json()
    msgs = ob.get('rows', [])
    check(ob.get('ok') and ob.get('mode') == 'mock' and any(m['kind'] == 'code:sign_in' and m['channel'] == 'sms' for m in msgs) and any(m['kind'] == 'code:staff' and m['channel'] == 'email' for m in msgs), 'Outbox: guest SMS codes and team email codes are logged (mock)')
    check(all(CODE not in str(m) for m in msgs) and all('•••' in m['to'] for m in msgs), 'Outbox: no code and no full phone / email is kept')
    check(team.get('/api/admin/outbox').status == 403, 'Outbox: CAPTURES staff only')
    before = len(staff.get('/api/admin/outbox').json()['rows'])
    act(staff, type='staff.request', email='nobody-here@example.com')
    after = staff.get('/api/admin/outbox').json()['rows']
    check(len(after) == before or not any(m['to'].endswith('@example.com') and m['kind'] == 'code:staff' and m['to'].startswith('no') for m in after[:1]), 'Team code: no email goes to an address that is not on the team')

    print('A7 · security review fixes')
    hd = guest.get('/').headers
    check(hd.get('x-frame-options') == 'DENY' and hd.get('x-content-type-options') == 'nosniff' and 'frame-ancestors' in hd.get('content-security-policy', ''), 'Headers: pages cannot be framed by other sites; no type guessing')
    check(not act(guest, type='pref.set', slug=NIKE, key='points', value=999)['ok'] and not act(guest, type='pref.set', slug=NIKE, key='frame', value='x' * 500)['ok'], 'Guest preferences: unknown keys and big values are refused')
    check(not act(guest, type='consent.set', slug=NIKE, kind='share_with_brand', on=True)['ok'], 'Consent: sharing with the brand is set at registration only')
    check(not act(guest, type='member.update', nickname='x' * 41)['ok'] and not act(guest, type='member.update', gender='robot')['ok'], 'CAPTURES ID: nickname 40 characters max; gender from the list')
    check(not act(team, type='admin.event.save', slug='', patch={'name': 'x'})['ok'], 'Admin: a blank event never skips the event check')
    sc = staff.get('/api/state').json()['coupons']
    other = next((c['id'] for k, v in sc.items() if k != NIKE for c in v), None)
    if other:
        mine = sc.get(NIKE, [])
        check(not act(staff, type='admin.coupons.save', slug=NIKE, coupons=mine + [{**mine[0], 'id': other}] if mine else [{'id': other, 'th': 'x', 'en': 'x', 'cost': 1, 'stock': 1, 'perPerson': 1}])['ok'], "Coupons: another event's coupon cannot be taken over")
    if sc.get(NIKE):
        check(not act(staff, type='admin.coupons.save', slug=NIKE, coupons=[{**sc[NIKE][0], 'cost': -5}])['ok'], 'Coupons: a negative cost is refused')
    bs = 'mvp-media-' + str(int(time.time()))
    guest.post('/api/booth/identify', data={'boothCode': 'B-04', 'event': NIKE, 'sessionId': bs, 'token': s['joined'][NIKE]['passToken']})
    r = guest.post(f'/api/booth/session/{bs}/media', data={'kind': 'photo', 'index': 1, 'url': 'javascript:alert(1)'}).json()
    shots = guest.get('/api/state').json()['extra'].get(f'shots:{NIKE}', [])
    check(r.get('ok') is not False and not any('javascript' in (m.get('url') or '') for x in shots for m in x['media']), 'Booth media: a javascript: link is not kept')
    check(not guest.post(f'/api/booth/session/{bs}/media', data={'kind': 'exe', 'index': 1}).json()['ok'], 'Booth media: an unknown kind is refused')
    # a private event is not listed to strangers; its own link and its guests still get it
    act(staff, type='admin.event.save', slug=NIKE, patch={'isPublic': False})
    anon = p.request.new_context(base_url=BASE)
    listed = [e['slug'] for e in anon.get('/api/state').json()['events']]
    nk = staff.get(f'/api/admin/events?event={NIKE}').json()['linkKey']
    by_link = [e['slug'] for e in anon.get(f'/api/state?event={NIKE}&k={nk}').json()['events']]
    check(NIKE not in listed and NIKE in by_link and NIKE in [e['slug'] for e in guest.get('/api/state').json()['events']], 'Private event: not listed to strangers; its secret link and its guests still open it')
    act(staff, type='admin.event.save', slug=NIKE, patch={'isPublic': True})
    # guest text never runs as a spreadsheet formula
    fp = '07' + str(int(time.time()))[-8:]
    fg = p.request.new_context(base_url=BASE)
    act(fg, type='auth.request', phone=fp); act(fg, type='auth.verify', phone=fp, code=CODE); act(fg, type='member.create', nickname='=HYPERLINK(1)')
    act(fg, type='event.join', slug=NIKE, answers={'distance': '10k', 'freq': '3-4', 'interests': []}, share=True, marketing=False)
    csv = staff.get(f'/api/admin/export?event={NIKE}&kind=guests').text()
    check("'=HYPERLINK(1)" in csv and ',=HYPERLINK' not in csv, 'Export: a nickname starting with = is written as text, not a formula')
    act(fg, type='event.join', slug=NIKE, answers={'distance': '10k', 'freq': '3-4', 'interests': [], 'junk': 'x' * 5000}, share=True, marketing=False)
    check('x' * 300 not in fg.get('/api/state').text(), 'Registration: answers to questions the event does not ask are dropped (no big blobs)')
    act(fg, type='auth.request', phone=fp, purpose='delete'); act(fg, type='auth.verify', phone=fp, code=CODE, purpose='delete'); act(fg, type='member.delete')

    # ---- 17 Nov 2026: promotions ("สำหรับคุณ" in the Profile tab)
    print('A8 · promotions')
    act(guest, type='consent.set', slug=NIKE, kind='brand_marketing', on=True) # an earlier check re-joined Best without it
    KEYS = ['id', 'titleTh', 'titleEn', 'lineTh', 'lineEn', 'labelTh', 'labelEn', 'image', 'url', 'placement', 'audience', 'status', 'start', 'end']
    pa = staff.get(f'/api/admin/promotions?event={NIKE}').json()
    orig = [{k: x[k] for k in KEYS} for x in pa['promos']]
    by = {x['titleEn']: x for x in pa['promos']}
    check(pa['ok'] and len(orig) == 5 and pa['consenting'] >= 1 and [q['id'] for q in pa['questions']] == ['distance', 'freq', 'interests'], f'Admin: Nike has the 5 sample promotions; the 3 choice questions can be targeted ({pa.get("consenting")} guests with consent)')
    check(guest.get(f'/api/admin/promotions?event={NIKE}').status in (401, 403) and team.get(f'/api/admin/promotions?event={NIKE}').json()['ok'], 'Admin: the Nike team can open it, a guest cannot')
    mine = guest.get('/api/state').json()['promos'][NIKE]
    check([x['titleEn'] for x in mine] == ['Nike Pegasus 41', 'Nike Run Club', 'Nike Store Siam · 15% off'] and mine[0]['placement'] == 'featured',
          f'Best (Running, marketing consent) sees 1 featured + 2 cards; the paused and draft ones are hidden ({[x["titleEn"] for x in mine]})')
    check('utm_source=captures-id' in mine[0]['url'] and f'utm_campaign={NIKE}' in mine[0]['url'], 'The link carries campaign tags')
    check('audience' not in mine[0] and 'status' not in mine[0], 'A guest is not told who else a promotion targets')
    rep = lambda: {x['id']: x for x in staff.get(f'/api/admin/reports?event={NIKE}').json()['promos']}
    r0 = rep()
    act(guest, type='promo.seen', slug=NIKE, ids=[x['id'] for x in mine]); act(guest, type='promo.seen', slug=NIKE, ids=[x['id'] for x in mine])
    r1 = rep()
    check(all(r1[x['id']]['views'] - r0[x['id']]['views'] <= 1 for x in mine) and r1[mine[0]['id']]['viewers'] >= 1, 'Views: at most once per guest per 30 minutes')
    check(act(guest, type='promo.tap', slug=NIKE, id=mine[1]['id'])['ok'] and rep()[mine[1]['id']]['taps'] == r1[mine[1]['id']]['taps'] + 1, 'A tap is counted')
    check(not act(guest, type='promo.tap', slug=NIKE, id=by['Air Max Day']['id'])['ok'], 'A tap on a draft promotion is refused (not counted)')
    act(guest, type='consent.set', slug=NIKE, kind='brand_marketing', on=False)
    check(guest.get('/api/state').json()['promos'][NIKE] == [] and not act(guest, type='promo.tap', slug=NIKE, id=mine[0]['id'])['ok'], 'Marketing consent withdrawn: promotions disappear at once and nothing is counted')
    act(guest, type='consent.set', slug=NIKE, kind='brand_marketing', on=True)
    # a guest who does not run sees no running shoes
    xp = '08' + str(int(time.time()))[-8:]
    xg = p.request.new_context(base_url=BASE)
    act(xg, type='auth.request', phone=xp); act(xg, type='auth.verify', phone=xp, code=CODE); act(xg, type='member.create', nickname='PromoTest')
    act(xg, type='event.join', slug=NIKE, answers={'distance': '10k', 'freq': '1-2', 'interests': ['Football']}, share=True, marketing=True)
    seen = [x['titleEn'] for x in xg.get('/api/state').json()['promos'][NIKE]]
    check('Nike Pegasus 41' not in seen and 'Nike Run Club' in seen, f'Audience: a 10K guest into football does not get the running-shoe offer ({seen})')
    act(xg, type='event.join', slug=NIKE, answers={'distance': '10k', 'freq': '1-2', 'interests': ['Football']}, share=True, marketing=False)
    check(xg.get('/api/state').json()['promos'][NIKE] == [], 'Joined without marketing consent: no promotions at all')
    act(xg, type='auth.request', phone=xp, purpose='delete'); act(xg, type='auth.verify', phone=xp, code=CODE, purpose='delete'); act(xg, type='member.delete')
    # the editor: rules checked on save, order = priority, dates
    bad = lambda **kw: act(staff, type='admin.promos.save', slug=NIKE, promos=[{**orig[0], **kw}] + orig[1:])
    check(not bad(url='http://nike.com')['ok'] and not bad(titleTh='')['ok'] and not bad(audience={'shoe': ['x']})['ok'] and not bad(audience={'interests': ['Golf']})['ok']
          and not bad(image='javascript:alert(1)')['ok'] and not bad(start='2026-12-10', end='2026-12-01')['ok'] and not bad(placement='banner')['ok'], 'Save: bad link, empty title, unknown question / answer, bad picture, end before start, unknown placement are all refused')
    check(not act(team, type='admin.promos.save', slug='trailhead-2026', promos=orig)['ok'], 'Save: an event team cannot change another event')
    air = {k: v for k, v in by['Air Max Day'].items() if k in KEYS}
    rest = [x for x in orig if x['id'] != air['id']]
    check(act(staff, type='admin.promos.save', slug=NIKE, promos=[{**air, 'status': 'live'}] + rest)['ok'], 'Save: Air Max Day goes live at the top of the list')
    seen = [x['titleEn'] for x in guest.get('/api/state').json()['promos'][NIKE]]
    check(seen == ['Nike Pegasus 41', 'Air Max Day', 'Nike Run Club'], f'Priority: the higher card wins one of the 2 card places ({seen})')
    peg = {k: v for k, v in by['Nike Pegasus 41'].items() if k in KEYS}
    act(staff, type='admin.promos.save', slug=NIKE, promos=[{**peg, 'start': '2099-01-01'}] + [x for x in orig if x['id'] != peg['id']])
    st = {x['titleEn']: x['shown'] for x in staff.get(f'/api/admin/promotions?event={NIKE}').json()['promos']}
    check(st['Nike Pegasus 41'] == 'scheduled' and 'Nike Pegasus 41' not in [x['titleEn'] for x in guest.get('/api/state').json()['promos'][NIKE]], 'Dates: live with a future start = Scheduled, not shown yet')
    csvp = staff.get(f'/api/admin/export?event={NIKE}&kind=promotions').text()
    check('unique_viewers' in csvp and 'Nike Run Club' in csvp and '081' not in csvp, 'Export: the promotions file has the numbers and no guest data')
    check(act(staff, type='admin.promos.save', slug=NIKE, promos=orig)['ok'] and [{k: x[k] for k in KEYS} for x in staff.get(f'/api/admin/promotions?event={NIKE}').json()['promos']] == orig, 'Saved back as it was')

    # ---- 18 Nov 2026: Play missions (offline games, printed result QR, Mission tab)
    print('A9 · Play missions')
    from urllib.parse import urlparse, parse_qs
    tok = lambda url: parse_qs(urlparse(url).query)['c'][0]
    MK = ['id', 'nameTh', 'nameEn', 'howTh', 'howEn', 'whereTh', 'whereEn', 'image', 'on']
    plain = lambda ms: [{**{k: m[k] for k in MK}, 'results': [{k: r[k] for k in ['id', 'labelTh', 'labelEn', 'points']} for r in m['results']]} for m in ms]
    ma = staff.get(f'/api/admin/missions?event={NIKE}').json()
    mis = {m['nameEn']: m for m in ma['missions']}
    dash, pk = mis.get('Speed Dash 20 m'), mis.get('Penalty Kick')
    check(ma['ok'] and dash and pk and len(dash['results']) == 3 and all(f'/e/{NIKE}/missions/claim?c=' in r['url'] for r in dash['results']), 'Admin: Nike has 2 sample missions, 3 results each, every result has its QR link')
    check(guest.get(f'/api/admin/missions?event={NIKE}').status in (401, 403) and team.get(f'/api/admin/missions?event={NIKE}').json()['ok'], 'Admin: the Nike team can open it; a guest cannot (the links are the prints)')
    gm = {m['nameEn']: m for m in guest.get('/api/state').json()['missions'][NIKE]}
    check(len(gm) == 2 and gm['Speed Dash 20 m']['claimed'] is None and [r['points'] for r in gm['Speed Dash 20 m']['results']] == [50, 30, 10], 'Guest: the Mission tab data has both missions with their points per result')
    pts0 = guest.get('/api/state').json()['points'][NIKE]
    mid = dash['results'][1]
    r = act(guest, type='mission.claim', slug=NIKE, token=tok(mid['url']))
    st = guest.get('/api/state').json()
    check(r['ok'] and not r.get('already') and r['mission']['points'] == 30 and st['points'][NIKE] == pts0 + 30, f'Scan "4–6 seconds": +30 points ({pts0} → {st["points"][NIKE]})')
    r = act(guest, type='mission.claim', slug=NIKE, token=tok(dash['results'][0]['url']))
    st = guest.get('/api/state').json()
    check(r['ok'] and r.get('already') and r['mission']['resultId'] == mid['id'] and st['points'][NIKE] == pts0 + 30, 'Scanning a better QR later changes nothing — the first result counts, no extra points')
    check({m['nameEn']: m for m in st['missions'][NIKE]}['Speed Dash 20 m']['claimed']['resultId'] == mid['id'], 'The guest sees their result on the mission')
    bad = tok(pk['results'][0]['url'])
    check(act(guest, type='mission.claim', slug=NIKE, token=bad[:-2] + ('AA' if bad[-2:] != 'AA' else 'BB')).get('error') == 'qr' and act(guest, type='mission.claim', slug=NIKE, token='nonsense').get('error') == 'qr', 'A changed or made-up QR is refused')
    out = p.request.new_context(base_url=BASE)
    check(act(out, type='mission.claim', slug=NIKE, token=bad).get('error') in ('sign in first', 'not joined'), 'Someone who has not joined cannot claim')
    check(act(staff, type='admin.missions.resetQr', slug=NIKE, id=pk['id'])['ok'] and act(guest, type='mission.claim', slug=NIKE, token=bad).get('error') == 'old', 'New QR codes: the old print of Penalty Kick stops working')
    pk2 = {m['nameEn']: m for m in staff.get(f'/api/admin/missions?event={NIKE}').json()['missions']}['Penalty Kick']
    r = act(guest, type='mission.claim', slug=NIKE, token=tok(pk2['results'][2]['url']))
    check(pk2['qrVersion'] == pk['qrVersion'] + 1 and r['ok'] and r['mission']['points'] == 10, 'The new print works (+10, "took part")')
    png = staff.get(f'/api/admin/missions/qr?event={NIKE}&mission={pk2["id"]}&result={pk2["results"][0]["id"]}')
    check(png.status == 200 and png.headers['content-type'] == 'image/png' and png.body()[:4] == b'\x89PNG' and guest.get(f'/api/admin/missions/qr?event={NIKE}&mission={pk2["id"]}&result={pk2["results"][0]["id"]}').status in (401, 403), 'Export: a result QR downloads as a PNG (staff only)')
    orig = plain(staff.get(f'/api/admin/missions?event={NIKE}').json()['missions'])
    sv = lambda ms, who=staff, slug=NIKE: act(who, type='admin.missions.save', slug=slug, missions=ms)
    d0 = orig[0]
    check(not sv([{**d0, 'nameTh': ''}] + orig[1:])['ok'] and not sv([{**d0, 'results': []}] + orig[1:])['ok'] and not sv([{**d0, 'results': [{**d0['results'][0], 'points': -5}] + d0['results'][1:]}] + orig[1:])['ok']
          and not sv([{**d0, 'image': 'javascript:x'}] + orig[1:])['ok'], 'Save: empty name, no results, negative points and a bad picture are refused')
    check(not sv([{**d0, 'results': [x for x in d0['results'] if x['id'] != mid['id']]}] + orig[1:])['ok'] and not sv(orig[1:])['ok'], 'Save: a result or a mission guests already have cannot be removed (switch it off instead)')
    check(not sv(orig, team, 'trailhead-2026')['ok'], 'Save: an event team cannot change another event')
    new = {'id': 'new-x1', 'nameTh': 'ทดสอบ', 'nameEn': 'Test game', 'howTh': '', 'howEn': '', 'whereTh': '', 'whereEn': '', 'image': '', 'on': True, 'results': [{'id': 'newr-1', 'labelTh': 'ผ่าน', 'labelEn': 'Pass', 'points': 5}]}
    check(sv([{**d0, 'on': False}] + orig[1:] + [new])['ok'], 'Save: switch Speed Dash off and add a new mission')
    gm = [m['nameEn'] for m in guest.get('/api/state').json()['missions'][NIKE]]
    check(gm == ['Penalty Kick', 'Test game'] and act(guest, type='mission.claim', slug=NIKE, token=tok(dash['results'][2]['url'])).get('error') == 'off', f'Switched off: guests no longer see it and its QR says "off" ({gm})')
    check(sv(orig)['ok'] and plain(staff.get(f'/api/admin/missions?event={NIKE}').json()['missions']) == orig, 'Saved back as it was (the new one removed — nobody had played it)')
    rp = {m['name']: m for m in staff.get(f'/api/admin/reports?event={NIKE}').json()['missions']}
    check(rp['Speed Dash 20 m']['players'] >= 1 and any(x['n'] >= 1 for x in rp['Speed Dash 20 m']['results']), 'Reports: players per mission and per result')
    csvm = staff.get(f'/api/admin/export?event={NIKE}&kind=missions').text()
    check('Speed Dash 20 m' in csvm and '4–6 seconds' in csvm and 'scanned_at' in csvm, 'Export: the mission results file lists each guest result')
    mission_url = dash['results'][0]['url']

    # ---- 20 Nov 2026: Captures Booth (cloud) — the event ID typed in Capture setup, our session ID in the QR, photos pulled by session ID
    print('A10 · Captures Booth link')
    SAMPLE_ID = 'CB-2026-1024'
    st = guest.get('/api/state').json()
    bq = st['extra'].get(f'boothQr:{NIKE}')
    check(st['extra'].get('boothCloud') == 'mock', 'The app runs with BOOTH_CLOUD=mock (needed for the next checks)')
    check(bq and bq['boothEventId'] == SAMPLE_ID and bq['sessionId'].startswith('cs_') and len(bq['sessionId']) >= 20 and bq['customerId'] and bq['customerId'] != st['member']['memberCode'],
          'Linked event: the guest has a session for the booth QR — Captures Booth event ID, a per-event customer ID (not the CAPTURES ID), a random session ID')
    check(guest.get('/api/state').json()['extra'][f'boothQr:{NIKE}']['sessionId'] == bq['sessionId'], 'Loading again keeps the same session until it is used')
    qr = '|'.join(['CAPID1', bq['boothEventId'], bq['customerId'], bq['sessionId'], 'speed'])
    cl = staff.get(f'/api/admin/booth-cloud?event={NIKE}').json()
    check(cl['ok'] and cl['boothEventId'] == SAMPLE_ID and cl['mode'] == 'mock' and cl['open'] >= 1, f'Capture setup: the link status shows the ID and {cl.get("open")} open session(s)')
    ce = cl.get('cloudEvent') or {}
    check(ce.get('name') == 'NIKE MOVE BKK · 24 OCT' and len(ce.get('frames', [])) == 3 and [k['code'] for k in ce.get('kiosks', [])] == ['SX-0012', 'SX-0013'], 'Capture setup: the (pretend) Captures Booth answers with the event name, 3 frames and its kiosks')
    me = guest.get(f'/api/mock-booth-cloud/v1/events/{SAMPLE_ID}')
    ms = guest.get(f'/api/mock-booth-cloud/v1/sessions/{bq["sessionId"]}?event={SAMPLE_ID}')
    check(me.status == 200 and me.json()['kiosks'][0] == {'code': 'SX-0012', 'online': True} and guest.get('/api/mock-booth-cloud/v1/events/nope').status == 404
          and ms.status == 200 and ms.json() == {'status': 'waiting'} and guest.get(f'/api/mock-booth-cloud/v1/sessions/{bq["sessionId"]}?event=other').status == 404,
          'Pretend Captures Booth API (draft partner paths): event with frames + kiosks, session waiting; unknown ones 404')
    check(guest.get(f'/api/admin/booth-cloud?event={NIKE}').status in (401, 403) and team.get(f'/api/admin/booth-cloud?event={NIKE}').json()['ok'], 'Capture setup status: the Nike team can see it, a guest cannot')
    j0 = st['journey'][NIKE]
    save_id = lambda who, v, slug=NIKE: act(who, type='admin.journey.save', slug=slug, journey={'stagesOff': j0.get('stagesOff'), 'captureOff': j0.get('captureOff'), 'boothEvent': v, 'frames': None})
    check(not save_id(staff, 'has space')['ok'] and not save_id(staff, 'a|b')['ok'] and not save_id(staff, 'x' * 201)['ok'], 'Save ID: spaces, | and more than 200 characters are refused')
    check(not save_id(team, SAMPLE_ID, 'trailhead-2026')['ok'], 'Save ID: an event team cannot change another event')
    # the pretend Captures Booth scans the QR and finishes a shoot; the photos come back on the guest's next page load
    rule = next(r for r in st['pointRules'][NIKE] if r['stage'] == '04')
    n0, pts0, shots0 = st['extra'][f'boothSessions:{NIKE}'], st['points'][NIKE], len(st['extra'][f'shots:{NIKE}'])
    bad = '|'.join(['CAPID1', bq['boothEventId'], 'someone-else', bq['sessionId'], 'speed'])
    check(guest.post('/api/mock-booth-cloud/shoot', data={'qr': bad}).status == 409 and guest.post('/api/mock-booth-cloud/shoot', data={'qr': 'CID:abc'}).status == 409, 'Pretend booth: a QR with another customer or the old format is refused')
    check(guest.post('/api/mock-booth-cloud/shoot', data={'qr': qr}).json()['ok'], 'Pretend booth: it reads the QR and finishes a shoot (3 photos + a GIF)')
    st = guest.get('/api/state').json()
    want = rule['points'] if (not rule['cap'] or n0 < rule['cap']) else 0
    last = st['extra'][f'shots:{NIKE}'][-1]
    check(len(st['extra'][f'shots:{NIKE}']) == shots0 + 1 and last['booth'] == 'SX-0012' and last['frame'] == 'speed' and len(last['media']) == 4, 'Pulled by session ID: the round shows in the guest’s photos (booth, frame, 4 files)')
    check(st['points'][NIKE] == pts0 + want, f'Points from the Captures rule, once ({pts0} → {st["points"][NIKE]}, +{want})')
    bq2 = st['extra'][f'boothQr:{NIKE}']
    check(bq2['sessionId'] != bq['sessionId'] and bq2['customerId'] == bq['customerId'], 'Next round: a new session ID in the QR, same customer ID')
    check(guest.post('/api/mock-booth-cloud/shoot', data={'qr': qr}).status == 409 and guest.get('/api/state').json()['points'][NIKE] == st['points'][NIKE], 'The used QR cannot be shot again; nothing is counted twice')
    # staff "Check now" pulls without the guest opening the app
    qr2 = '|'.join(['CAPID1', bq2['boothEventId'], bq2['customerId'], bq2['sessionId'], 'none'])
    guest.post('/api/mock-booth-cloud/shoot', data={'qr': qr2})
    r = act(staff, type='admin.boothCloud.pull', slug=NIKE)
    check(r['ok'] and r['pulled'] == 1 and act(staff, type='admin.boothCloud.pull', slug=NIKE)['pulled'] == 0, 'Check now (staff): the finished round comes in once; asking again finds nothing new')
    # a real Captures Booth ID (any ID, e.g. a UUID), then unlink, then back to the sample
    UUID = '6f1c2a9e-1111-4c2b-9e1d-3a7b5c9d0e12'
    check(save_id(staff, UUID)['ok'] and guest.get('/api/state').json()['extra'][f'boothQr:{NIKE}']['boothEventId'] == UUID, 'Typing a new ID (a UUID): the guest’s QR carries it right away')
    c2 = staff.get(f'/api/admin/booth-cloud?event={NIKE}').json()
    check(c2['boothEventId'] == UUID and c2['cloudEvent'] is None and c2['lookupError'] is None, 'An ID the Captures Booth does not know: saved, and Capture setup says it was not found there')
    DEMO_UUID = 'a3f5c2d1-7b4e-4c9a-9e21-5d8f0b6c1a42'
    c3 = save_id(staff, DEMO_UUID)['ok'] and staff.get(f'/api/admin/booth-cloud?event={NIKE}').json()
    gs = guest.get('/api/state').json()
    check(c3 and (c3['cloudEvent'] or {}).get('name') == 'CAPTURES POP-UP · SIAM PARAGON' and gs['extra'][f'boothQr:{NIKE}']['boothEventId'] == DEMO_UUID, 'The demo UUID is found: its name and frames come back, the guest QR carries it')
    check(save_id(staff, None)['ok'] and guest.get('/api/state').json()['extra'][f'boothQr:{NIKE}'] is None, 'Unlink: no Captures Booth QR (the old booth QR again)')
    check(save_id(staff, SAMPLE_ID)['ok'] and guest.get('/api/state').json()['extra'][f'boothQr:{NIKE}']['boothEventId'] == SAMPLE_ID, 'Linked back to the sample ID')
    log = staff.get(f'/api/admin/events?event={NIKE}').json()['log']
    check(any('Captures Booth event ID' in l['what'] for l in log), 'The change log records the Captures Booth event ID')

    # ---- 20 Nov 2026: fixes from the QA pass
    print('A11 · QA fixes')
    r = act(staff, type='admin.event.save', slug=NIKE, patch={'retentionUntil': '24/01/2027'})
    check(not r['ok'] and 'YYYY-MM-DD' in r['error'], 'Event settings: a wrong delete date says to use YYYY-MM-DD')
    check(act(staff, type='admin.event.save', slug=NIKE, patch={'name': '  '})['error'] == 'Event name cannot be empty', 'Event settings: an empty name gets a readable message')
    st = guest.get('/api/state').json()
    r = act(guest, type='auth.request', phone=st['member']['phone'], purpose='change_phone')
    check(not r['ok'] and r['error'] == 'taken', 'Change number: a number that already has a CAPTURES ID is refused before any code is sent')
    rep = staff.get(f'/api/admin/reports?event={NIKE}').json()
    want = sum(c['stock'] - c['left'] for c in st['coupons'][NIKE])
    check(rep['coupons']['issued'] == want, f'Coupons: Reports and the Coupons page count the same ({rep["coupons"]["issued"]} = stock − left {want})')
    check('CAPTURES staff only' in team.get('/admin/project').text() and 'CAPTURES staff only' not in staff.get('/admin/project').text(),
          'Project overview: CAPTURES staff only (an event team gets a short page)')

    # ---- 21 Nov 2026 (Krit): Coupon check back, claim by phone made real, stock back on delete, sign-up survives a reload, Thai questions
    print('A12 · Coupon check, claim by phone, stock, sign-up reload')
    rd = staff.get(f'/api/admin/redemptions?event={NIKE}').json()
    check(rd['ok'] and guest.get(f'/api/admin/redemptions?event={NIKE}').status in (401, 403) and team.get(f'/api/admin/redemptions?event={NIKE}').json()['ok'], 'Coupon check: staff and the Nike team can open it, a guest cannot')
    # a fresh guest redeems, staff mark it used, the guest sees "used"
    cp = '06' + str(int(time.time()))[-8:]
    cg = p.request.new_context(base_url=BASE)
    act(cg, type='auth.request', phone=cp); act(cg, type='auth.verify', phone=cp, code=CODE)
    check(cg.get('/api/state').json()['extra'].get('signUpPhone', '').replace('-', '') == cp, 'Sign-up: after the SMS code, a reload still knows the verified number (back to "create your CAPTURES ID")')
    act(cg, type='member.create', nickname='CouponQA')
    act(cg, type='event.join', slug=NIKE, answers={'distance': '10k', 'freq': '3-4', 'interests': []}, share=True, marketing=False)
    cheap = min((c for c in cg.get('/api/state').json()['coupons'][NIKE] if c['on'] and c['left'] > 0), key=lambda c: c['cost'])
    sid = f'qa-cp-{cp}'
    cg.post('/api/booth/identify', data={'boothCode': 'B-09', 'event': NIKE, 'sessionId': sid, 'token': cg.get('/api/state').json()['joined'][NIKE]['passToken']})
    cg.post(f'/api/booth/session/{sid}/media', data={'kind': 'photo', 'index': 1}); cg.post(f'/api/booth/session/{sid}/done')
    for k in (2, 3):  # enough points for the cheapest coupon
        cg.post('/api/booth/identify', data={'boothCode': 'B-09', 'event': NIKE, 'sessionId': f'{sid}-{k}', 'token': cg.get('/api/state').json()['joined'][NIKE]['passToken']})
        cg.post(f'/api/booth/session/{sid}-{k}/media', data={'kind': 'photo', 'index': 1}); cg.post(f'/api/booth/session/{sid}-{k}/done')
    pts = cg.get('/api/state').json()['points'][NIKE]
    if pts >= cheap['cost']:
        left0 = cheap['left']
        rr = act(cg, type='coupon.redeem', slug=NIKE, couponId=cheap['id'])
        st = cg.get('/api/state').json()
        left1 = next(c for c in st['coupons'][NIKE] if c['id'] == cheap['id'])['left']
        check(rr['ok'] and left1 == left0 - 1 and any(r_['code'] == rr['code'] for r_ in staff.get(f'/api/admin/redemptions?event={NIKE}').json()['rows']), f'Coupon check lists the new code ({rr.get("code")}); stock {left0} → {left1}')
        check(act(staff, type='code.used', code=rr['code'].lower())['ok'] and next(r_ for r_ in cg.get('/api/state').json()['redemptions'] if r_['code'] == rr['code'])['used'], 'Mark as used: the guest sees "used" right away')
        rr2 = act(cg, type='coupon.redeem', slug=NIKE, couponId=cheap['id']) if cheap['perPerson'] > 1 else {'ok': False}
        mid_left = next(c for c in cg.get('/api/state').json()['coupons'][NIKE] if c['id'] == cheap['id'])['left']
        mem = next(m for m in staff.get('/api/admin/members').json()['rows'] if m['nick'] == 'CouponQA')
        act(staff, type='admin.member.delete', id=mem['id'], confirm=mem['cid'])
        left2 = next(c for c in guest.get('/api/state').json()['coupons'][NIKE] if c['id'] == cheap['id'])['left']
        check(left2 == left1 and (not rr2.get('ok') or mid_left == left1 - 1), f'Guest deleted: the used code stays out of stock, the unused one comes back ({mid_left} → {left2})')
    else:
        check(False, f'CouponQA has {pts} points — not enough for the cheapest coupon ({cheap["cost"]})')
    # claim by phone: a new number typed at the booth → SMS code → short sign-up → photos + points
    hp = '07' + str(int(time.time()))[-8:]
    hs = f'qa-held-{hp}'
    guest.post('/api/booth/identify', data={'boothCode': 'B-04', 'event': NIKE, 'sessionId': hs, 'phone': hp})
    guest.post(f'/api/booth/session/{hs}/media', data={'kind': 'photo', 'index': 1}); guest.post(f'/api/booth/session/{hs}/media', data={'kind': 'gif', 'index': 1}); guest.post(f'/api/booth/session/{hs}/done')
    hc = p.request.new_context(base_url=BASE)
    act(hc, type='auth.request', phone=hp, purpose='claim')
    rv = act(hc, type='claim.verify', phone=hp, code=CODE)
    check(rv['ok'] and rv['exists'] is False and [w['slug'] for w in rv['waiting']] == [NIKE], 'Claim by phone: the code is right, no CAPTURES ID yet → it says which event holds photos')
    rc = act(hc, type='claim.create', nickname='ClaimQA', share=True, marketing=False)
    got = (rc.get('claimed') or [{}])[0]
    check(rc['ok'] and got.get('slug') == NIKE and got.get('sessions') == 1 and got.get('files') == 2 and got.get('points', 0) > 0 and hc.get('/api/state').json()['signedIn'], f'Claim: CAPTURES ID made, 1 round with 2 files and +{got.get("points")} points came in')
    act(hc, type='auth.request', phone=hp, purpose='claim')
    again = act(hc, type='claim.verify', phone=hp, code=CODE)
    check(again['ok'] and again['exists'] and again['claimed'] == [] and again['already'], 'Claim again: nothing waiting any more, no points twice')
    m2 = next(m for m in staff.get('/api/admin/members').json()['rows'] if m['nick'] == 'ClaimQA')
    act(staff, type='admin.member.delete', id=m2['id'], confirm=m2['cid'])
    fq = {q['id']: q for q in guest.get('/api/state').json()['journey'][NIKE]['form']}
    check(fq['distance']['th'] != fq['distance']['en'] and fq['interests']['th'] != fq['interests']['en'], 'Nike questions: Thai and English text both there')

    # ---- 22 Nov 2026 (Krit): private events open only with their secret link
    print('A13 · private event, secret link')
    TR = 'trailhead-2026'
    check(act(staff, type='admin.event.save', slug=TR, patch={'isPublic': False})['ok'], 'Event settings: Trailhead made private')
    det = staff.get(f'/api/admin/events?event={TR}').json()
    key = det.get('linkKey') or ''
    anon = p.request.new_context(base_url=BASE)
    seen = lambda q: TR in [e['slug'] for e in anon.get('/api/state' + q).json()['events']]
    check(len(key) == 8 and not seen('') and not seen(f'?event={TR}') and not seen(f'?event={TR}&k=WRONGKEY') and seen(f'?event={TR}&k={key}'),
          f'Private: not on the hub, the name alone or a wrong key opens nothing; the secret link opens it (key {key})')
    check(f'/e/{TR}?k={key}' in staff.get(f'/api/admin/link-qr?event={TR}').json()['link'], 'The event QR and link carry the secret key')
    lp = '05' + str(int(time.time()))[-8:]
    lg = p.request.new_context(base_url=BASE)
    act(lg, type='auth.request', phone=lp); act(lg, type='auth.verify', phone=lp, code=CODE); act(lg, type='member.create', nickname='LinkQA')
    ans = {'interests': ['camp'], 'times': '1'}
    j1 = act(lg, type='event.join', slug=TR, answers=ans, share=True, marketing=False)
    j2 = act(lg, type='event.join', slug=TR, answers=ans, share=True, marketing=False, key=key)
    check(not j1['ok'] and (j2['ok'] or j2.get('error') not in ('event',)), f'Joining needs the secret link ({j1.get("error")} → {j2.get("ok") or j2.get("error")})')
    check(act(staff, type='admin.event.newLinkKey', slug=TR)['ok'], 'New secret link')
    key2 = staff.get(f'/api/admin/events?event={TR}').json()['linkKey']
    check(key2 != key and not seen(f'?event={TR}&k={key}') and seen(f'?event={TR}&k={key2}') and (not j2['ok'] or TR in [e['slug'] for e in lg.get('/api/state').json()['events']]),
          'After a new link: the old one stops, the new one opens; a guest who joined still has the event')
    lp_mem = next((m for m in staff.get('/api/admin/members').json()['rows'] if m['nick'] == 'LinkQA'), None)
    if lp_mem: act(staff, type='admin.member.delete', id=lp_mem['id'], confirm=lp_mem['cid'])
    private_key = key2

    b = thai_first(p.chromium.launch())
    print('B · guest screens (390×844)')
    pg = b.new_page(viewport={'width': 390, 'height': 844})
    pg.context.add_cookies([{'name': c['name'], 'value': c['value'], 'url': BASE} for c in guest.storage_state()['cookies']])
    pg.goto(BASE + E + '/pass', wait_until='networkidle'); pg.wait_for_timeout(400)
    bar = pg.locator('nav.tabbar')
    hb = [pg.get_by_test_id('hub-back').count()]
    for path in ['/missions', '/captures', '/profile']:
        pg.goto(BASE + E + path, wait_until='networkidle'); pg.wait_for_timeout(200); hb.append(pg.get_by_test_id('hub-back').count())
    pg.get_by_test_id('hub-back').click(); pg.wait_for_url('**/id'); pg.wait_for_timeout(200)
    check(hb == [0, 0, 0, 1] and pg.url.endswith('/id'), 'Back to the events hub: only a quiet link at the bottom of Profile (not on Pass, Missions or Captures booth)')
    pg.goto(BASE + E + '/pass', wait_until='networkidle'); pg.wait_for_timeout(300)
    check(bar.get_by_role('link', name='Quest').count() == 0 and bar.get_by_role('link', name='Captures booth').count() == 1, 'Bottom menu: Pass · Captures booth · Profile, no Quest')
    check(pg.locator(f'a[href="{E}/captures"]').filter(has_text='Captures booth').count() >= 1 and pg.locator(f'a[href="{E}/play"]').count() == 0, 'Pass: the next step is the Captures booth, not Play')
    for path in ['/play', '/play/quiz', '/games', '/games/tap', '/games/results']:
        pg.goto(BASE + E + path, wait_until='networkidle')
        check(pg.url.endswith(E + '/pass'), f'{path} is not there in the MVP (lands on the pass)')
    pg.goto(BASE + E + '/captures', wait_until='networkidle'); pg.wait_for_timeout(400)
    t = pg.locator('main').inner_text()
    check('รอบที่ 1' in t and 'วิดีโอ 0:06' not in t and 'Live Gallery' not in t, 'Captures booth: photos only, no AI video or Live Gallery')
    rule04 = next(r for r in guest.get('/api/state').json()['pointRules'][NIKE] if r['stage'] == '04')
    check(f"ถ่าย 1 รอบ ได้ +{rule04['points']} แต้ม" in t and f"ได้ +{rule04['points']} แต้ม" in t.split('รูปของฉัน')[-1] and 'แลกคูปอง' not in t and pg.get_by_test_id('points-card').count() == 0,
          f"Captures booth: says each round = +{rule04['points']} points (from the config) and the points per round; no points total here")
    pg.goto(BASE + E + '/missions', wait_until='networkidle'); pg.wait_for_timeout(300)
    bal = guest.get('/api/state').json()['points'][NIKE]
    check(pg.get_by_test_id('points-card').count() == 1 and f'{bal} แต้ม' in pg.get_by_test_id('points-card').inner_text() and 'แลกคูปอง' in pg.get_by_test_id('points-card').inner_text(), f'Missions: the event points ({bal}) and "Redeem coupon" on top')
    pg.goto(BASE + E + '/profile', wait_until='networkidle'); pg.wait_for_timeout(300)
    check(pg.get_by_test_id('points-card').count() == 0 and 'แลกคูปอง' not in pg.locator('main').inner_text(), 'Profile: no points or redeem card any more')
    pg.goto(BASE + E + '/captures', wait_until='networkidle'); pg.wait_for_timeout(300)
    t = pg.locator('main').inner_text()
    # booth tab (13 Nov 2026): the booth event's name on top; no QR until a frame is picked; then a real QR with the pass token + frame
    pg.request.post(BASE + '/api/act', data={'type': 'pref.set', 'slug': NIKE, 'key': 'frame', 'value': ''})
    pg.goto(BASE + E + '/captures', wait_until='networkidle'); pg.wait_for_timeout(500)
    check('NIKE MOVE BKK' in pg.get_by_test_id('booth-event').inner_text() and pg.locator('[data-qr]').count() == 0, 'Captures booth: shows the linked booth event; no QR before a frame is picked')
    pg.get_by_role('radio').nth(1).click(); pg.wait_for_timeout(1200)
    qr = pg.locator('[data-qr]').first.get_attribute('data-qr') if pg.locator('[data-qr]').count() else ''
    bqb = guest.get('/api/state').json()['extra'][f'boothQr:{NIKE}']
    check(qr == '|'.join(['CAPID1', bqb['boothEventId'], bqb['customerId'], bqb['sessionId'], 'speed']) and pg.locator('[data-qr] svg').count() == 1, f'Captures booth (linked): picking a frame makes a real QR with event ID + customer ID + session ID + frame ({qr[:20]}…)')
    shots_b = pg.get_by_text('ดูและดาวน์โหลด').count()
    pg.get_by_role('button', name='ตู้ Captures Booth ถ่ายเสร็จ').click(); pg.wait_for_timeout(2500)
    qr_b = pg.locator('[data-qr]').first.get_attribute('data-qr')
    check(pg.get_by_text('ดูและดาวน์โหลด').count() == shots_b + 1 and qr_b != qr and qr_b.split('|')[3] != bqb['sessionId'], 'Demo: the pretend booth finishes a shoot → a new round in My photos and a new QR')
    pg.goto(BASE + E + '/points', wait_until='networkidle'); pg.wait_for_timeout(400)
    t = pg.locator('main').inner_text()
    how = t.split('ทำอะไรได้แต้ม')[-1]
    check('ภารกิจ Play' in how and 'แลกได้ถึง' not in t, 'Points: Play missions are listed under how to earn; no made-up redeem-until date')
    check('ตู้ CAPTURES' in how and 'Play Booth' not in how and 'เล่นเกม' not in how and '05 Game' not in t and '03 Play' not in t, 'Points: earn only from the CAPTURES booth; Best has no Play or Game points in the MVP')
    sx_ = b.new_context(viewport={'width': 390, 'height': 844}); px = sx_.new_page()
    px.goto(BASE + f'/e/{TR}', wait_until='networkidle'); px.wait_for_timeout(500)
    blocked = px.get_by_text('ไม่พบงานนี้').count() == 1 or px.get_by_text('Event not found').count() == 1
    px.goto(BASE + f'/e/{TR}?k={private_key}', wait_until='networkidle'); px.wait_for_timeout(500)
    opened = px.get_by_text('ไม่พบงานนี้').count() == 0 and px.get_by_text('Event not found').count() == 0
    px.goto(BASE + f'/e/{TR}/register', wait_until='networkidle'); px.wait_for_timeout(500)
    remembered = px.get_by_text('ไม่พบงานนี้').count() == 0 and px.get_by_text('Event not found').count() == 0
    check(blocked and opened and remembered, f'Private event in the browser: the name link says "not found"; the secret link opens it; its other pages keep working ({blocked}, {opened}, {remembered})')
    sx_.close()
    act(staff, type='admin.event.save', slug=TR, patch={'isPublic': True})
    pg.goto(BASE + '/e/does-not-exist', wait_until='networkidle'); pg.wait_for_timeout(400)
    check(pg.get_by_text('ไม่พบงานนี้').count() == 1 and pg.get_by_text('Nike').count() == 0, 'An unknown event link says "event not found" (it used to show Nike)')
    pg.goto(BASE + E + '/quests', wait_until='networkidle')
    check(pg.url.endswith(E + '/missions'), 'The old Quest page lands on Missions in the MVP')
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

    pg.goto(BASE + E + '/missions', wait_until='networkidle'); pg.wait_for_timeout(300)
    check(pg.locator('nav.tabbar').get_by_role('link', name='ภารกิจ').count() == 1 and pg.get_by_text('Speed Dash 20 เมตร').count() >= 1 and pg.get_by_text('Penalty Kick').count() >= 1, 'Mission tab: in the bottom menu, both missions listed')
    pg.get_by_text('Penalty Kick').first.click(); pg.wait_for_url('**/missions/*'); pg.wait_for_timeout(300)
    check(pg.get_by_text('ผลลัพธ์และแต้ม').count() == 1 and pg.get_by_text('+40 แต้ม').count() == 1 and pg.get_by_text('รับผลแล้ว').count() == 1, 'Mission page: results and points; this guest result is shown')
    pg.goto(BASE + E + '/missions', wait_until='networkidle'); pg.get_by_text('Speed Dash 20 เมตร').first.click(); pg.wait_for_url('**/missions/*'); pg.wait_for_timeout(300)
    pg.goto(mission_url.replace('http://localhost:3000', BASE), wait_until='networkidle'); pg.wait_for_timeout(800)
    check(pg.get_by_text('คุณรับผลภารกิจนี้ไปแล้ว', exact=False).count() == 1 and pg.get_by_text('+30 แต้ม').count() >= 1, 'Opening a QR link again: the page shows the result already collected (+30)')
    pg.goto(BASE + E + '/profile', wait_until='networkidle'); pg.wait_for_timeout(300)
    check(pg.get_by_text('สำหรับคุณ').count() >= 1 and pg.locator('a[data-promo]').count() == 3 and pg.locator('a[data-promo]').first.get_attribute('target') == '_blank', 'Profile tab: สำหรับคุณ shows 3 promotions that open in a new tab')
    print('C · admin screens (1366×900)')
    ad = b.new_page(viewport={'width': 1366, 'height': 900})
    ad.context.add_cookies([{'name': c['name'], 'value': c['value'], 'url': BASE} for c in staff.storage_state()['cookies']])
    ad.goto(BASE + A, wait_until='networkidle'); ad.get_by_text('Coming soon · phase 2').first.wait_for(timeout=15000)
    side = ad.locator('nav[aria-label="Event workspace"]')
    soon = side.get_by_role('group', name='Coming soon')
    check([side.get_by_role('group', name=g).count() for g in ('Set up', 'Event day', 'Results', 'Coming soon')] == [1, 1, 1, 1], 'Sidebar by function: Set up · Event day (Coupon check) · Results, then Coming soon')
    check(soon.inner_text().split('\n')[1:] == ['Play (offline)', 'Online game', 'Live Gallery', 'Play Booth staff'] and soon.get_by_role('link').count() == 0 and all(side.get_by_role('link', name=n, exact=True).count() == 0 for n in ['Play setup', 'Play Booth staff', 'Live Gallery', 'Game setup']),
          'Coming soon: Play, Online game, Live Gallery, Play Booth staff — greyed, not links')
    check(side.get_by_role('link', name='Event settings & theme', exact=True).count() == 1 and side.get_by_role('link', name='Coupon check', exact=True).count() == 1 and side.get_by_role('link', name='Booth sessions', exact=True).count() == 0, 'Sidebar: the theme is in "Event settings & theme"; Coupon check is back (21 Nov), Booth sessions stays gone')
    check(ad.request.get(BASE + A + '/booths/sessions').status == 404 and ad.request.get(BASE + A + '/points/redemptions').status == 200, 'Booth sessions stays removed; Coupon check opens')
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

    ad.goto(BASE + A + '/missions', wait_until='networkidle'); ad.get_by_text('Speed Dash 20 เมตร').first.wait_for(timeout=15000)
    side = ad.locator('nav[aria-label="Event workspace"]')
    check(side.get_by_role('link', name='Play missions').count() == 1 and ad.get_by_role('link', name='Print all QR').count() == 1, 'Set up → Play missions: in the menu, with Print all QR')
    ad.get_by_text('Penalty Kick').first.click()
    check(ad.get_by_role('link', name='Download QR for 3 goals').count() == 1 and ad.get_by_role('button', name='Save missions').is_disabled(), 'Opening a mission shows its results with a QR download each')
    ad.goto(BASE + A + '/missions/print', wait_until='networkidle'); ad.wait_for_timeout(1500)
    check(ad.locator('.card').count() == 6 and ad.locator('.card svg').count() >= 6, 'Print all QR: 6 cards (2 missions × 3 results), each with its QR')
    ad.goto(BASE + A + '/promotions', wait_until='networkidle'); ad.get_by_text('Nike Pegasus 41').first.wait_for(timeout=15000)
    side = ad.locator('nav[aria-label="Event workspace"]')
    check(side.get_by_role('link', name='Promotions').count() == 1 and ad.get_by_role('button', name='New promotion').count() == 1 and ad.get_by_text('สำหรับคุณ').count() >= 1,
          'Set up → Promotions: in the menu, with the list, the editor and the guest preview')
    ad.get_by_role('button', name='Nike Run Club').first.click()
    check(ad.get_by_role('heading', name='Edit · Nike Run Club').count() == 1 and ad.get_by_role('button', name='Save promotions').is_disabled(), 'Picking one opens it in the editor; nothing to save yet')
    ad.get_by_role('button', name='Running', exact=True).first.click()
    check(ad.get_by_role('button', name='Save promotions').is_enabled() and ad.get_by_role('button', name='Undo changes').count() == 1, 'Picking an answer in Who sees it makes the list savable')
    ad.get_by_role('button', name='Undo changes').click()
    print('D · standard profile fields asked by the event')
    ad.goto(BASE + A + '/registration', wait_until='networkidle'); sw = ad.get_by_role('switch', name='Ask for email'); sw.wait_for(timeout=15000)
    check(ad.get_by_role('switch', name='Ask for birth year').count() == 1 and ad.get_by_role('switch', name='Ask for gender').count() == 1 and 'Always' in ad.locator('main').inner_text(), 'R1: nickname + phone always; switches for email, birth year, gender')
    with ad.expect_response(lambda r: '/api/act' in r.url): sw.click()
    ad.get_by_text('Saved — guests who join from now are asked.').wait_for(timeout=15000)
    check(guest.get('/api/state').json()['journey'][NIKE].get('profileAsk') == ['email'], 'R1: the switch saves')
    ph2 = '09' + str(int(time.time()) + 7)[-8:]
    g2 = b.new_page(viewport={'width': 390, 'height': 844})
    g2.goto(BASE + E + '/register', wait_until='networkidle')
    g2.get_by_role('button', name='เริ่มเลย').click()
    g2.locator('input[type=tel]').fill(ph2)
    with g2.expect_response(lambda r: '/api/act' in r.url): g2.get_by_role('button', name='ส่งรหัส').click()
    g2.locator('input[autocomplete=one-time-code]').first.fill(CODE)
    with g2.expect_response(lambda r: '/api/act' in r.url): g2.get_by_role('button', name='ถัดไป').click()
    g2.get_by_text('สร้าง CAPTURES ID ของคุณ').wait_for(timeout=15000)
    g2.locator('input[autocomplete=nickname]').fill('AskUi'); g2.locator('input[type=checkbox]').first.check()
    check(g2.get_by_role('button', name='ถัดไป').is_disabled() and 'งานนี้ขอ อีเมล ด้วย' in g2.locator('main').inner_text(), 'P2 (new guest): email is part of the sign-up when the event asks for it')
    g2.locator('input[type=email]').fill('askui@example.test')
    check(g2.get_by_role('button', name='ถัดไป').is_enabled(), 'P2: with the email typed, the guest can go on')
    g2.close()
    # a member who already has a CAPTURES ID without an email: asked once, on the "welcome back" step
    old = p.request.new_context(base_url=BASE); ph3 = '09' + str(int(time.time()) + 13)[-8:]
    act(old, type='auth.request', phone=ph3); act(old, type='auth.verify', phone=ph3, code=CODE); act(old, type='member.create', nickname='OldMember')
    g3 = b.new_page(viewport={'width': 390, 'height': 844})
    g3.context.add_cookies([{'name': c['name'], 'value': c['value'], 'url': BASE} for c in old.storage_state()['cookies']])
    g3.goto(BASE + E + '/register', wait_until='networkidle'); g3.get_by_role('button', name='เริ่มเลย').click(); g3.get_by_role('button', name='ถัดไป').click()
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
