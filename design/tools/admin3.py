"""Admin, part 3 (26 Oct 2026, Krit — mock first): points + coupon codes, per event.
W1 point rules (only Captures photos, Play and Game earn — 27 Oct; the booth earns through the booth API, once per session) · W2 coupons (a simple list per event) ·
W3 redemptions + code check. Uses the shared admin kit in stages.py (soft UI)."""
from stages import *

W_TABS = [('Point rules', 'W1-PointRules'), ('Coupons', 'W2-Coupons'), ('Redemptions & code check', 'W3-Redemptions')]

# code, stage, points, limit, how it arrives
# 27 Oct 2026 (Krit): only these three earn points; Register, AI, Live Gallery and Profile earn nothing.
EARN = [('04', 'Capture', '20', 'Per booth session · max 3', 'CAPTURES booth API · session complete'),
        ('03', 'Play', '15', 'Once', 'Guest scans the staff QR (B7)'),
        ('07', 'Game', '5', 'Per game · max 25', 'Server-timed result')]
EC = '36px 120px 70px 1.1fr 1.6fr'

W1_MAIN = (
    title_block('Points — rules for this event', 'Points belong to Nike Move Bangkok only — they never move to another event or brand. Guests earn them automatically when a stage is done '
                'and spend them on coupons (W2). Off by default for new events.', chip('On for this event', 'ok')) +
    section('Points for this event', '',
            toggle_row('pts_on', 'Turn on points and coupons', 'Guests see “แต้มและคูปอง” in their Profile tab (C1)') +
            setting('Coupons can be redeemed until', 'Unused points expire then', chip('30 Nov 2026', 'ink')) +
            setting('Most points one guest can earn', 'Stops farming; staff can still adjust', chip('150', 'ink')), 1) +
    section('Earn rules — Captures photos, Play and Game only', 'No other stage gives points (Register, AI, Live Gallery and Profile earn nothing). Points are given only on success and stay in this event.',
            f'<div style="display: grid; grid-template-columns: {EC}; gap: 10px; {CAPS}; font-size: 11px; color: {MUTED}"><span></span><span>Stage</span><span>Points</span><span>Limit</span><span>Comes in when</span></div>' +
            ''.join(f'<div style="display: grid; grid-template-columns: {EC}; gap: 10px; align-items: center; padding: 8px 0; border-top: 1px solid {LINE}{"; background: #F2F8D9" if c == "04" else ""}">'
                    f'<span style="{MONO}; font-size: 13px; color: {MUTED}">{c}</span><b style="font-size: 14px">{n}</b>{field("", p, True, wide=False).replace("<span style=\"font-size: 12px; color: #5C5C66\"></span>", "")}'
                    f'<span style="font-size: 13px">{lim}</span><span style="font-size: 13px; color: {MUTED}">{how}</span></div>' for c, n, p, lim, how in EARN), 2) +
    section('CAPTURES booth → points', 'The booth never sends points itself; it reports a finished session and the system adds the points.',
            setting('Trigger', 'Booth API: session complete (first photo ready)', chip('Booth API', 'ink')) +
            setting('Same session reported twice', 'Points are added once — keyed on the session ID', chip('Once per session', 'ink')) +
            setting('Booth offline', 'Points arrive when the booth syncs; the guest sees them then', chip('Delayed, not lost', 'muted')) +
            toggle_row('pts_print', 'Extra points for a print', 'Off: printing is free and earns nothing extra') +
            setting('Phone number typed at the booth', 'Points are held for that number and arrive when the owner claims with an SMS code (H10); dropped after 7 days', chip('Held until claimed', 'ink')) +
            note('Shown to the guest on the Captures booth tab (“+20 แต้ม จากตู้ CAPTURES”) and in the points history (C1).'), 3) +
    section('Corrections', '',
            setting('Add or remove points by hand', 'Event Admin only · needs a reason · written to the audit log', btn('Adjust a guest', 'secondary')) +
            setting('Guest leaves the event', 'Points and unused coupons are removed with the rest of the event data', chip('Removed', 'muted')), 4)
)
W1_ASIDE = (
    phone('<span style="font-size: 11px; color: #5A5654">C1 · แต้มและคูปอง</span>'
          '<div style="background: #111111; color: #FFFFFF; border-radius: 16px; padding: 12px; display: flex; flex-direction: column; gap: 2px">'
          '<span style="font-size: 10px; color: #BDBDBD">แต้มของงานนี้</span><b style="font-size: 28px; font-weight: 600">70 <span style="font-size: 12px">แต้ม</span></b></div>' +
          ''.join(f'<div style="display: flex; justify-content: space-between; font-size: 11px; padding: 4px 2px; border-top: 1px solid #E4E1DA"><span>{t}</span><b>+{p}</b></div>'
                  for t, p in [('ตู้ CAPTURES · B-04', 20), ('07 Game · 3 เกม', 15), ('ตู้ CAPTURES · B-04', 20), ('03 Play · ผลจากบูธ', 15)]), 'Guest preview (C1)') +
    stats('Points today', [('Points given', '168,420'), ('Guests with points', '2,310 · 96%', 96), ('From the CAPTURES booth', '33,000 · 20%', 20),
                           ('Average per guest', '73'), ('Spent on coupons', '51,230 · 30%', 30)])
)
W1_STATE = {'on': {'pts_on': True, 'pts_print': False}}

# W2 (27 Oct 2026, Krit: "coupon งานง่ายๆ ในแต่ละ event"): a simple list per event — add, edit, turn off, remove.
# name TH, name EN, points, left, stock, per guest, redeemed, on-key
COUPONS = [('ลด 20% Nike Store สยาม', '20% off at Nike Store Siam', '80', '312', '500', '1', '188', 'cp1'),
           ('ถุงผ้า Nike Move', 'Nike Move tote bag', '50', '120', '400', '1', '280', 'cp2'),
           ('Gatorade 1 ขวด', '1 bottle of Gatorade', '30', '410', '800', '99', '390', 'cp3'),
           ('เสื้อ Nike Run Club', 'Nike Run Club tee', '150', '40', '100', '1', '60', 'cp4')]
CC = '48px minmax(0, 1fr) 56px 84px 64px 74px 112px'

W2_MAIN = (
    title_block('Coupons — this event only', 'Guests spend this event’s points on a coupon and get a one-time code. Coupons and points never move to another event.',
                btn('New coupon', 'primary', icon='plus')) +
    section('New coupon', 'Guests see it right away. Codes already given out keep working.',
            '<div style="display: flex; gap: 10px">' + field('Name (Thai) *', 'สติ๊กเกอร์ Nike Move') + field('Name (English)', 'Nike Move sticker pack') + '</div>'
            '<div style="display: flex; gap: 10px">' + field('Points *', '20', True) + field('How many *', '300', True) + field('Per guest', '1', True) + '</div>'
            '<div style="display: flex; gap: 10px">' + field('Where to use (Thai)', 'รับที่ Register Booth') + field('Where to use (English)', 'Collect at the Register Booth') + '</div>' +
            note('Each redemption makes a one-time code (e.g. NIKEM-7K2M-Q9). Staff check and mark it used in Redemptions &amp; code check.') +
            '<div style="display: flex; gap: 8px">' + btn('Add coupon', 'primary', icon='check') + btn('Cancel', 'secondary') + '</div>', 1) +
    section('Coupons in this event', 'Turn one off to hide it from guests. Remove deletes it from the list; codes already given out stay valid.',
            f'<div style="display: grid; grid-template-columns: {CC}; gap: 10px; {CAPS}; font-size: 11px; color: {MUTED}"><span>On</span><span>Coupon</span><span>Points</span><span>Left</span><span>Per guest</span><span>Redeemed</span><span></span></div>' +
            ''.join(f'<div style="display: grid; grid-template-columns: {CC}; gap: 10px; align-items: center; padding: 10px 0; border-top: 1px solid {LINE}; {H("dim." + k)}">'
                    f'{toggle(k)}<span style="display: flex; flex-direction: column"><b style="font-size: 14px">{n}</b><span style="font-size: 12px; color: {MUTED}">{en}</span></span>'
                    f'<span style="{MONO}; font-size: 13px">{c}</span><span style="{MONO}; font-size: 13px">{left} / {stock}</span><span style="{MONO}; font-size: 13px">{per}</span>'
                    f'<span style="{MONO}; font-size: 13px">{r}</span><span style="display: flex; gap: 12px; justify-content: flex-end"><a href="#edit" style="font-size: 13px; color: #231F20; text-decoration: underline; min-height: 44px; display: inline-flex; align-items: center">Edit</a><a href="#remove" style="font-size: 13px; color: #231F20; text-decoration: underline; min-height: 44px; display: inline-flex; align-items: center">Remove</a></span></div>'
                    for n, en, c, left, stock, per, r, k in COUPONS), 2)
)
W2_ASIDE = (
    phone('<span style="font-size: 11px; color: #5A5654">แลกคูปอง · Nike Move Bangkok</span>' +
          ''.join(f'<div style="display: {H("vis." + k)}; justify-content: space-between; align-items: center; background: #FFFFFF; border-radius: 14px; padding: 8px 10px; gap: 8px">'
                  f'<span style="display: flex; flex-direction: column"><b style="font-size: 12px; font-weight: 600">{n}</b><span style="font-size: 10px; color: #5A5654">{c} แต้ม · เหลือ {left}</span></span>'
                  f'<span style="font-size: 10px; background: #231F20; color: #FFFFFF; padding: 4px 10px; border-radius: 999px">แลก</span></div>' for n, _en, c, left, _s, _p, _r, k in COUPONS),
          'What guests see (C1)') +
    stats('Coupons', [('Showing to guests', '4 of 4'), ('Left in stock', '882'), ('Lowest stock', 'เสื้อ NRC · 40 left')])
)
W2_STATE = {'on': {'cp1': True, 'cp2': True, 'cp3': True, 'cp4': True}}

# time, guest, coupon, code, status, by
REDEEMED = [('14:52', 'Best', 'ลด 20% Nike Store สยาม', 'NMV20-7K2M-Q9', 'Issued', 'warn', '—'), ('14:49', 'Nat', 'ถุงผ้า Nike Move', 'NMV-TOTE-3H8D', 'Used', 'ok', 'Fah J. · Register Booth'),
            ('14:47', 'Pond', 'Gatorade 1 ขวด', 'NMV-GTRD-5R2V', 'Used', 'ok', 'Beam S. · Play Booth'), ('14:40', 'Fai', 'ลด 20% Nike Store สยาม', 'NMV20-1X7N-B4', 'Used', 'ok', 'Nike Store (CSV)'),
            ('14:33', 'Mew', 'เสื้อ Nike Run Club', 'NMV-TEE-8L3F', 'Issued', 'warn', '—')]
RC = '60px 80px minmax(0, 1.4fr) 1.3fr 90px 1.3fr'

W3_MAIN = (
    title_block('Redemptions & code check', 'Every coupon a guest redeemed, and a quick check for staff at a pickup point. Marking a code used is logged.',
                btn('Export CSV', 'secondary', icon='up')) +
    section('Check a code', 'Type or scan the guest’s code (QR on their coupon page, C3).',
            '<div style="display: flex; gap: 10px; align-items: flex-end">' + field('Code', 'NMV-TOTE-3H8D', True) + btn('Check', 'primary') + '</div>'
            f'<div style="background: {VTINT}; border-radius: 16px; padding: 14px 16px; display: flex; justify-content: space-between; align-items: center; gap: 12px">'
            '<span style="display: flex; flex-direction: column; gap: 2px"><b style="font-size: 15px">ถุงผ้า Nike Move · valid</b>'
            f'<span style="font-size: 13px; color: {MUTED}">Nat · redeemed 14:49 · 50 points · not used yet</span></span>{btn("Mark as used", "primary", icon="check")}</div>'
            + note('A used, expired or unknown code shows why in plain words — e.g. “Used at 14:49 by Fah J.” — and can’t be used again.'), 1) +
    section('Redeemed today', '918 · newest first',
            f'<div style="display: grid; grid-template-columns: {RC}; gap: 10px; {CAPS}; font-size: 11px; color: {MUTED}"><span>Time</span><span>Guest</span><span>Coupon</span><span>Code</span><span>Status</span><span>Used by</span></div>' +
            ''.join(f'<div style="display: grid; grid-template-columns: {RC}; gap: 10px; align-items: center; padding: 9px 0; border-top: 1px solid {LINE}">'
                    f'<span style="{MONO}; font-size: 13px; color: {MUTED}">{t}</span><b style="font-size: 14px">{g}</b><span style="font-size: 13px">{c}</span>'
                    f'<span style="{MONO}; font-size: 12px">{code}</span><span>{chip(st, k)}</span><span style="font-size: 13px; color: {MUTED}">{by}</span></div>'
                    for t, g, c, code, st, k, by in REDEEMED), 2) +
    section('Store codes', 'Codes Nike checks at its own till.',
            setting('How we learn a store code was used', 'Nike sends a daily CSV of used codes (or an API later)', chip('Open — agree with Nike', 'warn')) +
            setting('Report to the brand', 'Redeemed and used per coupon, every day at 09:00', chip('Daily', 'ink')), 3)
)
W3_ASIDE = (
    phone('<span style="font-size: 11px; color: #5A5654">C3 · คูปองของฉัน</span>'
          '<div style="background: #FFFFFF; border-radius: 16px; padding: 12px; display: flex; flex-direction: column; align-items: center; gap: 8px">'
          '<span style="font-size: 10px; color: #5A5654">โค้ดของคุณ</span><b style="font-size: 18px; font-weight: 600; letter-spacing: 0.04em">NMV20-7K2M-Q9</b>'
          + qr(90) + '<span style="font-size: 10px; color: #5A5654">ยังไม่ใช้ · หมดอายุ 30 พ.ย. 2569</span></div>', 'Guest preview (C3)') +
    stats('Codes', [('Issued', '918'), ('Used', '604 · 66%', 66), ('Unused', '314'), ('Expired', '0')])
)

def build():
    write('W1-PointRules', 'Points — rules for this event', 'Points & coupons', crumb(('Points & coupons', 'W1-PointRules'), 'Point rules'), W1_MAIN, W1_ASIDE,
          h=1700, state=W1_STATE, subtabs=(W_TABS, 'W1-PointRules'))
    write('W2-Coupons', 'Coupons — what guests can redeem', 'Points & coupons', crumb(('Points & coupons', 'W1-PointRules'), 'Coupons'), W2_MAIN, W2_ASIDE,
          h=1600, state=W2_STATE, subtabs=(W_TABS, 'W2-Coupons'))
    write('W3-Redemptions', 'Redemptions & code check', 'Points & coupons', crumb(('Points & coupons', 'W1-PointRules'), 'Redemptions & code check'), W3_MAIN, W3_ASIDE,
          h=1300, subtabs=(W_TABS, 'W3-Redemptions'))

if __name__ == '__main__':
    build()
    print('admin3 ok')
