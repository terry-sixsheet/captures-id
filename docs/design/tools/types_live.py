"""Quest groups mapped to the PDF journey (Thai body copy, campaign lines in English):
T2 = 05 AI — a custom page per event (23 Oct 2026): upload a photo → AI → download. Other old quest types are archived.
File names are kept from the earlier design so organizer screens still link to them."""
from lib import *

BIG = H1 + '; font-style: italic'

def main(inner, pad='18px 20px 24px', gap=16, extra=''):
    return (f'<main style="flex: 1; min-height: 0; padding: {pad}; display: flex; flex-direction: column; gap: {gap}px; '
            f'overflow: hidden; position: relative{"; " + extra if extra else ""}">{inner}</main>')

def done_hero(eyebrow, title_html, sub_html=''):
    return (f'<div style="display: flex; flex-direction: column; gap: 14px">{success_icon()}'
            f'<div style="display: flex; flex-direction: column; gap: 4px"><span style="{EB}; color: var(--accent-text); font-weight: 700">{eyebrow}</span>'
            f'<h1 style="{BIG}; font-size: 40px">{title_html}</h1></div>{sub_html}</div>')



def stage_progress(done, chances=None):
    """Stages done. (Game chances were removed 22 Oct 2026; the argument is ignored.)"""
    marks = ''.join(f'<span style="flex: 1; height: 6px; background: {"var(--prog)" if i < done else "var(--track)"}"></span>' for i in range(N_STAGES))
    return (f'<div style="display: flex; flex-direction: column; gap: 6px; position: relative"><div style="display: flex; justify-content: space-between; font-size: 13px; color: var(--muted)">'
            f'<span>สำเร็จ <b style="color: var(--fg)">{done} จาก {N_STAGES}</b> สเตจ</span><span>ทุกอย่างอยู่ในโปรไฟล์</span></div>'
            f'<div style="display: flex; gap: 4px">{marks}</div></div>')


# =================================================================== T2 · 05 AI — CREATE YOUR NIKE WORLD
def src_btn(icon, label, sub, on=False):
    st = 'border: 2px solid var(--fg); background: var(--accent)' if on else 'border: 1px solid var(--line); background: var(--surface)'
    return (f'<button type="button" aria-pressed="{"true" if on else "false"}" style="{st}; border-radius: 18px; padding: 10px 12px; display: flex; align-items: center; gap: 12px; text-align: left; '
            f'color: var(--fg); cursor: pointer; width: 100%; box-sizing: border-box">{ic(icon, 20, 2)}<span style="flex: 1; display: flex; flex-direction: column">'
            f'<b style="font-size: 15px; font-weight: 600">{label}</b><span style="font-size: 13px; color: var(--muted)">{sub}</span></span>{ic("check", 16, 3) if on else ""}</button>')

T2A = back_header('quests', stage_tag('05') + ' · custom page') + main(
    f'<h1 style="{BIG}; font-size: 30px">Create your {hl("Nike world")}</h1>'
    '<div style="display: flex; gap: 12px; align-items: center; background: var(--surface-2); border-radius: 20px; padding: 12px">'
    f'<span style="width: 64px; height: 80px; display: flex; flex: none">{neon_tile("flex: 1; border-radius: 14px", "AI")}</span>'
    '<span style="display: flex; flex-direction: column; gap: 2px"><b style="font-size: 15px; font-weight: 600">City Runner</b>'
    '<span style="font-size: 13px; color: var(--fg-2)">ลุคของงาน Nike Move Bangkok — กรุงเทพฯ กลางคืน</span></span></div>'
    '<span style="font-size: 16px; font-weight: 600">อัปโหลดรูปของคุณ</span>' +
    src_btn('camera', 'ถ่ายรูปตอนนี้', 'ใช้กล้องมือถือ') + src_btn('moments', 'เลือกจากอัลบั้ม', 'รูปเดียว · ไม่เกิน 10 MB') +
    src_btn('spark', 'ใช้รูปจาก Captures booth', 'รูป 3 · กรอบ Half 21K', True) +
    note('lock', 'ใช้รูปนี้ทำ AI เท่านั้น ไม่แชร์ต่อ · ไม่สำเร็จลองใหม่ได้ฟรี', 'var(--muted)', 13) +
    actions(btn('t2b', 'สร้างรูป AI', 'primary', 'ai')),
    gap=10
)

T2B = back_header('quests', stage_tag('05') + ' · City Runner') + main(
    f'<div style="display: flex; flex-direction: column; gap: 4px"><span style="{EB}; color: var(--accent-text); font-weight: 700">เริ่ม 14:18:40</span>'
    f'<h1 style="{BIG}; font-size: 38px">กำลังสร้าง<br>โลกของคุณ…</h1></div>'
    '<div style="height: 220px; display: flex; position: relative">' + neon_tile('flex: 1', 'Nike product animation', True) + '</div>'
    '<div style="display: flex; flex-direction: column; gap: 8px"><div style="height: 10px; background: var(--track); position: relative">'
    '<span style="position: absolute; left: 0; top: 0; bottom: 0; width: 62%; background: var(--prog)"></span></div>'
    f'<div style="display: flex; justify-content: space-between; font-size: 13px; color: var(--muted)"><span>รูป AI · แล้วต่อด้วยวิดีโอ 6 วินาที</span><span style="color: var(--fg); font-weight: 700">อีกประมาณ <span style="{MONO}">0:04</span></span></div></div>' +
    note('bell', 'ปกติใช้ 5–10 วินาที ถ้าไม่สำเร็จจะลองใหม่ให้อัตโนมัติ', 'var(--muted)', 13) +
    actions(sim('t2c', 'AI สร้างเสร็จแล้ว'))
)

def ctl(label, icon, key, primary=False):
    st = 'background: var(--cta-bg); color: var(--cta-fg); border: 0' if primary else 'background: transparent; color: var(--fg); border: 1px solid var(--line-2)'
    href = to(key) if key else '#save'
    return (f'<a href="{href}" style="min-height: 64px; {st}; border-radius: 2px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; '
            f'text-decoration: none; font-size: 13px; font-weight: 900; font-style: italic; box-sizing: border-box">{ic(icon, 18)}{label}</a>')

def seg_ctrl(a, b):
    return (f'<div role="tablist" aria-label="มุมมอง" style="display: flex; border: 1px solid var(--line-2); border-radius: 2px; overflow: hidden; font-size: 13px; font-weight: 700">'
            f'<button type="button" role="tab" aria-selected="true" style="flex: 1; height: 44px; background: var(--fg); color: var(--bg); border: 0; cursor: pointer">{a}</button>'
            f'<button type="button" role="tab" aria-selected="false" style="flex: 1; height: 44px; background: transparent; color: var(--muted); border: 0; cursor: pointer">{b}</button></div>')

T2C = back_header('quests', stage_tag('05') + ' · 14:20') + main(
    f'<h1 style="{BIG}; font-size: 36px">THIS IS<br>{hl("YOUR MOVE.")}</h1>' +
    f'<div style="flex: 1; min-height: 0; display: flex">{neon_tile("flex: 1", "City Runner", True)}</div>' +
    seg_ctrl('รูป AI', 'วิดีโอ 0:06') +
    '<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px">' +
    ctl('สร้างใหม่', 'refresh', 't2a') + ctl('ดาวน์โหลด', 'download', None) + ctl('เสร็จแล้ว', 'check', 'quests', True) + '</div>'
    '<span style="font-size: 12px; color: var(--muted); text-align: center">ดาวน์โหลดได้ทั้งรูปและวิดีโอ · เก็บไว้ในโปรไฟล์ด้วย</span>',
    gap=12
)

def build():
    write_screen('T2a-AI-Detail', '05 AI — where do you want to move?', T2A)
    write_screen('T2b-AI-Processing', '05 AI — creating your world', T2B)
    write_screen('T2c-AI-Confirm', '05 AI — this is your move', T2C)

if __name__ == '__main__':
    build()
