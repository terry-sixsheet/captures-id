"""Render artboards locally and build a contact sheet.
usage: python3 shot.py sheet_name W H File1 File2 ... [--state File=JSON]
Each file is rendered as given; pass X-Light.dc.html for light wrappers."""
import json, os, subprocess, sys
from playwright.sync_api import sync_playwright
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
PROJ = os.path.join(HERE, '..', 'project')
OUT = os.path.join(HERE, '..', 'previews', '_scratch')
os.makedirs(OUT, exist_ok=True)

def render(files, states, scale=1):
    pngs = []
    with sync_playwright() as p:
        b = p.chromium.launch()
        for f, w, h in files:
            html = os.path.join(OUT, f.replace('.dc.html', '.html'))
            args = ['node', os.path.join(HERE, 'preview.js'), PROJ, f, html, '{}']
            if f in states:
                args.append(json.dumps(states[f]))
            subprocess.run(args, check=True)
            pg = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=scale)
            pg.goto('file://' + html)
            pg.wait_for_timeout(400)
            png = os.path.join(OUT, f.replace('.dc.html', '') + ('-' + '-'.join('%s' % v for v in states[f].values()) if f in states else '') + '.png')
            pg.screenshot(path=png, clip={'x': 0, 'y': 0, 'width': w, 'height': h})
            pg.close()
            pngs.append(png)
        b.close()
    return pngs

def sheet(name, pngs, cols, gap=24, bg=(120, 120, 120)):
    ims = [Image.open(p) for p in pngs]
    cw = max(i.width for i in ims); ch = max(i.height for i in ims)
    rows = (len(ims) + cols - 1) // cols
    S = Image.new('RGB', (cols * cw + (cols + 1) * gap, rows * ch + (rows + 1) * gap), bg)
    for k, im in enumerate(ims):
        r, c = divmod(k, cols)
        S.paste(im, (gap + c * (cw + gap), gap + r * (ch + gap)))
    path = os.path.join(OUT, name + '.png')
    S.save(path)
    return path

if __name__ == '__main__':
    name, W, H = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
    rest = sys.argv[4:]
    states = {}
    files = []
    cols = None
    for a in rest:
        if a.startswith('--state'):
            f, js = a.split('=', 1)[1].split(':', 1)
            states[f] = json.loads(js)
        elif a.startswith('--cols='):
            cols = int(a.split('=')[1])
        else:
            files.append((a, W, H))
    pngs = render(files, states)
    print(sheet(name, pngs, cols or len(files)))
