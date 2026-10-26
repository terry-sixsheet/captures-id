"""Core participant screens — NIKE · UNLOCK YOUR MOVE (Thai body copy, campaign lines in English).
Follows the experience in "New Age Org Customize Features" (PDF), now 8 stages (22 Oct 2026: 09 Re-engage removed):
01 ATTRACT · 02 REGISTER · 03 PLAY · 04 CAPTURE · 05 AI · 06 LIVE GALLERY (in the Captures booth tab) · 07 GAME · 08 CRM.

P1 Landing (attract) · P2 Register (5 steps) · P3 Move Pass · P4 Journey hub · P5 Privacy
P6 Captures booth · P7 Profile (tab + 08 CRM) · P8 Help · P9 States

Sample story (Sat 24 Oct 2569): Best registers 14:02 → Play 14:08 (SPEED) → Capture 14:15 → AI 14:18–14:20
→ Live Gallery 14:24 → Game 14:30 (free play, best 8,420) → Profile 14:36.
No rewards and no game chances (22 Oct 2026). Explore (T3/T4) is on hold."""
from lib import *

FIELD = ('height: 52px; padding: 0 14px; background: var(--field); color: var(--fg); border: 1px solid var(--line-2); '
         'border-radius: 2px; font-size: 18px; box-sizing: border-box; width: 100%')
BIG = H1 + '; font-style: italic'          # campaign headline (English, uppercase in source)

def lang_toggle():
    """ไทย | EN: links to this screen's Thai file and its English twin (made by english.py). @@TH@@ / @@EN@@ are filled in by write_screen."""
    on = 'height: 44px; min-width: 52px; padding: 0 12px; display: inline-flex; align-items: center; justify-content: center; background: var(--fg); color: var(--bg); text-decoration: none'
    off = 'height: 44px; min-width: 52px; padding: 0 12px; display: inline-flex; align-items: center; justify-content: center; background: transparent; color: var(--muted); text-decoration: none'
    return ('<div role="group" aria-label="ภาษา / Language" style="display: inline-flex; border: 1px solid var(--line-2); border-radius: 999px; overflow: hidden; font-size: 13px; font-weight: 600">'
            f'<a href="@@TH@@" data-lang="th" aria-current="true" style="{on}">ไทย</a><a href="@@EN@@" data-lang="en" style="{off}">EN</a></div>')

LANG_JS = ''

def by_lang(th, en):
    """Kept for older callers: the Thai file shows Thai; the English twin is translated by english.py."""
    return th

# ------------------------------------------------------------------ P1 Landing — 01 ATTRACT (campaign poster)
# One job: start registration. One memorable thing: the Nike poster — a "8 stages, 1 pass" ring and one campaign stamp.
def move_ring(size=210, current=0):
    """One stop per stage on a ring; the guest's next one is lime."""
    c, r = size / 2, size / 2 - 18
    import math
    dots = ''
    for i in range(N_STAGES):
        a = -math.pi / 2 + i * 2 * math.pi / N_STAGES
        x, y = c + r * math.cos(a), c + r * math.sin(a)
        on = i == current
        rr = 15 if on else 11
        dots += (f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{rr}" fill="{"#CEFF00" if on else "#1E1E1E"}" stroke="{"#CEFF00" if on else "#3A3A3A"}" stroke-width="1.5"/>'
                 f'<text x="{x:.1f}" y="{y + 4.5:.1f}" text-anchor="middle" font-size="{12 if on else 10}" font-weight="600" fill="{"#111111" if on else "#BDBDBD"}">0{i + 1}</text>')
    return (f'<svg width="{size}" height="{size}" viewBox="0 0 {size} {size}" role="img" aria-label="{N_STAGES} สเตจ ด้วย Move Pass ใบเดียว" style="display: block; flex: none">'
            f'<circle cx="{c}" cy="{c}" r="{r}" fill="none" stroke="#3A3A3A" stroke-width="1.5" stroke-dasharray="3 7"/>{dots}'
            f'<text x="{c}" y="{c - 6}" text-anchor="middle" font-size="40" font-weight="500" fill="#FFFFFF" style="font-family: {FONT_HEAD}">{N_STAGES}</text>'
            f'<text x="{c}" y="{c + 18}" text-anchor="middle" font-size="14" fill="#BDBDBD">stages · 1 pass</text></svg>')

def campaign_stamp(size=96):
    """The one stamp: round, tilted, lime with ink text, the only shadow on the page."""
    r = size / 2 - 11
    return (f'<span aria-hidden="true" style="position: relative; width: {size}px; height: {size}px; border-radius: 999px; background: #CEFF00; '
            f'box-shadow: var(--lift); transform: rotate(-12deg); display: flex; align-items: center; justify-content: center">'
            f'<svg width="{size}" height="{size}" viewBox="0 0 {size} {size}" style="position: absolute; inset: 0">'
            f'<defs><path id="stampPath" d="M {size / 2},{size / 2} m -{r},0 a {r},{r} 0 1,1 {2 * r},0 a {r},{r} 0 1,1 -{2 * r},0"/></defs>'
            f'<text font-size="10.5" font-weight="600" fill="#111111" letter-spacing="1.2"><textPath href="#stampPath">Unlock your move · Bangkok · 24.10 · </textPath></text></svg>'
            f'<span style="color: #111111; position: relative">{nike_logo(30)}</span></span>')

def how_step(icon, title, sub):
    return (f'<div style="flex: 1; min-width: 0; background: var(--surface); border-radius: 20px; padding: 12px; display: flex; flex-direction: column; gap: 6px">'
            f'<span style="width: 34px; height: 34px; border-radius: 999px; background: var(--accent); display: flex; align-items: center; justify-content: center">{ic(icon, 17, 2.2)}</span>'
            f'<span style="font-size: 14px; font-weight: 600; line-height: 1.3">{title}</span><span style="font-size: 13px; color: var(--muted); line-height: 1.35">{sub}</span></div>')

P1_TEXT = {
    'th': dict(when='Nike Move Bangkok · ส. 24 ต.ค. 2569 · สยามสแควร์', sub='บัตรเดียว เล่นได้ทุกบูธ — ไม่ต้องกรอกซ้ำ', how='เล่นยังไง',
               steps=[('pass', 'รับ Move Pass', 'ไม่ถึง 1 นาที'), ('camera', 'เล่น · ถ่าย · AI', 'บูธในงาน + มือถือ'), ('users', 'โปรไฟล์ของคุณ', 'สรุปที่เล่น + แต้ม')],
               start='Start your move', second='มี CAPTURES ID แล้ว? เข้าสู่ระบบ', privacy='นโยบายความเป็นส่วนตัว (PDPA)'),
    'en': dict(when='Nike Move Bangkok · Sat 24 Oct 2026 · Siam Square', sub='One pass for every booth — fill in once.', how='How it works',
               steps=[('pass', 'Get your Move Pass', 'Under a minute'), ('camera', 'Play · shoot · AI', 'Booths + your phone'), ('users', 'Your profile', 'What you played + offers')],
               start='Start your move', second='Have a CAPTURES ID? Sign in', privacy='Privacy notice (PDPA)'),
}

def p1_hero_text(t):
    return (f'<div style="display: flex; flex-direction: column; gap: 6px"><span style="{EB}">{t["when"]}</span>'
            f'<h1 style="{BIG}; font-size: 38px">Unlock your {hl("move")}</h1>'
            f'<span style="font-size: 15px; color: var(--fg-2)">{t["sub"]}</span></div>')

def p1_main(t):
    return (f'<div style="flex: 1; display: flex; flex-direction: column; gap: 12px"><span style="{EB}">{t["how"]}</span>'
            '<div style="display: flex; gap: 8px">' + ''.join(how_step(*x) for x in t['steps']) + '</div>' +
            actions(btn('register', t['start'], 'primary', 'arrow'), btn('register', t['second'], 'secondary'),
                    '<div style="display: flex; justify-content: space-between; align-items: center; font-size: 12px; color: var(--faint)">'
                    f'<a href="{to("privacy")}" style="color: var(--muted); min-height: 44px; display: inline-flex; align-items: center">{t["privacy"]}</a><span>Powered by {{{{productName}}}}</span></div>') +
            '</div>')

P1 = (
    '<div class="nike" style="background: var(--bg); color: var(--fg); border-radius: 0 0 32px 32px; padding: 52px 20px 26px; display: flex; flex-direction: column; gap: 14px; flex: none; position: relative; overflow: hidden">'
    f'<header style="display: flex; justify-content: space-between; align-items: center">{nike_logo(48)}{lang_toggle()}</header>'
    '<div style="position: relative; display: flex; justify-content: center; padding: 2px 0 0">' + move_ring(190) +
    '<span style="position: absolute; right: 0; top: 4px; width: 88px; height: 88px">' + campaign_stamp(88) + '</span></div>' +
    by_lang(p1_hero_text(P1_TEXT['th']), p1_hero_text(P1_TEXT['en'])) + '</div>'
    '<main style="flex: 1; padding: 16px 20px 20px; display: flex; flex-direction: column; gap: 12px; position: relative">' +
    by_lang(p1_main(P1_TEXT['th']), p1_main(P1_TEXT['en'])) +
    '</main>'
)

# ------------------------------------------------------------------ P2 Register — 02 REGISTER, five short, playful steps
def step_track():
    """Progress as a running track: five checkpoints, a lime runner at the current step, a finish flag."""
    pts = ''.join(f'<span style="position: absolute; left: calc({i * 20}% - 5px); top: 9px; width: 10px; height: 10px; border-radius: 999px; background: {{{{bar{i + 1}}}}}"></span>' for i in range(6))
    return ('<div style="position: relative; height: 28px; margin: 0 14px 0 4px" aria-label="ขั้น {{stepNo}} จาก 6">'
            '<span style="position: absolute; left: 0; right: 0; top: 12px; height: 4px; border-radius: 999px; background: var(--track)"></span>'
            '<span style="position: absolute; left: 0; top: 12px; height: 4px; border-radius: 999px; background: var(--fg); width: {{runW}}"></span>' + pts +
            '<span style="position: absolute; left: calc({{runW}} - 14px); top: 0; width: 28px; height: 28px; border-radius: 999px; background: var(--lime); '
            f'display: flex; align-items: center; justify-content: center; color: var(--fg)">{ic("bolt", 15, 2.4)}</span>'
            f'<span style="position: absolute; right: -14px; top: 4px; color: var(--fg-2)">{ic("flag", 18, 2)}</span></div>')

def interest(label, on):
    st = ('background: var(--cta-bg); color: var(--cta-fg); border: 1px solid var(--cta-bg)' if on
          else 'background: var(--surface); color: var(--fg); border: 1px solid var(--line)')
    return (f'<span role="checkbox" aria-checked="{"true" if on else "false"}" style="height: 48px; padding: 0 18px; {st}; display: inline-flex; align-items: center; gap: 8px; '
            f'font-size: 15px; font-weight: 500; border-radius: 999px; box-sizing: border-box">{ic("check", 14, 3) if on else ""}{label}</span>')

def nav_btns(next_label='Next', back=True):
    b = ('<button type="button" onClick="{{back}}" style="height: 56px; padding: 0 20px; background: transparent; color: var(--fg); border: 1px solid var(--line); border-radius: 999px; font-weight: 500; font-size: 15px; cursor: pointer">ย้อนกลับ</button>'
         if back else '')
    return ('<div style="margin-top: auto; display: flex; gap: 10px">' + b +
            f'<button type="button" onClick="{{{{next}}}}" style="flex: 1; height: 56px; background: var(--cta-bg); color: var(--cta-fg); border: 0; border-radius: 999px; font-weight: 500; font-size: 17px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px">{next_label}{ic("arrow", 18, 2.4)}</button></div>')

def step(n, inner):
    return f'<sc-if value="{{{{s{n}}}}}" hint-placeholder-val="{{{{{"true" if n == 1 else "false"}}}}}"><div style="flex: 1; display: flex; flex-direction: column; gap: 14px">{inner}</div></sc-if>'

def distance(title, sub, km, on):
    st = 'border: 2px solid var(--fg); background: var(--accent)' if on else 'border: 1px solid var(--line); background: var(--surface)'
    bar = min(100, round(km / 42 * 100))
    return (f'<button type="button" aria-pressed="{"true" if on else "false"}" style="{st}; border-radius: 24px; padding: 14px; min-height: 96px; display: flex; flex-direction: column; '
            f'align-items: flex-start; gap: 4px; text-align: left; color: var(--fg); cursor: pointer; box-sizing: border-box">'
            f'<span style="display: flex; justify-content: space-between; width: 100%; font-size: 18px; font-weight: 600">{title}{dot("var(--fg)", 10) if on else ""}</span>'
            f'<span style="font-size: 13px; color: var(--muted)">{sub}</span>'
            f'<span style="width: 100%; height: 6px; border-radius: 999px; background: var(--track); margin-top: auto; display: flex">'
            f'<span style="width: {bar}%; border-radius: 999px; background: {"var(--fg)" if on else "var(--fg-2)"}"></span></span></button>')

def consent_row(text, sub, required):
    return ('<label style="display: flex; gap: 12px; align-items: flex-start; font-size: 15px; cursor: pointer; background: var(--surface); border-radius: 24px; padding: 16px">'
            '<input type="checkbox" checked style="width: 22px; height: 22px; margin: 2px 0 0; accent-color: var(--prog); flex: none">'
            f'<span style="display: flex; flex-direction: column; gap: 2px"><b>{text}</b><span style="font-size: 13px; color: var(--muted)">{sub}</span>'
            f'<span style="font-size: 12px; font-weight: 700; color: {"var(--fg)" if required else "var(--muted)"}">{"จำเป็น" if required else "ไม่บังคับ"}</span></span></label>')

def mini_pass(name='ชื่อของคุณ'):
    """A tilted preview of the Move Pass they're about to get."""
    return ('<div style="display: flex; justify-content: center; padding: 6px 0 4px">'
            '<div class="nike" style="width: 230px; background: var(--bg); color: var(--fg); border-radius: 24px; padding: 16px; transform: rotate(-4deg); box-shadow: var(--lift); display: flex; flex-direction: column; gap: 10px">'
            f'<div style="display: flex; justify-content: space-between; align-items: center">{nike_logo(22)}<span style="font-size: 13px; color: var(--muted)">Move Pass</span></div>'
            '<div style="display: flex; gap: 12px; align-items: center">' + qr(62, 'ตัวอย่าง QR', 3) +
            f'<span style="display: flex; flex-direction: column"><span style="font-size: 18px; font-weight: 600">{name}</span><span style="font-size: 13px; color: var(--muted)">#NMV-·····</span></span></div>'
            '<div style="display: flex; gap: 6px">' + ''.join(f'<span style="height: 8px; flex: 1; border-radius: 999px; background: {"var(--lime)" if i < 2 else "var(--track)"}"></span>' for i in range(N_STAGES)) +
            '</div></div></div>')

def part_tag(common):
    """Which layer a register step belongs to: the CAPTURES ID common profile, or this event's own questions."""
    if common:
        return (f'<span style="display: inline-flex; align-self: flex-start; align-items: center; gap: 8px; height: 30px; padding: 0 12px 0 4px; border-radius: 999px; '
                f'background: var(--surface); font-size: 13px; font-weight: 500">{captures_logo(22)}ข้อมูลกลาง · ใช้ได้ทุกงาน</span>')
    return (f'<span style="display: inline-flex; align-self: flex-start; align-items: center; gap: 8px; height: 30px; padding: 0 12px; border-radius: 999px; '
            f'background: var(--surface); font-size: 13px; font-weight: 500">{nike_logo(16)}คำถามของงานนี้</span>')

def preview_box(label, inner):
    return (f'<div style="display: flex; flex-direction: column; gap: 6px"><span style="{EB}">{label}</span>{inner}</div>')

P2 = (
    '<header style="padding: 52px 20px 0; display: flex; flex-direction: column; gap: 12px">'
    '<div style="display: flex; justify-content: space-between; align-items: center">'
    f'<a href="{to("landing")}" aria-label="ออก" style="width: 44px; height: 44px; display: inline-flex; align-items: center; justify-content: center; margin-left: -10px; color: var(--fg)">{ic("x", 20, 2.2)}</a>'
    f'<span style="{EB}">ขั้น {{{{stepNo}}}} จาก 6</span>{nike_logo(28)}</div>' + step_track() + '</header>'
    '<main style="flex: 1; min-height: 0; padding: 20px 20px 24px; display: flex; flex-direction: column">' +
    step(1,
         f'<h1 style="{BIG}; font-size: 34px">Let’s get {hl("moving.")}</h1>'
         '<p style="margin: 0; font-size: 16px; color: var(--fg-2)">เข้าร่วมด้วย CAPTURES ID — มีบัญชีแล้ว ข้อมูลกลางกรอกให้เลย ตอบแค่คำถามของงานนี้</p>' +
         mini_pass() +
         '<div style="display: flex; flex-wrap: wrap; gap: 6px; justify-content: center">' + chip('ไม่ถึง 1 นาที') + chip('QR ไม่มีข้อมูลส่วนตัว') + '</div>' +
         nav_btns('Let’s go', back=False)) +
    step(2,
         part_tag(True) +
         f'<h1 style="{BIG}; font-size: 34px">Sign in with CAPTURES ID</h1>'
         '<label style="display: flex; flex-direction: column; gap: 6px"><span style="font-size: 15px; color: var(--fg-2)">เบอร์มือถือ</span>'
         f'<input type="tel" value="081-234-4821" style="{FIELD}; {MONO}; border-radius: 16px"></label>'
         '<div style="display: flex; flex-direction: column; gap: 6px"><span style="font-size: 15px; color: var(--fg-2)">รหัส 6 หลักจาก SMS</span><div style="display: flex; gap: 6px">' +
         ''.join(f'<span style="flex: 1; height: 52px; border-radius: 14px; background: var(--surface); border: 1px solid var(--line); display: flex; align-items: center; justify-content: center; font-size: 22px; font-weight: 600; box-sizing: border-box">{c}</span>' for c in '482193') +
         '</div></div>' +
         note('info', f'เบอร์เดียว ใช้ได้ทุกงานที่ใช้ CAPTURES ID · ยังไม่มีบัญชี? ระบบสร้างให้ในขั้นถัดไป', 'var(--muted)', 14) +
         nav_btns()) +
    step(3,
         part_tag(True) +
         f'<h1 style="{BIG}; font-size: 34px">Welcome back, Best</h1>'
         '<span style="font-size: 15px; color: var(--muted)">ข้อมูลจาก CAPTURES ID ของคุณ (เคยใช้ที่ Kinetic Night Run) — ไม่ต้องกรอกซ้ำ</span>' +
         card(''.join(f'<div style="display: flex; justify-content: space-between; gap: 12px; padding: 8px 0; {"border-top: 1px solid var(--line);" if i else ""} font-size: 15px">'
                      f'<span style="color: var(--muted)">{k}</span><b style="font-weight: 600">{v}</b></div>'
                      for i, (k, v) in enumerate([('ชื่อเล่น', 'Best'), ('เบอร์มือถือ', '081-•••-4821'), ('อีเมล', 'best.k@example.com'), ('ปีเกิด', '2541')])) +
              f'<a href="{to("me")}" style="font-size: 14px; color: var(--fg-2); min-height: 44px; display: inline-flex; align-items: center; gap: 4px">แก้ไขใน CAPTURES ID ของฉัน{ic("chev", 14, 2)}</a>',
              gap=0, pad='12px 16px') +
         note('lock', 'Nike จะเห็นข้อมูลนี้ก็ต่อเมื่อคุณกดยินยอมแชร์ในขั้นสุดท้าย', 'var(--muted)', 14) +
         note('info', 'ยังไม่มี CAPTURES ID: ขั้นนี้จะถามชื่อเล่น (อีเมล ปีเกิด เพศ ไม่บังคับ) และให้ยอมรับนโยบาย CAPTURES ID ครั้งเดียว', 'var(--muted)', 13) +
         nav_btns('ใช่ ข้อมูลถูกต้อง')) +
    step(4,
         part_tag(False) +
         f'<h1 style="{BIG}; font-size: 34px">What’s your distance?</h1>'
         '<span style="font-size: 15px; color: var(--muted)">เราจะจัดกลุ่มนักวิ่งให้คุณ — เปลี่ยนได้ทีหลัง</span>'
         '<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px">' +
         distance('Marathon', '42K', 42, False) + distance('Half', '21K · วิ่งประจำ', 21, True) +
         distance('10K', 'วิ่งสบายๆ', 10, False) + distance('Fun run', '5K · เพิ่งเริ่ม', 5, False) + '</div>'
         '<span style="font-size: 15px; font-weight: 500">วิ่งบ่อยแค่ไหน?</span>'
         '<div style="display: flex; flex-wrap: wrap; gap: 8px">' +
         interest('1–2 ครั้ง/สัปดาห์', False) + interest('3–4 ครั้ง', True) + interest('5+ ครั้ง', False) +
         '</div>' + nav_btns()) +
    step(5,
         part_tag(False) +
         f'<h1 style="{BIG}; font-size: 34px">What do you want to see?</h1>'
         '<span style="font-size: 15px; color: var(--muted)">เลือกได้หลายข้อ — ช่วยให้ Nike รู้ว่าคุณสนใจอะไร</span>'
         '<div style="display: flex; flex-wrap: wrap; gap: 8px">' +
         ''.join(interest(x, on) for x, on in [('Running', True), ('Sneakers', True), ('Football', False), ('Training', False), ('Nike events', True)]) +
         '</div>' + nav_btns()) +
    step(6,
         part_tag(False) +
         f'<h1 style="{BIG}; font-size: 34px">One last step</h1>'
         '<span style="font-size: 15px; color: var(--muted)">ความยินยอมของงานนี้ 2 ข้อแยกกัน ข้อที่สองไม่บังคับ</span>' +
         consent_row(f'แชร์ข้อมูลของฉันให้ Nike สำหรับงานนี้ (<a href="{to("privacy")}" style="text-decoration: underline">นโยบายของ Nike</a>)', 'ชื่อเล่น เบอร์ คำตอบ และผลการเล่นในงานนี้เท่านั้น — Nike ไม่เห็นงานอื่นของคุณ · v3.0', True) +
         consent_row('รับข่าวสารและข้อเสนอจาก Nike', 'ทาง SMS / LINE · ยกเลิกได้ทุกเมื่อใน CAPTURES ID ของฉัน · v2.1', False) +
         '<div style="margin-top: auto; display: flex; gap: 10px">'
         '<button type="button" onClick="{{back}}" style="height: 56px; padding: 0 20px; background: transparent; color: var(--fg); border: 1px solid var(--line); border-radius: 999px; font-weight: 500; font-size: 15px; cursor: pointer">ย้อนกลับ</button>'
         f'<a href="{to("pass")}" style="flex: 1; height: 56px; background: var(--cta-bg); color: var(--cta-fg); border-radius: 999px; font-weight: 500; font-size: 17px; text-decoration: none; display: inline-flex; align-items: center; justify-content: center; gap: 8px">Create my Move Pass{ic("arrow", 18, 2.4)}</a></div>') +
    '</main>'
)

P2_JS = """    const s = this.state.step;
    const on = (n) => s >= n ? 'var(--fg)' : 'var(--line)';
    const reg = {
      stepNo: s,
      s1: s === 1, s2: s === 2, s3: s === 3, s4: s === 4, s5: s === 5, s6: s === 6,
      bar1: on(1), bar2: on(2), bar3: on(3), bar4: on(4), bar5: on(5), bar6: on(6),
      runW: ((s - 1) * 20) + '%',
      next: () => this.setState({ step: Math.min(6, s + 1) }),
      back: () => this.setState({ step: Math.max(1, s - 1) })
    };
"""

# ------------------------------------------------------------------ P3 Move Pass — the QR is the hero
def badge(big, small, lime=False):
    st = 'background: var(--lime); color: #111111' if lime else 'background: var(--surface); color: var(--fg); border: 1px solid var(--line)'
    return (f'<div style="display: flex; flex-direction: column; align-items: center; gap: 6px; flex: 1">'
            f'<span style="width: 76px; height: 76px; border-radius: 999px; {st}; display: flex; align-items: center; justify-content: center; '
            f'font-family: {FONT_HEAD}; font-size: 22px; font-weight: 500; box-sizing: border-box">{big}</span>'
            f'<span style="font-size: 14px; color: var(--muted)">{small}</span></div>')

P3 = (
    '<header style="padding: 52px 20px 0; display: flex; justify-content: space-between; align-items: center">'
    f'<div style="display: flex; flex-direction: column"><span style="{EB}">Nike Move Bangkok</span>'
    '<span style="font-size: 24px; font-weight: 600; line-height: 1.25">You’re in, Best.</span></div>'
    f'<a href="{to("help")}" aria-label="ช่วยเหลือและกู้คืนบัตร" style="width: 44px; height: 44px; display: inline-flex; align-items: center; justify-content: center; border: 1px solid var(--line); border-radius: 999px; box-sizing: border-box">{ic("help", 18, 2)}</a>'
    '</header>'
    '<main style="flex: 1; min-height: 0; padding: 12px 20px 10px; display: flex; flex-direction: column; gap: 14px; overflow: hidden">'
    '<section class="nike" style="background: var(--bg); color: var(--fg); border-radius: 28px; padding: 18px; display: flex; flex-direction: column; align-items: center; gap: 10px">'
    f'<div style="width: 100%; display: flex; justify-content: space-between; align-items: center"><span style="display: inline-flex; align-items: center; gap: 8px; font-weight: 600">{nike_logo(24)}Move Pass</span>'
    f'<span style="display: inline-flex; align-items: center; gap: 6px; font-size: 14px">{dot("#CEFF00", 8)}พร้อมใช้</span></div>' +
    '<span style="background: #FFFFFF; border-radius: 20px; padding: 10px; display: flex">' + qr(200, 'QR Move Pass (ตัวอย่าง)') + '</span>'
    f'<span style="font-size: 20px; font-weight: 600; {MONO}">#NMV-03842</span>'
    '<span style="font-size: 14px; color: var(--muted)">ยื่น QR นี้ที่ทุกบูธ</span>'
    '<div style="display: flex; gap: 8px; width: 100%">'
    f'<button type="button" style="flex: 1; height: 44px; background: #CEFF00; color: #111111; border: 0; border-radius: 999px; font-weight: 600; font-size: 14px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 6px">{ic("download", 15, 2.2)}บันทึกบัตร</button>'
    '<button type="button" style="flex: 1; height: 44px; background: transparent; color: #FFFFFF; border: 1px solid #444444; border-radius: 999px; font-weight: 500; font-size: 14px; cursor: pointer">เพิ่มความสว่าง</button></div></section>'
    '<div style="display: flex; gap: 8px">' + badge('Half', 'กลุ่มของคุณ', True) + badge('B', 'โซนปล่อยตัว') + badge(str(N_STAGES), 'สเตจรอคุณ') + '</div>'
    f'<a href="{to("t5a")}" style="height: 56px; border-radius: 999px; background: var(--cta-bg); color: var(--cta-fg); display: flex; align-items: center; justify-content: center; gap: 8px; '
    f'font-size: 17px; font-weight: 500; text-decoration: none; flex: none">ถัดไป: Find your move{ic("arrow", 18, 2.4)}</a>'
    '</main>' + tabbar('pass')
)

# ------------------------------------------------------------------ P4 Journey hub (tab "Quest") — a route map of the stages
# Fun, but still soft UI: a winding track (done = solid ink, ahead = dashed), round stage stops,
# one Nike "next up" card and game chances shown as tokens.
def ring(done, total=N_STAGES, size=76):
    r = 32
    c = 2 * 3.14159 * r
    on = c * done / total
    return (f'<svg width="{size}" height="{size}" viewBox="0 0 76 76" aria-label="สำเร็จ {done} จาก {total} สเตจ" role="img" style="flex: none">'
            f'<circle cx="38" cy="38" r="{r}" fill="none" stroke="var(--track)" stroke-width="7"/>'
            f'<circle cx="38" cy="38" r="{r}" fill="none" stroke="var(--lime)" stroke-width="7" stroke-linecap="round" '
            f'stroke-dasharray="{on:.1f} {c:.1f}" transform="rotate(-90 38 38)"/>'
            f'<text x="38" y="44" text-anchor="middle" font-size="19" font-weight="600" fill="#FFFFFF">{done}/{total}</text></svg>')

# (code, title, sub, link key, icon, state, gives a chance?)
STOPS = [
    ('01–02', 'Register', 'เสร็จแล้ว 14:02', 'pass', 'check', 'done', False),
    ('03', 'Find your move', 'เลือกเกมที่บูธ · สแกน QR ดูผล', 't5a', 'game', 'now', False),
    ('04', 'Capture your move', 'QR → ตู้สแกน → ถ่าย → โหลดรูป', 'moments', 'spark', 'todo', False),
    ('05', 'Create your Nike world', 'อัปโหลดรูป · AI ทำให้', 't2a', 'ai', 'todo', False),
    ('06', 'Live Gallery', 'เลือกรูปในแท็บ Captures booth', 'moments', 'screen', 'todo', False),
    ('07', 'Move & play', 'เกมบนมือถือ · เล่นได้ไม่จำกัด', 't6a', 'game', 'todo', False),
    ('08', 'Your Nike profile', 'ข้อมูลของฉัน + ผลทุก Quest', 'rewards', 'users', 'todo', False),
]
ROUTE_W, STEP_Y, TOP = 350, 56, 26
XL, XR, LABEL_X = 30, 76, 112          # the track winds in a lane on the left; labels sit to its right

def route():
    pts = [((XL if i % 2 == 0 else XR), TOP + i * STEP_Y) for i in range(len(STOPS))]
    h = pts[-1][1] + TOP
    def seg(i):
        (x0, y0), (x1, y1) = pts[i], pts[i + 1]
        return f'C {x0} {y0 + 34} {x1} {y1 - 34} {x1} {y1} '
    done_d = f'M {pts[0][0]} {pts[0][1]} ' + seg(0)
    todo_d = f'M {pts[1][0]} {pts[1][1]} ' + ''.join(seg(i) for i in range(1, len(pts) - 1))
    svg = (f'<svg width="{LABEL_X}" height="{h}" viewBox="0 0 {LABEL_X} {h}" aria-hidden="true" style="position: absolute; left: 0; top: 0">'
           f'<path d="{todo_d}" fill="none" stroke="var(--line)" stroke-width="14" stroke-linecap="round"/>'
           f'<path d="{todo_d}" fill="none" stroke="var(--surface)" stroke-width="2" stroke-dasharray="6 8" stroke-linecap="round"/>'
           f'<path d="{done_d}" fill="none" stroke="var(--fg)" stroke-width="14" stroke-linecap="round"/></svg>')
    stops = ''
    for (code, title, sub, key, icon, state, chance), (x, y) in zip(STOPS, pts):
        if state == 'done':
            size, dot_st = 40, 'background: var(--fg); color: #FFFFFF'
        elif state == 'now':
            size, dot_st = 52, 'background: var(--lime); color: var(--fg); box-shadow: 0 0 0 6px var(--accent)'
        elif state == 'later':
            size, dot_st = 40, 'background: var(--bg); color: var(--muted); border: 1.5px dashed var(--fg-2)'
        else:
            size, dot_st = 40, 'background: var(--surface); color: var(--fg); border: 1px solid var(--line)'
        lab_pos = f'left: {LABEL_X}px; right: 0; text-align: left; align-items: flex-start'
        badge = (f'<span style="display: inline-flex; align-items: center; gap: 4px; height: 22px; padding: 0 8px; border-radius: 999px; '
                 f'background: var(--accent); font-size: 13px; font-weight: 500; color: var(--fg); white-space: nowrap">+1 สิทธิ์</span>') if chance else ''
        title_html = (f'<span style="display: inline-flex; align-items: center; gap: 6px; font-size: 15px; font-weight: 600; color: var(--fg)">'
                      f'{title}</span>')
        meta = f'<span style="display: inline-flex; align-items: center; gap: 6px; font-size: 13px; color: var(--muted); flex-wrap: wrap; line-height: 1.35">{code} · {sub}{badge}</span>'
        tag, href = ('a', f' href="{to(key)}"') if key else ('div', '')
        stops += (f'<{tag}{href} aria-label="{code} {title}" style="position: absolute; left: 0; right: 0; top: {y - 26}px; height: 52px; text-decoration: none; color: var(--fg)">'
                  f'<span style="position: absolute; left: {x - size // 2}px; top: {26 - size // 2}px; width: {size}px; height: {size}px; border-radius: 999px; '
                  f'display: flex; align-items: center; justify-content: center; box-sizing: border-box; {dot_st}">{ic(icon, 20 if state == "now" else 18, 2.2)}</span>'
                  f'<span style="position: absolute; top: 4px; {lab_pos}; display: flex; flex-direction: column; gap: 0">{title_html}{meta}</span></{tag}>')
    # finish flag at the end of the track
    return f'<div style="position: relative; width: 100%; height: {h}px; flex: none">{svg}{stops}</div>'

P4 = (
    '<header style="padding: 52px 20px 0; display: flex; justify-content: space-between; align-items: flex-start; gap: 12px">'
    f'<div style="display: flex; flex-direction: column; gap: 2px"><span style="{EB}; display: inline-flex; align-items: center; gap: 8px">{nike_logo(22)}Nike Move Bangkok</span>'
    f'<h1 style="{H1}; font-size: 28px">Your journey</h1></div></header>'
    f'<a href="{to("t5a")}" class="nike" style="margin: 14px 20px 0; background: var(--bg); color: var(--fg); border-radius: 24px; padding: 16px; display: flex; align-items: center; gap: 14px; text-decoration: none; flex: none">'
    f'{ring(2)}<span style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px"><span style="font-size: 13px; color: var(--muted)">ถัดไป · 03 Play</span>'
    '<span style="font-size: 22px; font-weight: 600; line-height: 1.2">Find your move</span>'
    '<span style="font-size: 13px; color: var(--muted)">Play Booth · Quiz 4 ข้อ</span></span>'
    f'<span style="width: 52px; height: 52px; border-radius: 999px; background: var(--lime); color: #111111; display: flex; align-items: center; justify-content: center; flex: none">{ic("arrow", 22, 2.4)}</span></a>'
    '<main style="flex: 1; min-height: 0; padding: 12px 20px 8px; display: flex; flex-direction: column; overflow: hidden">' +
    route() +
    '</main>' + tabbar('quests')
)

# ------------------------------------------------------------------ P5 Privacy (PDPA)
def toggle_row(title, sub, on=True):
    track = 'background: var(--prog)' if on else 'background: var(--track)'
    knob = 'right: 3px; background: var(--on-prog)' if on else 'left: 3px; background: var(--fg)'
    return ('<div style="display: flex; gap: 12px; align-items: flex-start">'
            f'<span style="flex: 1; display: flex; flex-direction: column; gap: 2px"><span style="font-size: 15px; font-weight: 700">{title}</span>'
            f'<span style="font-size: 13px; color: var(--muted)">{sub}</span></span>'
            f'<span role="switch" aria-checked="{"true" if on else "false"}" style="width: 48px; height: 28px; {track}; border-radius: 14px; position: relative; flex: none; margin-top: 2px">'
            f'<span style="position: absolute; top: 3px; width: 22px; height: 22px; border-radius: 50%; {knob}"></span></span></div>')

def bullet(icon, html):
    return note(icon, html, 'var(--fg-2)', 14)

P5 = (
    back_header('register', 'ความเป็นส่วนตัว (PDPA)') +
    '<main style="flex: 1; min-height: 0; padding: 12px 20px 16px; display: flex; flex-direction: column; gap: 10px; overflow: hidden">'
    f'<h1 style="{H1}; font-size: 30px">ข้อมูลของคุณ<br>ใช้ทำอะไรบ้าง</h1>' +
    card(
        f'<div style="display: flex; justify-content: space-between; align-items: center"><span style="font-size: 15px; font-weight: 700">แชร์ข้อมูลให้ Nike · v3.0</span>{chip("จำเป็นสำหรับงานนี้", "line")}</div>' +
        bullet('pass', '<b>Nike เห็น:</b> ชื่อเล่น เบอร์ (จาก CAPTURES ID) คำตอบของงานนี้ Move Type รูป/AI และคะแนนเกม — ไม่เห็นงานอื่นของคุณ') +
        bullet('check', '<b>ใช้เพื่อ:</b> ให้ทุกบูธจำคุณได้ ส่งรูป และสรุปสิ่งที่คุณเล่น') +
        bullet('lock', '<b>QR ไม่มีข้อมูลส่วนตัว</b> ใช้ได้เฉพาะงานนี้') +
        bullet('clock', '<b>เก็บถึง 24 ม.ค. 2570</b> แล้วลบอัตโนมัติ'),
        gap=10, pad='14px') +
    card(toggle_row('รับข่าวสารและข้อเสนอจาก Nike', 'ทาง SMS / LINE · v2.1 · ไม่บังคับ<br>ปิดได้ทุกเมื่อ', True) +
         '<div style="border-top: 1px solid var(--line)"></div>' +
         toggle_row('แสดงรูปบนจอ Live Gallery', 'เฉพาะรูปที่คุณเลือกส่ง · v1.0 · ไม่บังคับ<br>ปิดเมื่อไหร่ รูปจะออกจากจอทันที', False), gap=12, pad='14px') +
    '<a href="#request" style="background: var(--surface); padding: 12px 16px; display: flex; align-items: center; gap: 12px; text-decoration: none; color: var(--fg)">'
    '<span style="flex: 1; display: flex; flex-direction: column"><span style="font-size: 15px; font-weight: 700">ขอสำเนาหรือขอลบข้อมูล</span>'
    f'<span style="font-size: 13px; color: var(--muted)">ตอบกลับภายใน 30 วัน</span></span>{ic("chev", 18, 2.2)}</a>' +
    actions(btn('register', 'กลับไปสร้าง Move Pass')) +
    '</main>'
)

# ------------------------------------------------------------------ P6 Moments — 06 SHARE hub



def frame_tile(kind, name, selected=False, small=False):
    """Mock of a photo with a frame applied. kinds: half (from the register group), speed (move type), nike, plain."""
    photo = 'background: var(--media)'
    band = ''
    border = ''
    fs = 13 if small else 14
    if kind == 'half':
        band = (f'<span style="position: absolute; left: 0; right: 0; bottom: 0; height: 26%; background: #DEFF4C; color: #111111; display: flex; align-items: center; '
                f'justify-content: center; padding: 0 4px; font-size: {fs}px; font-weight: 600; white-space: nowrap">Half 21K</span>')
    elif kind == 'speed':
        border = 'box-shadow: inset 0 0 0 5px #111111'
        band = f'<span style="position: absolute; left: 5px; right: 5px; bottom: 5px; padding: 2px 0; background: #111111; color: #DEFF4C; text-align: center; font-size: {fs}px; font-weight: 600">Speed</span>'
    elif kind == 'nike':
        border = 'box-shadow: inset 0 0 0 5px #FFFFFF'
        band = f'<span style="position: absolute; left: 0; right: 0; bottom: 0; height: 24%; background: #FFFFFF; color: #111111; display: flex; align-items: center; justify-content: center; font-size: {fs}px; font-weight: 500">Nike Move</span>'
    ring = 'outline: 3px solid var(--fg); outline-offset: 2px' if selected else ''
    tile = (f'<span style="position: relative; display: block; aspect-ratio: 3 / 4; border-radius: 14px; overflow: hidden; {photo}; {border}; {ring}">'
            f'<span style="position: absolute; left: 50%; top: 32%; transform: translateX(-50%); color: var(--fg-2)">{ic("users", 22 if not small else 18, 1.8)}</span>{band}</span>')
    if small:
        return tile
    return (f'<button type="button" aria-pressed="{"true" if selected else "false"}" style="background: none; border: 0; padding: 4px 2px 0; display: flex; flex-direction: column; gap: 6px; '
            f'cursor: pointer; color: var(--fg); min-width: 0">{tile}<span style="font-size: 14px; font-weight: {600 if selected else 500}; text-align: center">{name}</span></button>')

# 27 Oct 2026 (Krit): no step tracker and no demo button — the tab just shows this event's points, a small drawing
# "show your QR to the booth camera", the QR, the frames, then the photos. Live Gallery is part of this tab: pick a photo,
# tick display consent, staff choose in the back office (B6).
BOOTH_ART = (
    '<svg viewBox="0 0 300 150" width="100%" style="display: block; max-height: 150px" aria-hidden="true">'
    '<circle cx="58" cy="30" r="3" fill="#DEFF4C"/><circle cx="128" cy="22" r="2" fill="#231F20" opacity="0.25"/><circle cx="282" cy="132" r="2.5" fill="#DEFF4C"/>'
    '<path d="M128 118l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#231F20" opacity="0.18"/>'
    '<path d="M210 44 L106 64 L106 118 Z" fill="#DEFF4C" opacity="0.6"/>'
    '<path d="M210 44 L106 64 M210 44 L106 118" stroke="#231F20" stroke-width="1.5" stroke-dasharray="4 5" opacity="0.35"/>'
    '<rect x="184" y="12" width="88" height="128" rx="20" fill="#231F20"/>'
    '<circle cx="228" cy="44" r="17" fill="#3A3536"/><circle cx="228" cy="44" r="10" fill="#111111" stroke="#DEFF4C" stroke-width="3"/><circle cx="224" cy="40" r="2.5" fill="#FFFFFF" opacity="0.8"/>'
    '<circle cx="256" cy="26" r="4" fill="#DEFF4C"/>'
    '<rect x="200" y="72" width="56" height="40" rx="9" fill="#F5F4EF"/>'
    '<circle cx="220" cy="88" r="2.4" fill="#231F20"/><circle cx="236" cy="88" r="2.4" fill="#231F20"/><path d="M218 96q10 8 20 0" stroke="#231F20" stroke-width="2.4" fill="none" stroke-linecap="round"/>'
    '<rect x="210" y="122" width="36" height="6" rx="3" fill="#5A5654"/>'
    '<g transform="rotate(-8 76 92)"><rect x="48" y="44" width="58" height="96" rx="12" fill="#FFFFFF" stroke="#231F20" stroke-width="3"/>'
    '<rect x="60" y="66" width="34" height="34" rx="4" fill="#FFFFFF" stroke="#231F20" stroke-width="2"/>'
    '<g fill="#231F20"><rect x="63" y="69" width="9" height="9" rx="1.5"/><rect x="82" y="69" width="9" height="9" rx="1.5"/><rect x="63" y="88" width="9" height="9" rx="1.5"/>'
    '<rect x="76" y="81" width="4" height="4"/><rect x="83" y="88" width="4" height="4"/><rect x="88" y="82" width="3" height="3"/><rect x="76" y="92" width="3" height="5"/></g>'
    '<rect x="66" y="112" width="22" height="5" rx="2.5" fill="#DEFF4C"/></g></svg>')


def photo_pick(i, label='', gif=False):
    inner = neon_tile('flex: 1', 'GIF') if gif else frame_tile('half', '', small=True)
    return (f'<div style="display: flex; flex-direction: column; gap: 4px; min-width: 0"><span style="display: flex; position: relative; aspect-ratio: 3 / 4; border-radius: 14px; overflow: hidden; {{{{ph{i}}}}}">{inner}</span>'
            f'<a href="#download" style="font-size: 12px; text-align: center; color: var(--fg-2); min-height: 44px; display: flex; align-items: center; justify-content: center; gap: 4px">{ic("download", 13, 2)}โหลด</a></div>')

P6 = (
    '<header style="padding: 52px 20px 0; display: flex; flex-direction: column; gap: 8px">'
    f'<div style="display: flex; justify-content: space-between; align-items: center">{captures_logo(32)}'
    f'<span style="{EB}; display: inline-flex; align-items: center; gap: 6px">× {nike_logo(20)}</span></div>'
    f'<h1 style="{H1}; font-size: 30px">Captures booth</h1></header>'
    '<main style="flex: 1; min-height: 0; padding: 12px 20px 14px; display: flex; flex-direction: column; gap: 12px; overflow: hidden">'
    # this event's points (27 Oct 2026: only Captures photos, Play and Game earn points)
    f'<a href="{to("points")}" class="nike" style="background: var(--bg); color: var(--fg); border-radius: 24px; padding: 14px 16px; display: flex; align-items: center; gap: 12px; text-decoration: none">'
    f'<span style="width: 44px; height: 44px; border-radius: 999px; background: var(--lime); color: #111111; display: flex; align-items: center; justify-content: center; flex: none">{ic("star", 20, 2)}</span>'
    '<span style="flex: 1; display: flex; flex-direction: column"><span style="font-size: 13px; color: var(--muted)">แต้มของงานนี้</span>'
    '<span style="font-size: 26px; font-weight: 600; line-height: 1.15">70 <span style="font-size: 15px; font-weight: 500">แต้ม</span></span>'
    f'<span style="font-size: 13px; color: var(--fg-2)">+20 แต้มทุกรอบที่ถ่าย · ถ่ายแล้ว 2 จาก 3 รอบ</span></span>{ic("chev", 16, 2)}</a>'
    # how the booth works: one drawing + the QR
    '<section aria-label="ใช้ตู้ยังไง" style="background: var(--surface); border-radius: 24px; padding: 16px; display: flex; flex-direction: column; gap: 12px">' + BOOTH_ART +
    '<b style="font-size: 18px; font-weight: 600; text-align: center">ยื่น QR ให้กล้องตู้สแกน</b>'
    '<span style="font-size: 14px; color: var(--fg-2); text-align: center">ตู้จำคุณได้เอง ถ่ายเสร็จ รูปส่งมาที่หน้านี้ ไม่ต้องกรอกอะไร</span>'
    '<div style="display: flex; align-items: center; gap: 14px; background: var(--bg); border-radius: 20px; padding: 12px">' + qr(96, 'QR สำหรับตู้ถ่ายรูป (ตัวอย่าง)', 4) +
    '<span style="display: flex; flex-direction: column; gap: 4px; min-width: 0"><b style="font-size: 15px; font-weight: 600">QR ของคุณ</b>'
    '<span style="font-size: 13px; color: var(--muted)">กรอบ Half 21K · Captures booth B-04</span></span></div></section>' +
    # frame (before the booth)
    '<div style="display: flex; justify-content: space-between; align-items: center; gap: 8px">'
    '<span style="font-size: 17px; font-weight: 600">เลือกกรอบรูป</span>' + chip('แนะนำจากกลุ่ม Half', 'accent') + '</div>'
    '<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px">' +
    frame_tile('half', 'Half 21K', True) + frame_tile('speed', 'Speed') + frame_tile('nike', 'Nike Move') + frame_tile('plain', 'ไม่มีกรอบ') + '</div>'
    # photos (after a booth session) + Live Gallery
    + (
        '<div style="display: flex; flex-direction: column; gap: 10px">'
        '<div style="display: flex; justify-content: space-between; align-items: center"><span style="font-size: 17px; font-weight: 600">รูปของคุณ · 14:15</span>'
        f'<a href="#download-all" style="font-size: 14px; font-weight: 500; min-height: 44px; display: inline-flex; align-items: center; gap: 6px">{ic("download", 16, 2)}โหลดทั้งหมด</a></div>'
        '<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px">' +
        photo_pick(1) + photo_pick(2) + photo_pick(3) + photo_pick(4, gif=True) + '</div>'
        # Live Gallery
        '<section style="background: var(--surface); border-radius: 24px; padding: 14px 16px; display: flex; flex-direction: column; gap: 10px">'
        '<div style="display: flex; justify-content: space-between; align-items: center; gap: 8px"><b style="font-size: 16px; font-weight: 600">ส่งขึ้นจอ Live Gallery</b>'
        + chip('06 Live Gallery', 'line') + '</div>'
        '<sc-if value="{{notSent}}" hint-placeholder-val="{{true}}"><div style="display: flex; flex-direction: column; gap: 10px">'
        '<span style="font-size: 14px; color: var(--muted)">แตะรูปที่อยากให้ขึ้นจอในงาน (เลือกแล้ว: รูป 3) ทีมงานจะเลือกรูปขึ้นจออีกที</span>'
        '<button type="button" role="checkbox" aria-checked="{{lgAria}}" onClick="{{lgToggle}}" style="background: var(--bg); border: 1px solid {{lgLine}}; border-radius: 16px; padding: 12px; '
        'display: flex; gap: 10px; align-items: flex-start; text-align: left; color: var(--fg); cursor: pointer; width: 100%; box-sizing: border-box">'
        '<span style="width: 22px; height: 22px; border-radius: 7px; flex: none; display: inline-flex; align-items: center; justify-content: center; box-sizing: border-box; {{lgBox}}">'
        f'<sc-if value="{{{{lgOn}}}}" hint-placeholder-val="{{{{false}}}}">{ic("check", 13, 3)}</sc-if></span>'
        '<span style="display: flex; flex-direction: column; gap: 2px"><b style="font-size: 14px; font-weight: 600">ยินยอมให้แสดงรูปนี้บนจอ Live Gallery</b>'
        '<span style="font-size: 13px; color: var(--muted)">คนในงานจะเห็นรูปนี้ · ไม่แสดงชื่อเต็มหรือเบอร์ · ถอนได้ทุกเมื่อ · v1.0</span></span></button>'
        '<sc-if value="{{lgOn}}" hint-placeholder-val="{{false}}"><button type="button" onClick="{{lgSend}}" style="height: 48px; width: 100%; background: var(--cta-bg); color: var(--cta-fg); border: 0; '
        f'border-radius: 999px; font-size: 15px; font-weight: 500; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px">{ic("screen", 16, 2)}ส่งรูป 3 ขึ้น Live Gallery</button></sc-if>'
        '<sc-if value="{{lgOff}}" hint-placeholder-val="{{true}}"><span style="font-size: 13px; color: var(--muted)">ติ๊กยินยอมก่อน ถึงจะส่งได้</span></sc-if>'
        '</div></sc-if>'
        '<sc-if value="{{sent}}" hint-placeholder-val="{{false}}">'
        f'<div style="display: flex; align-items: center; gap: 10px; font-size: 14px">{dot("var(--warn-fg)", 8)}<span><b>ส่งแล้ว · รอทีมงานเลือก</b><br><span style="color: var(--muted)">ถ้าได้ขึ้นจอ เราจะแจ้งในหน้านี้ · <a href="{to("privacy")}" style="color: var(--fg-2)">ถอนความยินยอม</a></span></span></div>'
        '</sc-if></section></div>')
    + '</main>' + tabbar('moments')
)

P6_JS = """    const lg = !!this.state.lg, sent = !!this.state.sent;
    const cap = { lgOn: lg, lgOff: !lg, lgAria: lg ? 'true' : 'false', lgLine: lg ? 'var(--fg)' : 'var(--line)',
      lgBox: lg ? 'background: var(--prog); color: var(--on-prog)' : 'border: 1.5px solid var(--fg-2)',
      lgToggle: () => this.setState({ lg: !lg }), lgSend: () => this.setState({ sent: true }), sent, notSent: !sent };
    for (let i = 1; i <= 4; i++) { cap['ph' + i] = i === 3 ? 'outline: 3px solid var(--fg); outline-offset: -3px' : ''; }
"""

# ------------------------------------------------------------------ P7 Profile tab (CRM) — was Rewards
# 22 Oct 2026 (Krit): no rewards or points. The tab is the guest's CRM page: what they did today (stats + recent
# activity, full summary in P10) and promotions from the brand, matched to their interests — marketing consent only.


def stat(big, small):
    return (f'<div style="flex: 1; min-width: 0; background: var(--surface); border-radius: 20px; padding: 12px; display: flex; flex-direction: column; gap: 2px">'
            f'<span style="font-family: {FONT_HEAD}; font-size: 24px; font-weight: 500; line-height: 1.15; font-variant-numeric: tabular-nums">{big}</span>'
            f'<span style="font-size: 13px; color: var(--muted); line-height: 1.3">{small}</span></div>')

def activity(time, stage, result, first=False):
    line = '' if first else 'border-top: 1px solid var(--line); '
    return (f'<div style="{line}display: flex; align-items: center; gap: 10px; padding: 7px 0; font-size: 14px">'
            f'<span style="width: 42px; flex: none; color: var(--muted); font-variant-numeric: tabular-nums">{time}</span>'
            f'<span style="flex: none; color: var(--fg-2)">{stage}</span><span style="flex: 1; min-width: 0; text-align: right; font-weight: 600">{result}</span></div>')

# ------------------------------------------------------------------ P8 Help & recover pass
def otp(code):
    return ('<div style="display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 6px">' +
            ''.join(f'<span style="height: 52px; border: {"2px solid var(--accent-line)" if i == len(code) else "1px solid var(--line-2)"}; background: var(--field); '
                    f'display: flex; align-items: center; justify-content: center; {MONO}; font-size: 22px; font-weight: 700; box-sizing: border-box">{c}</span>'
                    for i, c in enumerate(code.ljust(6))) + '</div>')

def faq(q, a):
    return (f'<div style="display: flex; flex-direction: column; gap: 2px; padding: 10px 0; border-top: 1px solid var(--line)">'
            f'<span style="font-size: 14px; font-weight: 700">{q}</span><span style="font-size: 13px; color: var(--muted)">{a}</span></div>')

P8 = (
    back_header('pass', 'ช่วยเหลือ') +
    '<main style="flex: 1; min-height: 0; padding: 18px 20px 24px; display: flex; flex-direction: column; gap: 14px; overflow: hidden">'
    f'<div style="display: flex; flex-direction: column; gap: 4px"><h1 style="{H1}; font-size: 30px">กู้คืน Move Pass</h1>'
    f'<span style="font-size: 14px; color: var(--muted)">เราส่งรหัส 6 หลักทาง SMS ไปที่ <b style="{MONO}; color: var(--fg)">081-•••-4821</b> แล้ว ลิงก์เดิมจะหมดอายุ แต่ทุกอย่างที่คุณเล่นและถ่ายยังอยู่ครบ</span></div>' +
    otp('4829') +
    '<div style="display: flex; justify-content: space-between; font-size: 13px; color: var(--muted)"><span>ไม่ได้รับรหัส?</span>'
    f'<span>ส่งอีกครั้งได้ใน <b style="{MONO}; color: var(--fg)">0:42</b></span></div>' +
    btn('pass', 'ยืนยันรหัส · เปิด Move Pass') +
    f'<section style="display: flex; flex-direction: column; padding-top: 4px"><span style="{EBF}; padding-bottom: 4px">คำถามที่พบบ่อย</span>' +
    faq('Move Pass ใช้ที่ไหนได้บ้าง?', 'ทุกบูธในงาน สแกนครั้งเดียว บูธจำคุณได้ ไม่ต้องกรอกซ้ำ') +
    faq('ถ่ายรูปหรือ AI ไม่สำเร็จ ทำยังไง?', 'ลองใหม่ได้ฟรีทันที ไม่ต้องลงทะเบียนใหม่') +
    faq('ดูสรุปสิ่งที่เล่นได้ที่ไหน?', 'แท็บโปรไฟล์ — มีทุกสเตจ คะแนนเกม คำตอบ Quiz และแต้มของงาน') +
    '</section>' +
    '<span style="margin-top: auto; font-size: 12px; color: var(--faint); text-align: center">ยังติดปัญหา? ติดต่อเจ้าหน้าที่ที่ Register Booth ได้ตลอดงาน</span>'
    '</main>'
)

# ------------------------------------------------------------------ P9 States (wide board)
def state_panel(label, inner, pad=True):
    p = 'padding: 72px 24px 28px; ' if pad else ''
    return ('<div style="width: 420px; display: flex; flex-direction: column; gap: 10px">'
            '<span style="font-size: 12px; color: var(--fg-2); font-weight: 700">%s</span>'
            '<div style="flex: 1; background: var(--bg); color: var(--fg); border: 1px solid var(--line); %sdisplay: flex; flex-direction: column; gap: 18px; box-sizing: border-box; overflow: hidden">%s</div></div>'
            % (label, p, inner))

def state_icon(icon, tone):
    return ('<span style="width: 56px; height: 56px; background: var(--%s-bg); color: var(--%s-fg); display: inline-flex; align-items: center; justify-content: center">%s</span>'
            % (tone, tone, ic(icon, 28, 2.5)))

H2S = H1 + '; font-size: 34px'
PS = 'margin: 0; font-size: 15px; color: var(--fg-2)'
FIELD9 = FIELD.replace('; width: 100%', '')

S_DUP = (state_icon('info', 'warn') +
         f'<h2 style="{H2S}">เบอร์นี้มี Move Pass แล้ว</h2>'
         f'<p style="{PS}">เราเพิ่งส่ง Move Pass เดิมไปที่ <b style="{MONO}; color: var(--fg)">081-•••-4821</b> ทาง SMS อีกครั้ง ไม่มีการสร้างบัตรใบที่สอง ทุกอย่างที่เล่นไว้ยังอยู่</p>'
         f'<div style="background: var(--surface); padding: 14px; font-size: 13px; color: var(--muted)">สร้างเมื่อ 24 ต.ค. · 14:02 · Move Pass <span style="{MONO}; color: var(--fg)">#NMV-03842</span></div>' +
         actions(btn('pass', 'เปิด Move Pass ของฉัน'), btn('register', 'ไม่ใช่คุณ? ใช้เบอร์อื่น', 'secondary')))
S_EXP = (state_icon('x', 'bad') +
         f'<h2 style="{H2S}">ลิงก์นี้หมดอายุแล้ว</h2>'
         f'<p style="{PS}">มีการออก Move Pass ลิงก์ใหม่ให้คุณแล้ว (ขอส่งซ้ำเมื่อ 15:20) ข้อมูลทั้งหมดยังอยู่ครบ — เปลี่ยนแค่ลิงก์</p>'
         f'<label style="display: flex; flex-direction: column; gap: 6px"><span style="font-size: 13px; color: var(--muted)">เบอร์มือถือที่ใช้ลงทะเบียน</span><input type="tel" value="081-234-4821" style="{FIELD9}"></label>' +
         actions(btn('help', 'ส่งลิงก์ใหม่ทาง SMS'),
                 '<span style="font-size: 12px; color: var(--faint); text-align: center">หรือให้เจ้าหน้าที่ที่ Register Booth ช่วยออกบัตรใหม่</span>'))
S_OFF = ('<div style="margin-top: 56px; background: var(--warn-bg); color: var(--warn-fg); padding: 10px 24px; display: flex; align-items: center; gap: 10px; font-size: 13px; font-weight: 700">'
         '<span style="width: 8px; height: 8px; border-radius: 50%; background: var(--warn-fg); flex: none"></span>คุณออฟไลน์อยู่ · ซิงก์ล่าสุด 14:20 · Move Pass ยังใช้ได้</div>'
         '<div style="padding: 0 24px 28px; display: flex; flex-direction: column; gap: 14px; flex: 1">'
         '<div style="background: var(--pass-bg); color: var(--pass-fg); padding: 14px; display: flex; align-items: center; gap: 14px">' + qr(84, 'QR Move Pass ที่บันทึกไว้ (ตัวอย่าง)', 3) +
         '<span style="display: flex; flex-direction: column"><span style="font-size: 12px; color: var(--pass-muted); font-weight: 700">NIKE MOVE PASS · บันทึกในเครื่อง</span>'
         f'<span style="{MONO}; font-size: 16px; font-weight: 700">#NMV-03842</span><span style="font-size: 12px; color: var(--pass-muted)">ทุกบูธยังสแกนได้ตามปกติ</span></span></div>'
         f'<span style="{EBF}">Quest · ข้อมูลเมื่อ 14:20</span>'
         f'<div style="background: var(--surface); padding: 12px 14px; display: flex; align-items: center; gap: 12px"><span style="width: 36px; height: 36px; background: var(--prog); color: var(--on-prog); display: inline-flex; align-items: center; justify-content: center; flex: none">{ic("check", 16, 3)}</span><span style="flex: 1; font-size: 14px; font-weight: 700">04 CAPTURE YOUR MOVE</span></div>'
         f'<div style="background: var(--surface); padding: 12px 14px; display: flex; align-items: center; gap: 12px"><span style="width: 36px; height: 36px; border: 1px dashed var(--faint); display: inline-flex; flex: none; box-sizing: border-box"></span><span style="flex: 1; font-size: 14px; font-weight: 700">05 AI · รูปและวิดีโอ</span>{chip("รอซิงก์", "warn")}</div>'
         '<p style="margin: 0; font-size: 13px; color: var(--muted)">รูป AI ทำเสร็จที่บูธแล้ว จะขึ้นในแท็บ Captures booth เมื่อกลับมาออนไลน์</p>' +
         actions(btn('#retry', 'ลองอีกครั้ง', 'secondary', 'refresh')) + '</div>')
S_EARLY = (f'<span style="{EB}">NIKE — UNLOCK YOUR MOVE</span>'
           f'<h2 style="{H2S}">สร้าง Move Pass สำเร็จ<br>งานเริ่ม {hl("ส. 24 ต.ค. 11:00 น.")}</h2>'
           f'<p style="{PS}">Move Pass ของคุณพร้อมแล้ว บูธทั้งหมดจะเปิดเมื่อเริ่มงาน — ตอนนี้ยังไม่ต้องทำอะไร</p>'
           '<div style="display: flex; gap: 8px">' + ''.join(
               '<div style="flex: 1; background: var(--surface); padding: 12px; display: flex; flex-direction: column"><span style="font-size: 24px; font-weight: 800; line-height: 1.1">%s</span><span style="font-size: 12px; color: var(--muted); font-weight: 600">%s</span></div>' % (n, u)
               for n, u in [('2', 'วัน'), ('16', 'ชั่วโมง'), ('18', 'นาที')]) + '</div>'
           f'<div style="border: 1px dashed var(--line-2); padding: 18px; display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; color: var(--faint)">{ic("bolt", 24, 2)}<span style="font-size: 13px; color: var(--muted)">{N_STAGES} สเตจ · 7 บูธ รอคุณอยู่</span></div>' +
           actions(btn('pass', 'บันทึก Move Pass', 'secondary'), '<span style="font-size: 12px; color: var(--faint); text-align: center">เพิ่มลงปฏิทิน · ลานกิจกรรมสยามสแควร์ · 11:00–21:00 น.</span>'))

P9 = ('<div class="pt th phone" style="width: 1880px; height: 900px; background: var(--bg); color: var(--fg); padding: 32px 40px 40px; box-sizing: border-box; display: flex; flex-direction: column; gap: 20px">'
      '<div style="display: flex; justify-content: space-between; align-items: baseline"><h1 style="margin: 0; font-size: 24px; font-weight: 800">กรณีพิเศษฝั่งผู้ร่วมงาน</h1>'
      '<span style="font-size: 13px; color: var(--fg-2)">ทุกกรณียังใช้ Move Pass ได้ และบอกขั้นตอนถัดไปเสมอ</span></div>'
      '<div style="display: flex; gap: 40px; flex: 1; min-height: 0">' +
      state_panel('ลงทะเบียนซ้ำ · ส่ง Move Pass เดิมซ้ำ', S_DUP) +
      state_panel('ลิงก์หมดอายุ · ออกลิงก์ใหม่แล้ว', S_EXP) +
      state_panel('ออฟไลน์ · บัตรบันทึกในเครื่อง', S_OFF, pad=False) +
      state_panel('ลงทะเบียนล่วงหน้า · งานยังไม่เริ่ม', S_EARLY) +
      '</div></div>')

# ------------------------------------------------------------------ helpers for the P7 Profile page (08 CRM summary)
# 22 Oct 2026: summary first. Step 1 shows everything Best played today and every quiz answer, step 2 asks what
# to see next (the only new question), step 3 is saved → the Profile tab. No rewards or offers to unlock (22 Oct 2026).

# What Best did, stage by stage (stage, result). Times sit in the card header.
PLAYED = [
    ('02 Register', 'Half 21K · 3–4 ครั้ง/สัปดาห์'),
    ('03 Play', 'Touch Reaction 32 · Speed'),
    ('04 Capture', '4 รูป · กรอบ Half 21K'),
    ('05 AI', 'City Runner · รูป + วิดีโอ'),
    ('06 Live Gallery', 'ขึ้นจอแล้ว 14:30'),
    ('07 Game', 'Tap challenge 8,420'),
]

def played_row(stage, result, first=False):
    line = '' if first else 'border-top: 1px solid var(--line); '
    return (f'<div style="{line}display: flex; align-items: center; gap: 10px; padding: 6px 0; font-size: 14px; line-height: 1.35">'
            f'<span style="width: 22px; height: 22px; border-radius: 999px; background: var(--prog); color: var(--on-prog); display: inline-flex; align-items: center; justify-content: center; flex: none">{ic("check", 12, 3)}</span>'
            f'<span style="flex: none; color: var(--fg-2)">{stage}</span>'
            f'<span style="flex: 1; min-width: 0; font-weight: 600; text-align: right">{result}</span></div>')

def answer_row(n, q, a, first=False):
    line = '' if first else 'border-top: 1px solid var(--line); '
    return (f'<div style="{line}display: flex; gap: 10px; padding: 5px 0; line-height: 1.35">'
            f'<span style="width: 22px; height: 22px; border-radius: 999px; background: var(--accent); display: inline-flex; align-items: center; justify-content: center; flex: none; font-size: 13px; font-weight: 600">{n}</span>'
            f'<span style="display: flex; flex-direction: column"><span style="font-size: 14px; color: var(--muted)">{q}</span><span style="font-size: 15px; font-weight: 600">{a}</span></span></div>')

def section_head(title, right=''):
    return (f'<div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px; padding-bottom: 4px">'
            f'<span style="font-size: 16px; font-weight: 600">{title}</span><span style="font-size: 14px; color: var(--muted)">{right}</span></div>')

PRIMARY_BTN = ('height: 56px; background: var(--cta-bg); color: var(--cta-fg); border: 0; border-radius: 999px; font-weight: 500; font-size: 17px; '
               'cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px')
GHOST_BTN = ('height: 56px; padding: 0 20px; background: transparent; color: var(--fg); border: 1px solid var(--line); border-radius: 999px; '
             'font-weight: 500; font-size: 15px; cursor: pointer')

# ------------------------------------------------------------------ P7 Profile — the one profile page (tab + 08 CRM)
# 23 Oct 2026 (Krit): fixed to what the guest registered (read-only) + results from each quest that is switched on,
# then the points of this event. No offers block since 27 Oct 2026 (Krit). No questions here — interests are asked at registration.
def reg_row(k, v):
    return (f'<div style="display: flex; justify-content: space-between; gap: 12px; padding: 7px 0; border-top: 1px solid var(--line); font-size: 14px">'
            f'<span style="color: var(--muted)">{k}</span><b style="font-weight: 600; text-align: right">{v}</b></div>')

def quest_card(code, name, result, detail, link=None, link_label=''):
    lk = (f'<a href="{to(link)}" style="font-size: 13px; color: var(--fg-2); min-height: 44px; align-self: flex-start; display: inline-flex; align-items: center; gap: 4px">{link_label} →</a>') if link else ''
    return (f'<div style="display: flex; gap: 12px; padding: 10px 0; border-top: 1px solid var(--line)">'
            f'<span style="width: 30px; height: 30px; border-radius: 999px; background: var(--prog); color: var(--on-prog); display: flex; align-items: center; justify-content: center; '
            f'font-size: 12px; font-weight: 600; flex: none">{code}</span><div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px">'
            f'<div style="display: flex; justify-content: space-between; gap: 8px; align-items: baseline"><span style="font-size: 14px; color: var(--fg-2)">{name}</span>'
            f'<b style="font-size: 15px; font-weight: 600; text-align: right">{result}</b></div>'
            f'<span style="font-size: 13px; color: var(--muted); line-height: 1.4">{detail}</span>{lk}</div></div>')

P7 = (
    tab_header('โปรไฟล์ของฉัน', chip('Speed · Half 21K', 'accent')) + '</header>'
    '<main style="flex: 1; min-height: 0; padding: 14px 20px 16px; display: flex; flex-direction: column; gap: 12px; overflow: hidden">' +
    card(section_head('ข้อมูลกลาง · CAPTURES ID', f'<a href="{to("me")}" style="display: inline-flex; align-items: center; gap: 4px; color: var(--fg-2); min-height: 44px; min-width: 44px; justify-content: flex-end">แก้ไข{ic("chev", 13, 2)}</a>') +
         reg_row('ชื่อเล่น', 'Best') + reg_row('เบอร์มือถือ', '081-•••-4821') +
         '<span style="font-size: 13px; color: var(--muted); padding-top: 6px">ใช้กับทุกงาน · Nike เห็นเพราะคุณยินยอมแชร์ (v3.0)</span>', gap=0, pad='12px 16px 12px') +
    card(section_head('ข้อมูลงานนี้', f'<span style="display: inline-flex; align-items: center; gap: 4px">{ic("lock", 13, 2)}แก้ไขไม่ได้</span>') +
         reg_row('Move Pass', '#NMV-03842') +
         reg_row('ระยะที่วิ่ง', 'Half 21K') + reg_row('วิ่งบ่อยแค่ไหน', '3–4 ครั้ง/สัปดาห์') + reg_row('กลุ่ม · โซนปล่อยตัว', 'Half · โซน B') +
         '<div style="padding: 8px 0 2px; border-top: 1px solid var(--line); display: flex; flex-direction: column; gap: 6px"><span style="font-size: 14px; color: var(--muted)">ความสนใจ</span>'
         '<div style="display: flex; flex-wrap: wrap; gap: 6px">' + ''.join(chip(i) for i in ['Running', 'Sneakers', 'Nike events']) + '</div></div>'
         '<span style="font-size: 13px; color: var(--muted); padding-top: 6px">ข้อมูลผิด? แจ้งทีมงานที่ Register Booth</span>', gap=0, pad='12px 16px 12px') +
    f'<a href="{to("points")}" class="nike" style="background: var(--bg); color: var(--fg); border-radius: 24px; padding: 14px 16px; display: flex; align-items: center; gap: 12px; text-decoration: none">'
    f'<span style="flex: 1; display: flex; flex-direction: column"><span style="font-size: 13px; color: var(--muted)">แต้มของงานนี้</span>'
    f'<span style="font-size: 26px; font-weight: 600">70 <span style="font-size: 15px; font-weight: 500">แต้ม</span></span></span>'
    f'<span style="height: 44px; padding: 0 16px; border-radius: 999px; background: var(--cta-bg); color: var(--cta-fg); display: inline-flex; align-items: center; gap: 6px; font-size: 15px; font-weight: 500">แลกคูปอง{ic("chev", 14, 2.2)}</span></a>' +
    card(section_head('ผลจากแต่ละ Quest', f'6 จาก {N_STAGES} สเตจ') +
         quest_card('03', 'Play', f'{hl("Speed")} 75%', 'Touch Reaction 32 ครั้ง · Quiz 4 ข้อ: ' + ' · '.join(a for _q, a in QUIZ[:2]) + ' …') +
         quest_card('04', 'Capture', '4 รูป + GIF', 'กรอบ Half 21K · พิมพ์ 1 ใบ · 14:15', 'moments', 'ดาวน์โหลดรูป') +
         quest_card('05', 'AI', 'City Runner', 'รูป AI + วิดีโอ 6 วินาที · 14:20', 't2c', 'ดาวน์โหลด') +
         quest_card('06', 'Live Gallery', 'ขึ้นจอแล้ว', 'รูป 3 · ทีมงานเลือกขึ้นจอ 14:30', 'moments', 'ดูในแท็บ Captures booth') +
         quest_card('07', 'Game', 'Tap challenge 8,420', 'ความเร็ว 8,420 · ความไว 241 ms · ความจำ — · เล่นสนุก ไม่มีคะแนน', 't6c', 'ดูผลเกม'),
         gap=0, pad='12px 16px 6px') +
    '</main>' + tabbar('rewards')
)

def build():
    write_screen('P1-Landing', 'Campaign landing — 01 Attract', P1)
    write_screen('P2-Register', 'Create your Move Pass — 02 Register (6 steps)', P2, state={'step': 1}, js=P2_JS, ret='...reg')
    write_screen('P3-Pass', 'Nike Move Pass', P3)
    write_screen('P4-Quests', 'Quest — your move journey', P4)
    write_screen('P5-Privacy', 'Privacy and consent (PDPA)', P5, h=880)
    write_screen('P6-Moments', 'Captures booth — 04 Capture (points, QR to the booth camera, photos) + 06 Live Gallery', P6, h=1500, state={'lg': False, 'sent': False}, js=P6_JS, ret='...cap')
    write_screen('P7-Rewards', 'Profile — common details (CAPTURES ID) + event details + points + results per quest', P7, h=1500)
    write_screen('P8-Help', 'Help and recover Move Pass', P8)
    write_screen('P9-States', 'Participant edge states', P9, w=1880, h=900, raw_root=True)

if __name__ == '__main__':
    build()
