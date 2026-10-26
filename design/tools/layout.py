"""Rebuild canvas.json as two parts: A · Frontend (customer — phone + booth) and B · Backend (admin — organizer & staff).
Each part shows its main path first; extras (explore, help, edge states, concepts, design system) come last."""
import json, os, re
from lib import ROOT

P = os.path.join(ROOT, 'canvas.json')
d = json.load(open(P, encoding='utf-8'))

TITLES = {
    'H1-EventsHub': 'H1 CAPTURES ID — events hub', 'H2-SignIn': 'H2 CAPTURES ID — sign in / create (phone + SMS code)',
    'H3-MyCapturesID': 'H3 CAPTURES ID — my common profile, events, consents',
    'C1-Points': 'C1 Points & coupons (this event)', 'C2-Redeem': 'C2 Redeem a coupon', 'C3-CouponCode': 'C3 My coupon code',
    'H4-EventPage': 'H4 Event page before joining', 'H5-QuickJoin': 'H5 Quick join (signed in)', 'H6-EditProfile': 'H6 Edit profile / change phone',
    'H7-ManageEvent': 'H7 Manage / leave an event', 'H8-DeleteID': 'H8 Delete CAPTURES ID', 'H9-PastEvent': 'H9 Past event', 'H10-ClaimPhotos': 'H10 Claim booth photos (phone typed at the booth)', 'H11-States': 'H11 Edge states — CAPTURES ID, points, coupons, booth claim',
    'P1-Landing': 'P1 01 Attract — campaign landing', 'P2-Register': 'P2 02 Register — join with CAPTURES ID (steps 2–3) + event questions (4–6)',
    'P3-Pass': 'P3 Nike Move Pass', 'P4-Quests': 'P4 Quest — your move journey (8 stages)',
    'P5-Privacy': 'P5 Privacy & consent (PDPA)', 'P6-Moments': 'P6 04 Capture + 06 Live Gallery — Captures booth tab', 'P7-Rewards': 'P7 Profile — CAPTURES ID details + event details + points + quest results',
    'P8-Help': 'P8 Help & recover Move Pass', 'P9-States': 'P9 Participant edge states',
    'P10-Profile': 'P10 Old 08 CRM flow (on hold — merged into P7)', 'P11-NextMove': 'P11 Re-engage — LINE message (on hold)',
    'K1-Attract': 'K1 Booth · 01 Attract (LED)', 'K2-Capture': 'K2 Booth · 04 Capture', 'K3-AIWorld': 'K3 Booth · 05 AI (optional, same custom page)', 'K4-Game': 'K4 Booth · 07 Game',
    'T1a-Photo-Detail': 'T1a 04 Capture — choose your shot', 'T1b-Photo-AtBooth': 'T1b 04 Capture — live', 'T1c-Photo-Done': 'T1c 04 Capture — pick your move',
    'T2a-AI-Detail': 'T2a 05 AI — upload a photo (custom page)', 'T2b-AI-Processing': 'T2b 05 AI — processing', 'T2c-AI-Confirm': 'T2c 05 AI — result + download',
    'T3a-QR-Detail': 'T3a Explore — Pegasus Wall', 'T3b-QR-Scan': 'T3b Explore — scanner', 'T3c-QR-Done': 'T3c Explore — checked in',
    'T4a-Stamp-Card': 'T4a Explore — move zones', 'T4b-Stamp-Scan': 'T4b Explore — scan a zone', 'T4c-Stamp-Added': 'T4c Explore — zone 1 of 5',
    'T4d-Stamp-Already': 'T4d Explore — already stamped', 'T4e-Stamp-Complete': 'T4e Explore — all zones',
    'T5a-Quiz-Intro': 'T5a 03 Play — pick a booth game', 'T5b-Quiz-Question': 'T5b 03 Play — quiz', 'T5c-Quiz-Result': 'T5c 03 Play — scan staff QR, save result',
    'T6a-Game-Intro': 'T6a 07 Game — choose a game', 'T6b-Game-Play': 'T6b 07 Game — tap challenge', 'T6c-Game-Score': 'T6c 07 Game — my results + leaderboard',
    'T6d-Game-Reaction': 'T6d 07 Game — reaction', 'T6e-Game-Memory': 'T6e 07 Game — memory', 'T6f-Game-Spin': 'T6f 07 Game — spin wheel (fun only)',
    
}
SIZE = {'P5-Privacy': (390, 880), 'T5a-Quiz-Intro': (390, 900), 'P9-States': (1880, 900), 'H11-States': (1880, 1760), 'P7-Rewards': (390, 1500), 'H1-EventsHub': (390, 1420), 'C1-Points': (390, 1460), 'C3-CouponCode': (390, 900), 'H4-EventPage': (390, 900), 'H6-EditProfile': (390, 920), 'H7-ManageEvent': (390, 1100), 'H9-PastEvent': (390, 1000), 'T6c-Game-Score': (390, 1240), 'H2-SignIn': (390, 900), 'H3-MyCapturesID': (390, 1360), 'P6-Moments': (390, 1500),
        'K1-Attract': (720, 1280), 'K2-Capture': (720, 1280), 'K3-AIWorld': (720, 1280), 'K4-Game': (720, 1280)}

# Customer menu = the journey, in the order a guest walks it. Each stage lists its screens (phone first, booth screen last).
# This one list drives the canvas rows, the viewer's customer menu (menu.json) and the docs.
CUSTOMER_MENU = [
    ('CAPTURES ID', 'บัญชีเดียวทุกงาน: หน้ารวมงาน · เข้าสู่ระบบด้วยเบอร์ + รหัส SMS · โปรไฟล์กลาง', ['H1-EventsHub', 'H2-SignIn', 'H3-MyCapturesID']),
    ('CAPTURES ID · more', 'หน้างานก่อนเข้าร่วม · เข้าร่วมงานที่สอง · แก้โปรไฟล์ / เปลี่ยนเบอร์ · จัดการ / ออกจากงาน · ลบบัญชี · งานที่จบแล้ว · รับรูปจากเบอร์ที่ใส่ที่ตู้', ['H4-EventPage', 'H5-QuickJoin', 'H6-EditProfile', 'H7-ManageEvent', 'H8-DeleteID', 'H9-PastEvent', 'H10-ClaimPhotos']),
    ('01 Attract', 'เห็นแคมเปญ แล้วกดเข้ามา', ['P1-Landing', 'K1-Attract']),
    ('02 Register', 'เข้าร่วมงาน 6 ขั้น: เข้าสู่ระบบ CAPTURES ID (ข้อมูลกลาง) → คำถามของงาน → ยินยอมแชร์ให้แบรนด์', ['P2-Register', 'P3-Pass']),
    ('Quest hub', 'หน้า Quest · 8 สเตจในหน้าเดียว', ['P4-Quests']),
    ('03 Play', 'เลือกเกมออฟไลน์จากรายการ → เล่นที่บูธ → (Quiz) → สแกน QR ทีมงาน ดูผล', ['T5a-Quiz-Intro', 'T5b-Quiz-Question', 'T5c-Quiz-Result']),
    ('04 Capture + 06 Live Gallery', 'แท็บ Captures booth: แต้มของงาน · ยื่น QR ให้กล้องตู้ · รูป · เลือกรูป + ยินยอม ขึ้น Live Gallery', ['P6-Moments']),
    ('05 AI', 'Custom page: อัปโหลดรูป → AI → ดาวน์โหลดรูป + วิดีโอ', ['T2a-AI-Detail', 'T2b-AI-Processing', 'T2c-AI-Confirm']),
    ('07 Game', 'เกมออนไลน์ 4 ประเภท → เล่น → ดูผลแต่ละเกม', ['T6a-Game-Intro', 'T6b-Game-Play', 'T6d-Game-Reaction', 'T6e-Game-Memory', 'T6f-Game-Spin', 'T6c-Game-Score', 'K4-Game']),
    ('08 CRM · Profile', 'ข้อมูลจากการลงทะเบียน (แก้ไม่ได้) + แต้ม + ผลจากแต่ละ Quest', ['P7-Rewards']),
    ('Points & coupons', 'แต้มของงานนี้ (ได้จากตู้ CAPTURES + ทุกสเตจ) → แลกคูปอง → ได้โค้ด', ['C1-Points', 'C2-Redeem', 'C3-CouponCode']),
]
CUSTOMER_MORE = [
    ('Privacy & help', 'PDPA · กู้คืน Move Pass', ['P5-Privacy', 'P8-Help']),
    ('Edge states', 'ลงทะเบียนซ้ำ · ลิงก์หมดอายุ · ออฟไลน์ · ยังไม่เปิด · รหัส SMS ผิด · แต้มไม่พอ · คูปองหมด · โค้ดใช้แล้ว · ลิงก์รับรูปหมดอายุ', ['P9-States', 'H11-States']),
    ('Journey map & tokens', 'สำหรับทีม', ['J0-CustomerJourney', 'DS-ParticipantThemes']),
]
# English twins (english.py, 26 Oct 2026): one row with the English version of every guest screen, same order as the menus.
_BASE = [st for _t, _s, stems in CUSTOMER_MENU + CUSTOMER_MORE[:2] for st in stems]
EN_STEMS = [st + '-EN' for st in _BASE if os.path.exists(os.path.join(ROOT, st + '-EN.dc.html'))]
for _st in EN_STEMS:
    TITLES[_st] = TITLES[_st[:-3]] + ' · EN'
    from english import EN_H
    _w, _h = SIZE.get(_st[:-3], (390, 844))
    SIZE[_st] = (_w, EN_H.get(_st[:-3], _h))
if EN_STEMS:
    CUSTOMER_MORE.insert(2, ('English (EN)', 'ทุกหน้าของแขกเป็นภาษาอังกฤษ · ปุ่ม ไทย | EN สลับไปมา', EN_STEMS))
# Nothing on hold any more: unused screens were moved to archive/2026-10-22-cleanup (22 Oct 2026).
CUSTOMER_HOLD = []
ROWS = ([[(str(n), stems, 'Main path · %s — %s' % (t, sub))] for n, (t, sub, stems) in enumerate(CUSTOMER_MENU)]
        + [[('m%d' % n, stems, 'More · %s' % t)] for n, (t, sub, stems) in enumerate(CUSTOMER_MORE[:3 if EN_STEMS else 2])]
        + [[('h%d' % n, stems, 'On hold · %s — %s' % (t, sub))] for n, (t, sub, stems) in enumerate(CUSTOMER_HOLD)])

# Backend areas, in the order an organizer works: set up → run → results → settings.
AREAS = [
    ('Overview — product map & connected flow', ['Main', 'IA-ConnectedFlow']),
    ('CAPTURES ID platform — team sign-in, members across all events (CAPTURES staff only)', ['A2-TeamSignIn', 'A1-Members']),
    ('Events — create and run an event, its own look and direct link', ['E1-EventsOverview', 'E2-CreateEventWizard', 'E3-EventOverview', 'E4-EventSettings', 'E6-EventLook', 'E5-EventStatusStates']),
    ('Registration & participants — form, Move Pass & SMS, participants, 360', ['R1-FormBuilder', 'R2-RegistrationSettings', 'R3-Participants', 'R4-Participant360']),
    ('Journey — the 8 stages and their setups', ['J1-Journey', 'J2-AttractSetup', 'J3-PlaySetup', 'J4-CaptureSetup', 'J5-AISetup', 'J6-GameSetup', 'J7-ProfileSetup']),
    ('Booths — registry, booths by stage, Captures console, sessions, Live Gallery, Play Booth staff', ['B1-BoothRegistry', 'B2-BoothAssignment', 'B3-OperatorConsole', 'B4-OperatorStates', 'B5-CaptureSessions', 'B6-LiveGallery', 'B7-PlayBoothStaff']),
    # Promotions (M1, M2) hidden 27 Oct 2026 until Krit decides — boards in archive/2026-10-27-promotions
    ('Points & coupons — per event: earn rules (CAPTURES booth via API), coupons, redemptions + code check', ['W1-PointRules', 'W2-Coupons', 'W3-Redemptions']),
    ('Results — dashboard, media, export', ['D1-EventDashboard', 'D2-MediaGallery', 'D3-ExportCenter']),
    ('Settings — team, consent, integrations', ['S1-TeamRoles', 'S2-ConsentPrivacy', 'S3-Integrations']),
]

J0_H = 2420
STEP, GROUP_GAP, ROW_GAP, MODE_GAP, HEAD = 470, 240, 400, 120, 240

# ---- two pages, rebuilt from scratch every run
FRONT, BACK = 'participant', 'admin'          # keep the old id for the frontend so existing links still work
d['pages'] = [{'id': FRONT, 'name': 'A · Frontend — customer'}, {'id': BACK, 'name': 'B · Backend — admin'}]
d['launch'] = {'view': 'canvas', 'page': FRONT}
d['notes'] = {}
admin_boards = {k: v for k, v in d['boards'].items() if (not k.startswith(('P', 'T', 'K', 'H', 'C', 'J0', 'DS-ParticipantThemes', 'Cover')) or k.startswith('P') and not k[1].isdigit())
                and os.path.exists(os.path.join(ROOT, k))}   # boards moved to archive/ drop out
for k in list(d['boards']):
    if k not in admin_boards:
        del d['boards'][k]

# ---- A · Frontend
front_order = []
d['boards']['J0-CustomerJourney.dc.html'] = {'x': 0, 'y': 0, 'w': 2740, 'h': J0_H, 'title': 'J0 Customer journey map — start here', 'page': FRONT}
d['notes']['t-front-0'] = {'x': 0, 'y': -240, 'text': 'A · Frontend — what the customer sees · Nike Unlock your move, 8 stages, one Move Pass', 'kind': 'title1', 'maxW': 2740, 'page': FRONT}
front_order.append('J0-CustomerJourney.dc.html')
# Cover poster (cover.py, 26 Oct 2026) sits to the right of the journey map
d['boards']['Cover.dc.html'] = {'x': 2740 + GROUP_GAP, 'y': 0, 'w': 1600, 'h': 900, 'title': 'Cover — CAPTURES ID, the ERM platform', 'page': FRONT}
front_order.append('Cover.dc.html')
y = J0_H + ROW_GAP + HEAD
for row in ROWS:
    row_h = max(SIZE.get(s, (390, 844))[1] for _, stems, _ in row for s in stems)
    x = 0
    for gid, stems, heading in row:
        gx = xx = x
        for s in stems:
            w, h = SIZE.get(s, (390, 844))
            f = s + '.dc.html'
            d['boards'][f] = {'x': xx, 'y': y, 'w': w, 'h': h, 'title': TITLES[s], 'page': FRONT, 'is_interactive': True}
            front_order.append(f)
            xx += w + (STEP - 390)
        gw = sum(SIZE.get(s, (390, 844))[0] for s in stems) + (len(stems) - 1) * (STEP - 390)
        d['notes']['t-front-' + gid] = {'x': gx, 'y': y - HEAD, 'text': heading, 'kind': 'title1', 'maxW': max(gw, 1330), 'page': FRONT}
        x = gx + gw + GROUP_GAP
    y = y + row_h + ROW_GAP + HEAD
d['boards']['DS-ParticipantThemes.dc.html'] = {'x': 0, 'y': y, 'w': 1440, 'h': 1380, 'title': 'Participant tokens — CAPTURES soft UI', 'page': FRONT}
d['notes']['t-front-ds'] = {'x': 0, 'y': y - HEAD, 'text': 'More · Design tokens — soft UI + Nike theme (frontend)', 'kind': 'title1', 'maxW': 1440, 'page': FRONT}
front_order.append('DS-ParticipantThemes.dc.html')
front_h = y + 1380

# ---- B · Backend
back_order = []
GAP_X = 80
y = 0
for n, (heading, stems) in enumerate(AREAS):
    x = 0
    row_h = 0
    for st in stems:
        f = st + '.dc.html'
        b = admin_boards[f]
        b.update({'x': x, 'y': y, 'page': BACK})
        # the board file's own $preview size wins, so a height change in the generator (or admin_heights.json) reaches the canvas
        _pv = re.search(r'"\$preview": \{"width": (\d+), "height": (\d+)\}', open(os.path.join(ROOT, f), encoding='utf-8').read())
        if _pv:
            b['w'], b['h'] = int(_pv.group(1)), int(_pv.group(2))
        d['boards'][f] = b
        back_order.append(f)
        x += b['w'] + GAP_X
        row_h = max(row_h, b['h'])
    d['notes']['t-back-%d' % n] = {'x': 0, 'y': y - HEAD, 'text': ('B · Backend — what the organizer and staff use · ' if n == 0 else '') + heading,
                                   'kind': 'title1', 'maxW': max(x - GAP_X, 2960), 'page': BACK}
    y += row_h + ROW_GAP + HEAD
missing = set(admin_boards) - set(back_order)
assert not missing, missing

d['order'] = front_order + back_order
assert set(d['order']) == set(d['boards']), (set(d['order']) ^ set(d['boards']))
assert len(d['order']) == len(set(d['order']))
json.dump(d, open(P, 'w', encoding='utf-8'), indent=2, ensure_ascii=False)
def _menu(groups):
    return [{'title': t, 'sub': sub, 'screens': [{'file': st + '.dc.html', 'title': d['boards'][st + '.dc.html']['title']} for st in stems]} for t, sub, stems in groups]
MENU = {
    'customer': {'start': 'P1-Landing.dc.html', 'main': _menu(CUSTOMER_MENU), 'more': _menu(CUSTOMER_MORE), 'hold': _menu(CUSTOMER_HOLD)},
    'admin': {'main': _menu([(h, '', st) for h, st in AREAS if not h.startswith(('More', 'On hold'))]),
              'more': _menu([(h.replace('More · ', ''), '', st) for h, st in AREAS if h.startswith('More')]),
              'hold': _menu([(h.replace('On hold · ', ''), '', st) for h, st in AREAS if h.startswith('On hold')])},
}
json.dump(MENU, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'menu.json'), 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
print('boards', len(d['boards']), 'frontend', len(front_order), 'backend', len(back_order))
