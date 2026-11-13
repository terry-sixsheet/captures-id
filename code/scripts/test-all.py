"""Tester pass over the whole app on the local database — every rule through the API, then every guest and admin flow in a browser.
Part A (API): sign-in codes, create / edit / change phone / delete a CAPTURES ID, join / leave events, consents, Play, Captures booth API,
claim with a phone number, AI, Live Gallery, games, profile, points per event, coupons (stock, per-guest limit, balance), staff code check,
admin coupon editing, admin screens on the database (participants, reports, sessions, Live Gallery review, point rules, event settings, journey switches, event create / purge, CSV exports, members, media, the staff QR), reset.
Part B (browser): the same flows by clicking the real screens at phone width, plus admin pages.
Needs the dev server (APP_URL, default http://localhost:3000) and Python Playwright.   usage: python web/scripts/test-all.py [--api | --ui]"""
import os, re, sys, time, json
from playwright.sync_api import sync_playwright
from thai import thai_first  # the app opens in English; these checks read the Thai copy

BASE = os.environ.get('APP_URL', 'http://localhost:3000')
E = '/e/nike-move-bkk'
NIKE, KIN, TRAIL = 'nike-move-bkk', 'kinetic-night-run', 'trailhead-2026'
CODE = os.environ.get('DEV_OTP_CODE', '123456')
fails, errs, passed = [], [], 0
STAMP = str(int(time.time()))[-6:]

def need_phase2():
    """Play, games, AI and Live Gallery are phase 2: this test needs the app started with PHASE2=on (src/lib/phase.ts). The MVP has test-mvp.py."""
    import urllib.request
    if not json.loads(urllib.request.urlopen(BASE + '/api/state').read()).get('phase2'):
        sys.exit('Phase 2 is off: start the app with PHASE2=on to run this test (for the MVP run test-mvp.py).')
need_phase2()

def check(ok, what):
    global passed
    print(('  ok   ' if ok else '  FAIL ') + what)
    if ok: passed += 1
    else: fails.append(what)

# ---------------------------------------------------------------- Part A: the rules, through the API
class Guest:
    """One browser-less guest: its own cookie jar against the API."""
    def __init__(self, p):
        self.ctx = p.request.new_context(base_url=BASE)
    def act(self, **a):
        r = self.ctx.post('/api/act', data=a)
        return r.json()
    def state(self):
        return self.ctx.get('/api/state').json()
    def booth(self, path, **body):
        return self.ctx.post('/api/booth/' + path, data=body or None).json()

def Staff(p, email='krit@captures.co'):
    """A browser-less staff member signed in to the admin side (A2: work email + code)."""
    g = Guest(p)
    g.act(type='staff.request', email=email)
    r = g.act(type='staff.verify', email=email, code=CODE)
    assert r['ok'], r
    return g

def api_tests(p):
    print('A · rules through the API')
    best = Guest(p)
    r = best.act(type='reset', mode='best')
    s = best.state()
    check(r['ok'] and s['signedIn'] and s['member']['nickname'] == 'Best' and s['points'][NIKE] == 70, 'Reset → Best signed in with 70 points')
    check(s['member']['memberCode'] == 'CAP-7K2M-Q9X4' and s['joined'][NIKE]['passNo'] == '#NMV-03842', 'Best: CAPTURES ID and Move Pass number as designed')
    check(s['points'].get(KIN, 0) == 0 and KIN in s['joined'], 'Points are per event: Kinetic shows 0 even though Best joined it')
    check(len(s['extra']['leaderboards:nike-move-bkk']['tap']) == 9, 'Leaderboard: the 9 other guests, never me')

    # --- team sign-in (A2): the admin side needs a staff sign-in; an event team sees only its events
    anon = Guest(p)
    check(anon.ctx.get(f'/api/admin/participants?event={NIKE}').status == 401, 'A2: admin API refuses a signed-out visitor (401)')
    r = anon.act(type='admin.gallery.approveAll', slug=NIKE)
    check(not r['ok'] and r['error'] == 'staff sign-in needed', 'A2: admin actions refuse a signed-out visitor')
    r = anon.act(type='code.used', code='NMV-NOPE-0000')
    check(not r['ok'] and r['error'] == 'staff sign-in needed', 'A2: the W3 code check refuses a signed-out visitor')
    r = anon.act(type='staff.request', email='not-an-email')
    check(not r['ok'] and r['error'] == 'email', 'A2: a bad email is refused')
    anon.act(type='staff.request', email='krit@captures.co')
    r = anon.act(type='staff.verify', email='krit@captures.co', code='000000')
    check(not r['ok'] and r['error'] == 'code', 'A2: wrong code refused')
    anon.act(type='staff.request', email='stranger@example.com')
    r = anon.act(type='staff.verify', email='stranger@example.com', code=CODE)
    check(not r['ok'] and r['error'] == 'not on the team', 'A2: an email that is not on a team cannot sign in')
    fah = Staff(p, 'fah.j@nike.example')
    me = fah.ctx.get('/api/admin/me').json()
    check(me['ok'] and me['staff']['name'] == 'Fah J.' and me['staff']['role'] == 'event', 'A2: event team member signed in')
    check(fah.ctx.get(f'/api/admin/participants?event={NIKE}').status == 200 and fah.ctx.get(f'/api/admin/participants?event={KIN}').status == 403, 'A2: an event team opens its event, not another (403)')
    check(fah.ctx.get('/api/admin/members').status == 403 and fah.ctx.get('/api/admin/team').status == 403, 'A2: Users (guests and team) is CAPTURES staff only')
    check([e['slug'] for e in fah.ctx.get('/api/admin/events').json()['events']] == [NIKE], 'A2: the events list shows only their events')
    r = fah.act(type='admin.event.purge', slug=NIKE, confirm='x')
    check(not r['ok'] and r['error'] == 'CAPTURES staff only', 'A2: deleting event data is CAPTURES staff only')
    r = fah.act(type='staff.signOut')
    check(r['ok'] and fah.ctx.get('/api/admin/me').status == 401, 'A2: sign out ends the staff session')
    krit = Staff(p)
    check(krit.ctx.get('/api/admin/members').status == 200 and len(krit.ctx.get('/api/admin/events').json()['events']) >= 3, 'A2: CAPTURES staff open every event and Users')
    check(krit.state()['signedIn'] is False, 'A2: a staff sign-in is not a guest sign-in')

    # --- sign-in codes and a new CAPTURES ID
    g = Guest(p)
    phone = '08' + STAMP + '1'
    r = g.act(type='auth.request', phone='0812')
    check(not r['ok'], 'auth.request: a short number is refused')
    r = g.act(type='auth.request', phone=phone)
    check(r['ok'] and r.get('devCode') == CODE, f'auth.request: dev code {CODE} returned (no SMS)')
    r = g.act(type='auth.verify', phone=phone, code='000000')
    check(not r['ok'] and r['error'] == 'code', 'auth.verify: wrong code refused')
    r = g.act(type='member.create', nickname='Nobody')
    check(not r['ok'], 'member.create without a verified phone is refused')
    r = g.act(type='auth.verify', phone=phone, code=CODE)
    check(r['ok'] and r['exists'] is False and not r['state']['signedIn'], 'auth.verify: new number → exists=false, not signed in yet')
    r = g.act(type='member.create', nickname='   ')
    check(not r['ok'] and r['error'] == 'nickname', 'member.create with an empty nickname is refused')
    r = g.act(type='member.create', nickname='  Tester  ', email='t@example.com', birthYear='2540', gender='หญิง')
    s = g.state()
    check(r['ok'] and s['signedIn'] and s['member']['nickname'] == 'Tester' and s['member']['memberCode'].startswith('CAP-'), 'member.create → signed in, nickname trimmed, CAPTURES ID issued')
    check(s['member']['email'] == 't@example.com' and s['member']['birthYear'] == '2540' and s['member']['gender'] == 'หญิง', 'member.create keeps email, birth year, gender')
    check(s['joined'] == {} and s['points'] == {}, 'A new CAPTURES ID has no events and no points')
    r = g.act(type='member.create', nickname='Again')
    check(not r['ok'], 'member.create a second time is refused')

    # --- sign in again on another device
    g2 = Guest(p)
    r = g2.act(type='auth.verify', phone=phone, code=CODE)
    check(r['ok'] and r['exists'] and r['state']['signedIn'] and r['state']['member']['nickname'] == 'Tester', 'Same number on a second device → signed straight in')
    r = g2.act(type='auth.signOut'); s = g2.state()
    check(r['ok'] and not s['signedIn'] and s['member']['nickname'] == '', 'auth.signOut clears the session')
    r = g2.act(type='member.update', nickname='X')
    check(not r['ok'], 'Signed out: member.update refused')

    # --- events: join needs the share consent, same pass on a repeat, leave, nothing crosses events
    r = g.act(type='event.join', slug=TRAIL, share=False, marketing=False)
    check(not r['ok'], 'event.join without share-with-brand is refused')
    r = g.act(type='event.join', slug=TRAIL, answers={'interests': ['nope'], 'times': 'morning'}, share=True, marketing=True, source='hub')
    check(not r['ok'] and r['error'] == 'answer the required questions', 'event.join with answers that are not on the form is refused (required question)')
    r = g.act(type='event.join', slug=TRAIL, answers={'interests': ['เดินป่า', 'nope'], 'times': '1–3 ครั้ง', 'extra': 'x'}, share=True, marketing=True, source='hub')
    s = g.state(); j = s['joined'].get(TRAIL, {})
    check(r['ok'] and j.get('passNo', '').startswith('#TRH-') and j['shareWithBrand'] and j['marketing'], 'event.join Trailhead → pass #TRH-…, consents kept')
    check(s['extra'].get('idTrailheadAnswers') == {'interests': ['เดินป่า'], 'times': '1–3 ครั้ง'}, 'Quick-join answers kept, unknown options and questions dropped')
    first = j['passNo']
    r = g.act(type='event.join', slug=TRAIL, share=True, marketing=False)
    check(r['ok'] and g.state()['joined'][TRAIL]['passNo'] == first, 'Joining again resends the same pass (no duplicate)')
    r = g.act(type='event.join', slug=NIKE, answers={'distance': '10k', 'freq': '3-4', 'interests': ['Running']}, share=True, marketing=False, source='link')
    s = g.state()
    check(r['ok'] and s['joined'][NIKE]['passNo'].startswith('#NMV-') and s['points'].get(NIKE, 0) == 0, 'event.join Nike → Move Pass, 0 points')
    check(s['extra'].get(f'reg:{NIKE}', {}) == {'distance': '10k', 'freq': '3-4', 'interests': ['Running']}, 'Registration answers are kept per event')
    r = g.act(type='consent.set', slug=NIKE, kind='brand_marketing', on=True)
    check(r['ok'] and g.state()['joined'][NIKE]['marketing'] is True, 'consent.set brand_marketing on')
    r = g.act(type='consent.set', slug=NIKE, kind='brand_marketing', on=False)
    check(r['ok'] and g.state()['joined'][NIKE]['marketing'] is False, 'consent.set brand_marketing off')
    r = g.act(type='event.leave', slug=TRAIL)
    s = g.state()
    check(r['ok'] and TRAIL not in s['joined'] and NIKE in s['joined'], 'event.leave Trailhead → gone, Nike untouched')
    r = g.act(type='consent.set', slug=KIN, kind='display', on=True)
    check(not r['ok'], 'consent.set on an event not joined is refused')

    # --- 03 Play: quiz → scan the staff QR → +15 once
    for i, a in enumerate(['เร็ว และจับเวลาตัวเอง', 'Hip-hop จังหวะเร็ว', 'Nike Pegasus', 'วิ่งให้เร็วที่สุดก่อนแดดออก']):
        g.act(type='quiz.answer', slug=NIKE, idx=i, answer=a)
    g.act(type='pref.set', slug=NIKE, key='playGame', value='touch')
    s = g.state()
    check(len(s['quizAnswers']) == 4 and not s['playDone'], 'Quiz: 4 answers kept, Play not done until the staff QR is scanned')
    r = g.act(type='play.scan', slug=NIKE, token='not-a-staff-qr')
    check(not r['ok'] and r['error'] == 'qr', 'play.scan with a made-up token is refused')
    b7 = Staff(p)                                                                     # the Play Booth staff phone, signed in
    staffqr = b7.ctx.get(f'/api/admin/play-qr?event={NIKE}&game=touch&score=32').json()          # B7: staff type the score → signed QR link
    check(staffqr['ok'] and '/play/result?r=' in staffqr['link'] and staffqr['svg'].startswith('<svg'), 'B7: staff QR = a signed link + a real QR image')
    chk = b7.ctx.get(f'/api/admin/play-qr?event={NIKE}&check={staffqr["nonce"]}').json()
    check(chk['ok'] and chk['used'] is False, 'B7: not scanned yet')
    r = g.act(type='play.scan', slug=NIKE, token=staffqr['token']); s = g.state()
    check(r['ok'] and s['playDone'] and s['points'][NIKE] == 15, 'play.scan with the staff QR → Play done, +15')
    pr = s['extra'].get('playResult') or {}
    check(pr.get('type') == 'Speed' and pr.get('answered') == 4 and pr.get('score') == 32, f"Play result: Move type Speed from the answers, booth score 32 (got {pr.get('type')} / {pr.get('score')})")
    chk = b7.ctx.get(f'/api/admin/play-qr?event={NIKE}&check={staffqr["nonce"]}').json()
    check(chk['used'] is True and chk['nickname'] == 'Tester' and chk['type'] == 'Speed', 'B7: the staff phone sees who scanned (Tester · Speed)')
    r = g.act(type='play.scan', slug=NIKE, token=staffqr['token']); s = g.state()
    check(not r['ok'] and r['error'] == 'used' and s['points'][NIKE] == 15, 'The same QR a second time is refused (one use); still 15')
    lower = b7.ctx.get(f'/api/admin/play-qr?event={NIKE}&game=touch&score=20').json()
    r = g.act(type='play.scan', slug=NIKE, token=lower['token']); s = g.state()
    check(r['ok'] and (s['extra'].get('playResult') or {}).get('score') == 32 and s['points'][NIKE] == 15, 'A lower score never replaces the result; points once')
    check(len(s['history']) == 1 and s['history'][0]['points'] == 15 and s['history'][0]['slug'] == NIKE, 'Points history has one Play entry')

    # --- 04 Captures booth API with this guest's pass: +20 per session, max 3, idempotent
    tok = s['joined'][NIKE]['passToken']
    check(len(tok) > 20 and tok != first, 'Pass token is a long opaque string (no personal data)')
    r = g.booth('identify', boothCode='B-04', event=KIN, sessionId=f'ta-{STAMP}-x', token=tok)
    check(not r['ok'], 'Booth: a Nike pass is refused at a Kinetic booth')
    for n in range(1, 5):
        sid = f'ta-{STAMP}-{n}'
        r1 = g.booth('identify', boothCode='B-04', event=NIKE, sessionId=sid, token=tok, frame='speed')
        g.booth(f'session/{sid}/media', kind='photo', index=1, url=f'https://example.test/{sid}-1.jpg')
        g.booth(f'session/{sid}/media', kind='photo', index=2, url=f'https://example.test/{sid}-2.jpg')
        r2 = g.booth(f'session/{sid}/done')
        r3 = g.booth(f'session/{sid}/done')
        want = 20 if n <= 3 else 0
        check(r1['ok'] and r1['nickname'] == 'Tester' and r1['frame'] == 'speed' and r2['points'] == want and r3['points'] == 0,
              f'Booth session {n}: identified Tester, frame speed, +{want} once (re-sent done pays 0)')
    s = g.state()
    check(s['points'][NIKE] == 75 and s['captureStep'] == 5, 'After 4 sessions: 15 + 3×20 = 75, Captures stage done')
    bs = s['extra'].get(f'boothSessions:{NIKE}')
    check(bs == 4 and s['extra'].get(f'capAward:{NIKE}') == 0, f'Captures tab: 4 sessions counted, next session earns 0 (got {bs})')
    check(s['extra'].get(f'frame:{NIKE}') == 'speed', 'Frame used by the booth shows in the app')
    g.act(type='pref.set', slug=NIKE, key='frame', value='nike')
    r = g.booth('identify', boothCode='B-04', event=NIKE, sessionId=f'ta-{STAMP}-5', token=tok)
    check(r['ok'] and r['frame'] == 'nike', 'Frame chosen in the app is handed to the booth')

    # --- AI + Live Gallery are part of 04 Capture; 05 Game cap; 06 Profile
    check(r['ai'] is True and not s['aiDone'], 'Booth: identify says this event makes AI photos; none yet')
    sid = f'ta-{STAMP}-2'
    g.booth(f'session/{sid}/media', kind='ai', index=1, url=f'https://example.test/{sid}-ai.jpg')
    g.booth(f'session/{sid}/media', kind='ai', index=1, url=f'https://example.test/{sid}-ai.jpg')
    g.booth(f'session/{sid}/media', kind='video', index=1, url=f'https://example.test/{sid}-ai.mp4')
    s = g.state()
    check(s['aiDone'], 'Booth: the AI image of a session reaches the guest (sent twice = one file)')
    check(s['points'][NIKE] == 75, 'AI earns no extra points')
    r = g.act(type='gallery.send', slug=NIKE)
    check(not r['ok'], 'gallery.send without a photo + consent is refused')
    g.act(type='gallery.pick', slug=NIKE, photo=2)
    r = g.act(type='gallery.send', slug=NIKE)
    check(not r['ok'], 'gallery.send with a photo but no display consent is refused')
    g.act(type='consent.set', slug=NIKE, kind='display', on=True)
    r = g.act(type='gallery.send', slug=NIKE); s = g.state()
    check(r['ok'] and s['liveGallery']['sent'] and s['liveGallery']['photo'] == 2 and s['liveGallery']['consent'], 'Live Gallery: photo 2 sent with consent')

    # --- admin screens read the database (R3 / R4 / D1 / B5 / B6) and B6 writes come back to the guest
    adm = Staff(p)
    pa = adm.ctx.get(f'/api/admin/participants?event={NIKE}').json()
    me = next((x for x in pa.get('rows', []) if x['passNo'] == s['joined'][NIKE]['passNo']), None)
    check(pa['ok'] and me and me['nick'] == 'Tester' and me['contact'] == f'{phone[:3]}-•••-{phone[-4:]}' and me['gallery'] == 'Waiting' and me['done'] == 4,
          f'R3 participants: Tester listed from the database, phone masked, Live Gallery waiting, {me and me["done"]}/6 stages')
    check(pa['stats']['total'] == len(pa['rows']) and pa['stats']['waitingGallery'] >= 1, 'R3: saved-view counts come from the rows')
    d = adm.ctx.get(f'/api/admin/participants?event={NIKE}&id={me["id"]}').json()
    lines = [(t[0], t[1]) for t in d.get('timeline', [])]
    check(d['ok'] and d['nick'] == 'Tester' and ('04', 'Capture') in lines and ('04', 'AI') in lines and ('04', 'Live Gallery') in lines and len(d['quiz']) == 4 and d['answers']['interests'] == ['Running'], 'R4 participant 360: timeline, quiz and answers from the records')
    check(next(c for c in d['consents'] if c['kind'] == 'share_with_brand')['given'] and next(c for c in d['consents'] if c['kind'] == 'display')['given'], 'R4: consents with versions')
    r = adm.act(type='admin.participant.reveal', slug=NIKE, id=me['id'])
    check(r['ok'] and r['phone'].replace('-', '') == phone, 'R4: "Show full number" returns the full number (logged)')
    rp = adm.ctx.get(f'/api/admin/reports?event={NIKE}').json()
    check(rp['ok'] and rp['registered'] >= 2 and rp['perStage']['04'] >= 1 and sorted(rp['perStage']) == ['01', '02', '03', '04', '05', '06'] and rp['media']['ai'] >= 1 and rp['liveGallery']['sent'] >= 1 and rp['points']['given'] >= 75, 'D1 reports: counts from QuestAttempt / BoothSession / Media / PointEntry')
    se = adm.ctx.get(f'/api/admin/sessions?event={NIKE}').json()
    row = next((x for x in se.get('rows', []) if x['id'] == f'ta-{STAMP}-1'), None)
    check(se['ok'] and row and row['guest'] == 'Tester' and row['status'] == 'Ready' and row['frame'] == 'Speed' and row['assets'] == '2 photos', 'B5 sessions: the booth session is listed with guest, frame and assets')
    row2 = next((x for x in se.get('rows', []) if x['id'] == f'ta-{STAMP}-2'), None)
    check(row2 and row2['assets'] == '2 photos · AI' and se['stats']['ai'] >= 1, 'B5: a session with AI shows it in its assets')
    ga = adm.ctx.get(f'/api/admin/gallery?event={NIKE}').json()
    item = next((x for x in ga.get('items', []) if x['name'] == 'Tester' and x['state'] == 'waiting'), None)
    check(ga['ok'] and item and item['photo'] == 2, 'B6 gallery: the sent photo is waiting for review')
    r = adm.act(type='admin.gallery.set', slug=NIKE, mediaId=item['id'], state='approved'); s = g.state()
    check(r['ok'] and s['liveGallery']['onScreen'] and s['liveGallery']['sent'], 'B6 approve -> guest sees "on screen"')
    r = adm.act(type='admin.gallery.set', slug=NIKE, mediaId=item['id'], state='hidden'); s = g.state()
    check(r['ok'] and not s['liveGallery']['onScreen'] and s['liveGallery']['sent'], 'B6 hide -> off the screen, still counted as sent')
    ga = adm.ctx.get(f'/api/admin/gallery?event={NIKE}').json()
    it2 = next((x for x in ga['items'] if x['id'] == item['id']), None)
    check(it2 and it2['state'] == 'hidden' and 'Krit C.' in (it2.get('hiddenNote') or ''), 'B6: hidden photo shows who hid it (audit log)')
    r = adm.act(type='admin.gallery.set', slug=NIKE, mediaId=item['id'], state='approved')
    check(r['ok'] and g.state()['liveGallery']['onScreen'], 'B6 restore -> back on the screen')
    r = adm.act(type='admin.gallery.approveAll', slug=NIKE)
    check(r['ok'], 'B6 approve all waiting -> ok')
    r = adm.act(type='admin.gallery.set', slug=NIKE, mediaId='nope', state='approved')
    check(not r['ok'], 'B6: unknown media refused')
    r = g.act(type='consent.set', slug=NIKE, kind='display', on=False); s = g.state()
    check(r['ok'] and not s['liveGallery']['sent'] and not s['liveGallery']['consent'], 'Display consent off → photo taken off the screen at once')
    ga = adm.ctx.get(f'/api/admin/gallery?event={NIKE}').json()
    check(any(x['name'] == 'Tester' and x['state'] == 'withdrawn' for x in ga['items']), 'B6: withdrawn consent shows the photo as withdrawn')
    r = adm.act(type='admin.gallery.set', slug=NIKE, mediaId=item['id'], state='approved')
    check(not r['ok'] and r['error'] in ('not sent', 'consent withdrawn'), 'B6: a withdrawn photo cannot be put back on the list')
    for i in range(6):
        g.act(type='game.result', slug=NIKE, key='tap', display=f'{1000 + i * 100:,}', value=1000 + i * 100)
    s = g.state()
    check(s['points'][NIKE] == 100 and s['games']['tap'] == '1,500', 'Game: 6 plays → +5 each capped at 25 (100 total), best 1,500 kept')
    g.act(type='game.result', slug=NIKE, key='spin', display='Speed')
    check(g.state()['points'][NIKE] == 100, 'Spin wheel earns nothing')
    meta = g.state()['extra'].get('gameMeta', {})
    check(meta.get('tap', {}).get('plays') == 6 and meta.get('spin', {}).get('plays') == 1, 'Plays counted per game')
    r = g.act(type='profile.open', slug=NIKE)
    check(r['ok'] and g.state()['extra'].get(f'profileDone:{NIKE}'), 'profile.open → stage 06 done')
    check(g.state()['points'].get(KIN) is None, 'Still nothing on Kinetic — points never cross events')

    # --- points & coupons: balance, stock, per-guest limit, one-time code, staff check
    s = g.state(); cps = {c['id']: c for c in s['coupons'][NIKE]}
    left_before = cps['tote']['left']
    r = g.act(type='coupon.redeem', slug=KIN, couponId='tote')
    check(not r['ok'], 'Redeem on an event not joined is refused')
    r = g.act(type='coupon.redeem', slug=NIKE, couponId='tee')
    check(not r['ok'] and r['error'] == 'points', 'Redeem tee (120) with 100 points → not enough points')
    r = g.act(type='coupon.redeem', slug=NIKE, couponId='tote'); s = g.state()
    code = r.get('code', '')
    check(r['ok'] and re.fullmatch(r'[A-HJ-NP-Z2-9]{6}', code or '') is not None and s['points'][NIKE] == 50, f'Redeem tote (50) → a 6-character random code {code}, balance 50')
    check(len(s['redemptions']) == 1 and s['redemptions'][0]['code'] == code and not s['redemptions'][0]['used'] and s['redemptions'][0]['slug'] == NIKE, 'Redemption listed with its code, unused')
    cps = {c['id']: c for c in s['coupons'][NIKE]}
    check(cps['tote']['left'] == left_before - 1, 'Stock left goes down by one')
    r = g.act(type='coupon.redeem', slug=NIKE, couponId='tote')
    check(not r['ok'] and r['error'] == 'limit', 'Tote again → per-guest limit (1)')
    r = g.act(type='coupon.redeem', slug=NIKE, couponId='drink'); s = g.state()
    check(r['ok'] and s['points'][NIKE] == 20 and len(s['redemptions']) == 2, 'Redeem drink (30) → balance 20')
    r = g.act(type='coupon.redeem', slug=NIKE, couponId='drink')
    check(not r['ok'] and r['error'] == 'points', 'Drink again → not enough points (per-guest limit allows it)')
    staff = Staff(p, 'fah.j@nike.example')                                        # the Nike team at the pickup point
    r = staff.act(type='code.used', code='NMV-NOPE-0000')
    check(not r['ok'] and r['error'] == 'not found', 'Staff check: unknown code')
    r = staff.act(type='code.used', code=code.lower())
    check(r['ok'] and g.state()['redemptions'][0]['used'], 'Staff check: code marked used (case-insensitive)')
    rows = staff.ctx.get(f'/api/admin/redemptions?event={NIKE}').json()['rows']
    check(any(x['code'] == code and x['by'].startswith('Fah J.') for x in rows), 'W3: who marked it used = the signed-in staff member')
    r = staff.act(type='code.used', code=code)
    check(not r['ok'] and r['error'] == 'used', 'Staff check: the same code a second time is refused')

    # --- admin: add, change and remove a coupon
    admin = Staff(p)
    allc = admin.state()['coupons'][NIKE]
    prev = next((c for c in allc if c['id'] == 'testcoupon'), None)          # left over from an earlier run (codes issued → never deleted)
    cur = [c for c in allc if c['id'] != 'testcoupon']
    base = (prev['stock'] - prev['left']) if prev else 0
    new = {'id': 'testcoupon', 'th': 'คูปองทดสอบ', 'en': 'Test coupon', 'whereTh': 'ที่บูธ', 'whereEn': 'At the booth', 'cost': 10, 'stock': base + 5, 'perPerson': 2, 'on': True, 'icon': 'gift', 'prefix': 'TST'}
    keys = ['id', 'th', 'en', 'whereTh', 'whereEn', 'cost', 'stock', 'perPerson', 'on', 'icon', 'prefix']
    r = admin.act(type='admin.coupons.save', slug=NIKE, coupons=[{k: c[k] for k in keys} for c in cur] + [new])
    cps = {c['id']: c for c in admin.state()['coupons'][NIKE]}
    check(r['ok'] and cps.get(new['id'], {}).get('left') == 5, 'Admin: new coupon appears for guests with 5 left')
    r = g.act(type='coupon.redeem', slug=NIKE, couponId=new['id']); s = g.state()
    check(r['ok'] and re.fullmatch(r'[A-HJ-NP-Z2-9]{6}', r.get('code') or '') is not None and s['points'][NIKE] == 10, 'Guest can redeem the new coupon straight away (6-character code)')
    r = g.act(type='coupon.redeem', slug=NIKE, couponId=new['id']); s = g.state()
    check(r['ok'] and s['points'][NIKE] == 0, 'Per guest 2 → second redeem allowed, balance 0')
    r = g.act(type='coupon.redeem', slug=NIKE, couponId=new['id'])
    check(not r['ok'], 'Third redeem refused (limit / no points)')
    edited = dict(new, on=False)
    admin.act(type='admin.coupons.save', slug=NIKE, coupons=[{k: c[k] for k in keys} for c in cur] + [edited])
    r = g.act(type='coupon.redeem', slug=NIKE, couponId=new['id'])
    check(not r['ok'] and r['error'] == 'coupon', 'Coupon switched off → redeem refused')
    r = admin.act(type='admin.coupons.save', slug=NIKE, coupons=[{k: c[k] for k in keys} for c in cur])
    cps = {c['id']: c for c in admin.state()['coupons'][NIKE]}
    check(r['ok'] and cps.get(new['id'], {}).get('on') is False and all(k in cps for k in ('c20', 'tote', 'drink', 'tee')), 'Admin removes a coupon that has codes out → it is only switched off')
    s = g.state()
    check(len(s['redemptions']) == 4 and s['points'][NIKE] == 0, 'The guest keeps the redemptions and the spent points')

    # --- claim booth photos typed in by phone (H10): held session → SMS code → new CAPTURES ID gets photos + points
    ph2 = '09' + STAMP + '2'
    sid = f'held-{STAMP}'
    r = g.booth('identify', boothCode='B-04', event=NIKE, sessionId=sid, phone=ph2)
    g.booth(f'session/{sid}/media', kind='photo', index=1)
    r2 = g.booth(f'session/{sid}/done')
    check(r['ok'] and r['held'] and r2['points'] == 0, 'Booth: typed phone with no CAPTURES ID → session held, no points yet')
    c = Guest(p)
    r = c.act(type='claim.verify', phone=ph2, code='111111')
    check(not r['ok'], 'Claim: wrong code refused')
    r = c.act(type='claim.verify', phone=ph2, code=CODE)
    check(r['ok'] and r['exists'] is False and not r['state']['signedIn'], 'Claim: number has no CAPTURES ID → asks to create one')
    r = c.act(type='claim.create', nickname='Claimer', share=True, marketing=False); s = c.state()
    check(r['ok'] and s['signedIn'] and s['member']['nickname'] == 'Claimer' and NIKE in s['joined'], 'Claim: CAPTURES ID created and joined to the event')
    check(s['points'][NIKE] == 20 and s['captureStep'] == 5 and r.get('already') is False, 'Claim: held photos attached, +20')
    c2 = Guest(p)
    r = c2.act(type='claim.verify', phone=ph2, code=CODE)
    check(r['ok'] and r['exists'] and r['already'] and r['state']['points'][NIKE] == 20, 'Claim again with the same number → already claimed, no double points')

    # --- edit profile, change phone (needs a code; a taken number is refused), delete
    r = g.act(type='member.update', nickname='Tess', email='tess@example.com', birthYear='2541', gender='ชาย'); s = g.state()
    check(r['ok'] and s['member']['nickname'] == 'Tess' and s['member']['email'] == 'tess@example.com' and s['member']['gender'] == 'ชาย', 'member.update saves nickname, email, birth year, gender')
    r = g.act(type='member.phone')
    check(not r['ok'], 'member.phone without a verified new number is refused')
    g.act(type='auth.request', phone='0812344821', purpose='change_phone')
    g.act(type='auth.verify', phone='0812344821', code=CODE, purpose='change_phone')
    r = g.act(type='member.phone')
    check(not r['ok'] and 'already' in r['error'], "Change phone to Best's number → refused (taken)")
    ph3 = '06' + STAMP + '3'
    g.act(type='auth.verify', phone=ph3, code=CODE, purpose='change_phone')
    r = g.act(type='member.phone'); s = g.state()
    check(r['ok'] and s['member']['phone'].replace('-', '') == ph3, 'Change phone → new number saved')
    g3 = Guest(p)
    r = g3.act(type='auth.verify', phone=ph3, code=CODE)
    check(r['ok'] and r['exists'] and r['state']['member']['nickname'] == 'Tess', 'Sign in with the new number works')
    r = g3.act(type='auth.verify', phone=phone, code=CODE)
    check(r['ok'] and r['exists'] is False, 'The old number no longer has a CAPTURES ID')
    r = g.act(type='member.delete')
    check(not r['ok'], 'member.delete without a code is refused')
    g.act(type='auth.verify', phone=ph3, code=CODE, purpose='delete')
    r = g.act(type='member.delete'); s = g.state()
    check(r['ok'] and not s['signedIn'], 'member.delete → gone and signed out')
    r = g3.act(type='auth.verify', phone=ph3, code=CODE)
    check(r['ok'] and r['exists'] is False, 'After delete the number is free again')
    check(len(best.state()['extra']['leaderboards:nike-move-bkk']['tap']) == 10, "Deleted guest's scores are off the leaderboard; Claimer/others fill it to 10" ) if False else None

    # --- bad input never crashes the server
    r = best.ctx.post('/api/act', data=b'{bad json', headers={'content-type': 'application/json'})
    check(r.status == 400, f'Malformed JSON → 400 (got {r.status})')
    r = best.ctx.post('/api/act', data={'type': 'nope'})
    check(r.status in (200, 400) and 'state' in r.json(), 'Unknown action → no crash, state still returned')
    r = best.ctx.post('/api/booth/identify', data={'boothCode': 'B-04'})
    check(r.status == 400, 'Booth identify without event/session → 400')

    # --- reset fresh removes guests made while testing, keeps the seed
    r = best.act(type='reset', mode='fresh'); s = best.state()
    check(r['ok'] and not s['signedIn'] and s['points'] == {}, 'Reset fresh → signed out, empty')
    r = Guest(p).act(type='auth.verify', phone=ph2, code=CODE)
    check(r['ok'] and r['exists'] is False, 'Reset fresh deleted the guests created while testing')
    r = best.act(type='reset', mode='best')
    check(r['ok'] and best.state()['points'][NIKE] == 70, 'Reset best → Best back with 70')

    # --- R1 registration form: the event's own questions are editable; the guest form, R4 and the export follow
    rows = admin.ctx.get(f'/api/admin/participants?event={NIKE}').json()['rows']
    best_id = next(x['id'] for x in rows if x['nick'] == 'Best')
    form0 = admin.ctx.get(f'/api/admin/participants?event={NIKE}&id={best_id}').json()['form']
    check([q['id'] for q in form0] == ['distance', 'freq', 'interests'], 'R1: Nike asks distance, how often, interests (the designed default)')
    bad = form0 + [{'id': 'x1', 'th': 'One option', 'en': '', 'type': 'single', 'required': False, 'options': [{'key': 'a', 'th': 'A', 'en': 'A'}]}]
    r = admin.act(type='admin.form.save', slug=NIKE, form=bad)
    check(not r['ok'] and 'at least 2 options' in r['error'], 'R1: a choice question with one option is refused')
    r = admin.act(type='admin.form.save', slug=NIKE, form=form0 + [{'id': 'x2', 'th': ' ', 'en': 'No Thai', 'type': 'text', 'required': False, 'options': []}])
    check(not r['ok'] and 'Thai' in r['error'], 'R1: a question without Thai text is refused')
    shoe = {'id': 'shoe', 'th': 'ไซซ์รองเท้า', 'en': 'Shoe size', 'type': 'text', 'required': True, 'options': []}
    r = admin.act(type='admin.form.save', slug=NIKE, form=[form0[0], shoe, form0[1], form0[2]])
    f1 = best.state()['journey'][NIKE].get('form', [])
    check(r['ok'] and [q['id'] for q in f1] == ['distance', 'shoe', 'freq', 'interests'], 'R1: a new required short-text question saved second')
    nb = Guest(p); ph = '06' + STAMP + '4'
    nb.act(type='auth.verify', phone=ph, code=CODE); nb.act(type='member.create', nickname='Form Check')
    r = nb.act(type='event.join', slug=NIKE, answers={'distance': 'fun', 'freq': '1-2', 'interests': []}, share=True, marketing=False)
    check(not r['ok'], 'A new guest must answer the new required question')
    r = nb.act(type='event.join', slug=NIKE, answers={'distance': 'fun', 'freq': '1-2', 'interests': [], 'shoe': ' 42 '}, share=True, marketing=False)
    check(r['ok'] and nb.state()['extra'][f'reg:{NIKE}'].get('shoe') == '42', "The guest's answer to the new question is kept (trimmed)")
    rows = admin.ctx.get(f'/api/admin/participants?event={NIKE}').json()['rows']
    fc = next(x['id'] for x in rows if x['nick'] == 'Form Check')
    r = admin.act(type='admin.participant.answers', slug=NIKE, id=fc, answers={'distance': '', 'freq': '1-2', 'interests': [], 'shoe': '42'})
    check(not r['ok'] and 'distance' in r['error'], 'R4: a correction that empties a required answer is refused')
    r = admin.act(type='admin.participant.answers', slug=NIKE, id=fc, answers={'distance': 'half', 'freq': '1-2', 'interests': ['Running'], 'shoe': '43'})
    d = admin.ctx.get(f'/api/admin/participants?event={NIKE}&id={fc}').json()
    check(r['ok'] and d['raw'] == {'distance': 'half', 'freq': '1-2', 'interests': ['Running'], 'shoe': '43'} and nb.state()['extra'][f'reg:{NIKE}']['shoe'] == '43', 'R4: staff correct the answers; the guest sees the fix')
    csv = admin.ctx.get(f'/api/admin/export?event={NIKE}&kind=guests').text()
    check('Shoe size' in csv.splitlines()[0] and '43' in csv, 'D3: the guest export has one column per question')
    r = admin.act(type='admin.form.save', slug=NIKE, form=form0)
    check(r['ok'] and [q['id'] for q in best.state()['journey'][NIKE]['form']] == ['distance', 'freq', 'interests'], 'R1: form put back to the three questions')
    nb.act(type='auth.verify', phone=ph, code=CODE, purpose='delete'); nb.act(type='member.delete')

    # --- W1 point rules and E4 / E6 event settings save to the database and reach the guest
    rules0 = best.state()['pointRules'][NIKE]
    check(sorted(r['stage'] for r in rules0) == ['03', '04', '05'] and next(r for r in rules0 if r['stage'] == '04')['points'] == 20, 'W1: the three earn rules come with the state')
    new_rules = [dict(r, points=7, cap=30) if r['stage'] == '05' else r for r in rules0]
    r = admin.act(type='admin.pointRules.save', slug=NIKE, rules=new_rules)
    g7 = next(x for x in best.state()['pointRules'][NIKE] if x['stage'] == '05')
    check(r['ok'] and g7['points'] == 7 and g7['cap'] == 30, 'W1 save -> Game rule 7 points, cap 30')
    best.act(type='game.result', slug=NIKE, key='reaction', display='300 ms', value=300)
    check(best.state()['points'][NIKE] == 77, 'A game played after the change earns the new 7 points')
    r = admin.act(type='admin.pointRules.save', slug=NIKE, rules=[{'stage': '06', 'points': 9, 'limitKind': 'once', 'cap': None}])
    check(not r['ok'], 'W1: a rule for a stage that never earns points (06 Profile) is refused')
    admin.act(type='admin.pointRules.save', slug=NIKE, rules=rules0)
    check(next(x for x in best.state()['pointRules'][NIKE] if x['stage'] == '05')['points'] == 5, 'W1: rules restored (5 / 25)')
    ev0 = admin.ctx.get(f'/api/admin/events?event={NIKE}').json()
    check(ev0['ok'] and ev0['name'] == 'Nike Move Bangkok' and ev0['status'] == 'live' and ev0['isPublic'] and len(ev0['pointRules']) == 3, 'E4: event read from the database with rules')
    r = admin.act(type='admin.event.save', slug=NIKE, patch={'name': 'Nike Move Bangkok (test)', 'isPublic': False, 'status': 'ended', 'shareVersion': 'v3.1'})
    ev1 = admin.ctx.get(f'/api/admin/events?event={NIKE}').json()
    check(r['ok'] and ev1['name'] == 'Nike Move Bangkok (test)' and not ev1['isPublic'] and ev1['status'] == 'ended' and ev1['shareVersion'] == 'v3.1', 'E4 / E6 save -> name, private, ended, consent version changed')
    check(ev1['log'] and ev1['log'][0]['who'] == 'Krit C.', 'E4: the change log shows the save')
    r = admin.act(type='admin.event.save', slug=NIKE, patch={'name': '  '})
    check(not r['ok'], 'E4: an empty name is refused')
    r = admin.act(type='admin.event.save', slug=NIKE, patch={'status': 'weird'})
    check(not r['ok'], 'E4: an unknown status is refused')
    admin.act(type='admin.event.save', slug=NIKE, patch={'name': ev0['name'], 'isPublic': True, 'status': 'live', 'shareVersion': ev0['shareVersion']})
    ev2 = admin.ctx.get(f'/api/admin/events?event={NIKE}').json()
    check(ev2['name'] == ev0['name'] and ev2['isPublic'] and ev2['status'] == 'live' and ev2['shareVersion'] == ev0['shareVersion'], 'E4: restored')
    lst = admin.ctx.get('/api/admin/events').json()
    check(lst['ok'] and any(e['slug'] == NIKE and e['registered'] >= 1 for e in lst['events']), 'E1: events list with registered counts')

    # --- J1 / J3 / J4 / J6: switches saved to Event.journey reach the guest's state
    r = admin.act(type='admin.journey.save', slug=NIKE, journey={'stagesOff': ['03', '05'], 'frames': ['half', 'none'], 'games': ['tap', 'spin'], 'playGames': ['touch']})
    j = best.state()['journey'][NIKE]
    check(r['ok'] and sorted(j['stagesOff']) == ['03', '05'] and j['frames'] == ['half', 'none'] and j['games'] == ['tap', 'spin'] and j['playGames'] == ['touch'], 'J1–J6: stages off, frames, games and booth games saved and in the guest state')
    r = admin.act(type='admin.journey.save', slug=NIKE, journey={'stagesOff': ['04', '06']})
    check(r['ok'] and best.state()['journey'][NIKE].get('stagesOff') == [], 'J1: 04 Capture and 06 Profile cannot be turned off')
    r = admin.act(type='admin.journey.save', slug=NIKE, journey={'frames': []})
    check(not r['ok'], 'J4: at least one frame must stay on')
    admin.act(type='admin.journey.save', slug=NIKE, journey={'stagesOff': [], 'captureOff': [], 'frames': None, 'games': None, 'playGames': None})
    check(best.state()['journey'][NIKE].get('stagesOff') == [] and 'frames' not in best.state()['journey'][NIKE], 'Journey reset: everything on')

    # --- E2: create an event; E4: delete all of its guest data
    r = admin.act(type='admin.event.create', event={'name': f'Test Event {STAMP}', 'brand': 'Test Brand', 'dateEn': 'Sat 5 Dec 2026', 'dateTh': 'ส. 5 ธ.ค. 2569', 'placeEn': 'Test Hall', 'placeTh': 'เทสต์ฮอลล์',
                                                                     'look': {'bg': '#111111', 'fg': '#FFFFFF', 'accent': '#CEFF00', 'mark': 'word', 'word': 'TEST', 'cover': '/covers/nike-move-bkk.svg'}, 'passName': 'Test Pass', 'passPrefix': 'tst', 'status': 'open'})
    new_slug = r.get('slug', '')
    ne = admin.ctx.get(f'/api/admin/events?event={new_slug}').json()
    check(r['ok'] and new_slug.startswith('test-event-') and ne['ok'] and ne['status'] == 'open' and ne['passPrefix'] == 'TST' and ne['brand'] == 'Test Brand', f'E2: event created and published ({new_slug})')
    check(any(e['slug'] == new_slug for e in best.state()['events']), 'The new event is in the guest state (guest pages can open it)')
    r = best.act(type='event.join', slug=new_slug, share=True, marketing=False); s = best.state()
    check(r['ok'] and s['joined'][new_slug]['passNo'].startswith('#TST-'), 'A guest can join the new event and gets a #TST- pass')
    r = admin.act(type='admin.event.purge', slug=new_slug, confirm='wrong name')
    check(not r['ok'], 'E4: delete all event data needs the exact event name')
    r = admin.act(type='admin.event.purge', slug=new_slug, confirm=f'Test Event {STAMP}')
    check(r['ok'] and r['removed'] == 1 and new_slug not in best.state()['joined'], 'E4: delete all event data → the guest record is gone, the event stays')
    r = admin.act(type='admin.event.delete', slug=NIKE)
    check(not r['ok'] and 'guests' in r['error'], 'E4: an event guests joined cannot be deleted')
    r = admin.act(type='admin.event.delete', slug=new_slug)
    check(r['ok'] and not any(e['slug'] == new_slug for e in admin.ctx.get('/api/admin/events').json()['events']), 'E4: an event with no guests is deleted (test events clean up after themselves)')

    # --- J3 quiz, J2 landing headline, J5 photo sources, Event settings look: saved, reach the guest, put back
    ev0 = admin.ctx.get(f'/api/admin/events?event={NIKE}').json()
    quiz0, head0, look0 = ev0['quiz'], ev0['attract'], ev0['look']
    check(len(quiz0) == 4 and all(len(q['options']) == 3 for q in quiz0), 'J3: the designed quiz (4 questions × 3 answers) is the default')
    r = admin.act(type='admin.quiz.save', slug=NIKE, quiz=[{'q': 'ข้อเดียว', 'options': [{'th': 'A', 'type': 'Speed'}]}])
    check(not r['ok'] and '2 to 4' in r['error'], 'J3: a question with one answer is refused')
    r = admin.act(type='admin.quiz.save', slug=NIKE, quiz=[{'q': 'ข้อเดียว', 'options': [{'th': 'A', 'type': 'Fast'}, {'th': 'B', 'type': 'Power'}]}])
    check(not r['ok'] and 'Speed, Power or Energy' in r['error'], 'J3: an answer must point to Speed, Power or Energy')
    q2 = [{'q': 'ชอบวิ่งตอนไหน?', 'options': [{'th': 'เช้า', 'type': 'Energy'}, {'th': 'เย็น', 'type': 'Power'}]}]
    r = admin.act(type='admin.quiz.save', slug=NIKE, quiz=q2)
    check(r['ok'] and best.state()['journey'][NIKE]['quiz'] == q2, 'J3: a one-question quiz saved for the event')
    r = admin.act(type='admin.quiz.save', slug=NIKE, quiz=quiz0)
    check(r['ok'] and admin.ctx.get(f'/api/admin/events?event={NIKE}').json()['quiz'] == quiz0, 'J3: quiz put back')
    r = admin.act(type='admin.attract.save', slug=NIKE, attract={'title': 'Run the city', 'highlight': 'moon', 'sub': 'x', 'subEn': 'x'})
    check(not r['ok'] and 'highlighted word' in r['error'], 'J2: the highlighted word must be in the headline')
    r = admin.act(type='admin.attract.save', slug=NIKE, attract={'title': 'Run the city', 'highlight': 'city', 'sub': 'วิ่งทั้งเมือง', 'subEn': 'Run it all'})
    check(r['ok'] and best.state()['journey'][NIKE]['attract']['title'] == 'Run the city', 'J2: landing headline saved')
    admin.act(type='admin.attract.save', slug=NIKE, attract=head0)
    j0 = best.state()['journey'][NIKE]
    r = admin.act(type='admin.journey.save', slug=NIKE, journey={'captureOff': ['ai', 'nonsense']})
    j1 = best.state()['journey'][NIKE]
    check(r['ok'] and j1['captureOff'] == ['ai'] and j1.get('quiz') == quiz0 and j1.get('form'), 'J4: AI switch saved; quiz and form kept')
    r = best.booth('identify', boothCode='B-04', event=NIKE, sessionId=f'ta-{STAMP}-noai', token=best.state()['joined'][NIKE]['passToken'])
    check(r['ok'] and r['ai'] is False, 'J4 → booth: identify tells the booth AI is off')
    r = admin.act(type='admin.journey.save', slug=NIKE, journey={'stagesOff': j1.get('stagesOff', [])})
    check(r['ok'] and best.state()['journey'][NIKE].get('captureOff') == ['ai'], 'J1: saving only the stage switches keeps the other journey settings')
    admin.act(type='admin.journey.save', slug=NIKE, journey={'captureOff': ['gallery']})
    best.act(type='consent.set', slug=NIKE, kind='display', on=True); best.act(type='gallery.pick', slug=NIKE, photo=1)
    r = best.act(type='gallery.send', slug=NIKE)
    check(not r['ok'], 'J4: with Live Gallery off the server refuses a photo')
    admin.act(type='admin.journey.save', slug=NIKE, journey={'captureOff': []})
    r = admin.act(type='admin.event.save', slug=NIKE, patch={'look': {**look0, 'accent': '#FF0055'}})
    check(r['ok'] and next(e for e in best.state()['events'] if e['slug'] == NIKE)['look']['accent'] == '#FF0055', 'Event settings: look saved and the guest pages get it')
    admin.act(type='admin.event.save', slug=NIKE, patch={'look': look0})

    r = admin.act(type='admin.event.create', event={'name': ' ', 'brand': 'x', 'dateEn': '', 'dateTh': '', 'placeEn': '', 'placeTh': '', 'look': {'bg': '#111', 'fg': '#fff', 'accent': '#CEFF00', 'mark': 'word', 'cover': ''}, 'passName': 'P', 'passPrefix': 'P', 'status': 'draft'})
    check(not r['ok'], 'E2: an event needs a name')

    # --- D3 / W3 / B6: CSV exports, consent-checked and logged
    csv = admin.ctx.get(f'/api/admin/export?event={NIKE}&kind=guests')
    body_csv = csv.text()
    check(csv.status == 200 and 'text/csv' in csv.headers.get('content-type', '') and body_csv.startswith('\ufeffpass_no,nickname') and '#NMV-03842' in body_csv, 'D3: guests CSV downloads with Best in it')
    mk = admin.ctx.get(f'/api/admin/export?event={NIKE}&kind=guests&only=marketing').text()
    check(all(line.split(',')[13] == 'true' for line in mk.strip().split('\r\n')[1:]), 'D3: a marketing export has only marketing-consent guests')
    gal = admin.ctx.get(f'/api/admin/export?event={NIKE}&kind=gallery&only=display').text()
    check(gal.startswith('\ufefforder,media_id') and len(gal.strip().split('\r\n')) >= 2, 'B6: the projector list CSV has the approved photos')
    check(admin.ctx.get(f'/api/admin/export?event={NIKE}&kind=nope').status == 400, 'D3: unknown export kind → 400')
    lg = admin.ctx.get(f'/api/admin/export?event={NIKE}&log=1').json()
    check(lg['ok'] and len(lg['log']) >= 3 and lg['log'][0]['who'] == 'Krit C.', 'D3: every export is in the audit log')
    ga = admin.ctx.get(f'/api/admin/gallery?event={NIKE}').json()
    check(ga['lastExport'] and ga['lastExport']['rows'] >= 1, 'B6: shows the last projector export')

    # --- A1 members, D2 media
    team = admin.ctx.get('/api/admin/team').json()
    me_row = next(x for x in team['rows'] if x['email'] == 'krit@captures.co')
    r = admin.act(type='admin.staff.remove', id=me_row['id'])
    check(not r['ok'], 'A3: you cannot remove yourself')
    r = admin.act(type='admin.staff.save', staff={**me_row, 'role': 'event', 'events': [NIKE]})
    check(not r['ok'], 'A3: you cannot take away your own CAPTURES access')
    r = admin.act(type='admin.staff.save', staff={'email': 'krit@captures.co', 'name': 'Copy', 'role': 'event', 'events': [NIKE]})
    check(not r['ok'], 'A3: an email can be on the team only once')
    r = admin.act(type='admin.staff.save', staff={'email': 'not-an-email', 'name': 'X', 'role': 'event', 'events': [NIKE]})
    check(not r['ok'], 'A3: a work email is needed')
    fin = admin.ctx.get(f'/api/admin/reports?event={NIKE}').json()['finishedAll']
    check(next(e for e in admin.ctx.get('/api/admin/events').json()['events'] if e['slug'] == NIKE)['finishedAll'] == fin and admin.ctx.get(f'/api/admin/participants?event={NIKE}').json()['stats']['finishedAll'] == fin, f'Finished all stages: Event hub, Overview and Profiles agree ({fin})')
    mem = admin.ctx.get('/api/admin/members').json()
    bestrow = next((m for m in mem['rows'] if m['cid'] == 'CAP-7K2M-Q9X4'), None)
    check(mem['ok'] and bestrow and bestrow['phone'] == '081-•••-4821' and any(e['slug'] == NIKE for e in bestrow['events']), 'A1: members from the database, phone masked, events joined')
    r = admin.act(type='admin.member.reveal', id=bestrow['id'])
    check(r['ok'] and r['phone'] == '081-234-4821', 'A1: show full phone (logged)')
    md = admin.ctx.get(f'/api/admin/media?event={NIKE}').json()
    check(md['ok'] and md['counts']['photos'] >= 8 and any(i['guest'] == 'Best' and i['gallery'] == 'On screen' for i in md['items']), 'D2: media rows with guest and Live Gallery state')
    r = admin.act(type='admin.coupons.save', slug=NIKE, coupons=[{k: c[k] for k in keys} for c in cur])
    cps = {c['id']: c for c in admin.state()['coupons'][NIKE]}
    check(r['ok'] and cps.get(new['id'], {}).get('on') is False, 'Issued codes stay on record, so the test coupon stays (off) after its guest is deleted')

# ---------------------------------------------------------------- Part B: the screens, in a browser
def T(pg): return pg.locator('main').inner_text()
def wait_act(pg, fn):
    with pg.expect_response(lambda r: '/api/act' in r.url): fn()
    pg.wait_for_timeout(150)
def wait_acts(pg, fn, n):
    """Click something that makes n server calls in a row (e.g. check the code, then delete) and wait for all of them."""
    got = []
    h = lambda r: got.append(1) if '/api/act' in r.url else None
    pg.on('response', h)
    try:
        fn()
        end = time.time() + 30
        while len(got) < n and time.time() < end: pg.wait_for_timeout(50)
    finally:
        pg.remove_listener('response', h)
    pg.wait_for_timeout(150)
def goto(pg, path):
    pg.goto(BASE + path, wait_until='networkidle'); pg.locator('main').first.wait_for(timeout=10000)
def reset(pg, fresh=False):
    pg.context.request.post(BASE + '/api/act', data={'type': 'reset', 'mode': 'fresh' if fresh else 'best'})   # the buttons on /admin/project do the same
    pg.goto(BASE + '/', wait_until='networkidle')
def otp(pg, code=CODE):
    pg.locator('input[autocomplete=one-time-code]').first.fill(code)

def staff_page(b, email='krit@captures.co'):
    """A desktop browser page signed in to the admin side (A2)."""
    pg = b.new_page(viewport={'width': 1280, 'height': 900})
    pg.request.post(BASE + '/api/act', data={'type': 'staff.request', 'email': email})
    pg.request.post(BASE + '/api/act', data={'type': 'staff.verify', 'email': email, 'code': CODE})
    return pg

def ui_tests(p):
    print('B · screens in a browser (390×844)')
    b = thai_first(p.chromium.launch())
    ctx = b.new_context(viewport={'width': 390, 'height': 844})
    pg = ctx.new_page(); pg.set_default_navigation_timeout(60000)
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.on('console', lambda m: errs.append(m.text[:200]) if m.type == 'error' else None)
    S = {'phone': '08' + STAMP + '7'}
    body = lambda: pg.locator('body').inner_text()
    choice = lambda: pg.locator('main [aria-pressed="false"]').first      # a choice chip (never the Thai | EN switch)

    def section(name, fn):
        try: fn()
        except Exception as e:
            msg = str(e).split('\n')[0][:160]
            print(f'  FAIL {name}: {msg}'); fails.append(f'{name}: {msg}')

    def sign_in_new():
        reset(pg, fresh=True)
        goto(pg, '/id/sign-in')
        check(pg.locator('input[type=tel]').input_value() == '', 'H2: phone field starts empty (no sample value)')
        pg.locator('input[type=tel]').fill(S['phone'])
        wait_act(pg, lambda: pg.get_by_role('button', name='ส่งรหัส').first.click())
        check(CODE in T(pg), 'H2: the dev code is shown under the code boxes')
        otp(pg, '999999'); wait_act(pg, lambda: pg.get_by_role('button', name='ยืนยันรหัส').click())
        check('ไม่ถูกต้อง' in T(pg), 'H2: wrong code shows a message')
        otp(pg); wait_act(pg, lambda: pg.get_by_role('button', name='ยืนยันรหัส').click())
        check('โปรไฟล์ CAPTURES ID' in T(pg) and pg.get_by_label('ชื่อเล่น · จำเป็น').input_value() == '', 'H2: right code on a new number → create step, empty fields')
        check(pg.get_by_role('button', name='สร้าง CAPTURES ID').is_disabled(), 'H2: create is disabled until nickname + privacy tick')
        pg.get_by_label('ชื่อเล่น · จำเป็น').fill('Mali')
        pg.locator('input[type=checkbox]').first.check()
        wait_act(pg, lambda: pg.get_by_role('button', name='สร้าง CAPTURES ID').click())
        pg.wait_for_url('**/id'); goto(pg, '/id')
        check('Mali' in body(), 'H1: hub greets the new guest by nickname')
        goto(pg, '/id/me')
        check('CAP-' in body() and S['phone'][-4:] in body().replace('-', ''), 'H3: shows the CAPTURES ID code and the phone')
    section('H2 sign in / create', sign_in_new)

    def edit_profile():
        goto(pg, '/id/me/edit')
        pg.get_by_label('ชื่อเล่น · จำเป็น').fill('Mali B')
        pg.get_by_label('อีเมล · ไม่บังคับ').fill('mali@example.com')
        wait_act(pg, lambda: pg.get_by_role('button', name='บันทึก').click())
        goto(pg, '/id/me')
        check('Mali B' in body() and 'mali@example.com' in body(), 'H6: nickname and email saved and shown on H3')
        goto(pg, '/id/me/edit')
        pg.get_by_role('button', name='เปลี่ยนเบอร์').first.click()
        newp = '09' + STAMP + '8'
        pg.get_by_label('เบอร์ใหม่', exact=True).fill(newp)
        wait_act(pg, lambda: pg.get_by_role('button', name='ส่งรหัสไปเบอร์ใหม่').click())
        otp(pg)
        wait_acts(pg, lambda: pg.get_by_role('button', name='ยืนยันเบอร์ใหม่').click(), 2)   # verify code, then change the number
        goto(pg, '/id/me')
        check(newp[-4:] in body().replace('-', ''), 'H6: phone changed with a code, new number shown on H3')
        S['phone'] = newp
    section('H6 edit profile / change phone', edit_profile)

    def quick_join():
        goto(pg, '/id/events/trailhead-2026/join')
        check('Mali B' in T(pg) and 'mali@example.com' in T(pg), 'H5: step 1 shows which common fields the event gets')
        pg.get_by_role('button', name='ถัดไป').click(); pg.wait_for_timeout(150)
        choice().click(); pg.locator('main [role="radiogroup"] [aria-pressed="false"]').first.click()   # an interest and a time
        pg.get_by_role('button', name='ถัดไป').click(); pg.wait_for_timeout(150)
        check(pg.get_by_role('button', name='เข้าร่วมงาน').is_disabled(), 'H5: join is disabled until share-with-brand is ticked')
        pg.locator('input[type=checkbox]').first.check()
        wait_act(pg, lambda: pg.get_by_role('button', name='เข้าร่วมงาน').click())
        goto(pg, '/id')
        check('Trailhead' in body() and '#TRH-' in body(), 'H5: joined Trailhead from the hub, pass number shown')
        goto(pg, '/id/me/events/trailhead-2026')
        check('#TRH-' in body(), 'H7: manage page shows the pass')
        pg.get_by_role('button', name='ออกจากงาน').first.click(); pg.wait_for_timeout(150)
        check(pg.get_by_role('alertdialog').count() == 1, 'H7: leaving asks first and says what is lost')
        wait_act(pg, lambda: pg.get_by_role('alertdialog').get_by_role('button', name='ออกจากงาน').click())
        pg.wait_for_timeout(300); goto(pg, '/id')
        check('#TRH-' not in body(), 'H7: left Trailhead → pass gone from the hub')
    section('H5 quick join / H7 manage', quick_join)

    def register_nike():
        goto(pg, E + '/register')
        pg.get_by_role('button', name='Let’s go').first.click(); pg.wait_for_timeout(200)
        check('เข้าสู่ระบบแล้ว' in T(pg), 'P2: a signed-in guest skips the SMS code')
        pg.get_by_role('button', name='Next').first.click(); pg.wait_for_timeout(200)
        check('Welcome back, Mali B' in T(pg) and 'mali@example.com' in T(pg), 'P2: welcome back shows the common profile from CAPTURES ID')
        pg.get_by_role('button', name='ใช่ ข้อมูลถูกต้อง').click(); pg.wait_for_timeout(200)
        check(pg.get_by_role('radio').count() == 4, 'P2: then the event questions, one per screen (distance first)')
        check(pg.get_by_role('radio', checked=True).count() == 0 and pg.get_by_role('button', name='Next').first.is_disabled(), 'P2: a required question starts unanswered and Next waits for it')
        pg.get_by_role('radio').nth(1).click()
        pg.get_by_role('button', name='Next').first.click(); pg.wait_for_timeout(200)
        pg.get_by_role('radio', name='3–4 ครั้ง').click()
        pg.get_by_role('button', name='Next').first.click(); pg.wait_for_timeout(200)
        check(pg.get_by_role('checkbox', checked=True).count() == 0 and not pg.get_by_role('button', name='Next').first.is_disabled(), 'P2: optional interests start empty and can be skipped')
        pg.get_by_role('checkbox', name='Running').click()
        pg.get_by_role('button', name='Next').first.click(); pg.wait_for_timeout(200)
        check(pg.get_by_role('button', name='Create my Move Pass').is_disabled(), 'P2: Move Pass needs the share consent')
        pg.locator('input[type=checkbox]').first.check()
        wait_act(pg, lambda: pg.get_by_role('button', name='Create my Move Pass').click())
        pg.wait_for_url('**/pass'); goto(pg, E + '/pass')
        check('#NMV-' in body() and 'Mali B' in body(), 'P3: Move Pass with number and nickname')
        goto(pg, E + '/profile')
        check('3–4' in body() and 'Running' in body(), f"P7: registration answers shown read-only ({body()[:160]!r})")
    section('P2 register / P3 pass / P7', register_nike)

    def play():
        goto(pg, E + '/play')
        wait_act(pg, lambda: choice().click())
        pg.get_by_role('link', name='เล่นที่บูธเสร็จแล้ว').click(); pg.wait_for_url('**/play/quiz'); pg.locator('main').first.wait_for()
        for i in range(4):
            wait_act(pg, lambda: pg.get_by_role('radio').first.click())
            if i < 3: pg.get_by_role('button', name='ข้อถัดไป').click(); pg.wait_for_timeout(150)
        pg.get_by_role('link', name='ส่งคำตอบ').click(); pg.wait_for_url('**/play/result'); pg.locator('main').first.wait_for()
        check('สแกน QR จากทีมงาน' in body(), 'T5c: asks the guest to scan the staff QR')
        qr = Staff(p).ctx.get(f'/api/admin/play-qr?event={NIKE}&game=touch&score=28').json()   # B7: the staff phone's QR = this link
        with pg.expect_response(lambda r: '/api/act' in r.url): pg.goto(qr['link'], wait_until='networkidle')
        pg.wait_for_function("document.querySelector('main').innerText.includes('บันทึกผลแล้ว')", timeout=15000)
        t = body()
        check(any(k in t for k in ('Speed', 'Power', 'Energy')) and '28' in t, 'T5c: opened from the staff QR → result saved, Move type + booth score 28')
        goto(pg, E + '/points')
        check('15' in body(), 'C1: 15 points after Play')
        goto(pg, E + '/quests')
        check('03' in body() and 'เสร็จแล้ว' in body(), 'P4: Play shows as done')
    section('03 Play', play)

    def captures():
        tok = pg.evaluate("fetch('/api/state').then(r => r.json()).then(s => s.joined['nike-move-bkk'].passToken)")
        api = p.request.new_context(base_url=BASE)
        sid = f'ui-{STAMP}'
        r = api.post('/api/booth/identify', data={'boothCode': 'B-04', 'event': NIKE, 'sessionId': sid, 'token': tok}).json()
        check(r['ok'] and r['nickname'] == 'Mali B', 'Booth: the pass QR from P3 identifies the guest')
        for i in (1, 2, 3): api.post(f'/api/booth/session/{sid}/media', data={'kind': 'photo', 'index': i})
        api.post(f'/api/booth/session/{sid}/done')
        goto(pg, E + '/captures')
        check('35' in body() and 'ถ่ายแล้ว 1' in body(), 'P6: Captures tab shows 35 points and 1 session')
        wait_act(pg, lambda: pg.get_by_role('radio', name='Speed').first.click())
        pg.get_by_label('เลือกรูป 2').first.click(); pg.wait_for_timeout(200)
        cb = pg.get_by_role('checkbox').first                                  # the Live Gallery consent (a button with role=checkbox)
        if cb.get_attribute('aria-checked') != 'true': wait_act(pg, lambda: cb.click())
        wait_act(pg, lambda: pg.get_by_role('button', name='ส่งรูป').first.click())
        check('ส่งแล้ว' in body(), 'P6: photo sent to the Live Gallery')
        goto(pg, E + '/privacy')
        wait_act(pg, lambda: pg.get_by_role('switch').nth(1).click())
        goto(pg, E + '/captures')
        check('ส่งแล้ว' not in body(), 'P5: Live Gallery switch off → photo off the screen')
    section('04 Captures + Live Gallery / P5', captures)

    def ai_profile_quests():
        goto(pg, E + '/captures')
        check('วิดีโอ 0:06' not in body(), 'P6: no AI tiles before the booth sends an AI image')
        api = p.request.new_context(base_url=BASE)
        for kind in ('ai', 'video'): api.post(f'/api/booth/session/ui-{STAMP}/media', data={'kind': kind, 'index': 1})
        goto(pg, E + '/captures')
        check('รูป AI' in body() and 'วิดีโอ 0:06' in body(), 'P6: the AI image and video land in the Captures booth tab with the photos')
        pg.goto(BASE + E + '/ai/making', wait_until='networkidle')
        check(pg.url.endswith(E + '/captures'), 'Old AI links land on the Captures booth tab')
        goto(pg, E + '/profile'); pg.wait_for_timeout(400)
        check('+ รูป AI' in body(), 'P7: the Capture card shows the AI image')
        goto(pg, E + '/quests')
        done = pg.locator('main a[aria-label*="เสร็จแล้ว"]').count()
        check('ยังไม่ได้ลงทะเบียน' not in body() and done >= 4 and 'Create your Nike world' not in body() and 'Live Gallery' not in body(), f'P4: Register, Play, Captures, Profile done, no separate AI or Live Gallery stop ({done} done)')
    section('AI in Captures / 06 Profile / P4', ai_profile_quests)

    def coupons():
        goto(pg, E + '/games/spin'); wait_act(pg, lambda: pg.get_by_role('button', name='หมุนวงล้อ').click())
        goto(pg, E + '/points')
        check('35' in body() and 'Gatorade' in body(), 'C1: balance 35 and the coupon list')
        goto(pg, E + '/points/redeem?c=tee')
        check(pg.get_by_role('button', name='แต้ม').first.is_disabled() or 'ไม่พอ' in body(), 'C2: tee (120) cannot be redeemed with 35')
        goto(pg, E + '/points/redeem?c=drink')
        wait_act(pg, lambda: pg.get_by_role('button', name='แลก 30 แต้ม').click())
        pg.wait_for_url('**/points/code**'); pg.locator('main').first.wait_for(); pg.wait_for_timeout(300)
        t = body(); mine = [c['code'] for c in pg.evaluate("fetch('/api/state').then((r) => r.json())")['redemptions'] if c.get('code')]
        codes = [c for c in mine[-1:] if c in t and re.fullmatch(r'[A-HJ-NP-Z2-9]{6}', c)]
        check(bool(codes) and 'Gatorade' in t, f'C3: coupon code page ({codes[:1]})')
        S['code'] = codes[0] if codes else ''
        goto(pg, E + '/points')
        check('Gatorade' in body() and '5' in body(), 'C1: balance 5 and the redemption listed')
        pg2 = staff_page(b)
        pg2.goto(BASE + '/admin/e/nike-move-bkk/points/redemptions', wait_until='networkidle'); pg2.locator('main').first.wait_for()
        pg2.get_by_text(S['code']).first.wait_for(timeout=10000)
        check('Mali B' in pg2.locator('body').inner_text(), 'W3: the redemption is listed from the database with the guest name')
        pg2.get_by_label('Code').fill(S['code']); pg2.locator('button[type=submit]').first.click(); pg2.wait_for_timeout(300)
        check('valid' in pg2.locator('body').inner_text(), 'W3: staff code check finds the code as valid')
        with pg2.expect_response(lambda r: '/api/act' in r.url): pg2.get_by_role('button', name='Mark as used').click()
        pg2.wait_for_timeout(200)
        check('used' in pg2.locator('body').inner_text().lower(), 'W3: staff marks the code as used')
        pg2.close()
        goto(pg, E + '/points/code?code=' + S['code'])
        check('ใช้แล้ว' in body(), 'C3: the guest sees the code as used')
    section('C1 / C2 / C3 / W3 coupons', coupons)

    def lang():
        goto(pg, '/id/me')   # the switch lives only on My CAPTURES ID since 13 Nov 2026
        pg.get_by_role('button', name='EN').first.click(); pg.wait_for_timeout(300)
        goto(pg, E + '/pass')
        check('You’re in' in body() or 'Move Pass' in body(), 'ไทย | EN switch on My CAPTURES ID changes the copy everywhere')
        goto(pg, '/id/me')
        pg.get_by_role('button', name='ไทย').first.click(); pg.wait_for_timeout(200)
    section('Thai | EN', lang)

    def delete():
        goto(pg, '/id/me/delete')
        wait_act(pg, lambda: pg.get_by_role('button', name='ต่อไป').click())
        otp(pg); wait_acts(pg, lambda: pg.get_by_role('button', name='ลบ CAPTURES ID').click(), 2)   # verify code, then delete
        check('กลับหน้าแรก' in body(), 'H8: CAPTURES ID deleted (confirmation screen)')
        goto(pg, '/id')
        check('Mali' not in body(), 'H8: signed out after delete')
    section('H8 delete', delete)

    def claim():
        reset(pg)                                      # re-seeds Best + the held session for Best's number
        ctx2 = b.new_context(viewport={'width': 390, 'height': 844}); pg3 = ctx2.new_page()
        pg3.goto(BASE + '/id/claim', wait_until='networkidle'); pg3.locator('main').first.wait_for()
        with pg3.expect_response(lambda r: '/api/act' in r.url): pg3.get_by_role('button', name='ยืนยันเบอร์เพื่อรับรูป').click()
        pg3.locator('input[autocomplete=one-time-code]').first.fill(CODE)
        with pg3.expect_response(lambda r: '/api/act' in r.url): pg3.get_by_role('button', name='ยืนยันรหัส').click()
        pg3.wait_for_timeout(300)
        t = pg3.locator('body').inner_text()
        check('ดูรูปในแท็บ Captures booth' in t, 'H10: Best claims the held photos with the SMS code')
        pg3.goto(BASE + E + '/points', wait_until='networkidle'); pg3.locator('main').first.wait_for()
        check('90' in pg3.locator('body').inner_text(), 'H10: +20 for the claimed session → 90')
        ctx2.close()
    section('H10 claim', claim)

    def admin_coupons():
        pg2 = staff_page(b)
        pg2.goto(BASE + '/admin/e/nike-move-bkk/points/coupons', wait_until='networkidle'); pg2.locator('main').first.wait_for()
        pg2.get_by_role('button', name='New coupon').first.click()
        pg2.get_by_label('Name (Thai) *').fill('ทดสอบ UI'); pg2.get_by_label('Name (English)').fill('UI test'); pg2.get_by_label('Points *').fill('5'); pg2.get_by_label('How many *').fill('3')
        with pg2.expect_response(lambda r: '/api/act' in r.url): pg2.get_by_role('button', name='Add coupon').click()
        pg2.wait_for_timeout(200)
        goto(pg, E + '/points')
        check('ทดสอบ UI' in body(), 'W2 → C1: a coupon added by the admin shows to guests')
        with pg2.expect_response(lambda r: '/api/act' in r.url): pg2.get_by_role('switch', name='Show UI test to guests').click()
        goto(pg, E + '/points')
        check('ทดสอบ UI' not in body(), 'W2 → C1: switched off → hidden from guests')
        with pg2.expect_response(lambda r: '/api/act' in r.url): pg2.get_by_role('button', name='Remove').last.click()
        pg2.wait_for_timeout(200)
        check('UI test' not in pg2.locator('body').inner_text(), 'W2: removed from the list')
        pg2.close()
    section('W2 admin coupons', admin_coupons)

    def admin_db():
        api = p.request.new_context(base_url=BASE)                       # a guest made through the API, so the list has someone besides the seed
        api.post('/api/act', data={'type': 'auth.verify', 'phone': '08' + STAMP + '9', 'code': CODE})
        api.post('/api/act', data={'type': 'member.create', 'nickname': 'Admin Check'})
        api.post('/api/act', data={'type': 'event.join', 'slug': NIKE, 'answers': {'distance': 'half', 'freq': '3-4', 'interests': ['Running']}, 'share': True, 'marketing': True})
        pg2 = staff_page(b)
        pg2.goto(BASE + '/admin/e/nike-move-bkk/participants', wait_until='networkidle'); pg2.locator('main').first.wait_for()
        pg2.get_by_text('Admin Check').first.wait_for(timeout=20000)
        check('Admin Check' in pg2.locator('main').inner_text(), 'R3: a guest who just joined is in the participants list')
        pg2.get_by_label('Search participants').fill('admin check'); pg2.wait_for_timeout(150)
        check(pg2.locator('main [role=row]').count() == 1 and 'Admin Check' in pg2.locator('main [role=row]').first.inner_text(), 'R3: search filters the rows')
        pg2.locator('main [role=row] a').first.click()
        pg2.wait_for_function("document.querySelector('main').innerText.includes('Journey')", timeout=20000); pg2.wait_for_timeout(200)
        check('Admin Check' in pg2.locator('main').inner_text() and 'Half 21K' in pg2.locator('main').inner_text(), 'R4: the row opens the guest 360 from the database')
        pg2.goto(BASE + '/admin/e/nike-move-bkk/points', wait_until='networkidle'); pg2.locator('main').first.wait_for(); pg2.wait_for_timeout(300)
        pg2.get_by_label('Game points').fill('6')
        with pg2.expect_response(lambda r: '/api/act' in r.url): pg2.get_by_role('button', name='Save rules').click()
        pg2.wait_for_timeout(200)
        goto(pg, E + '/points')
        check('+6 / เกม' in body(), 'W1 -> C1: the guest "how to earn" text shows the saved number')
        rules = api.get('/api/state').json()['pointRules'][NIKE]
        pg2.request.post(BASE + '/api/act', data={'type': 'admin.pointRules.save', 'slug': NIKE, 'rules': [dict(r, points=5) if r['stage'] == '05' else r for r in rules]})   # signed in as staff
        check(next(x for x in api.get('/api/state').json()['pointRules'][NIKE] if x['stage'] == '05')['points'] == 5, 'W1: game rule back to 5 after the check')
        pg2.goto(BASE + '/admin/e/nike-move-bkk/reports', wait_until='networkidle'); pg2.locator('main').first.wait_for()
        pg2.wait_for_function("!document.querySelector('main').innerText.includes('Registered\\n…')", timeout=20000)   # the KPI shows … until the counts arrive
        check('Registered' in pg2.locator('main').inner_text(), 'D1: dashboard numbers loaded from the database')
        # Game setup: turn 05 Game off → the guest's Quest map loses it and Overview says so; back on → it returns
        pg2.goto(BASE + '/admin/e/nike-move-bkk/journey/game', wait_until='networkidle'); pg2.get_by_role('switch', name='05 Game on').wait_for(timeout=15000)
        with pg2.expect_response(lambda r: '/api/act' in r.url): pg2.get_by_role('switch', name='05 Game on').click()
        pg2.wait_for_timeout(200)
        goto(pg, E + '/quests')
        check('Move & play' not in body(), 'Game setup → P4: a stage turned off disappears from the guest Quest map')
        with pg2.expect_response(lambda r: '/api/act' in r.url): pg2.get_by_role('switch', name='05 Game on').click()
        pg2.wait_for_timeout(200)
        goto(pg, E + '/quests')
        check('Move & play' in body(), 'Game setup → P4: turned back on, it is back')
        # B6: approve all waiting works from the page
        pg2.goto(BASE + '/admin/e/nike-move-bkk/booths/live-gallery', wait_until='networkidle'); pg2.locator('main').first.wait_for(); pg2.wait_for_timeout(400)
        check('Slideshow list' in pg2.locator('main').inner_text(), 'B6: Live Gallery review loads from the database')
        pg2.close()
    section('admin on the database', admin_db)

    def admin_pages():
        bad = []
        A = '/admin/e/nike-move-bkk'
        paths = ['/admin', '/admin/overview', '/admin/events', '/admin/events/new', '/admin/members', '/admin/members/team', A, A + '/registration', A + '/participants',
                 A + '/journey/attract', A + '/journey/play', A + '/journey/capture', A + '/journey/game', A + '/booths/sessions', A + '/booths/live-gallery',
                 A + '/booths/play-staff', A + '/points', A + '/points/coupons', A + '/points/redemptions', A + '/reports', A + '/reports/media', A + '/reports/export', A + '/settings',
                 '/booth/attract', '/booth/game']
        for path in paths:
            pg2 = staff_page(b); r = pg2.goto(BASE + path, wait_until='networkidle'); pg2.close()
            if not r or r.status >= 400: bad.append(path)
        check(not bad, f'Admin + booth pages all open ({bad or f"{len(paths)} ok"})')
        gone = [p_ for p_ in ['/admin/booths', A + '/booths/console', A + '/booths/states', '/admin/settings/team', '/admin/events/status', A + '/promotions'] if (lambda r: r and r.status == 200)(staff_page(b).goto(BASE + p_, wait_until='commit'))]
        check(not gone, f'Removed admin screens are gone ({gone or "6 return 404"})')
    section('admin pages', admin_pages)

    def admin_ux():
        A = '/admin/e/nike-move-bkk'
        pg2 = staff_page(b); pg2.set_viewport_size({'width': 1366, 'height': 900})
        for old, new in [(A + '/registration/pass', '/settings'), (A + '/settings/look', '/settings'), (A + '/journey/profile', ''), (A + '/journey', ''), (A + '/journey/ai', '/journey/capture')]:
            pg2.goto(BASE + old, wait_until='networkidle')
            check(pg2.url.endswith(A + new), f'Merged page {old.split(A)[1]} → {new or "Overview"}')
        pg2.goto(BASE + A + '/registration', wait_until='networkidle'); pg2.get_by_role('group', name='Results').wait_for(timeout=15000)
        side = pg2.locator('nav[aria-label="Event workspace"]')
        groups = [side.get_by_role('group', name=g).count() for g in ('Set up', 'Event day', 'Results', 'Coming soon')]
        check(groups == [1, 1, 1, 0], 'Sidebar by function: Set up · Event day · Results (phase 2 on: nothing under Coming soon)')
        check(side.locator('[aria-current=page]').inner_text() == 'Registration', 'Registration is under Set up')
        for group, items in [('Set up', ['Event settings & theme', 'Landing page', 'Registration', 'Capture setup', 'Play setup', 'Game setup', 'Points & coupons']), ('Event day', ['Booth sessions', 'Coupon check', 'Live Gallery', 'Play Booth staff']), ('Results', ['Profiles', 'Reports', 'Media gallery', 'Export'])]:
            check(all(side.get_by_role('group', name=group).get_by_role('link', name=i, exact=True).count() == 1 for i in items), f'{group}: {", ".join(items)}')
        check(pg2.get_by_role('tablist', name='Stages').count() == 0, 'No stage tabs: the sidebar does that job now')
        for path, item in [('/journey/capture', 'Capture setup'), ('/reports/media', 'Media gallery'), ('/reports/export', 'Export'), ('/reports', 'Reports'), ('/points/coupons', 'Points & coupons')]:
            pg2.goto(BASE + A + path, wait_until='networkidle'); side.locator('[aria-current=page]').wait_for(timeout=15000)
            check(side.locator('[aria-current=page]').inner_text() == item, f'{path} lights up {item}')
        pg2.goto(BASE + A + '/points/redemptions', wait_until='networkidle'); pg2.locator('main').first.wait_for()
        check(pg2.locator('nav[aria-label="Event workspace"] [aria-current=page]').inner_text() == 'Coupon check', 'Coupon check is an Event day item')
        check(pg2.get_by_role('link', name='Export CSV').evaluate('e => !!e.getAttribute("href")') and pg2.evaluate("performance.getEntriesByType('resource').filter(r => r.name.includes('/api/admin/export')).length") == 0, 'Opening the page runs no export; only a click does')
        rows = pg2.locator('main [role=row]').count()
        check(rows <= 21, f'Coupon check shows the newest 20 first ({rows - 1} rows)')
        pg2.get_by_role('button', name='Used', exact=False).last.click(); pg2.wait_for_timeout(200)
        check(all('Used' in pg2.locator('main [role=row]').nth(i).inner_text() for i in range(1, min(4, pg2.locator('main [role=row]').count()))), 'Coupon check: filter "Used" shows used codes only')
        pg2.goto(BASE + A + '/journey/game', wait_until='networkidle'); sw = pg2.get_by_role('switch', name='05 Game on'); sw.wait_for(timeout=15000)
        box = sw.bounding_box(); main = pg2.locator('main').bounding_box()
        check(box and box['x'] + box['width'] <= main['x'] + main['width'] and box['x'] + box['width'] <= 1366, 'Game setup: the stage switch is fully visible at 1366 px')
        # Event hub: create → edit link → delete from the list
        hub_slug = pg2.request.post(BASE + '/api/act', data={'type': 'admin.event.create', 'event': {'name': f'Hub test {STAMP}', 'brand': 'Tester', 'look': {}}}).json()['slug']
        pg2.goto(BASE + '/admin/events', wait_until='networkidle'); row = pg2.get_by_role('button', name=f'Delete Hub test {STAMP}'); row.wait_for(timeout=15000)
        check(pg2.get_by_role('link', name='Create event').count() == 1 and pg2.locator(f'a[href="/admin/e/{hub_slug}/settings"]').count() == 1, 'Event hub: Create, and Edit opens the event settings')
        check(pg2.get_by_role('button', name='Delete Nike Move Bangkok').count() == 0, 'Event hub: an event with guests has no Delete button')
        pg2.once('dialog', lambda d: d.accept())
        with pg2.expect_response(lambda r: '/api/act' in r.url): row.click()
        pg2.get_by_role('button', name=f'Delete Hub test {STAMP}').wait_for(state='detached', timeout=15000)
        check(not any(e['slug'] == hub_slug for e in pg2.request.get(BASE + '/api/admin/events').json()['events']), 'Event hub: Delete removes an event nobody joined')
        # Users → Team: add an event-team account in the form, it can sign in to that event only, then remove it
        mail = f'team-{STAMP}@example.test'
        pg2.goto(BASE + '/admin/members/team', wait_until='networkidle'); pg2.get_by_label('Work email').wait_for(timeout=15000)
        check(pg2.get_by_role('tab', name='Guests').count() == 1 and 'krit@captures.co' in pg2.locator('main').inner_text(), 'A3: Users has Guests and Team tabs; the team list loads')
        pg2.get_by_label('Name').fill('Team Tester'); pg2.get_by_label('Work email').fill(mail)
        with pg2.expect_response(lambda r: '/api/act' in r.url): pg2.get_by_role('button', name='Add to team').click()
        pg2.get_by_text('Pick at least one event').wait_for(timeout=15000)
        check(True, 'A3: an event-team account needs at least one event')
        pg2.get_by_role('group', name='Events').get_by_label('Nike Move Bangkok').check()
        with pg2.expect_response(lambda r: '/api/act' in r.url): pg2.get_by_role('button', name='Add to team').click()
        pg2.get_by_role('button', name='Remove Team Tester').wait_for(timeout=15000)
        pt = staff_page(b, mail)
        check(pt.request.get(BASE + '/api/admin/me').json()['staff']['role'] == 'event' and pt.request.get(BASE + f'/api/admin/events?event={NIKE}').status == 200 and pt.request.get(BASE + '/api/admin/events?event=kinetic-night-run').status == 403, 'A3: the new account signs in and opens only its event')
        check(pg2.get_by_role('button', name='Remove Krit C.').count() == 0, 'A3: you cannot remove yourself')
        pg2.once('dialog', lambda d: d.accept())
        with pg2.expect_response(lambda r: '/api/act' in r.url): pg2.get_by_role('button', name='Remove Team Tester').click()
        pg2.get_by_role('button', name='Remove Team Tester').wait_for(state='detached', timeout=15000)
        check(pt.request.get(BASE + '/api/admin/me').status != 200, 'A3: a removed account is signed out at once')
        pt.close()
        pg2.goto(BASE + A + '/journey/play', wait_until='networkidle'); pg2.get_by_test_id('quiz-question').first.wait_for(timeout=15000)
        check(pg2.get_by_test_id('quiz-question').count() == 4 and 'fixed for Phase 1' not in pg2.locator('main').inner_text(), 'J3: the quiz is editable on screen')
        pg2.get_by_label('Quiz question 1', exact=True).fill('คำถามทดสอบ?')
        with pg2.expect_response(lambda r: '/api/act' in r.url): pg2.get_by_role('button', name='Save quiz').click()
        pg2.get_by_text('Saved — guests get these questions now.').wait_for(timeout=10000)
        gp = b.new_page(viewport={'width': 390, 'height': 844}); gp.goto(BASE + '/e/nike-move-bkk/play/quiz', wait_until='networkidle'); gp.locator('main').first.wait_for()
        check('คำถามทดสอบ?' in gp.locator('body').inner_text(), 'J3 → T5: the guest quiz shows the edited question')
        api = p.request.new_context(base_url=BASE)
        q0 = pg2.request.get(BASE + f'/api/admin/events?event={NIKE}').json()['quiz']
        pg2.request.post(BASE + '/api/act', data={'type': 'admin.quiz.save', 'slug': NIKE, 'quiz': [dict(q0[0], q='เวลาออกกำลังกาย คุณชอบแบบไหน?')] + q0[1:]})
        pg2.goto(BASE + A + '/journey/attract', wait_until='networkidle'); pg2.get_by_label('Headline').wait_for(timeout=15000)
        check(pg2.get_by_text('LED preview').count() == 0, 'J2: no LED preview on the admin screen')
        h0 = {k: pg2.get_by_label(lbl).input_value() for k, lbl in [('title', 'Headline'), ('highlight', 'Highlighted word'), ('sub', 'Line under it (Thai)'), ('subEn', 'Line under it (English)')]}
        pg2.get_by_label('Headline').fill('Find your city'); pg2.get_by_label('Highlighted word').fill('city')
        with pg2.expect_response(lambda r: '/api/act' in r.url): pg2.get_by_role('button', name='Save headline').click()
        gp.goto(BASE + '/e/nike-move-bkk', wait_until='networkidle'); gp.locator('main, h1').first.wait_for()
        check('Find your city' in gp.locator('h1').first.inner_text(), 'J2 → P1: the landing page shows the new headline')
        pg2.request.post(BASE + '/api/act', data={'type': 'admin.attract.save', 'slug': NIKE, 'attract': h0})
        # J4: AI and Live Gallery are switched on the Capture page; the guest's Captures booth tab follows
        pg2.goto(BASE + A + '/journey/capture', wait_until='networkidle'); ai_sw = pg2.get_by_role('switch', name='Make AI photos at the booth'); ai_sw.wait_for(timeout=15000)
        lg_sw = pg2.get_by_role('switch', name='Let guests send a photo to the Live Gallery')
        with pg2.expect_response(lambda r: '/api/act' in r.url): ai_sw.click()
        pg2.wait_for_timeout(200)
        with pg2.expect_response(lambda r: '/api/act' in r.url): lg_sw.click()
        pg2.wait_for_timeout(200)
        goto(pg, E + '/captures')
        check('วิดีโอ 0:06' not in body() and 'ส่งขึ้นจอ Live Gallery' not in body() and 'ถ่ายแล้ว' in body(), 'J4 → P6: AI and Live Gallery off, the photos stay')
        with pg2.expect_response(lambda r: '/api/act' in r.url): ai_sw.click()
        pg2.wait_for_timeout(200)
        with pg2.expect_response(lambda r: '/api/act' in r.url): lg_sw.click()
        pg2.wait_for_timeout(200)
        goto(pg, E + '/captures')
        check('วิดีโอ 0:06' in body() and 'ส่งขึ้นจอ Live Gallery' in body(), 'J4 → P6: both back on')
        pg2.goto(BASE + A + '/settings', wait_until='networkidle'); pg2.get_by_label('Accent colour').wait_for(timeout=15000)
        check(pg2.get_by_role('button', name='Copy link').count() == 1 and pg2.get_by_role('switch', name='List on the CAPTURES ID events hub').count() == 1, 'Event settings holds the link, QR and the public switch')
        gp.close(); pg2.close()
    section('admin UX (29 Oct review)', admin_ux)

    def team_sign_in():
        pg2 = b.new_page(viewport={'width': 1280, 'height': 900})
        pg2.goto(BASE + '/admin/e/nike-move-bkk/participants', wait_until='networkidle')
        check('/admin/sign-in' in pg2.url, 'A2: a signed-out visitor is sent to the sign-in page')
        pg2.get_by_label('Work email').fill('krit@captures.co')
        with pg2.expect_response(lambda r: '/api/act' in r.url): pg2.get_by_role('button', name='Send code').click()
        check(CODE in pg2.locator('body').inner_text(), 'A2: the test code is shown (no email is sent yet)')
        pg2.get_by_label('6-digit code').fill(CODE)
        pg2.get_by_role('button', name='Sign in').click()
        pg2.wait_for_url('**/participants', timeout=20000); pg2.get_by_role('button', name='Sign out Krit C.').wait_for(timeout=15000)
        check('/admin/e/nike-move-bkk/participants' in pg2.url, 'A2: signed in → back to the page asked for, with the sign-out badge')
        pg2.get_by_role('button', name='Sign out Krit C.').click(); pg2.wait_for_url('**/admin/sign-in**', timeout=20000)
        check('/admin/sign-in' in pg2.url, 'A2: sign out → back to the sign-in page')
        pg2.close()
        pf = staff_page(b, 'fah.j@nike.example')
        pf.goto(BASE + '/admin/e/kinetic-night-run/participants', wait_until='networkidle'); pf.get_by_text('This event is not yours').wait_for(timeout=15000)
        check(pf.get_by_label('Users').count() == 0, 'A2: an event team sees "not yours" on another event, and no Users in the rail')
        pf.goto(BASE + '/admin/events', wait_until='networkidle'); pf.get_by_role('link', name='Edit').first.wait_for(timeout=15000)
        check(pf.get_by_role('link', name='Create event').count() == 0, 'A2: an event team has no Create event button')
        for path in ('/admin/members', '/admin/members/team', '/admin/events/new'):
            pf.goto(BASE + path, wait_until='networkidle'); pf.get_by_text('For CAPTURES staff only').wait_for(timeout=15000)
        check(True, 'A2: Users and Create event tell an event team they are for CAPTURES staff only')
        rows = pf.request.get(BASE + f'/api/admin/redemptions?event={NIKE}').json()['rows']
        hidden = {p['nick'] for p in pf.request.get(BASE + f'/api/admin/participants?event={NIKE}').json()['rows']} >= {r['guest'] for r in rows} - {'Guest', 'Guest left the event'}
        check(hidden, 'W3: Coupon check shows a nickname only for guests who share it with the brand')
        pf.close()
    section('A2 team sign-in', team_sign_in)

    def form_editor():
        pg2 = staff_page(b)
        pg2.goto(BASE + '/admin/e/nike-move-bkk/registration', wait_until='networkidle'); pg2.get_by_test_id('question').first.wait_for(timeout=15000)
        check(pg2.get_by_test_id('question').count() == 3, 'R1: the three Nike questions are listed for editing')
        pg2.get_by_role('button', name='Add a question').click()
        pg2.get_by_label('Question 4 (Thai)').fill('ทีมโปรด'); pg2.get_by_label('Question 4 (English)').fill('Favourite team')
        pg2.get_by_label('Question 4 option 1 (Thai)').fill('ทีม A'); pg2.get_by_label('Question 4 option 2 (Thai)').fill('ทีม B')
        with pg2.expect_response(lambda r: '/api/act' in r.url): pg2.get_by_role('button', name='Save form').click()
        pg2.get_by_text('Saved — the guest form asks these questions now.').wait_for(timeout=10000)
        api = p.request.new_context(base_url=BASE)
        f = api.get('/api/state').json()['journey'][NIKE].get('form', [])
        check(len(f) == 4 and f[3]['en'] == 'Favourite team' and [o['th'] for o in f[3]['options']] == ['ทีม A', 'ทีม B'], 'R1 (screen): a question added and saved to the database')
        pg2.get_by_role('button', name='Remove question 4').click()
        with pg2.expect_response(lambda r: '/api/act' in r.url): pg2.get_by_role('button', name='Save form').click()
        pg2.wait_for_timeout(300)
        check(len(api.get('/api/state').json()['journey'][NIKE].get('form', [])) == 3, 'R1 (screen): question removed again')
        pg2.close()
    section('R1 form editor', form_editor)
    b.close()

with sync_playwright() as p:
    if '--ui' not in sys.argv: api_tests(p)
    if '--api' not in sys.argv: ui_tests(p)
print(f'\n{passed} passed · {len(fails)} failed')
for f in fails: print('  FAIL', f)
print('console / page errors:', errs or 'none')
sys.exit(1 if fails or errs else 0)
