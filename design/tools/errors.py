"""H11 — edge states for the CAPTURES ID platform, points + coupons and the booth phone claim (26 Oct 2026).
Same pattern as P9: each panel says what happened, what it means for the guest, and the one next step. Nothing is lost silently."""
from lib import *
from core import state_panel, state_icon, H2S, PS
from hub import otp_boxes

def row(title, panels):
    return (f'<div style="display: flex; flex-direction: column; gap: 12px"><span style="font-size: 15px; font-weight: 600">{title}</span>'
            f'<div style="display: flex; gap: 40px; height: 760px">{"".join(panels)}</div></div>')

def line(k, v):
    return (f'<div style="display: flex; justify-content: space-between; gap: 12px; padding: 8px 0; border-top: 1px solid var(--line); font-size: 14px">'
            f'<span style="color: var(--muted)">{k}</span><b style="font-weight: 600; text-align: right">{v}</b></div>')

# ------------------------------------------------------------------ CAPTURES ID
S_OTP = (state_icon('warn', 'warn') +
         f'<h2 style="{H2S}">รหัสไม่ถูกต้อง</h2>'
         f'<p style="{PS}">ลองใหม่ได้อีก 2 ครั้ง · รหัสส่งไปที่ 081-•••-4821</p>' + otp_boxes('4812').replace('2px solid var(--fg)', '2px solid var(--bad-fg)') +
         '<span style="font-size: 14px; color: var(--bad-fg)">รหัสไม่ตรงกับที่ส่งไป · ตรวจตัวเลขอีกครั้ง</span>' +
         actions(btn('#retry', 'ลองอีกครั้ง'), btn('#resend', 'ส่งรหัสใหม่ (0:42)', 'secondary')))
S_LOCK = (state_icon('lock', 'bad') +
          f'<h2 style="{H2S}">ลองหลายครั้งเกินไป</h2>'
          f'<p style="{PS}">เพื่อความปลอดภัย เบอร์นี้ขอรหัสได้อีกครั้งใน <b style="color: var(--fg)">10 นาที</b> · บัญชีและข้อมูลของคุณยังอยู่ครบ</p>' +
          card('<span style="font-size: 14px; color: var(--fg-2)">รีบอยู่ในงาน? ทีมงานที่ Register Booth ช่วยยืนยันตัวตนและเปิด Move Pass ให้ได้</span>', pad='14px 16px') +
          actions(btn('help', 'ดูวิธีขอความช่วยเหลือ', 'secondary')))
S_TAKEN = (state_icon('users', 'warn') +
           f'<h2 style="{H2S}">เบอร์นี้มี CAPTURES ID อยู่แล้ว</h2>'
           f'<p style="{PS}">เปลี่ยนเป็น 089-•••-0142 ไม่ได้ เพราะเบอร์นี้เป็นของอีกบัญชีหนึ่ง · 1 เบอร์ใช้ได้กับ 1 บัญชีเท่านั้น</p>' +
           card('<span style="font-size: 14px; color: var(--fg-2)">ถ้าเป็นเบอร์ของคุณเอง: ออกจากระบบ แล้วเข้าด้วยเบอร์นั้น หรือให้ทีมงานช่วยรวมบัญชี (ต้องยืนยันทั้ง 2 เบอร์)</span>', pad='14px 16px') +
           actions(btn('edit', 'ใช้เบอร์อื่น'), btn('help', 'ติดต่อทีมงาน', 'secondary')))
S_CLOSED = ('<div style="background: #2E3B2A; color: #F2EAD3; margin: -72px -24px 0; padding: 72px 24px 20px; display: flex; flex-direction: column; gap: 6px">'
            '<span style="font-size: 13px; color: #E8D9B5">captures.id/e/trailhead-2026</span><b style="font-size: 24px; font-weight: 600">Trailhead Expo 2026</b></div>' +
            f'<h2 style="{H2S}; font-size: 28px">งานนี้ปิดรับลงทะเบียนแล้ว</h2>'
            f'<p style="{PS}">ที่นั่งครบ 1,200 คน · ถ้ามีคนยกเลิก เราจะส่ง SMS บอกคุณ (เฉพาะถ้าเปิดรับแจ้งเตือน)</p>' +
            card(f'<div style="display: flex; align-items: center; justify-content: space-between; gap: 12px"><span style="font-size: 15px">แจ้งฉันเมื่อมีที่ว่าง</span>'
                 '<span role="switch" aria-checked="false" style="width: 52px; height: 32px; border-radius: 999px; background: var(--track); position: relative; display: inline-block">'
                 '<span style="position: absolute; top: 4px; left: 4px; width: 24px; height: 24px; border-radius: 999px; background: #FFFFFF"></span></span></div>', pad='12px 16px') +
            note('info', 'ลิงก์ผิดหรืองานส่วนตัวที่ต้องใช้รหัสเชิญ จะขึ้นหน้าคล้ายกันพร้อมบอกเหตุผล', 'var(--muted)', 13) +
            actions(btn('hub', 'ดูงานอื่นใน CAPTURES ID', 'secondary')))

# ------------------------------------------------------------------ points + coupons + booth claim
S_SHORT = (state_icon('star', 'warn') +
           f'<h2 style="{H2S}">แต้มยังไม่พอ</h2>'
           f'<p style="{PS}">เสื้อ Nike Run Club ใช้ 150 แต้ม · คุณมี 70 · <b style="color: var(--fg)">ขาดอีก 80 แต้ม</b></p>' +
           card('<b style="font-size: 15px; font-weight: 600">ได้แต้มเพิ่มจาก</b>' + line('ถ่ายรูปที่ตู้ CAPTURES อีก 1 รอบ', '+20') + line('เล่นเกม (เหลือสิทธิ์ 2 เกม)', '+10'), gap=0, pad='12px 16px 6px') +
           actions(btn('points', 'ดูคูปองที่แลกได้ตอนนี้', 'secondary')))
S_OUT = (state_icon('x', 'bad') +
         f'<h2 style="{H2S}">คูปองนี้หมดแล้ว</h2>'
         f'<p style="{PS}">ถุงผ้า Nike Move ถูกแลกครบ 400 ใบระหว่างที่คุณกดยืนยัน · <b style="color: var(--fg)">แต้มของคุณไม่ถูกหัก</b> ยังมี 105 แต้ม</p>' +
         card('<b style="font-size: 15px; font-weight: 600">ยังแลกได้</b>' + line('ลด 20% Nike Store สยาม', '80 แต้ม') + line('Gatorade 1 ขวด', '30 แต้ม'), gap=0, pad='12px 16px 6px') +
         actions(btn('points', 'กลับไปเลือกคูปอง')))
S_USED = (f'<span style="{EB}">คูปองของฉัน</span>'
          f'<h2 style="{H2S}">โค้ดนี้ใช้แล้ว</h2>' +
          '<section style="background: var(--surface); border-radius: 24px; padding: 16px; display: flex; flex-direction: column; align-items: center; gap: 8px; opacity: 0.85">'
          f'<span style="font-family: {FONT_HEAD}; font-size: 24px; font-weight: 600; letter-spacing: 0.04em; text-decoration: line-through; color: var(--fg-2)">NMV-TOTE-3H8D</span>'
          + chip('ใช้แล้ว · 14:49 · Register Booth', 'info') + '</section>' +
          card(line('คูปอง', 'ถุงผ้า Nike Move') + line('แลกเมื่อ', '14:49 · 50 แต้ม') + line('ใช้โดย', 'ทีมงาน Fah J.'), gap=0, pad='6px 16px') +
          note('info', 'โค้ดหมดอายุจะขึ้นแบบเดียวกัน: “หมดอายุ 30 พ.ย. 2569” · แต้มที่ใช้ไปแล้วคืนไม่ได้', 'var(--muted)', 13) +
          actions(btn('points', 'กลับไปแต้มและคูปอง', 'secondary')))
S_CLAIM = (state_icon('clock', 'bad') +
           f'<h2 style="{H2S}">ลิงก์รับรูปหมดอายุแล้ว</h2>'
           f'<p style="{PS}">รูปจากตู้ B-04 (ใส่เบอร์ 081-•••-4821 เมื่อ 24 ต.ค. 14:15) เก็บไว้ให้ 7 วัน และถูกลบแล้วตามกติกา · แต้มที่พักไว้ถูกยกเลิก</p>' +
           card('<span style="font-size: 14px; color: var(--fg-2)">ครั้งหน้า: สแกน Move Pass ที่ตู้ หรือกดลิงก์ SMS ภายใน 7 วัน รูปจะเข้า CAPTURES ID ทันที</span>', pad='14px 16px') +
           actions(btn('hub', 'ไปที่ CAPTURES ID', 'secondary')))

H11 = ('<div class="pt th phone" style="width: 1880px; height: 1760px; background: var(--bg); color: var(--fg); padding: 32px 40px 40px; box-sizing: border-box; display: flex; flex-direction: column; gap: 28px">'
       '<div style="display: flex; justify-content: space-between; align-items: baseline"><h1 style="margin: 0; font-size: 28px; font-weight: 500">กรณีพิเศษ · CAPTURES ID แต้ม คูปอง และรับรูปจากตู้</h1>'
       '<span style="font-size: 14px; color: var(--fg-2)">ทุกกรณีบอกว่าเกิดอะไร ข้อมูลยังอยู่ไหม และทำอะไรต่อ</span></div>' +
       row('CAPTURES ID และการเข้าร่วมงาน', [state_panel('รหัส SMS ผิด', S_OTP), state_panel('ลองเกินจำนวน · ล็อก 10 นาที', S_LOCK),
                                            state_panel('เปลี่ยนเบอร์ · เบอร์มีบัญชีอยู่แล้ว', S_TAKEN), state_panel('งานปิดรับ / ลิงก์ใช้ไม่ได้', S_CLOSED)]) +
       row('แต้ม คูปอง และรับรูปจากตู้', [state_panel('แต้มไม่พอ', S_SHORT), state_panel('คูปองหมดระหว่างแลก', S_OUT),
                                           state_panel('โค้ดใช้แล้ว / หมดอายุ', S_USED), state_panel('ลิงก์รับรูปหมดอายุ (7 วัน)', S_CLAIM)]) +
       '</div>')

def build():
    write_screen('H11-States', 'CAPTURES ID, points, coupons and booth-claim edge states', H11, w=1880, h=1760, raw_root=True)

if __name__ == '__main__':
    build()
