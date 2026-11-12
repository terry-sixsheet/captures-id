"""CAPTURES ID platform screens (24 Oct 2026, Krit): one profile, many events.
H1 events hub · H2 sign in / create CAPTURES ID (phone + SMS code) · H3 My CAPTURES ID (common profile + events joined + consents per brand).
H4 event page before joining · H5 quick join for a signed-in member · H6 edit common profile / change phone · H7 manage or leave an event ·
H8 delete CAPTURES ID · H9 a past event (25 Oct 2026).
These pages are the platform, so they use CAPTURES soft UI only; each event card carries that event's own look."""
from lib import (write_screen, ic, chip, card, note, hl, dot, to, EB, H1, MONO, captures_logo, nike_logo, back_header, media, cover_bg)
from core import FIELD, step, nav_btns, consent_row, lang_toggle, by_lang, LANG_JS

# Sample events (the Nike sample + the fictional Kinetic Apparel events from docs/product.md)
# key, name, brand, date, place, status, look (bg, fg, accent), mark html
NIKE_MARK = nike_logo(26).replace('color: var(--fg)', 'color: #FFFFFF')
def word_mark(text, color):
    return f'<span style="font-weight: 700; font-size: 15px; letter-spacing: 0.06em; color: {color}">{text}</span>'

def hub_tabbar(active, en=False):
    items = [('hub', 'งานทั้งหมด', 'map'), ('me', 'CAPTURES ID ของฉัน', 'users')]
    if en:   # screens with the TH | EN switch show both labels, one at a time
        items = [('hub', by_lang('งานทั้งหมด', 'Events'), 'map'), ('me', by_lang('CAPTURES ID ของฉัน', 'My CAPTURES ID'), 'users')]
    out = []
    for key, label, icon in items:
        act = key == active
        out.append(f'<a href="{to(key)}"{" aria-current=\"page\"" if act else ""} style="flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; align-items: center; '
                   f'justify-content: center; gap: 2px; text-decoration: none; color: {"var(--fg)" if act else "var(--muted)"}; font-size: 13px; font-weight: {"600" if act else "500"}; white-space: nowrap">'
                   f'{ic(icon, 22, 2)}{label}{dot("var(--lime)", 6) if act else "<span style=\"height: 6px\"></span>"}</a>')
    return ('<nav aria-label="เมนู CAPTURES ID" style="height: 72px; flex: none; border-top: 1px solid var(--line); display: flex; background: var(--surface)">'
            + ''.join(out) + '</nav>')

def platform_header(title, right=''):
    return ('<header style="padding: 52px 20px 0; display: flex; flex-direction: column; gap: 14px">'
            f'<div style="display: flex; justify-content: space-between; align-items: center; gap: 12px">{captures_logo(30)}{right}</div>'
            f'<h1 style="{H1}; font-size: 34px">{title}</h1></header>')

def event_tile(name, date, place, bg, fg, mark, status_html, href, cta, sub=''):
    """An event card: the event's cover picture (top band, 27 Oct 2026) + platform info underneath."""
    return (f'<a href="{href}" style="display: flex; flex-direction: column; border-radius: 24px; overflow: hidden; background: var(--surface); text-decoration: none; color: var(--fg)">'
            f'<span style="background: {bg}; color: #FFFFFF; padding: 16px; min-height: 168px; display: flex; flex-direction: column; justify-content: space-between; gap: 10px; box-sizing: border-box">'
            f'<span style="display: flex; justify-content: space-between; align-items: center; gap: 8px">{mark}{status_html}</span>'
            f'<span style="font-size: 24px; font-weight: 600; line-height: 1.15; text-shadow: 0 1px 12px rgba(0,0,0,0.35)">{name}</span></span>'
            f'<span style="padding: 12px 16px; display: flex; justify-content: space-between; align-items: center; gap: 12px">'
            f'<span style="display: flex; flex-direction: column; gap: 2px; min-width: 0"><span style="font-size: 14px; color: var(--fg-2)">{date} · {place}</span>'
            + (f'<span style="font-size: 13px; color: var(--muted)">{sub}</span>' if sub else '') +
            f'</span><span style="display: inline-flex; align-items: center; gap: 4px; font-size: 14px; font-weight: 500; white-space: nowrap; min-height: 44px">{cta}{ic("chev", 16, 2.2)}</span></span></a>')

def live_pill(text, bg, fg):
    return (f'<span style="display: inline-flex; align-items: center; gap: 6px; height: 26px; padding: 0 10px; border-radius: 999px; background: {bg}; color: {fg}; '
            f'font-size: 12px; font-weight: 600; white-space: nowrap">{text}</span>')

# ------------------------------------------------------------------ H1 events hub (TH | EN, 25 Oct 2026)
H1_TEXT = {
    'th': dict(hi='สวัสดี Best', lead='บัญชีเดียว เข้าได้ทุกงาน — ข้อมูลส่วนตัวกรอกครั้งเดียว แต่ละงานถามแค่คำถามของงานนั้น', mine='งานของฉัน', open='งานที่เปิดให้เข้าร่วม',
               live='กำลังจัด · วันนี้', done='จบแล้ว', reg='เปิดลงทะเบียน', nike_when='ส. 24 ต.ค. 2569', nike_where='สยามสแควร์', nike_cta='เปิด Move Pass',
               nike_sub='เข้าร่วมแล้ว · #NMV-03842 · 70 แต้ม', kin_when='ส. 17 ต.ค. 2569', kin_where='สวนเบญจกิติ', kin_cta='ดูรูปและผล', kin_sub='เข้าร่วมแล้ว · 5 รูป · 1 รูป AI',
               tr_when='ส. 14 พ.ย. 2569', tr_where='ไบเทค บางนา', tr_cta='ดูงาน', tr_sub='เข้าร่วมด้วย CAPTURES ID — ตอบแค่ 2 คำถาม',
               link_t='มีลิงก์หรือ QR ของงาน?', link_s='งานส่วนตัวไม่แสดงในหน้านี้ เข้าได้จากลิงก์ที่ได้รับเท่านั้น', scan='สแกน QR หรือวางลิงก์',
               privacy='แต่ละงานเห็นเฉพาะข้อมูลที่คุณแชร์ตอนเข้าร่วม และผลการเล่นในงานนั้น — ไม่เห็นงานอื่นของคุณ'),
    'en': dict(hi='Hi Best', lead='One account for every event — your details once, and each event asks only its own questions.', mine='My events', open='Open to join',
               live='On now · today', done='Ended', reg='Registration open', nike_when='Sat 24 Oct 2026', nike_where='Siam Square', nike_cta='Open Move Pass',
               nike_sub='Joined · #NMV-03842 · 70 points', kin_when='Sat 17 Oct 2026', kin_where='Benjakitti Park', kin_cta='Photos & results', kin_sub='Joined · 5 photos · 1 AI image',
               tr_when='Sat 14 Nov 2026', tr_where='BITEC Bang Na', tr_cta='See event', tr_sub='Join with CAPTURES ID — just 2 questions',
               link_t='Got an event link or QR?', link_s='Private events aren’t listed here — open them from the link you were sent.', scan='Scan a QR or paste a link',
               privacy='Each event sees only what you share when you join, and what you play there — never your other events.'),
}

def h1_main(t):
    return (f'<div style="display: flex; flex-direction: column; gap: 14px"><p style="margin: 0; font-size: 15px; color: var(--fg-2)">{t["lead"]}</p>'
            f'<span style="{EB}">{t["mine"]}</span>' +
            event_tile('Nike Move Bangkok', t['nike_when'], t['nike_where'], cover_bg('nike'), '#FFFFFF', NIKE_MARK, live_pill(dot('#CEFF00', 6) + t['live'], '#CEFF00', '#111111'),
                       to('pass'), t['nike_cta'], t['nike_sub']) +
            event_tile('Kinetic Night Run', t['kin_when'], t['kin_where'], cover_bg('kinetic'), '#FFFFFF', word_mark('KINETIC', '#FF8A4C'), live_pill(t['done'], '#FFFFFF', '#1F2A44'),
                       to('past'), t['kin_cta'], t['kin_sub']) +
            f'<span style="{EB}; padding-top: 4px">{t["open"]}</span>' +
            event_tile('Trailhead Expo 2026', t['tr_when'], t['tr_where'], cover_bg('trail'), '#F2EAD3', word_mark('TRAILHEAD', '#E8D9B5'), live_pill(t['reg'], '#E8D9B5', '#2E3B2A'),
                       to('event'), t['tr_cta'], t['tr_sub']) +
            card(f'<div style="display: flex; align-items: center; gap: 12px">{ic("link", 22, 2)}<span style="flex: 1; display: flex; flex-direction: column; gap: 2px">'
                 f'<b style="font-weight: 600">{t["link_t"]}</b><span style="font-size: 13px; color: var(--muted)">{t["link_s"]}</span></span></div>'
                 '<a href="#scan" style="height: 48px; border-radius: 999px; border: 1px solid var(--line); display: flex; align-items: center; justify-content: center; gap: 8px; '
                 f'color: var(--fg); text-decoration: none; font-weight: 500">{ic("scan", 18, 2)}{t["scan"]}</a>', pad='16px') +
            note('lock', t['privacy'], 'var(--muted)', 13) + '</div>')

H1_BODY = (
    '<header style="padding: 52px 20px 0; display: flex; flex-direction: column; gap: 14px">'
    f'<div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap">{captures_logo(26)}<span style="display: flex; align-items: center; gap: 6px">{lang_toggle()}'
    f'<a href="{to("me")}" aria-label="CAPTURES ID" style="width: 44px; height: 44px; border-radius: 999px; background: var(--surface); '
    f'display: inline-flex; align-items: center; justify-content: center; color: var(--fg); font-weight: 600; text-decoration: none">B</a></span></div>' +
    by_lang(f'<h1 style="{H1}; font-size: 34px">{H1_TEXT["th"]["hi"]}</h1>', f'<h1 style="{H1}; font-size: 34px">{H1_TEXT["en"]["hi"]}</h1>') + '</header>'
    '<main style="flex: 1; min-height: 0; padding: 14px 20px 16px; display: flex; flex-direction: column; gap: 14px; overflow: hidden">' +
    by_lang(h1_main(H1_TEXT['th']), h1_main(H1_TEXT['en'])) +
    '</main>' + hub_tabbar('hub', en=True)
)

# ------------------------------------------------------------------ H2 sign in / create CAPTURES ID
def otp_boxes(code):
    return ('<div style="display: flex; gap: 8px">' + ''.join(
        f'<span style="flex: 1; height: 56px; border-radius: 16px; background: var(--surface); border: {"2px solid var(--fg)" if i == len(code) else "1px solid var(--line)"}; '
        f'display: flex; align-items: center; justify-content: center; font-size: 24px; font-weight: 600; {MONO}; box-sizing: border-box">{code[i] if i < len(code) else ""}</span>'
        for i in range(6)) + '</div>')

def opt_field(label, value, placeholder=''):
    return (f'<label style="display: flex; flex-direction: column; gap: 6px"><span style="font-size: 15px; color: var(--fg-2)">{label}</span>'
            f'<input type="text" value="{value}" placeholder="{placeholder}" style="{FIELD}; border-radius: 16px"></label>')

def choice_row(opts, on):
    return ('<div style="display: flex; flex-wrap: wrap; gap: 8px">' + ''.join(
        f'<span style="height: 44px; padding: 0 16px; border-radius: 999px; display: inline-flex; align-items: center; font-size: 15px; box-sizing: border-box; '
        f'{"background: var(--cta-bg); color: var(--cta-fg)" if o == on else "background: var(--surface); border: 1px solid var(--line)"}">{o}</span>' for o in opts) + '</div>')

H2_BODY = (
    '<header style="padding: 52px 20px 0; display: flex; flex-direction: column; gap: 12px">'
    f'<div style="display: flex; justify-content: space-between; align-items: center">{captures_logo(30)}<span style="{EB}">ขั้น {{{{stepNo}}}} จาก 3</span></div></header>'
    '<main style="flex: 1; min-height: 0; padding: 20px 20px 24px; display: flex; flex-direction: column">' +
    step(1,
         f'<h1 style="{H1}; font-size: 34px">เข้าสู่ระบบ หรือ{hl("สร้าง CAPTURES ID")}</h1>'
         '<p style="margin: 0; font-size: 16px; color: var(--fg-2)">ใช้เบอร์มือถือเบอร์เดียว เข้าได้ทุกงานที่ใช้ CAPTURES ID</p>'
         '<label style="display: flex; flex-direction: column; gap: 6px"><span style="font-size: 15px; color: var(--fg-2)">เบอร์มือถือ</span>'
         f'<input type="tel" value="081-234-4821" style="{FIELD}; {MONO}; border-radius: 16px"></label>' +
         note('chat', 'เราจะส่งรหัส 6 หลักทาง SMS เพื่อยืนยันว่าเป็นเบอร์ของคุณ', 'var(--muted)', 14) +
         nav_btns('ส่งรหัส', back=False)) +
    step(2,
         f'<h1 style="{H1}; font-size: 34px">ใส่รหัสจาก SMS</h1>'
         '<p style="margin: 0; font-size: 16px; color: var(--fg-2)">ส่งไปที่ 081-•••-4821 · ส่งใหม่ได้ใน 0:42</p>' + otp_boxes('4821') +
         card('<span style="font-size: 14px; color: var(--muted)">ถ้าเบอร์นี้มี CAPTURES ID แล้ว</span>'
              f'<a href="{to("hub")}" style="min-height: 44px; display: flex; align-items: center; gap: 8px; color: var(--fg); font-weight: 500">{ic("check", 18, 2.4)}เข้าสู่ระบบ → หน้ารวมงาน</a>'
              '<span style="font-size: 14px; color: var(--muted)">ถ้ายังไม่มี → ไปขั้นที่ 3 สร้างโปรไฟล์</span>', gap=6, pad='14px 16px') +
         nav_btns('ยืนยันรหัส')) +
    step(3,
         f'<h1 style="{H1}; font-size: 34px">โปรไฟล์ CAPTURES ID</h1>'
         '<p style="margin: 0; font-size: 15px; color: var(--fg-2)">กรอกครั้งเดียว ทุกงานใช้ข้อมูลนี้ — แก้ได้ทีหลัง</p>' +
         opt_field('ชื่อเล่น · จำเป็น', 'Best') +
         opt_field('อีเมล · ไม่บังคับ', '', 'name@email.com') +
         '<div style="display: flex; flex-direction: column; gap: 6px"><span style="font-size: 15px; color: var(--fg-2)">ปีเกิด · ไม่บังคับ</span>'
         f'<span style="{FIELD}; border-radius: 16px; display: flex; align-items: center; justify-content: space-between">2541{ic("chev", 16, 2)}</span></div>'
         '<div style="display: flex; flex-direction: column; gap: 6px"><span style="font-size: 15px; color: var(--fg-2)">เพศ · ไม่บังคับ</span>'
         + choice_row(['หญิง', 'ชาย', 'ไม่ระบุ'], 'ไม่ระบุ') + '</div>' +
         consent_row('ฉันยอมรับนโยบายความเป็นส่วนตัวของ CAPTURES ID', 'ครั้งเดียวสำหรับบัญชี · v1.0 · แต่ละงานจะขอแยกอีกครั้งว่าจะแชร์อะไร', True) +
         '<div style="margin-top: auto; display: flex; gap: 10px">'
         '<button type="button" onClick="{{back}}" style="height: 56px; padding: 0 20px; background: transparent; color: var(--fg); border: 1px solid var(--line); border-radius: 999px; font-weight: 500; font-size: 15px; cursor: pointer">ย้อนกลับ</button>'
         f'<a href="{to("hub")}" style="flex: 1; height: 56px; background: var(--cta-bg); color: var(--cta-fg); border-radius: 999px; font-weight: 500; font-size: 17px; text-decoration: none; '
         'display: flex; align-items: center; justify-content: center">สร้าง CAPTURES ID</a></div>') +
    '</main>'
)
H2_JS = """    const s = this.state.step;
    const reg = {
      stepNo: s, s1: s === 1, s2: s === 2, s3: s === 3,
      next: () => this.setState({ step: Math.min(3, s + 1) }),
      back: () => this.setState({ step: Math.max(1, s - 1) })
    };
"""

# ------------------------------------------------------------------ H3 My CAPTURES ID
def row(k, v, last=False):
    return (f'<div style="display: flex; justify-content: space-between; gap: 12px; padding: 9px 0; {"" if last else "border-bottom: 1px solid var(--line);"} font-size: 15px">'
            f'<span style="color: var(--muted)">{k}</span><b style="font-weight: 600; text-align: right">{v}</b></div>')

def consent_line(text, on):
    return (f'<span style="display: flex; align-items: center; gap: 8px; font-size: 14px; color: {"var(--fg)" if on else "var(--muted)"}">'
            f'{ic("check", 16, 2.6) if on else ic("x", 16, 2.2)}{text}</span>')

def my_event(name, cover, mark, joined, href, points=None):
    """A joined event: cover thumbnail, name, joined date (+ points). Consents live behind "จัดการ" (27 Oct 2026, Krit)."""
    return (f'<div style="display: flex; align-items: center; gap: 12px; padding: 12px 0; border-top: 1px solid var(--line)">'
            f'<span aria-hidden="true" style="width: 72px; height: 52px; border-radius: 14px; background: {cover}; color: #FFFFFF; display: flex; align-items: flex-end; '
            f'padding: 6px; box-sizing: border-box; flex: none; overflow: hidden">{mark}</span>'
            f'<span style="flex: 1; min-width: 0; display: flex; flex-direction: column"><b style="font-weight: 600; font-size: 16px">{name}</b>'
            f'<span style="font-size: 13px; color: var(--muted)">{joined}</span>'
            + (f'<span style="font-size: 13px; font-weight: 600; display: inline-flex; align-items: center; gap: 4px">{ic("star", 13, 2)}{points} แต้ม</span>' if points is not None else '') +
            f'</span><a href="{href}" style="font-size: 14px; color: var(--fg-2); min-height: 44px; display: inline-flex; align-items: center; gap: 4px">จัดการ{ic("chev", 14, 2)}</a></div>')

H3_BODY = (
    platform_header('CAPTURES ID ของฉัน') +
    '<main style="flex: 1; min-height: 0; padding: 14px 20px 16px; display: flex; flex-direction: column; gap: 12px; overflow: hidden">' +
    card('<div style="display: flex; justify-content: space-between; align-items: center"><b style="font-size: 17px; font-weight: 600">โปรไฟล์กลาง</b>'
         f'<a href="{to("edit")}" style="font-size: 14px; color: var(--fg-2); min-height: 44px; min-width: 44px; justify-content: flex-end; display: inline-flex; align-items: center; gap: 4px">แก้ไข{ic("chev", 14, 2)}</a></div>'
         '<span style="font-size: 13px; color: var(--muted)">ใช้กับทุกงาน · ไม่ต้องกรอกซ้ำ</span>' +
         row('ชื่อเล่น', 'Best') + row('เบอร์มือถือ', '081-•••-4821 ' + chip('ยืนยันแล้ว', 'ok').replace('height: 32px', 'height: 26px')) +
         row('อีเมล', 'best.k@example.com') + row('ปีเกิด', '2541') + row('เพศ', 'ไม่ระบุ', True) +
         '<span style="font-size: 13px; color: var(--muted)">CAPTURES ID: CAP-7K2M-Q9X4 · เปลี่ยนเบอร์ต้องยืนยันด้วยรหัส SMS</span>', gap=4, pad='16px 18px') +
    card('<b style="font-size: 17px; font-weight: 600">งานที่ฉันเข้าร่วม · 2</b>'
         '<span style="font-size: 13px; color: var(--muted)">ความยินยอมของแต่ละงาน ดูและเปลี่ยนได้ใน “จัดการ”</span>' +
         my_event('Nike Move Bangkok', cover_bg('nike'), nike_logo(18).replace('color: var(--fg)', 'color: #FFFFFF'), 'เข้าร่วม 24 ต.ค. 2569 · กำลังจัด', to('manage'), 70) +
         my_event('Kinetic Night Run', cover_bg('kinetic'), '<span style="font-size: 11px; font-weight: 700">Knt</span>', 'เข้าร่วม 17 ต.ค. 2569 · จบแล้ว', to('past')),
         gap=4, pad='16px 18px') +
    card('<b style="font-size: 17px; font-weight: 600">ความเป็นส่วนตัว</b>' +
         row('นโยบาย CAPTURES ID', 'v1.0 · ยอมรับ 17 ต.ค. 2569') +
         '<div style="display: flex; gap: 8px; padding-top: 4px">'
         f'<a href="{to("delete")}" style="flex: 1; height: 48px; border-radius: 999px; border: 1px solid var(--line); display: flex; align-items: center; justify-content: center; color: var(--fg); text-decoration: none; font-size: 14px; font-weight: 500">ลบ CAPTURES ID</a></div>'
         '<span style="font-size: 13px; color: var(--muted)">ลบ CAPTURES ID = ออกจากทุกงานและลบข้อมูลกลาง · ข้อมูลของแต่ละงานลบตามวันที่งานกำหนด</span>', gap=8, pad='16px 18px') +
    f'<a href="{to("signin")}" style="min-height: 44px; display: flex; align-items: center; justify-content: center; color: var(--fg-2); font-size: 15px">ออกจากระบบ</a>'
    '</main>' + hub_tabbar('me')
)

# ------------------------------------------------------------------ shared bits for H4–H9
TRAIL_BG, TRAIL_FG, TRAIL_AC = '#2E3B2A', '#F2EAD3', '#E8D9B5'
KIN_BG, KIN_AC = '#1F2A44', '#FF8A4C'

def pill_btn(href, label, primary=True, icon=None, extra=''):
    st = 'background: var(--cta-bg); color: var(--cta-fg); border: 0' if primary else 'background: transparent; color: var(--fg); border: 1px solid var(--line)'
    return (f'<a href="{href}" style="height: 56px; border-radius: 999px; {st}; display: flex; align-items: center; justify-content: center; gap: 8px; '
            f'font-size: 17px; font-weight: 500; text-decoration: none; box-sizing: border-box{"; " + extra if extra else ""}">{ic(icon, 18, 2.2) if icon else ""}{label}</a>')

def step_buttons(next_label, last_href=None, back=True):
    b = ('<button type="button" onClick="{{back}}" style="height: 56px; padding: 0 20px; background: transparent; color: var(--fg); border: 1px solid var(--line); '
         'border-radius: 999px; font-weight: 500; font-size: 15px; cursor: pointer">ย้อนกลับ</button>') if back else ''
    nxt = (f'<a href="{last_href}" style="flex: 1; height: 56px; background: var(--cta-bg); color: var(--cta-fg); border-radius: 999px; font-weight: 500; font-size: 17px; '
           f'text-decoration: none; display: flex; align-items: center; justify-content: center">{next_label}</a>') if last_href else (
           '<button type="button" onClick="{{next}}" style="flex: 1; height: 56px; background: var(--cta-bg); color: var(--cta-fg); border: 0; border-radius: 999px; '
           f'font-weight: 500; font-size: 17px; cursor: pointer">{next_label}</button>')
    return f'<div style="margin-top: auto; display: flex; gap: 10px">{b}{nxt}</div>'

def steps_js(n):
    return ("    const s = this.state.step;\n    const reg = {\n      stepNo: s, " + ', '.join(f's{i}: s === {i}' for i in range(1, n + 1)) + ",\n"
            f"      next: () => this.setState({{ step: Math.min({n}, s + 1) }}),\n      back: () => this.setState({{ step: Math.max(1, s - 1) }})\n    }};\n")

def share_row(label, value, shared):
    return (f'<div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 9px 0; border-top: 1px solid var(--line); font-size: 15px">'
            f'<span style="display: flex; flex-direction: column"><span>{label}</span><span style="font-size: 13px; color: var(--muted)">{value}</span></span>'
            f'<span style="display: inline-flex; align-items: center; gap: 6px; font-size: 13px; color: {"var(--fg)" if shared else "var(--muted)"}; white-space: nowrap">'
            f'{ic("check", 14, 2.6) if shared else ic("x", 14, 2.2)}{"ได้รับ" if shared else "ไม่ได้รับ"}</span></div>')

def switch(on):
    return (f'<span role="switch" aria-checked="{"true" if on else "false"}" style="width: 52px; height: 32px; border-radius: 999px; background: {"var(--prog)" if on else "var(--track)"}; '
            f'position: relative; flex: none; display: inline-block"><span style="position: absolute; top: 4px; {"right" if on else "left"}: 4px; width: 24px; height: 24px; '
            'border-radius: 999px; background: #FFFFFF"></span></span>')

def setting_row(title, sub, right, first=False):
    return (f'<div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 12px 0; {"" if first else "border-top: 1px solid var(--line);"}">'
            f'<span style="display: flex; flex-direction: column; gap: 2px; min-width: 0"><b style="font-weight: 600; font-size: 15px">{title}</b>'
            f'<span style="font-size: 13px; color: var(--muted)">{sub}</span></span>{right}</div>')

# ------------------------------------------------------------------ H4 event page (before joining) — the event's own look on top
H4_BODY = (
    f'<div style="background: {cover_bg("trail")}; color: #FFFFFF; padding: 52px 20px 22px; min-height: 300px; box-sizing: border-box; display: flex; flex-direction: column; gap: 14px; flex: none">'
    f'<div style="display: flex; justify-content: space-between; align-items: center"><a href="{to("hub")}" aria-label="กลับไปหน้ารวมงาน" style="width: 44px; height: 44px; '
    f'border-radius: 999px; background: rgba(255,255,255,0.12); color: {TRAIL_FG}; display: inline-flex; align-items: center; justify-content: center">{ic("back", 20, 2.2)}</a>'
    f'{word_mark("TRAILHEAD", TRAIL_AC)}</div>'
    f'<span style="font-size: 14px; color: {TRAIL_AC}">ส. 14 พ.ย. 2569 · ไบเทค บางนา · 10:00–19:00</span>'
    '<h1 style="margin: 0; font-size: 34px; font-weight: 500; line-height: 1.15">Trailhead Expo 2026</h1>'
    f'<span style="font-size: 15px; color: {TRAIL_FG}">งานเดินป่าและแคมป์ปิ้ง · ลองอุปกรณ์ ถ่ายรูปที่ตู้ เล่นเกม</span></div>'
    '<main style="flex: 1; min-height: 0; padding: 16px 20px 20px; display: flex; flex-direction: column; gap: 12px; overflow: hidden">' +
    card('<b style="font-size: 17px; font-weight: 600">ในงานมีอะไร</b>' +
         ''.join(f'<div style="display: flex; gap: 12px; align-items: center; padding: 8px 0; border-top: 1px solid var(--line)">{ic(i, 20, 2)}'
                 f'<span style="display: flex; flex-direction: column"><b style="font-weight: 600; font-size: 15px">{t}</b><span style="font-size: 13px; color: var(--muted)">{d}</span></span></div>'
                 for i, t, d in [('spark', 'Captures booth', 'ถ่ายรูปกับฉากป่า โหลดรูปได้ทันที'), ('game', 'เกม 2 แบบ', 'ความเร็ว · ความจำ'), ('users', 'โปรไฟล์ของคุณ', 'สรุปที่เล่น + แต้มของงานนี้')]),
         gap=4, pad='16px 18px') +
    card(f'<div style="display: flex; align-items: center; gap: 10px">{captures_logo(24)}<b style="font-weight: 600">คุณมี CAPTURES ID แล้ว</b></div>'
         '<span style="font-size: 14px; color: var(--fg-2)">ข้อมูลกลางกรอกให้เลย ตอบแค่ 2 คำถามของงานนี้ ใช้เวลาไม่ถึง 30 วินาที</span>', gap=8, pad='16px 18px') +
    note('lock', 'จัดโดย Kinetic Apparel · เห็นเฉพาะข้อมูลที่คุณยอมแชร์ตอนเข้าร่วม และสิ่งที่คุณเล่นในงานนี้', 'var(--muted)', 13) +
    '<div style="margin-top: auto; display: flex; flex-direction: column; gap: 10px">' +
    pill_btn(to('join'), 'เข้าร่วมด้วย CAPTURES ID', True, 'arrow') +
    '<span style="font-size: 13px; color: var(--muted); text-align: center">ลิงก์ของงาน: captures.id/e/trailhead-2026</span></div>'
    '</main>'
)

# ------------------------------------------------------------------ H5 quick join (signed-in member)
H5_BODY = (
    back_header('event', 'เข้าร่วม Trailhead Expo · ขั้น {{stepNo}} จาก 3') +
    '<main style="flex: 1; min-height: 0; padding: 18px 20px 24px; display: flex; flex-direction: column">' +
    step(1,
         f'<h1 style="{H1}; font-size: 30px">ข้อมูลที่จะแชร์ให้งานนี้</h1>'
         '<span style="font-size: 15px; color: var(--muted)">จาก CAPTURES ID ของคุณ — ไม่ต้องกรอกใหม่ งานเป็นคนเลือกว่าขอช่องไหน</span>' +
         card(share_row('ชื่อเล่น', 'Best', True).replace('border-top: 1px solid var(--line); ', '') + share_row('เบอร์มือถือ', '081-•••-4821', True) +
              share_row('อีเมล', 'best.k@example.com', True) + share_row('ปีเกิด', '2541', False) + share_row('เพศ', 'ไม่ระบุ', True), gap=0, pad='6px 16px 8px') +
         card('<div style="display: flex; flex-direction: column; gap: 2px"><b style="font-size: 16px; font-weight: 600">งานนี้ขอข้อมูลเพิ่ม</b>'
              '<span style="font-size: 14px; color: var(--fg-2)">Kinetic Apparel ขอ เพศ — กรอกครั้งเดียว เก็บใน CAPTURES ID ของคุณ งานถัดไปไม่ต้องกรอกอีก</span></div>'
              '<div style="display: flex; flex-direction: column; gap: 6px"><span style="font-size: 15px; color: var(--fg-2)">เพศ</span>' + choice_row(['หญิง', 'ชาย', 'ไม่ระบุ'], 'หญิง') + '</div>',
              gap=12, pad='14px 16px') +
         f'<a href="{to("edit")}" style="font-size: 14px; color: var(--fg-2); min-height: 44px; display: inline-flex; align-items: center; gap: 4px">แก้ข้อมูลกลาง{ic("chev", 14, 2)}</a>' +
         step_buttons('ถัดไป', back=False)) +
    step(2,
         f'<h1 style="{H1}; font-size: 30px">2 คำถามของงานนี้</h1>'
         '<span style="font-size: 15px; font-weight: 500">สนใจกิจกรรมไหน · เลือกได้หลายข้อ</span>'
         '<div style="display: flex; flex-wrap: wrap; gap: 8px">' +
         ''.join(f'<span style="height: 44px; padding: 0 16px; border-radius: 999px; display: inline-flex; align-items: center; gap: 6px; font-size: 15px; box-sizing: border-box; '
                 f'{"background: var(--cta-bg); color: var(--cta-fg)" if on else "background: var(--surface); border: 1px solid var(--line)"}">{ic("check", 14, 3) if on else ""}{t}</span>'
                 for t, on in [('เดินป่า', True), ('แคมป์ปิ้ง', True), ('วิ่งเทรล', False), ('ปีนเขา', False)]) + '</div>'
         '<span style="font-size: 15px; font-weight: 500; padding-top: 8px">เคยเดินป่ากี่ครั้ง · เลือก 1 ข้อ</span>'
         '<div style="display: flex; flex-wrap: wrap; gap: 8px">' +
         ''.join(f'<span style="height: 44px; padding: 0 16px; border-radius: 999px; display: inline-flex; align-items: center; font-size: 15px; box-sizing: border-box; '
                 f'{"background: var(--cta-bg); color: var(--cta-fg)" if on else "background: var(--surface); border: 1px solid var(--line)"}">{t}</span>'
                 for t, on in [('ยังไม่เคย', False), ('1–3 ครั้ง', True), ('มากกว่า 3', False)]) + '</div>' +
         step_buttons('ถัดไป')) +
    step(3,
         f'<h1 style="{H1}; font-size: 30px">ความยินยอมของงานนี้</h1>' +
         consent_row('แชร์ข้อมูลของฉันให้ Kinetic Apparel สำหรับงานนี้', 'ชื่อเล่น เบอร์ อีเมล เพศ คำตอบ และผลการเล่นในงานนี้เท่านั้น · v2.0', True) +
         consent_row('รับข่าวสารจาก Kinetic Apparel', 'ทาง SMS / อีเมล · ยกเลิกได้ใน CAPTURES ID ของฉัน · v1.2', False) +
         card(f'<div style="display: flex; align-items: center; gap: 10px">{ic("pass", 20, 2)}<span style="font-size: 14px; color: var(--fg-2)">กดเข้าร่วมแล้ว จะได้บัตรของงานนี้ทาง SMS · งานนี้เพิ่มใน “งานของฉัน”</span></div>', pad='12px 16px') +
         step_buttons('เข้าร่วมงาน', to('hub'))) +
    '</main>'
)

# ------------------------------------------------------------------ H6 edit common profile / change phone
H6_BODY = (
    back_header('me', 'แก้ไขโปรไฟล์กลาง') +
    '<main style="flex: 1; min-height: 0; padding: 16px 20px 24px; display: flex; flex-direction: column; gap: 12px">'
    '<sc-if value="{{form}}" hint-placeholder-val="{{true}}"><div style="flex: 1; display: flex; flex-direction: column; gap: 12px">' +
    opt_field('ชื่อเล่น · จำเป็น', 'Best') +
    '<div style="display: flex; flex-direction: column; gap: 6px"><span style="font-size: 15px; color: var(--fg-2)">เบอร์มือถือ · ใช้เข้าสู่ระบบ</span>'
    f'<div style="display: flex; gap: 8px; align-items: center"><span style="{FIELD}; {MONO}; border-radius: 16px; display: flex; align-items: center; flex: 1">081-•••-4821</span>'
    '<button type="button" onClick="{{toPhone}}" style="height: 52px; padding: 0 16px; border-radius: 999px; border: 1px solid var(--line); background: var(--surface); '
    'color: var(--fg); font-size: 15px; font-weight: 500; cursor: pointer; white-space: nowrap">เปลี่ยนเบอร์</button></div></div>' +
    opt_field('อีเมล · ไม่บังคับ', 'best.k@example.com') +
    opt_field('ปีเกิด · ไม่บังคับ', '2541') +
    '<div style="display: flex; flex-direction: column; gap: 6px"><span style="font-size: 15px; color: var(--fg-2)">เพศ · ไม่บังคับ</span>' + choice_row(['หญิง', 'ชาย', 'ไม่ระบุ'], 'ไม่ระบุ') + '</div>' +
    note('info', 'แก้แล้วมีผลกับทุกงานที่คุณแชร์ข้อมูลให้ (ตอนนี้: Nike Move Bangkok) · ข้อมูลของแต่ละงานไม่เปลี่ยน', 'var(--muted)', 13) +
    pill_btn(to('me'), 'บันทึก', True, None, 'margin-top: auto') +
    '</div></sc-if>'
    '<sc-if value="{{phone}}" hint-placeholder-val="{{false}}"><div style="flex: 1; display: flex; flex-direction: column; gap: 12px">'
    f'<h1 style="{H1}; font-size: 30px">เปลี่ยนเบอร์มือถือ</h1>'
    '<span style="font-size: 15px; color: var(--muted)">เบอร์ใหม่จะใช้เข้าสู่ระบบและรับบัตรทุกงาน</span>'
    '<label style="display: flex; flex-direction: column; gap: 6px"><span style="font-size: 15px; color: var(--fg-2)">เบอร์ใหม่</span>'
    f'<input type="tel" value="089-555-0142" style="{FIELD}; {MONO}; border-radius: 16px"></label>'
    '<span style="font-size: 15px; color: var(--fg-2)">รหัส 6 หลักที่ส่งไปเบอร์ใหม่</span>' + otp_boxes('5531') +
    note('lock', 'ต้องยืนยันด้วยรหัส SMS ทุกครั้ง · ถ้าเบอร์ใหม่มี CAPTURES ID อยู่แล้ว ระบบจะไม่ให้เปลี่ยน — ติดต่อทีมงาน', 'var(--muted)', 13) +
    '<div style="margin-top: auto; display: flex; gap: 10px"><button type="button" onClick="{{toForm}}" style="height: 56px; padding: 0 20px; background: transparent; color: var(--fg); '
    'border: 1px solid var(--line); border-radius: 999px; font-weight: 500; font-size: 15px; cursor: pointer">ยกเลิก</button>'
    f'<a href="{to("me")}" style="flex: 1; height: 56px; background: var(--cta-bg); color: var(--cta-fg); border-radius: 999px; font-weight: 500; font-size: 17px; text-decoration: none; '
    'display: flex; align-items: center; justify-content: center">ยืนยันเบอร์ใหม่</a></div>'
    '</div></sc-if></main>'
)
H6_JS = ("    const m = this.state.mode;\n"
         "    const ed = { form: m === 'form', phone: m === 'phone', toPhone: () => this.setState({ mode: 'phone' }), toForm: () => this.setState({ mode: 'form' }) };\n")

# ------------------------------------------------------------------ H7 manage / leave an event (Nike Move Bangkok)
H7_BODY = (
    back_header('me', 'จัดการงาน') +
    '<main style="flex: 1; min-height: 0; padding: 16px 20px 24px; display: flex; flex-direction: column; gap: 12px">' +
    f'<div style="background: {cover_bg("nike")}; color: #FFFFFF; border-radius: 24px; padding: 16px; min-height: 150px; box-sizing: border-box; display: flex; flex-direction: column; justify-content: space-between; gap: 8px">{NIKE_MARK}'
    '<b style="font-size: 22px; font-weight: 600">Nike Move Bangkok</b><span style="font-size: 13px; color: #D4D4D4">เข้าร่วม 24 ต.ค. 2569 · Move Pass #NMV-03842</span></div>' +
    card('<b style="font-size: 17px; font-weight: 600">Nike เห็นอะไร</b>' +
         share_row('ชื่อเล่น · เบอร์มือถือ', 'จาก CAPTURES ID', True) + share_row('อีเมล', 'จาก CAPTURES ID', True) + share_row('ปีเกิด', 'จาก CAPTURES ID', True) + share_row('เพศ', 'Nike ไม่ได้ขอ', False) +
         share_row('คำตอบ · ผลการเล่น · รูป', 'ของงานนี้เท่านั้น', True), gap=0, pad='14px 16px 8px') +
    card(setting_row('รับข่าวสารจาก Nike', 'v2.1 · SMS / LINE · ปิดได้ทุกเมื่อ', switch(True), True) +
         setting_row('รูปขึ้นจอ Live Gallery', '1 รูป · ถอนแล้วทีมงานเอาออกจากรายการทันที', switch(True)), gap=0, pad='4px 16px') +
    '<sc-if value="{{ask}}" hint-placeholder-val="{{false}}">' +
    card('<b style="font-size: 17px; font-weight: 600">ออกจากงานนี้?</b>'
         '<div style="display: flex; flex-direction: column; gap: 6px; font-size: 14px; color: var(--fg-2)">'
         + ''.join(f'<span style="display: flex; gap: 8px">{ic(i, 16, 2.2)}{t}</span>' for i, t in [
             ('x', 'Move Pass #NMV-03842 ใช้ไม่ได้อีก'), ('x', 'ลบคำตอบ ผลการเล่น และรูปของงานนี้'), ('x', 'Nike ไม่เห็นข้อมูลของคุณอีก'),
             ('check', 'CAPTURES ID และงานอื่นของคุณยังอยู่ครบ')]) + '</div>'
         '<div style="display: flex; gap: 8px; padding-top: 4px"><button type="button" onClick="{{noLeave}}" style="flex: 1; height: 48px; border-radius: 999px; border: 1px solid var(--line); '
         'background: transparent; color: var(--fg); font-size: 15px; font-weight: 500; cursor: pointer">ไม่ออก</button>'
         f'<a href="{to("me")}" style="flex: 1; height: 48px; border-radius: 999px; background: var(--bad-fg); color: #FFFFFF; display: flex; align-items: center; justify-content: center; '
         'text-decoration: none; font-size: 15px; font-weight: 500">ออกจากงาน</a></div>', gap=10, pad='16px', extra='border: 1px solid var(--line)') +
    '</sc-if>'
    '<div style="margin-top: auto; display: flex; flex-direction: column; gap: 10px">'
    '<a href="#download" style="height: 48px; border-radius: 999px; border: 1px solid var(--line); display: flex; align-items: center; justify-content: center; gap: 8px; color: var(--fg); '
    f'text-decoration: none; font-size: 15px; font-weight: 500">{ic("download", 18, 2)}ขอสำเนาข้อมูลของงานนี้</a>'
    '<button type="button" onClick="{{askLeave}}" style="height: 48px; border-radius: 999px; border: 0; background: transparent; color: var(--bad-fg); font-size: 15px; font-weight: 500; cursor: pointer">'
    'ออกจากงานนี้</button></div></main>'
)
H7_JS = "    const lv = { ask: this.state.ask, askLeave: () => this.setState({ ask: true }), noLeave: () => this.setState({ ask: false }) };\n"

# ------------------------------------------------------------------ H8 delete CAPTURES ID
H8_BODY = (
    back_header('me', 'ลบ CAPTURES ID · ขั้น {{stepNo}} จาก 3') +
    '<main style="flex: 1; min-height: 0; padding: 18px 20px 24px; display: flex; flex-direction: column">' +
    step(1,
         f'<h1 style="{H1}; font-size: 30px">ลบ CAPTURES ID ของคุณ</h1>'
         '<span style="font-size: 15px; color: var(--muted)">ย้อนกลับไม่ได้ — อ่านก่อนว่าอะไรจะหายไป</span>' +
         card(''.join(f'<div style="display: flex; gap: 10px; align-items: flex-start; padding: 8px 0; {"border-top: 1px solid var(--line);" if k else ""} font-size: 15px">{ic(i, 18, 2.2)}<span>{t}</span></div>'
                      for k, (i, t) in enumerate([('x', 'ข้อมูลกลาง: ชื่อเล่น เบอร์ อีเมล ปีเกิด เพศ'), ('x', 'ออกจากทุกงาน: Nike Move Bangkok, Kinetic Night Run — บัตร รูป และผลการเล่นถูกลบ'),
                                                  ('x', 'ทุกแบรนด์ไม่เห็นข้อมูลของคุณอีก'), ('info', 'บันทึกความยินยอมเก็บไว้เป็นหลักฐานตามกฎหมาย โดยไม่มีรูป')])), gap=0, pad='8px 16px') +
         f'<a href="#copy" style="font-size: 14px; color: var(--fg-2); min-height: 44px; display: inline-flex; align-items: center; gap: 6px">{ic("download", 16, 2)}ขอสำเนาข้อมูลก่อนลบ</a>' +
         step_buttons('ต่อไป', back=False)) +
    step(2,
         f'<h1 style="{H1}; font-size: 30px">ยืนยันด้วยรหัส SMS</h1>'
         '<span style="font-size: 15px; color: var(--muted)">ส่งไปที่ 081-•••-4821</span>' + otp_boxes('7290') + step_buttons('ลบ CAPTURES ID')) +
    step(3,
         '<div style="flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; text-align: center">'
         f'<span style="width: 64px; height: 64px; border-radius: 999px; background: var(--surface); display: flex; align-items: center; justify-content: center">{ic("check", 30, 2.6)}</span>'
         f'<h1 style="{H1}; font-size: 30px">ลบเรียบร้อย</h1><span style="font-size: 15px; color: var(--muted)">ข้อมูลหายจากระบบภายใน 30 วัน (ตามกฎหมาย) · สร้างบัญชีใหม่ได้ทุกเมื่อ</span></div>' +
         pill_btn(to('signin'), 'กลับหน้าแรก', False)) +
    '</main>'
)

# ------------------------------------------------------------------ H9 a past event (Kinetic Night Run)
H9_BODY = (
    f'<div style="background: {cover_bg("kinetic")}; color: #FFFFFF; padding: 52px 20px 20px; min-height: 280px; box-sizing: border-box; display: flex; flex-direction: column; gap: 12px; flex: none">'
    f'<div style="display: flex; justify-content: space-between; align-items: center"><a href="{to("hub")}" aria-label="กลับไปหน้ารวมงาน" style="width: 44px; height: 44px; '
    'border-radius: 999px; background: rgba(255,255,255,0.12); color: #FFFFFF; display: inline-flex; align-items: center; justify-content: center">' + ic('back', 20, 2.2) + '</a>'
    f'{word_mark("KINETIC", KIN_AC)}</div>'
    '<h1 style="margin: 0; font-size: 32px; font-weight: 500; line-height: 1.15">Kinetic Night Run</h1>'
    '<span style="font-size: 14px; color: #D4D4D4">ส. 17 ต.ค. 2569 · สวนเบญจกิติ · จบแล้ว</span></div>'
    '<main style="flex: 1; min-height: 0; padding: 16px 20px 16px; display: flex; flex-direction: column; gap: 12px; overflow: hidden">' +
    card('<div style="display: flex; justify-content: space-between; align-items: baseline"><b style="font-size: 17px; font-weight: 600">รูปของฉัน · 6</b>'
         '<a href="#download-all" style="font-size: 14px; color: var(--fg-2); min-height: 44px; display: inline-flex; align-items: center; gap: 6px">' + ic('download', 16, 2) + 'โหลดทั้งหมด</a></div>'
         '<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px">' +
         ''.join(media(l, i % 2 == 1) for i, l in enumerate(['รูป 1', 'รูป 2', 'รูป 3', 'รูป 4', 'GIF', 'AI'])) + '</div>', gap=10, pad='14px 16px') +
    card('<b style="font-size: 17px; font-weight: 600">ที่คุณเล่น</b>' +
         ''.join(f'<div style="display: flex; justify-content: space-between; gap: 12px; padding: 8px 0; border-top: 1px solid var(--line); font-size: 15px"><span style="color: var(--muted)">{k}</span><b style="font-weight: 600">{v}</b></div>'
                 for k, v in [('Volt Portrait', '4 รูป · 18:41'), ('Finish Line Frame · AI', 'Neon Finish · 18:22'), ('5K Lap Stamps', 'ครบ 5 จุด · 19:02')]), gap=0, pad='14px 16px 8px') +
    note('clock', 'รูปและข้อมูลของงานนี้ลบวันที่ 17 ม.ค. 2570 — โหลดเก็บไว้ก่อนได้', 'var(--muted)', 13) +
    f'<a href="{to("me")}" style="min-height: 44px; display: inline-flex; align-items: center; gap: 6px; color: var(--fg-2); font-size: 14px">จัดการความยินยอมของงานนี้{ic("chev", 14, 2)}</a>'
    '</main>' + hub_tabbar('hub')
)

# ------------------------------------------------------------------ H10 claim photos typed in by phone number at the booth (26 Oct 2026)
# The guest typed 081-234-4821 at the CAPTURES booth instead of scanning. Photos + points wait for that number; the SMS link opens this page.
# Only the phone's owner can claim (SMS code), so typing someone else's number never leaks photos or moves points.
def blur_tile(label):
    return (f'<span style="aspect-ratio: 3 / 4; border-radius: 14px; background: var(--media); position: relative; overflow: hidden; display: flex; align-items: center; justify-content: center">'
            f'<span style="position: absolute; inset: 0; background: repeating-linear-gradient(45deg, var(--media) 0 8px, var(--media-2) 8px 16px); filter: blur(3px)"></span>'
            f'<span style="position: relative; color: var(--fg-2)">{ic("lock", 18, 2)}</span></span>')

H10_BODY = (
    '<header style="padding: 52px 20px 0; display: flex; justify-content: space-between; align-items: center">'
    f'{captures_logo(30)}<span style="{EB}">ขั้น {{{{stepNo}}}} จาก 4</span></header>'
    '<main style="flex: 1; min-height: 0; padding: 18px 20px 24px; display: flex; flex-direction: column">' +
    step(1,
         f'<h1 style="{H1}; font-size: 30px">รูปจากตู้ CAPTURES รอคุณอยู่</h1>'
         '<span style="font-size: 15px; color: var(--fg-2)">Nike Move Bangkok · ตู้ B-04 · 14:15 · ใส่เบอร์ 081-•••-4821 ที่ตู้</span>'
         '<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px">' + ''.join(blur_tile(l) for l in ['1', '2', '3', 'GIF']) + '</div>' +
         card(f'<div style="display: flex; align-items: center; gap: 10px">{ic("star", 20, 2)}<span style="font-size: 15px"><b style="font-weight: 600">4 รูป + GIF · +20 แต้ม</b> เก็บไว้ให้เบอร์นี้</span></div>'
              '<span style="font-size: 13px; color: var(--muted)">ยืนยันว่าเป็นเบอร์ของคุณ แล้วรูปกับแต้มจะเข้า CAPTURES ID ทันที · เก็บไว้ให้ 7 วัน</span>', gap=6, pad='14px 16px') +
         note('lock', 'รูปจะเปิดได้หลังยืนยันรหัส SMS เท่านั้น — ถ้ามีคนพิมพ์เบอร์คุณผิด ก็ไม่มีใครเห็นรูป', 'var(--muted)', 13) +
         step_buttons('ยืนยันเบอร์เพื่อรับรูป', back=False)) +
    step(2,
         f'<h1 style="{H1}; font-size: 30px">ใส่รหัสจาก SMS</h1>'
         '<span style="font-size: 15px; color: var(--muted)">ส่งไปที่ 081-•••-4821 · ส่งใหม่ได้ใน 0:42</span>' + otp_boxes('4821') +
         card('<span style="font-size: 14px; color: var(--muted)">เบอร์นี้มี CAPTURES ID แล้ว → รูปและแต้มเข้าบัญชีเลย (ข้ามขั้น 3)</span>'
              '<span style="font-size: 14px; color: var(--muted)">ยังไม่มี → ขั้นถัดไปสร้างบัญชีสั้นๆ</span>', gap=6, pad='12px 16px') +
         step_buttons('ยืนยันรหัส')) +
    step(3,
         f'<h1 style="{H1}; font-size: 30px">สร้าง CAPTURES ID</h1>'
         '<span style="font-size: 15px; color: var(--muted)">ครั้งเดียว ใช้ได้ทุกงาน — เบอร์ยืนยันแล้ว</span>' +
         opt_field('ชื่อเล่น · จำเป็น', 'Best') +
         consent_row('ฉันยอมรับนโยบายความเป็นส่วนตัวของ CAPTURES ID', 'ครั้งเดียวสำหรับบัญชี · v1.0', True) +
         consent_row('แชร์ข้อมูลของฉันให้ Nike สำหรับงานนี้', 'ชื่อเล่น เบอร์ รูป และผลการเล่นในงานนี้เท่านั้น · v3.0', True) +
         consent_row('รับข่าวสารจาก Nike', 'ไม่บังคับ · v2.1', False) +
         step_buttons('รับรูปของฉัน')) +
    step(4,
         '<div style="display: flex; flex-direction: column; align-items: center; gap: 10px; text-align: center; padding-top: 6px">' +
         f'<span style="width: 60px; height: 60px; border-radius: 999px; background: var(--lime); display: flex; align-items: center; justify-content: center">{ic("check", 28, 2.6)}</span>'
         f'<h1 style="{H1}; font-size: 30px">รูปเข้า CAPTURES ID แล้ว</h1><span style="font-size: 15px; color: var(--fg-2)">4 รูป + GIF · +20 แต้ม · Nike Move Bangkok</span></div>'
         '<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px">' + ''.join(media(l, i % 2 == 1, ratio='3 / 4') for i, l in enumerate(['1', '2', '3', 'GIF'])) + '</div>'
         '<div style="margin-top: auto; display: flex; flex-direction: column; gap: 10px">' +
         pill_btn(to('moments'), 'ดูรูปในแท็บ Captures booth', True, 'download') + pill_btn(to('points'), 'ดูแต้มและคูปอง', False) + '</div>') +
    '</main>'
)

def build():
    write_screen('H1-EventsHub', 'CAPTURES ID — events hub', H1_BODY, h=1420)
    write_screen('H2-SignIn', 'CAPTURES ID — sign in / create (phone + SMS code)', H2_BODY, h=900, state={'step': 1}, js=H2_JS, ret='...reg')
    write_screen('H3-MyCapturesID', 'CAPTURES ID — my common profile, events and consents', H3_BODY, h=1360)
    write_screen('H4-EventPage', 'CAPTURES ID — event page before joining (Trailhead Expo)', H4_BODY, h=900)
    write_screen('H5-QuickJoin', 'CAPTURES ID — quick join for a signed-in member', H5_BODY, h=900, state={'step': 1}, js=steps_js(3), ret='...reg')
    write_screen('H6-EditProfile', 'CAPTURES ID — edit common profile / change phone', H6_BODY, h=920, state={'mode': 'form'}, js=H6_JS, ret='...ed')
    write_screen('H7-ManageEvent', 'CAPTURES ID — manage or leave an event', H7_BODY, h=1100, state={'ask': False}, js=H7_JS, ret='...lv')
    write_screen('H8-DeleteID', 'CAPTURES ID — delete my CAPTURES ID', H8_BODY, h=844, state={'step': 1}, js=steps_js(3), ret='...reg')
    write_screen('H10-ClaimPhotos', 'CAPTURES ID — claim booth photos typed in by phone number (SMS link)', H10_BODY, h=844, state={'step': 1}, js=steps_js(4), ret='...reg')
    write_screen('H9-PastEvent', 'CAPTURES ID — a past event (Kinetic Night Run)', H9_BODY, h=1000)

if __name__ == '__main__':
    build()
