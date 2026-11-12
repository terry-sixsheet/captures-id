"""Guest-facing booth screens from the PDF (portrait kiosk / LED, 720 × 1280, dark only):
K1 Attract · K2 Capture · K3 AI World · K4 Game. Each one recognises the guest from the Move Pass QR."""
from lib import *

W, H = 720, 1280
BIG = H1 + '; font-style: italic'

def booth_head(label, right=''):
    return (f'<header style="padding: 36px 40px 0; display: flex; justify-content: space-between; align-items: center">'
            f'<span style="display: inline-flex; align-items: center; gap: 14px">{nike_logo(44)}<span style="{EB}; font-size: 14px">{label}</span></span>{right}</header>')

def greet(stage):
    return (f'<div style="display: flex; align-items: center; gap: 16px; background: var(--surface); padding: 16px 20px">'
            f'<span style="width: 64px; height: 80px; display: flex; flex: none">{media("ล่าสุด", True, "flex: 1", "4 / 5")}</span>'
            f'<span style="flex: 1; display: flex; flex-direction: column"><span style="font-size: 30px; font-weight: 900; font-style: italic">WELCOME BACK, BEST</span>'
            f'<span style="font-size: 16px; color: var(--muted)">สแกน Move Pass แล้ว · {stage}</span></span>{chip("MOVE TYPE: SPEED", "accent")}</div>')


def flow_strip(items, now):
    return ('<div style="display: grid; grid-template-columns: repeat(%d, minmax(0, 1fr)); gap: 6px">' % len(items) +
            ''.join(f'<div style="padding: 12px; background: {"var(--accent)" if i == now else "var(--surface)"}; color: {"var(--fg)" if i == now else "var(--muted)"}; display: flex; flex-direction: column">'
                    f'<span style="{MONO}; font-size: 13px; font-weight: 700">0{i + 1}</span><span style="font-size: 15px; font-weight: 800; font-style: italic">{t}</span></div>'
                    for i, t in enumerate(items)) + '</div>')

def note_box(text):
    return (f'<div style="border: 1px dashed var(--line-2); padding: 12px 16px; font-size: 14px; color: var(--faint)">'
            f'<b style="color: var(--muted); margin-right: 6px">หมายเหตุดีไซน์</b>{text}</div>')

def big_btn(label, icon='arrow'):
    return (f'<span style="height: 96px; background: var(--cta-bg); color: var(--cta-fg); display: flex; align-items: center; justify-content: center; gap: 14px; '
            f'font-size: 32px; font-weight: 900; font-style: italic">{label}{ic(icon, 34, 2.6)}</span>')

def booth_main(inner, gap=24):
    return f'<main style="flex: 1; min-height: 0; padding: 32px 40px 40px; display: flex; flex-direction: column; gap: {gap}px; position: relative">{inner}</main>'

# ------------------------------------------------------------------ K1 Attract — 01 ATTRACT · ENTER THE NIKE WORLD
K1 = (
    ''.join(f'<span aria-hidden="true" style="position: absolute; left: -100px; top: {t}px; width: 1000px; height: {h}px; background: var(--speed); opacity: {o}; transform: rotate(-12deg)"></span>'
            for t, h, o in [(520, 6, 0.6), (560, 3, 0.35), (600, 2, 0.2), (900, 4, 0.3)]) +
    booth_head('01 · ATTRACT', chip('LED แนวตั้ง', 'line')) +
    booth_main(
        f'<span style="{EB}; font-size: 16px">NIKE — UNLOCK YOUR MOVE</span>'
        f'<h1 style="{BIG}; font-size: 128px; line-height: 1 !important">UNLOCK<br>YOUR<br>{hl("MOVE")}</h1>'
        '<div style="display: flex; align-items: center; gap: 16px"><span style="height: 4px; width: 64px; background: var(--accent)"></span>'
        '<span style="font-size: 44px; font-weight: 900; font-style: italic">HOW DO YOU MOVE?</span></div>'
        '<span style="font-size: 20px; color: var(--muted)">ภาพนักกีฬาเคลื่อนไหว · รองเท้าวิ่ง · เส้นความเร็ว — เปลี่ยนข้อความทุก 3–5 วินาที</span>' +
        f'<div style="margin-top: auto; display: flex; flex-direction: column; gap: 16px">{big_btn("START EXPERIENCE")}'
        '<div style="display: flex; align-items: center; gap: 16px; background: var(--surface); padding: 20px 24px">'
        f'<span style="{MONO}; font-size: 18px; color: var(--accent-text); font-weight: 700">STEP 01</span>'
        '<span style="flex: 1; font-size: 24px; font-weight: 900; font-style: italic">CREATE YOUR NIKE MOVE PASS</span>'
        f'<span style="display: inline-flex; align-items: center; gap: 8px; font-size: 18px; font-weight: 700; color: var(--accent-text)">Register Booth{ic("arrow", 28, 2.6)}</span></div></div>' +
        note_box('ยังไม่ให้สแกนที่จอนี้ เพื่อลดขั้นตอน · ใช้เซนเซอร์ให้กราฟิกวิ่งตามคนที่เดินผ่าน') +
        sim('landing', 'ดูหน้าเดียวกันบนมือถือ · P1'),
        gap=22)
)

# ------------------------------------------------------------------ K2 Capture — 04 CAPTURE · CHOOSE YOUR SHOT
K3 = (
    booth_head('05 · AI BOOTH', chip('ONLINE', 'ok')) +
    booth_main(
        greet('เลือกรูปหรือถ่ายที่นี่') +
        f'<h1 style="{BIG}; font-size: 64px">Create your<br>{hl("Nike world")}</h1>'
        '<div style="height: 360px; display: flex">' + neon_tile('flex: 1', 'City Runner · ลุคของงานนี้', True) + '</div>'
        '<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px">' +
        big_btn('ถ่ายรูปที่นี่', 'camera') + big_btn('ใช้รูปจาก Captures booth', 'spark') + '</div>' +
        flow_strip(['ถ่ายรูป / เลือกรูป', 'AI ทำงาน 5–10 วิ', 'รูป + วิดีโอ', 'ดาวน์โหลดในมือถือ'], 0) +
        note_box('หน้าเดียวกับบนมือถือ (custom page ของงาน) — บูธนี้มีไว้สำหรับคนที่อยากถ่ายรูปใหม่ที่นี่') +
        sim('t2a', 'ดูสิ่งที่ผู้ร่วมงานเห็นบนมือถือ · T2'),
        gap=20)
)

# ------------------------------------------------------------------ K4 Game — 07 GAME · MOVE & PLAY (free play, no prizes — 22 Oct 2026)
def chance(label, when):
    return (f'<div style="background: var(--surface); padding: 18px; display: flex; flex-direction: column; gap: 8px">'
            f'<span style="width: 44px; height: 44px; background: var(--prog); color: var(--on-prog); display: inline-flex; align-items: center; justify-content: center">{ic("check", 24, 3)}</span>'
            f'<span style="font-size: 26px; font-weight: 900; font-style: italic">{label}</span><span style="font-size: 15px; color: var(--muted)">{when}</span></div>')

def tier(score, prize):
    return (f'<div style="display: flex; justify-content: space-between; padding: 14px 18px; background: var(--surface); font-size: 22px">'
            f'<span style="{MONO}; font-weight: 700">{score}</span><b style="font-style: italic">{prize}</b></div>')

K4_IDLE = (
    greet('14:30') +
    f'<h1 style="{BIG}; font-size: 80px">Ready to<br>{hl("move & play?")}</h1>'
    '<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px">' +
    chance('10 วินาที', 'แตะให้เร็วที่สุด') + chance('เล่นได้ไม่จำกัด', 'เล่นฟรี ไม่มีของรางวัล') + chance('เข้าโปรไฟล์', 'เก็บคะแนนดีที่สุด') + '</div>'
    '<div style="display: flex; flex-direction: column; gap: 4px"><span style="font-size: 36px; font-weight: 900; font-style: italic">10 SEC CHALLENGE</span>'
    '<span style="font-size: 20px; color: var(--muted)">TAP AS FAST AS YOU CAN — แตะให้เร็วที่สุดใน 10 วินาที</span></div>'
    '<div style="display: flex; flex-direction: column; gap: 6px">' + tier('ดีที่สุดของคุณ', '8,420') + tier('ครั้งล่าสุด', '7,950 · 14:29') + '</div>'
    '<button type="button" onClick="{{start}}" style="margin-top: auto; height: 96px; border: 0; background: var(--cta-bg); color: var(--cta-fg); display: flex; align-items: center; justify-content: center; gap: 14px; font-size: 32px; font-weight: 600; cursor: pointer">'
    f'START{ic("bolt", 34, 2.6)}</button>'
)
# 27 Oct 2026: START plays the game on the big screen — 3-2-1, tap for 10 seconds, the result goes to the guest's profile.
K4 = (
    booth_head('07 · GAME BOOTH', chip('ONLINE', 'ok')) +
    '<sc-if value="{{isReady}}" hint-placeholder-val="{{true}}">' + booth_main(K4_IDLE, gap=20) + '</sc-if>'
    '<sc-if value="{{isCount}}" hint-placeholder-val="{{false}}"><main style="flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px">'
    f'<span style="font-size: 28px; color: var(--muted)">เตรียมตัว…</span><span style="font-family: {FONT_HEAD}; font-size: 320px; font-weight: 600; line-height: 1; color: #CEFF00">{{{{n}}}}</span></main></sc-if>'
    '<sc-if value="{{isPlay}}" hint-placeholder-val="{{false}}"><main style="flex: 1; padding: 24px 40px 40px; display: flex; flex-direction: column; gap: 20px">'
    f'<div style="display: flex; justify-content: space-between; align-items: baseline"><span style="font-size: 28px; color: var(--muted)">เหลือเวลา</span><span style="font-family: {FONT_HEAD}; font-size: 72px; font-weight: 600">{{{{time}}}}</span></div>'
    + tap_segs(10) +
    '<button type="button" onClick="{{tap}}" style="flex: 1; border: 0; border-radius: 40px; background: var(--surface); color: var(--fg); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 28px; cursor: pointer">'
    '<span style="width: 380px; height: 380px; border-radius: 999px; background: #CEFF00; color: #111111; display: flex; align-items: center; justify-content: center; font-size: 72px; font-weight: 700">Tap!</span>'
    '<span style="font-size: 56px; font-weight: 600">{{score}}</span></button></main></sc-if>'
    '<sc-if value="{{isDone}}" hint-placeholder-val="{{false}}"><main style="flex: 1; padding: 40px; display: flex; flex-direction: column; justify-content: center; gap: 24px; text-align: center">'
    f'<span style="font-size: 28px; color: var(--muted)">ผลรอบนี้</span><span style="font-family: {FONT_HEAD}; font-size: 140px; font-weight: 600; line-height: 1">{{{{score}}}}</span>'
    '<span style="font-size: 32px; font-weight: 600">ดีที่สุดของคุณ: {{best}}</span>'
    '<span style="font-size: 22px; color: var(--muted)">ผลเข้าโปรไฟล์ของคุณแล้ว · ดูบนมือถือในแท็บ Quest → Game</span>'
    '<button type="button" onClick="{{start}}" style="margin-top: 24px; height: 96px; border: 0; background: var(--cta-bg); color: var(--cta-fg); font-size: 30px; font-weight: 600; cursor: pointer">เล่นอีกครั้ง</button></main></sc-if>'
)

def build():
    write_screen('K1-Attract', 'Booth — 01 Attract (LED)', K1, w=W, h=H, brand=True)
    pass  # K3 AI booth dropped 25 Oct 2026 (Nike: AI on phones only)
    # write_screen('K3-AIWorld', 'Booth — 05 AI world', K3, w=W, h=H, brand=True)
    write_screen('K4-Game', 'Booth — 05 Game (phase 2, playable: START → 3-2-1 → 10 s)', K4, w=W, h=H, brand=True,
                 state={'phase': 'ready', 'n': 3, 'score': 0, 'left': 10, 'best': 8420}, js=TAP_JS, ret='...tapg')

if __name__ == '__main__':
    build()
