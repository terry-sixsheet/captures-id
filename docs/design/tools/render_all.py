"""Render every artboard in ../project/canvas.json to ../previews/<page>/<board>.png.
Uses a small local renderer (preview.js), so results are close to the canvas but not pixel-exact.
usage: python3 render_all.py [substring-filter]"""
import json, os, pathlib, subprocess, sys
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
PROJ = os.path.join(HERE, '..', 'project')
PREV = os.path.join(HERE, '..', 'previews')
TMP = os.path.join(PREV, '_scratch')
os.makedirs(TMP, exist_ok=True)

idx = json.load(open(os.path.join(PROJ, 'canvas.json'), encoding='utf-8'))
pages = {p['id']: p['name'] for p in idx['pages']}
flt = sys.argv[1] if len(sys.argv) > 1 else ''
with sync_playwright() as p:
    b = p.chromium.launch()
    for f in idx['order']:
        if flt not in f:
            continue
        bd = idx['boards'][f]
        w, h = bd['w'], bd['h']
        html = os.path.join(TMP, f.replace('.dc.html', '.html'))
        subprocess.run(['node', os.path.join(HERE, 'preview.js'), PROJ, f, html, '{}'], check=True)
        pg = b.new_page(viewport={'width': w, 'height': h})
        pg.goto(pathlib.Path(html).resolve().as_uri())
        pg.wait_for_timeout(300)
        d = os.path.join(PREV, pages[bd['page']])
        os.makedirs(d, exist_ok=True)
        pg.screenshot(path=os.path.join(d, f.replace('.dc.html', '.png')), clip={'x': 0, 'y': 0, 'width': w, 'height': h})
        pg.close()
        print('ok', f)
    b.close()
