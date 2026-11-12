"""Quest groups mapped to the PDF journey (Thai body copy, campaign lines in English):
T5 = 03 PLAY — an offline game at the Play Booth, then quiz questions on the phone, then the guest scans the staff's QR
     to save the result. Not for prizes.
T6 = 07 GAME (Move & play — free play, best score is play data; no rewards or chances since 22 Oct 2026)
06 Live Gallery lives in the Captures booth tab (P6) since 23 Oct 2026; the T7 pages were archived.
File names kept so organizer screens still link."""
from lib import *
from types_live import main, done_hero, stage_progress, BIG
from core import frame_tile

# =================================================================== T5 · 03 PLAY — FIND YOUR MOVE
# 22 Oct 2026: Play is an offline game at the Play Booth (run by staff). After the game the guest answers the quiz on
# the phone, then the staff show a QR and the guest scans it to save the score + answers.
def flow_step(icon, title, sub, now=False):
    tile = 'background: var(--lime); color: var(--fg)' if now else 'background: var(--surface); color: var(--fg); border: 1px solid var(--line)'
    return (f'<div style="flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center">'
            f'<span style="width: 52px; height: 52px; border-radius: 999px; {tile}; display: flex; align-items: center; justify-content: center; box-sizing: border-box">{ic(icon, 22, 2)}</span>'
            f'<span style="font-size: 14px; font-weight: 600; line-height: 1.3">{title}</span><span style="font-size: 13px; color: var(--muted); line-height: 1.3">{sub}</span></div>')

def flow_arrow():
    return f'<span aria-hidden="true" style="padding-top: 16px; color: var(--fg-2); flex: none">{ic("arrow", 16, 2)}</span>'

BOOTH_GAMES = [('Touch Reaction', 'แตะไฟที่ติดให้ทันใน 30 วินาที', 'นับเป็นครั้ง', True),
               ('Movement tracking', 'ขยับตามท่าบนจอ 20 วินาที', 'นับเป็นท่า', False)]

def booth_game(name, how, unit, on):
    st = 'border: 2px solid var(--fg); background: var(--accent)' if on else 'border: 1px solid var(--line); background: var(--surface)'
    return (f'<button type="button" aria-pressed="{"true" if on else "false"}" style="{st}; border-radius: 20px; padding: 12px 14px; display: flex; align-items: center; gap: 12px; '
            f'text-align: left; color: var(--fg); cursor: pointer; width: 100%; box-sizing: border-box">'
            f'<span style="width: 40px; height: 40px; border-radius: 999px; background: var(--surface-2); display: flex; align-items: center; justify-content: center; flex: none">{ic("game", 18, 2)}</span>'
            f'<span style="flex: 1; display: flex; flex-direction: column"><b style="font-size: 16px; font-weight: 600">{name}</b><span style="font-size: 13px; color: var(--muted)">{how} · {unit}</span></span>'
            f'{ic("check", 18, 3) if on else ""}</button>')

T5A = cover('quests', 'game', stage_tag('03'), 'Hey Best 👋<br>What’s your move?', chip('Play Booth', 'line'), 236) + main(
    '<span style="font-size: 17px; font-weight: 600">เลือกเกมที่จะเล่นที่บูธ</span>'
    '<span style="font-size: 14px; color: var(--muted); margin-top: -6px">เกมออฟไลน์ เล่นกับทีมงานที่ Play Booth — ไม่ต้องใช้มือถือตอนเล่น</span>' +
    ''.join(booth_game(*g) for g in BOOTH_GAMES) +
    card('<div style="display: flex; align-items: flex-start; gap: 4px">' +
         flow_step('game', 'เล่นที่บูธ', 'กับทีมงาน', True) + flow_arrow() +
         flow_step('quiz', 'ตอบ Quiz', '4 ข้อ · ถ้ามี') + flow_arrow() +
         flow_step('scan', 'สแกน QR', 'ดูผลของคุณ') + '</div>', gap=10, pad='14px') +
    actions(btn('t5b', 'เล่นที่บูธเสร็จแล้ว · ไปต่อ', 'primary', 'arrow'), btn('quests', 'ไว้ทีหลัง', 'secondary')),
    gap=12
)

def opt(key, letter, label, sub):
    K = key.upper()
    return (f'<button type="button" onClick="{{{{pick{K}}}}}" style="{{{{opt{K}}}}}">'
            f'<span style="{{{{mark{K}}}}}">{letter}</span><span style="flex: 1; display: flex; flex-direction: column"><span>{label}</span>'
            f'<span style="font-size: 13px; font-weight: 500; color: var(--muted)">{sub}</span></span></button>')

T5B = (
    f'<header style="padding: 52px 20px 0; display: flex; flex-direction: column; gap: 12px">'
    f'<div style="display: flex; justify-content: space-between; align-items: center">'
    f'<a href="{to("t5a")}" aria-label="ออก" style="width: 44px; height: 44px; display: inline-flex; align-items: center; justify-content: center; margin-left: -10px; color: var(--fg)">{ic("x", 20, 2.2)}</a>'
    f'<span style="{EB}">Quiz · ข้อ 4 จาก 4</span>'
    f'<span style="display: inline-flex; align-items: center; gap: 6px; font-size: 14px; color: var(--muted)">{dot("var(--ok-fg)", 8)}เล่นที่บูธแล้ว</span></div>'
    f'{segs(3, 4, 4, current=3)}</header>' +
    main(
        f'<h1 style="{H1}; font-size: 28px">{QUIZ[3][0]}</h1>' +
        '<div style="display: flex; flex-direction: column; gap: 10px">' +
        opt('a', 'A', QUIZ[3][1], 'จับเวลา ทำลายสถิติตัวเอง') +
        opt('b', 'B', 'ยกเวท เพิ่มแรงระเบิด', 'หนักแต่น้อยครั้ง') +
        opt('c', 'C', 'เต้นหรือเตะบอลกับเพื่อน', 'ยิ่งคนเยอะยิ่งมัน') +
        opt('d', 'D', 'เดินเล่น ถ่ายรูปสตรีท', 'ขยับแบบชิลๆ') +
        '</div>' +
        '<sc-if value="{{answered}}" hint-placeholder-val="{{false}}">' +
        f'<div style="background: var(--ok-bg); color: var(--ok-fg); border-radius: 16px; padding: 12px 14px; display: flex; gap: 10px; font-size: 14px">{ic("check", 18, 3)}<span><b>ครบ 4 ข้อแล้ว</b> ไม่มีคำตอบผิด — ทุกคำตอบบอกสไตล์ของคุณ</span></div>' +
        '</sc-if>' +
        '<div style="margin-top: auto; display: flex; flex-direction: column; gap: 10px">' +
        '<sc-if value="{{unanswered}}" hint-placeholder-val="{{true}}">' +
        '<button type="button" disabled style="height: 56px; background: var(--surface-2); color: var(--faint); border: 0; border-radius: 999px; font-weight: 500; font-size: 15px">เลือก 1 ข้อ</button>' +
        '</sc-if>' +
        '<sc-if value="{{answered}}" hint-placeholder-val="{{false}}">' +
        btn('t5c', 'ส่งคำตอบ · ไปสแกน QR ทีมงาน', 'primary', 'scan') +
        '<button type="button" onClick="{{reset}}" style="min-height: 48px; background: transparent; color: var(--fg-2); border: 1px dashed var(--fg-2); border-radius: 999px; font-weight: 500; font-size: 14px; cursor: pointer"><b style="color: var(--fg); margin-right: 6px">จำลอง</b>เลือกใหม่</button>' +
        '</sc-if></div>',
        gap=16)
)

T5B_JS = """    const picked = this.state.picked;
    const base = 'width: 100%; min-height: 60px; padding: 10px 14px; display: flex; align-items: center; gap: 14px; text-align: left; border-radius: 16px; font-size: 16px; font-weight: 500; cursor: pointer; box-sizing: border-box; color: var(--fg); ';
    const mbase = 'width: 32px; height: 32px; border-radius: 999px; display: inline-flex; align-items: center; justify-content: center; flex: none; font-size: 14px; font-weight: 600; box-sizing: border-box; ';
    const optS = (k) => picked === k ? base + 'background: var(--surface); border: 2px solid var(--accent-line)'
      : base + 'background: var(--surface); border: 1px solid var(--line-2)' + (picked ? '; opacity: 0.55' : '');
    const markS = (k) => picked === k ? mbase + 'background: var(--prog); color: var(--on-prog)' : mbase + 'border: 1px solid var(--line-2); color: var(--muted)';
    const pick = (k) => () => this.setState({ picked: k });
    const quiz = {
      optA: optS('a'), optB: optS('b'), optC: optS('c'), optD: optS('d'),
      markA: markS('a'), markB: markS('b'), markC: markS('c'), markD: markS('d'),
      pickA: pick('a'), pickB: pick('b'), pickC: pick('c'), pickD: pick('d'),
      answered: !!picked, unanswered: !picked,
      reset: () => this.setState({ picked: null })
    };
"""

def meter(label, pct, top=False):
    c = 'var(--prog)' if top else 'var(--muted)'
    return (f'<div style="display: flex; flex-direction: column; gap: 4px"><div style="display: flex; justify-content: space-between; font-size: 14px; font-weight: 500">'
            f'<span>{label}</span><span>{pct}%</span></div><div style="height: 8px; border-radius: 999px; background: var(--track); display: flex"><span style="display: block; height: 8px; border-radius: 999px; width: {pct}%; background: {c}"></span></div></div>')

def staff_qr_card():
    """What the guest points the phone at: the staff's tablet showing Best's result QR (mock)."""
    return ('<div style="position: relative; background: #FFFFFF; color: #231F20; border-radius: 20px; padding: 12px 12px 10px; display: flex; flex-direction: column; '
            'align-items: center; gap: 6px; transform: rotate(-3deg); box-shadow: 0 10px 30px rgba(0,0,0,.35)">'
            '<span style="display: inline-flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 600">'
            f'<span style="height: 22px; padding: 0 8px; border-radius: 999px; background: #DEFF4C; display: inline-flex; align-items: center">Staff</span>Play Booth</span>' +
            qr(132, 'QR ผลเกมจากทีมงาน (ตัวอย่าง)') +
            f'<span style="font-size: 13px; color: #5A5654">ผลเกม · Touch Reaction {PLAY_SCORE}</span>'
            # scan line sweeping across the QR
            '<span aria-hidden="true" style="position: absolute; left: 8px; right: 8px; top: 46%; height: 3px; border-radius: 999px; background: #DEFF4C; box-shadow: 0 0 12px #DEFF4C"></span></div>')

def scan_view():
    """Phone camera (the one dark surface) aimed at the staff's QR."""
    corner = 'position: absolute; width: 36px; height: 36px; border-color: #FFFFFF; border-style: solid'
    return ('<div style="flex: 1; min-height: 300px; background: #231F20; color: #FFFFFF; border-radius: 24px; position: relative; display: flex; '
            'flex-direction: column; align-items: center; justify-content: center; gap: 14px; overflow: hidden; padding: 20px">'
            f'<span aria-hidden="true" style="{corner}; left: 22px; top: 22px; border-width: 3px 0 0 3px; border-radius: 12px 0 0 0"></span>'
            f'<span aria-hidden="true" style="{corner}; right: 22px; top: 22px; border-width: 3px 3px 0 0; border-radius: 0 12px 0 0"></span>'
            f'<span aria-hidden="true" style="{corner}; left: 22px; bottom: 22px; border-width: 0 0 3px 3px; border-radius: 0 0 0 12px"></span>'
            f'<span aria-hidden="true" style="{corner}; right: 22px; bottom: 22px; border-width: 0 3px 3px 0; border-radius: 0 0 12px 0"></span>' +
            staff_qr_card() +
            '<span style="font-size: 15px; color: #E4E1DA; text-align: center">เล็ง QR ของทีมงานให้อยู่ในกรอบ</span></div>')

T5C = (
    back_header('t5b', stage_tag('03') + ' · สแกนเก็บผล') +
    main(
        # 1 · scan the staff's QR
        '<sc-if value="{{waiting}}" hint-placeholder-val="{{true}}"><div style="flex: 1; display: flex; flex-direction: column; gap: 12px">'
        f'<div style="display: flex; flex-direction: column; gap: 4px"><h1 style="{H1}; font-size: 28px">สแกน QR จากทีมงาน</h1>'
        '<span style="font-size: 15px; color: var(--fg-2)">ขอ QR ผลเกมจากทีมงานที่ Play Booth แล้วสแกนเพื่อบันทึกผลและคำตอบ</span></div>' +
        scan_view() +
        f'<div style="display: flex; flex-direction: column; gap: 10px">'
        '<button type="button" onClick="{{stamp}}" style="min-height: 48px; padding: 8px 16px; border: 1px dashed var(--fg-2); color: var(--fg-2); background: transparent; border-radius: 999px; '
        'font-size: 14px; font-weight: 500; cursor: pointer"><b style="color: var(--fg); margin-right: 6px">จำลอง</b>สแกน QR ทีมงานสำเร็จ</button>'
        '<span style="font-size: 14px; color: var(--muted); text-align: center">สแกนไม่ได้? ให้ทีมงานสแกน Move Pass ของคุณแทน</span></div></div></sc-if>'
        # 2 · saved — the Move Type + what was recorded
        '<sc-if value="{{stamped}}" hint-placeholder-val="{{false}}"><div style="flex: 1; display: flex; flex-direction: column; gap: 12px">'
        f'<div style="display: flex; align-items: center; gap: 14px">{success_icon("check", 56)}'
        '<span style="display: flex; flex-direction: column; gap: 2px"><span style="font-size: 20px; font-weight: 600">บันทึกผลแล้ว</span>'
        '<span style="font-size: 15px; color: var(--fg-2)">ผลเกมและคำตอบอยู่ในโปรไฟล์แล้ว</span></span></div>'
        '<div class="nike" style="background: var(--bg); color: var(--fg); border-radius: 24px; padding: 16px; display: flex; flex-direction: column; gap: 6px">'
        f'<div style="display: flex; justify-content: space-between; align-items: center"><span style="{EB}">Your move type</span>{nike_logo(28)}</div>'
        f'<span style="font-size: 30px; font-weight: 600; line-height: 1.1">{hl("Speed")}</span>'
        '<span style="font-size: 15px; color: var(--fg-2)">Fast. Focused. Always moving forward.</span>'
        '<div style="margin-top: 4px; display: flex; flex-direction: column; gap: 6px">' + meter('Speed', 75, True) + meter('Energy', 25) + meter('Power', 0) + '</div></div>' +
        card(checklist([
            ('done', 'เล่นเกมที่ Play Booth', f'{PLAY_SCORE} · 14:07'),
            ('done', 'ตอบ Quiz 4 ข้อ', '14:08'),
            ('done', 'สแกน QR ทีมงาน', '14:09'),
        ]), gap=10, pad='14px 16px') +
        stage_progress(3) +
        actions(btn('quests', 'กลับไปหน้า Quest')) + '</div></sc-if>',
        pad='14px 20px 20px', gap=12)
)

T5C_JS = """    const stampState = { waiting: !this.state.stamped, stamped: !!this.state.stamped, stamp: () => this.setState({ stamped: true }) };
"""

# =================================================================== T6 · 07 GAME — MOVE & PLAY (simple)
# Hub: every online game by type → tap Play → a simple mock of that game → results → back to the hub.
# 22 Oct 2026: free play — no chances, no prizes. Best score per game is play data shown in the Profile tab.
GAMES = [
    # key, icon, name, type, rule, best
    ('t6b', 'bolt', 'Tap challenge', 'ประเภท: ความเร็ว', 'แตะให้เร็วที่สุดใน 10 วินาที', '8,420'),
    ('t6d', 'clock', 'Reaction', 'ประเภท: ความไว', 'แตะทันทีที่จอเปลี่ยนสี · 3 รอบ', '241 ms'),
    ('t6e', 'quiz', 'Memory', 'ประเภท: ความจำ', 'จับคู่รองเท้า 6 คู่ให้ไวที่สุด', '—'),
    ('t6f', 'refresh', 'Spin wheel', 'ประเภท: เล่นสนุก', 'หมุนวงล้อ · ไม่นับคะแนน', '—'),
]

def tokens(have, used=0, total=3):
    return ('<div style="display: flex; gap: 4px">' + ''.join(
        f'<span style="width: 22px; height: 22px; border-radius: 999px; box-sizing: border-box; '
        f'{"background: var(--lime)" if i < have - used else ("background: var(--fg)" if i < have else "border: 1.5px dashed var(--line)")}"></span>'
        for i in range(total)) + '</div>')

def game_row(key, icon, name, kind, rule, best):
    fun = key == 't6f'
    return (f'<a href="{to(key)}" style="background: var(--surface); border-radius: 24px; padding: 12px 14px; display: flex; align-items: center; gap: 12px; text-decoration: none; color: var(--fg); min-height: 76px; box-sizing: border-box">'
            f'<span style="width: 48px; height: 48px; border-radius: 16px; background: {"var(--surface-2)" if fun else "var(--accent)"}; display: flex; align-items: center; justify-content: center; flex: none">{ic(icon, 22, 2)}</span>'
            f'<span style="flex: 1; min-width: 0; display: flex; flex-direction: column"><span style="font-size: 16px; font-weight: 600">{name} <span style="font-size: 13px; font-weight: 500; color: var(--muted)">· {kind}</span></span>'
            f'<span style="font-size: 13px; color: var(--muted)">{rule}</span>'
            f'<span style="font-size: 13px; color: var(--fg-2)">{"" if fun else "ดีที่สุด: " + best}</span></span>'
            f'<span style="height: 40px; padding: 0 16px; border-radius: 999px; background: {"transparent; border: 1px solid var(--line)" if fun else "var(--cta-bg); color: var(--cta-fg)"}; '
            f'display: inline-flex; align-items: center; font-size: 15px; font-weight: 500; flex: none">เล่น</span></a>')

T6A = (
    '<header style="padding: 52px 20px 0; display: flex; justify-content: space-between; align-items: flex-start; gap: 12px">'
    f'<div style="display: flex; flex-direction: column; gap: 2px"><span style="{EB}">{stage_tag("05")} · Move & play</span>'
    f'<h1 style="{H1}; font-size: 30px">เลือกเกมที่อยากเล่น</h1></div></header>' +
    main(
        '<span style="font-size: 15px; color: var(--fg-2)"><b style="color: var(--fg)">4 เกม · 4 ประเภท</b>: ความเร็ว · ความไว · ความจำ · เล่นสนุก — เล่นได้ไม่จำกัด จบเกมแล้วดูผลได้ทันที</span>' +
        ''.join(game_row(*g) for g in GAMES) +
        f'<a href="{to("t6c")}" style="min-height: 48px; border-radius: 999px; border: 1px solid var(--line); display: flex; align-items: center; justify-content: center; gap: 8px; '
        f'font-size: 15px; font-weight: 500; text-decoration: none; color: var(--fg)">{ic("trophy", 18, 2)}ดูผลของฉัน</a>',
        pad='14px 20px 20px', gap=10)
)

def play_shell(key, name, chance_note, body, foot=''):
    """A game screen: back to the list, the game, and (optionally) a footer — no demo buttons since 27 Oct 2026."""
    return (back_header('t6a', name, f'<span style="font-size: 14px; color: var(--muted)">{chance_note}</span>', 'กลับไปเลือกเกม') +
            main(body + foot, pad='14px 20px 22px', gap=14))

# Tap challenge — playable on the canvas (27 Oct 2026): tap “เริ่มใหม่” for 3-2-1, then tap the pad for 10 seconds.
T6B = play_shell('t6b', 'Tap challenge', '10 วินาที',
    '<div style="display: flex; justify-content: space-between; align-items: baseline"><span style="font-size: 15px; color: var(--fg-2)">เหลือเวลา</span>'
    f'<span style="font-family: {FONT_HEAD}; font-size: 34px; font-weight: 500">{{{{time}}}}</span></div>' + tap_segs() +
    # 3-2-1
    '<sc-if value="{{isCount}}" hint-placeholder-val="{{false}}"><div role="status" class="nike" style="flex: 1; min-height: 320px; border-radius: 28px; background: var(--bg); color: var(--fg); '
    'display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px"><span style="font-size: 15px; color: var(--muted)">เตรียมตัว…</span>'
    f'<span style="font-family: {FONT_HEAD}; font-size: 120px; font-weight: 500; line-height: 1; color: #CEFF00">{{{{n}}}}</span></div></sc-if>'
    # ready / playing: the tap pad
    '<sc-if value="{{isReady}}" hint-placeholder-val="{{false}}"><button type="button" onClick="{{start}}" class="nike" aria-label="แตะเพื่อเริ่ม" style="width: 100%; min-height: 296px; border: 0; border-radius: 28px; background: var(--bg); color: var(--fg); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; cursor: pointer">'
    '<span style="width: 150px; height: 150px; border-radius: 999px; background: #CEFF00; color: #111111; display: flex; align-items: center; justify-content: center; font-size: 28px; font-weight: 600">เริ่ม</span>'
    '<span style="font-size: 17px; font-weight: 600">แตะเพื่อเริ่ม · นับ 3-2-1 แล้วแตะให้เร็วที่สุด</span></button></sc-if>'
    '<sc-if value="{{isPlay}}" hint-placeholder-val="{{true}}"><button type="button" onClick="{{tap}}" class="nike" aria-label="แตะเร็วๆ" style="width: 100%; min-height: 296px; border: 0; border-radius: 28px; background: var(--bg); color: var(--fg); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; cursor: pointer">'
    '<span style="width: 150px; height: 150px; border-radius: 999px; background: #CEFF00; color: #111111; display: flex; align-items: center; justify-content: center; font-size: 34px; font-weight: 600">Tap!</span>'
    '<span style="font-size: 20px; font-weight: 600">{{score}} คะแนน</span></button></sc-if>'
    # done
    '<sc-if value="{{isDone}}" hint-placeholder-val="{{false}}"><div class="nike" style="min-height: 320px; border-radius: 28px; background: var(--bg); color: var(--fg); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; padding: 20px; text-align: center; box-sizing: border-box">'
    '<span style="font-size: 15px; color: var(--muted)">ผลรอบนี้</span>'
    f'<span style="font-family: {FONT_HEAD}; font-size: 34px; font-weight: 500">{{{{score}}}}</span>'
    '<sc-if value="{{newBest}}" hint-placeholder-val="{{false}}"><span style="font-size: 15px">สถิติใหม่! เก็บไว้ในโปรไฟล์แล้ว</span></sc-if>'
    '<sc-if value="{{oldBest}}" hint-placeholder-val="{{true}}"><span style="font-size: 15px; color: var(--fg-2)">ดีที่สุดของคุณ: {{best}}</span></sc-if>'
    '<span style="font-size: 15px; font-weight: 600; color: #CEFF00">+5 แต้ม</span>'
    '<button type="button" onClick="{{start}}" style="margin-top: 8px; width: 100%; height: 52px; border: 0; border-radius: 999px; background: #CEFF00; color: #111111; font-size: 16px; font-weight: 600; cursor: pointer">เล่นอีกครั้ง</button>'
    f'<a href="{to("t6c")}" style="width: 100%; height: 52px; border-radius: 999px; border: 1px solid rgba(255,255,255,.3); display: flex; align-items: center; justify-content: center; color: inherit; text-decoration: none; font-size: 16px; font-weight: 500">ดูผลของฉัน</a></div></sc-if>'
    '<button type="button" onClick="{{start}}" style="min-height: 44px; background: transparent; border: 0; color: var(--fg-2); font-size: 14px; text-decoration: underline; cursor: pointer">เริ่มใหม่ (นับ 3-2-1)</button>')

# Reaction
T6D = play_shell('t6d', 'Reaction', 'รอบ 2 / 3',
    '<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px">' +
    ''.join(f'<span style="background: var(--surface); border-radius: 16px; padding: 10px; display: flex; flex-direction: column"><span style="font-size: 13px; color: var(--muted)">รอบ {n}</span>'
            f'<b style="font-size: 16px">{v}</b></span>' for n, v in [(1, '287 ms'), (2, 'ตอนนี้'), (3, '—')]) + '</div>'
    '<span style="font-size: 14px; color: var(--muted); text-align: center">จบ 3 รอบ เห็นเวลาที่ดีที่สุด + ค่าเฉลี่ย · แตะก่อนจอเปลี่ยนสี = เร็วไป เริ่มรอบนั้นใหม่</span>'
    '<button type="button" aria-label="แตะเมื่อจอเป็นสีเขียว" style="flex: 1; min-height: 0; border: 0; border-radius: 28px; background: #CEFF00; color: #111111; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; cursor: pointer">'
    f'{ic("bolt", 56, 2.2)}<span style="font-size: 34px; font-weight: 600">แตะเลย!</span><span style="font-size: 15px">จอเปลี่ยนสีแล้ว</span></button>')

# Memory
def card_cell(state):
    if state == 'open':
        return f'<span style="aspect-ratio: 1; border-radius: 16px; background: var(--accent); border: 2px solid var(--fg); display: flex; align-items: center; justify-content: center">{ic("bag", 26, 1.8)}</span>'
    if state == 'done':
        return f'<span style="aspect-ratio: 1; border-radius: 16px; background: var(--surface); color: var(--muted); display: flex; align-items: center; justify-content: center; opacity: .55">{ic("check", 22, 2.4)}</span>'
    return f'<span class="nike" style="aspect-ratio: 1; border-radius: 16px; background: #111111; display: flex; align-items: center; justify-content: center">{nike_logo(26)}</span>'

T6E = play_shell('t6e', 'Memory', '6 คู่',
    '<div style="display: flex; justify-content: space-between; font-size: 15px"><span>จับคู่แล้ว <b>3 / 6</b> · เปิด 7 ครั้ง</span><span style="color: var(--fg-2)">เวลา <b>0:12</b></span></div>'
    '<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px">' +
    ''.join(card_cell(x) for x in ['done', 'back', 'open', 'back', 'done', 'back', 'back', 'done', 'back', 'open', 'back', 'back']) + '</div>'
    '<span style="font-size: 14px; color: var(--muted); text-align: center">เปิดทีละ 2 ใบ ถ้าเป็นรองเท้ารุ่นเดียวกันจะจับคู่ได้</span>')

# Spin wheel (fun only)
def wheel(size=230):
    import math
    c, r = size / 2, size / 2 - 6
    labels = ['Speed', 'Power', 'Energy', 'Flow', 'Speed', 'Power']
    segs_svg = ''
    for i, lab in enumerate(labels):
        a0, a1 = i * math.pi / 3 - math.pi / 2, (i + 1) * math.pi / 3 - math.pi / 2
        x0, y0, x1, y1 = c + r * math.cos(a0), c + r * math.sin(a0), c + r * math.cos(a1), c + r * math.sin(a1)
        fill = ['#111111', '#DEFF4C', '#FFFFFF', '#111111', '#DEFF4C', '#FFFFFF'][i]
        tc = '#DEFF4C' if fill == '#111111' else '#111111'
        am = (a0 + a1) / 2
        tx, ty = c + r * 0.62 * math.cos(am), c + r * 0.62 * math.sin(am)
        segs_svg += (f'<path d="M{c},{c} L{x0:.1f},{y0:.1f} A{r},{r} 0 0,1 {x1:.1f},{y1:.1f} Z" fill="{fill}" stroke="#E4E1DA" stroke-width="1.5"/>'
                     f'<text x="{tx:.1f}" y="{ty + 5:.1f}" text-anchor="middle" font-size="14" font-weight="600" fill="{tc}">{lab}</text>')
    return (f'<svg width="{size}" height="{size + 16}" viewBox="0 -16 {size} {size + 16}" role="img" aria-label="วงล้อ" style="display: block; margin: 0 auto">'
            f'{segs_svg}<circle cx="{c}" cy="{c}" r="20" fill="#FFFFFF" stroke="#111111" stroke-width="2"/>'
            f'<path d="M{c - 10},-14 L{c + 10},-14 L{c},6 Z" fill="#111111"/></svg>')

T6F = play_shell('t6f', 'Spin wheel', 'ไม่นับคะแนน',
    '<span style="font-size: 15px; color: var(--fg-2); text-align: center">หมุนเล่นสนุกๆ ดูว่าวันนี้คุณเป็นสาย Move แบบไหน</span>' + wheel() +
    note('info', 'เกมนี้เล่นเพื่อความสนุก ไม่นับคะแนน', 'var(--muted)', 14),
    actions(btn('t6c', 'ดูผลของฉัน', 'secondary')))

# Results
def result_row(icon, name, score, note_, best=False):
    return (f'<div style="display: flex; align-items: center; gap: 12px; padding: 10px 0; border-top: 1px solid var(--line)">'
            f'<span style="width: 40px; height: 40px; border-radius: 14px; background: {"var(--lime)" if best else "var(--surface-2)"}; display: flex; align-items: center; justify-content: center; flex: none">{ic(icon, 18, 2)}</span>'
            f'<span style="flex: 1; display: flex; flex-direction: column"><span style="font-size: 15px; font-weight: 600">{name}</span><span style="font-size: 13px; color: var(--muted)">{note_}</span></span>'
            f'<span style="font-size: 18px; font-weight: 600">{score}</span></div>')

T6C = (
    back_header('t6a', 'ผลของฉัน · Move & play', '<span style="width: 44px"></span>', 'กลับไปเลือกเกม') +
    main(
        '<section class="nike" style="background: var(--bg); color: var(--fg); border-radius: 28px; padding: 18px; display: flex; flex-direction: column; gap: 6px">'
        f'<span style="font-size: 14px; color: var(--muted)">คะแนนดีที่สุด · Tap challenge</span>'
        f'<span style="font-family: {FONT_HEAD}; font-size: 44px; font-weight: 500; line-height: 1.1">8,420</span>'
        f'<span style="display: inline-flex; align-items: center; gap: 8px; font-size: 17px; font-weight: 600">{ic("users", 20, 2)}เก็บไว้ใน{hl("โปรไฟล์")}แล้ว</span></section>' +
        card(result_row('bolt', 'Tap challenge', '8,420', 'ความเร็ว · เล่น 3 ครั้ง · 14:31', True) + result_row('clock', 'Reaction', '241 ms', 'ความไว · ดีที่สุดจาก 3 รอบ · 14:34') +
             result_row('quiz', 'Memory', '—', 'ความจำ · ยังไม่ได้เล่น') + result_row('refresh', 'Spin wheel', '—', 'เล่นสนุก · ไม่มีคะแนน'), gap=0, pad='4px 16px 6px') +
        card('<div style="display: flex; justify-content: space-between; align-items: baseline"><b style="font-size: 17px; font-weight: 600">อันดับในงาน</b>'
             '<span style="font-size: 13px; color: var(--muted)">อัปเดต 14:52</span></div>'
             '<div role="tablist" style="display: flex; gap: 6px; padding: 6px 0 8px; flex-wrap: wrap">' +
             ''.join(f'<button type="button" role="tab" onClick="{{{{lb{k}}}}}" style="min-height: 44px; padding: 0 12px; border-radius: 999px; font-size: 14px; font-weight: 500; cursor: pointer; {{{{ts{k}}}}}">{n}</button>'
                     for k, n in [('Tap', 'Tap challenge'), ('Reaction', 'Reaction'), ('Memory', 'Memory')]) + '</div>' +
             ''.join(f'<sc-if value="{{{{is{k}}}}}" hint-placeholder-val="{{{{{"true" if k == "Tap" else "false"}}}}}">' +
                     ''.join(f'<div style="display: flex; align-items: center; gap: 12px; padding: 8px 0; border-top: 1px solid var(--line); font-size: 15px{"; background: var(--accent); margin: 0 -16px; padding: 8px 16px" if me else ""}">'
                             f'<span style="width: 28px; font-weight: 600; {MONO}">{r}</span><span style="flex: 1; font-weight: {"600" if me else "400"}">{n}</span><b style="font-weight: 600; {MONO}">{v}</b></div>'
                             for r, n, v, me in rows) + '</sc-if>'
                     for k, rows in [('Tap', [('1', 'Pond K.', '9,120', False), ('2', 'Mew S.', '8,980', False), ('3', 'Nat P.', '8,770', False), ('…', '', '', False), ('7', 'คุณ · Best B.', '8,420', True)]),
                                     ('Reaction', [('1', 'Ice T.', '198 ms', False), ('2', 'Pond K.', '204 ms', False), ('3', 'Mew S.', '211 ms', False), ('…', '', '', False), ('8', 'คุณ · Best B.', '241 ms', True)]),
                                     ('Memory', [('1', 'Mew S.', '0:21', False), ('2', 'Ploy C.', '0:24', False), ('3', 'Nat P.', '0:26', False)])]) +
             '<span style="font-size: 14px; color: var(--fg-2); text-decoration: underline; padding-top: 6px">ดูทั้ง 10 อันดับ</span>'
             '<span style="font-size: 13px; color: var(--muted); padding-top: 6px">แสดงแค่ชื่อเล่น + อักษรแรก · 10 อันดับต่อเกม · ไม่มีของรางวัล</span>', gap=0, pad='14px 16px') +
        note('info', 'เล่นซ้ำได้ไม่จำกัด · เก็บคะแนนที่ดีที่สุดของแต่ละเกม', 'var(--muted)', 14) +
        actions(btn('t6a', 'เล่นเกมอื่น', 'primary', 'game'), btn('rewards', 'ดูโปรไฟล์ของฉัน', 'secondary', 'users')),
        pad='14px 20px 22px', gap=12)
)

T6C_JS = """    const lb = this.state.lb;
    const ON = 'background: var(--cta-bg); color: var(--cta-fg); border: 0', OFF = 'background: transparent; color: var(--fg); border: 1px solid var(--line)';
    const board = {};
    for (const k of ['Tap', 'Reaction', 'Memory']) { board['is' + k] = lb === k; board['ts' + k] = lb === k ? ON : OFF; board['lb' + k] = () => this.setState({ lb: k }); }
"""

def build():
    write_screen('T5a-Quiz-Intro', '03 Play — play at the booth', T5A, h=900)
    write_screen('T5b-Quiz-Question', '03 Play — quiz question 4 of 4', T5B, state={'picked': None}, js=T5B_JS, ret='...quiz')
    write_screen('T5c-Quiz-Result', '03 Play — scan the staff QR to save the result', T5C, state={'stamped': False}, js=T5C_JS, ret='...stampState')
    write_screen('T6a-Game-Intro', '05 Game — choose a game', T6A)
    write_screen('T6b-Game-Play', '05 Game — tap challenge (playable: 3-2-1, 10 s)', T6B, state={'phase': 'play', 'n': 3, 'score': 5960, 'left': 4, 'best': 8420}, js=TAP_JS, ret='...tapg')
    write_screen('T6d-Game-Reaction', '05 Game — reaction', T6D)
    write_screen('T6e-Game-Memory', '05 Game — memory', T6E)
    write_screen('T6f-Game-Spin', '05 Game — spin wheel (fun only)', T6F)
    write_screen('T6c-Game-Score', '05 Game — my results + leaderboard per game (saved to the profile)', T6C, h=1240, state={'lb': 'Tap'}, js=T6C_JS, ret='...board')

if __name__ == '__main__':
    build()
