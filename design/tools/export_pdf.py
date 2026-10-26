"""Export the customer (frontend) screens to one PDF — one screen per page, in journey order.
Uses the customer menu in menu.json (main path + "more"; on-hold screens are left out) and renders each
screen fresh at 2x so the PDF stays sharp. Register is exported at every step.
usage: python export_pdf.py        ->  ../exports/CAPTURES-ID-customer-screens.pdf"""
import json, os, pathlib, subprocess, datetime
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
PROJ = os.path.join(HERE, '..', 'project')
OUT_DIR = os.path.join(HERE, '..', 'exports')
TMP = os.path.join(HERE, '..', 'previews', '_scratch')
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(TMP, exist_ok=True)
OUT = os.path.join(OUT_DIR, 'CAPTURES-ID-customer-screens.pdf')

SCALE = 2
PAPER, INK, INK2, LINE = (245, 244, 239), (35, 31, 32), (90, 86, 84), (228, 225, 218)
FONT_DIR = os.path.join(os.environ.get('WINDIR', 'C:/Windows'), 'Fonts')

def font(size, bold=False):
    for name in (['leelawdb.ttf', 'tahomabd.ttf'] if bold else []) + ['leelawad.ttf', 'tahoma.ttf']:
        f = os.path.join(FONT_DIR, name)
        if os.path.exists(f):
            return ImageFont.truetype(f, size)
    return ImageFont.load_default()

idx = json.load(open(os.path.join(PROJ, 'canvas.json'), encoding='utf-8'))
menu = json.load(open(os.path.join(HERE, 'menu.json'), encoding='utf-8'))

# (group title, file, state, caption)
pages = []
for g in menu['customer']['main'] + menu['customer']['more']:
    for s in g['screens']:
        f = s['file']
        if not (f[0] in 'PTKHC' and f[1].isdigit()) or f.endswith('-EN.dc.html'):
            continue                                   # skip the journey map and token board
        if f == 'P2-Register.dc.html':
            for n in range(1, 6):
                pages.append((g['title'], f, {'step': n}, f'{s["title"]} · step {n} of 5'))
        else:
            pages.append((g['title'], f, None, s['title']))

def render(browser, f, state):
    name = f.replace('.dc.html', '') + (f'_s{state["step"]}' if state else '')
    html = os.path.join(TMP, 'pdf_' + name + '.html')
    subprocess.run(['node', os.path.join(HERE, 'preview.js'), PROJ, f, html, '{}'] + ([json.dumps(state)] if state else []), check=True)
    b = idx['boards'][f]
    pg = browser.new_page(viewport={'width': b['w'], 'height': b['h']}, device_scale_factor=SCALE)
    pg.goto(pathlib.Path(html).resolve().as_uri())
    pg.wait_for_timeout(500)
    png = os.path.join(TMP, 'pdf_' + name + '.png')
    pg.screenshot(path=png, clip={'x': 0, 'y': 0, 'width': b['w'], 'height': b['h']})
    pg.close()
    return Image.open(png).convert('RGB')

def page(img, group, caption, n, total):
    m, top = 48 * SCALE // 2, 120 * SCALE // 2
    W, H = img.width + 2 * m, img.height + top + m
    p = Image.new('RGB', (W, H), PAPER)
    d = ImageDraw.Draw(p)
    d.text((m, 22), group, font=font(30), fill=INK2)
    d.text((m, 58), caption, font=font(34, True), fill=INK)
    num = f'{n} / {total}'
    d.text((W - m - d.textlength(num, font=font(28)), 26), num, font=font(28), fill=INK2)
    p.paste(img, (m, top))
    d.rounded_rectangle([m - 1, top - 1, m + img.width, top + img.height], radius=28, outline=LINE, width=2)
    return p

def cover(w, h, groups):
    p = Image.new('RGB', (w, h), PAPER)
    d = ImageDraw.Draw(p)
    x, y = 72, 120
    d.ellipse([x, y + 12, x + 22, y + 34], fill=(222, 255, 76))
    d.text((x + 36, y), 'CAPTURES ID', font=font(40, True), fill=INK)
    d.text((x, y + 110), 'Customer screens', font=font(84, True), fill=INK)
    d.text((x, y + 220), 'Nike · Unlock your move', font=font(38), fill=INK2)
    d.text((x, y + 268), 'One Move Pass, eight stages', font=font(38), fill=INK2)
    d.text((x, y + 330), f'Design prototype · exported {datetime.date.today():%d %b %Y}', font=font(30), fill=INK2)
    d.text((x, y + 372), 'All names and numbers are sample data', font=font(30), fill=INK2)
    yy = y + 470
    d.text((x, yy), 'In this file', font=font(34, True), fill=INK)
    for i, g in enumerate(groups):
        d.text((x, yy + 60 + i * 50), f'{i + 1}.  {g}', font=font(32), fill=INK)
    return p

with sync_playwright() as pw:
    br = pw.chromium.launch()
    imgs = []
    for i, (group, f, state, caption) in enumerate(pages):
        imgs.append(page(render(br, f, state), group, caption, i + 1, len(pages)))
        print('ok', f, state or '')
    br.close()

groups = list(dict.fromkeys(g for g, _, _, _ in pages))
first = cover(imgs[0].width, imgs[0].height, groups)
first.save(OUT, 'PDF', save_all=True, append_images=imgs, resolution=144)
print('saved', OUT, len(imgs) + 1, 'pages', round(os.path.getsize(OUT) / 1e6, 1), 'MB')
