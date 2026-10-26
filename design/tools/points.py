"""Points + coupon codes, per event (26 Oct 2026, Krit — mock first).
C1 points & coupons (this event's wallet) · C2 redeem a coupon (confirm) · C3 my coupon code.
Points belong to one event only. Since 27 Oct 2026 (Krit) only three things earn points: photos at the CAPTURES booth (through the booth API,
once per session), Play and Game — Register, AI, Live Gallery and Profile earn nothing. A coupon is a unique code the guest shows at the store or types in online."""
from lib import *
from types_live import main

EVENT = 'Nike Move Bangkok'
BALANCE, EARNED = 70, 70
# icon, where it came from, when, points
HISTORY = [('spark', 'ตู้ CAPTURES · B-04 · ถ่ายรอบที่ 2', '14:50', 20), ('game', '07 Game · 3 เกม', '14:34', 15),
           ('spark', 'ตู้ CAPTURES · B-04 · ถ่ายรอบแรก', '14:15', 20), ('bolt', '03 Play · ผลจากบูธ', '14:09', 15)]
# key, name, where to use, cost, left, icon
COUPONS = [('c20', 'ลด 20% Nike Store สยาม', 'ใช้ที่ร้าน หรือ nike.com/th', 80, 'เหลือ 312 โค้ด', 'bag'),
           ('tote', 'ถุงผ้า Nike Move', 'รับที่ Register Booth', 50, 'เหลือ 120', 'gift'),
           ('drink', 'Gatorade 1 ขวด', 'รับที่ Play Booth', 30, 'เหลือ 410', 'star'),
           ('tee', 'เสื้อ Nike Run Club', 'รับที่ Register Booth', 150, 'เหลือ 40', 'tee')]
CODE = 'NMV-TOTE-7K2M'

def balance_card(n, sub):
    return ('<section class="nike" style="background: var(--bg); color: var(--fg); border-radius: 28px; padding: 18px; display: flex; flex-direction: column; gap: 6px">'
            f'<div style="display: flex; justify-content: space-between; align-items: center"><span style="font-size: 14px; color: var(--muted)">แต้มของงานนี้</span>{nike_logo(20)}</div>'
            f'<span style="display: flex; align-items: baseline; gap: 8px"><span style="font-family: {FONT_HEAD}; font-size: 48px; font-weight: 500; line-height: 1.05; {MONO}">{n}</span>'
            '<span style="font-size: 17px; font-weight: 500">แต้ม</span></span>'
            f'<span style="font-size: 13px; color: var(--muted)">{sub}</span></section>')

def coupon_row(key, name, where, cost, left, icon, enough):
    action = (f'<a href="{to("redeem")}" style="height: 44px; padding: 0 16px; border-radius: 999px; background: var(--cta-bg); color: var(--cta-fg); display: inline-flex; '
              f'align-items: center; font-size: 15px; font-weight: 500; text-decoration: none; white-space: nowrap">แลก</a>') if enough else (
              f'<span style="font-size: 13px; color: var(--muted); white-space: nowrap">ขาดอีก {cost - BALANCE}</span>')
    return (f'<div style="display: flex; align-items: center; gap: 12px; padding: 10px 0; border-top: 1px solid var(--line)">'
            f'<span style="width: 44px; height: 44px; border-radius: 14px; background: var(--accent); display: flex; align-items: center; justify-content: center; flex: none">{ic(icon, 20, 2)}</span>'
            f'<span style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px"><b style="font-size: 15px; font-weight: 600">{name}</b>'
            f'<span style="font-size: 13px; color: var(--muted)">{cost} แต้ม · {where} · {left}</span></span>{action}</div>')

def history_row(icon, what, when, pts):
    return (f'<div style="display: flex; align-items: center; gap: 12px; padding: 8px 0; border-top: 1px solid var(--line); font-size: 14px">{ic(icon, 18, 2)}'
            f'<span style="flex: 1; min-width: 0">{what}<span style="color: var(--muted)"> · {when}</span></span><b style="font-weight: 600; {MONO}">+{pts}</b></div>')

# ------------------------------------------------------------------ C1 points & coupons (event wallet)
C1 = (
    back_header('rewards', f'แต้มและคูปอง · {EVENT}', label='กลับไปโปรไฟล์') +
    main(
        balance_card(BALANCE, 'ใช้ได้เฉพาะงานนี้ · แลกคูปองได้ถึง 30 พ.ย. 2569 · ได้มาแล้ว 70 · ใช้ไป 0') +
        card('<div style="display: flex; justify-content: space-between; align-items: baseline"><b style="font-size: 17px; font-weight: 600">แลกคูปอง</b>'
             '<span style="font-size: 13px; color: var(--muted)">ได้เป็นโค้ด</span></div>' +
             ''.join(coupon_row(*c, enough=c[3] <= BALANCE) for c in COUPONS), gap=0, pad='14px 16px 6px') +
        card('<b style="font-size: 17px; font-weight: 600">ได้แต้มจากไหน</b>' +
             ''.join(history_row(*h) for h in HISTORY) +
             '<span style="font-size: 13px; color: var(--muted); padding-top: 8px">ตู้ CAPTURES ให้แต้มอัตโนมัติเมื่อรูปพร้อม · 1 รอบถ่ายได้แต้มครั้งเดียว</span>', gap=0, pad='14px 16px 12px') +
        card('<b style="font-size: 17px; font-weight: 600">ทำอะไรได้แต้ม</b>'
             '<div style="display: grid; grid-template-columns: 1fr auto; gap: 6px 12px; font-size: 14px">' +
             ''.join(f'<span style="color: var(--fg-2)">{t}</span><b style="font-weight: 600; text-align: right">{p}</b>' for t, p in [
                 ('ถ่ายรูปที่ตู้ CAPTURES', '+20 / รอบ · สูงสุด 3 รอบ'), ('เล่นที่ Play Booth', '+15'), ('เล่นเกม', '+5 / เกม · สูงสุด 25')]) + '</div>'
             '<span style="font-size: 13px; color: var(--muted)">อย่างอื่นในงานไม่มีแต้ม</span>', gap=10, pad='14px 16px') +
        note('lock', 'แต้มของแต่ละงานแยกกัน ย้ายไปงานอื่นไม่ได้ · แต้มที่ไม่ได้ใช้หมดอายุพร้อมงาน', 'var(--muted)', 13),
        pad='14px 20px 18px', gap=12) +
    tabbar('rewards')
)

# ------------------------------------------------------------------ C2 redeem (confirm)
C2 = (
    back_header('points', 'แลกคูปอง') +
    main(
        '<section style="background: var(--surface); border-radius: 24px; padding: 18px; display: flex; flex-direction: column; gap: 10px">'
        f'<span style="width: 56px; height: 56px; border-radius: 18px; background: var(--accent); display: flex; align-items: center; justify-content: center">{ic("gift", 26, 2)}</span>'
        f'<h1 style="{H1}; font-size: 28px">ถุงผ้า Nike Move</h1>'
        '<span style="font-size: 15px; color: var(--fg-2)">แสดงโค้ดให้ทีมงานที่ Register Booth เพื่อรับถุงผ้า</span></section>' +
        card(''.join(f'<div style="display: flex; justify-content: space-between; gap: 12px; padding: 8px 0; {"border-top: 1px solid var(--line);" if i else ""} font-size: 15px">'
                     f'<span style="color: var(--muted)">{k}</span><b style="font-weight: 600; text-align: right">{v}</b></div>'
                     for i, (k, v) in enumerate([('ใช้แต้ม', '50 แต้ม'), ('แต้มคงเหลือหลังแลก', '20 แต้ม'), ('ใช้ได้ถึง', '30 พ.ย. 2569'), ('จำกัด', '1 โค้ดต่อคน · ของมีจำนวนจำกัด')])),
             gap=0, pad='8px 16px') +
        note('info', 'แลกแล้วได้โค้ด 1 ชุด ใช้ได้ครั้งเดียว · แลกแล้วคืนแต้มไม่ได้', 'var(--muted)', 14) +
        actions(btn('coupon', 'แลก 50 แต้ม', 'primary', 'check'), btn('points', 'ยังไม่แลก', 'secondary')),
        pad='16px 20px 22px', gap=12)
)

# ------------------------------------------------------------------ C3 my coupon code
C3 = (
    back_header('points', 'คูปองของฉัน') +
    main(
        '<div style="display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; padding-top: 4px">' + success_icon('check', 56) +
        f'<h1 style="{H1}; font-size: 28px">ได้โค้ดแล้ว</h1><span style="font-size: 15px; color: var(--fg-2)">ถุงผ้า Nike Move · ใช้ 50 แต้ม · เหลือ 20 แต้ม</span></div>' +
        '<section style="background: var(--surface); border-radius: 24px; padding: 18px; display: flex; flex-direction: column; align-items: center; gap: 12px">'
        '<span style="font-size: 14px; color: var(--muted)">โค้ดของคุณ</span>'
        f'<span style="font-family: {FONT_HEAD}; font-size: 30px; font-weight: 600; letter-spacing: 0.04em; {MONO}">{CODE}</span>'
        '<button type="button" style="height: 44px; padding: 0 18px; border-radius: 999px; border: 1px solid var(--line); background: transparent; color: var(--fg); font-size: 15px; font-weight: 500; '
        f'display: inline-flex; align-items: center; gap: 8px; cursor: pointer">{ic("link", 16, 2)}คัดลอกโค้ด</button>' +
        qr(150, 'QR ของโค้ดคูปอง (ตัวอย่าง)', 6) +
        '<span style="font-size: 13px; color: var(--muted)">ให้ทีมงานที่ Register Booth สแกน</span>' +
        chip('ยังไม่ใช้ · หมดอายุ 30 พ.ย. 2569', 'ok') + '</section>' +
        note('info', 'โค้ดอยู่ใน “แต้มและคูปอง” ตลอด · ใช้แล้วสถานะจะเปลี่ยนเป็น “ใช้แล้ว”', 'var(--muted)', 13) +
        actions(btn('points', 'กลับไปแต้มและคูปอง', 'secondary')),
        pad='14px 20px 22px', gap=12) +
    tabbar('rewards')
)

def build():
    write_screen('C1-Points', 'Points & coupons — this event only (Nike Move Bangkok)', C1, h=1460)
    write_screen('C2-Redeem', 'Redeem a coupon — confirm', C2)
    write_screen('C3-CouponCode', 'My coupon code', C3, h=900)

if __name__ == '__main__':
    build()
