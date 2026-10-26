"""Find boards whose content runs past the board's height (e.g. after a font or copy change).
Renders each board like render_all.py and compares the lowest visible element with the board height.
usage: python fit_check.py [substring-filter] [--fix]   (prints  board  height  content-bottom  for each board that overflows;
       --fix writes admin heights to admin_heights.json, or into the file itself for hand-written B6 / B7 / M1 — then run build_all.sh)"""
import json, os, pathlib, re, subprocess, sys
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
PROJ = os.path.join(HERE, '..', 'project')
TMP = os.path.join(HERE, '..', 'previews', '_scratch')
os.makedirs(TMP, exist_ok=True)
# lowest bottom edge of anything visible, ignoring things clipped away by an overflow-hidden parent
JS = """() => {
  let max = 0;
  for (const el of document.querySelectorAll('body *')) {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.position === 'fixed') continue;
    let clip = Infinity, p = el.parentElement;
    while (p && p !== document.body) {
      const ps = getComputedStyle(p);
      if (ps.overflow !== 'visible' || ps.overflowY !== 'visible') clip = Math.min(clip, p.getBoundingClientRect().bottom);
      p = p.parentElement;
    }
    max = Math.max(max, Math.min(r.bottom, clip === Infinity ? r.bottom : Math.max(clip, r.top)));
  }
  // also: content cut off inside an overflow-hidden <main>
  let cut = 0;
  for (const m of document.querySelectorAll('main')) cut = Math.max(cut, m.scrollHeight - m.clientHeight);
  return [Math.round(max), Math.round(cut)];
}"""

idx = json.load(open(os.path.join(PROJ, 'canvas.json'), encoding='utf-8'))
args = [a for a in sys.argv[1:] if a != '--fix']
FIX = '--fix' in sys.argv
flt = args[0] if args else ''
HAND = ('B6-LiveGallery', 'B7-PlayBoothStaff', 'M1-Promotions')
fixes = {}
bad = 0
with sync_playwright() as p:
    b = p.chromium.launch()
    for f in idx['order']:
        if flt not in f:
            continue
        bd = idx['boards'][f]
        w, h = bd['w'], bd['h']
        html = os.path.join(TMP, 'fit-' + f.replace('.dc.html', '.html'))
        subprocess.run(['node', os.path.join(HERE, 'preview.js'), PROJ, f, html, '{}'], check=True)
        pg = b.new_page(viewport={'width': w, 'height': h})
        pg.goto(pathlib.Path(html).resolve().as_uri(), wait_until='networkidle')
        pg.evaluate('document.fonts.ready.then(() => 1)')   # measure with the web font, not the fallback
        pg.wait_for_timeout(150)
        bottom, cut = pg.evaluate(JS)
        if bottom > h + 2 or cut > 2:
            bad += 1
            print(f'{f:42} h={h:5}  content to {bottom:5}  cut in main {cut}')
            if w >= 1000 and not cut:   # admin / doc boards grow; guest phone screens are fixed in their generator
                fixes[f[:-8]] = (bottom + 40 + 9) // 10 * 10
        pg.close()
    b.close()
print(f'{bad} boards overflow')
if FIX and fixes:
    hp = os.path.join(HERE, 'admin_heights.json')
    heights = json.load(open(hp))
    for stem, nh in fixes.items():
        if stem in HAND:
            fp = os.path.join(PROJ, stem + '.dc.html')
            src = open(fp, encoding='utf-8').read()
            src = re.sub(r'("\$preview": \{"width": \d+, "height": )\d+', lambda m: m.group(1) + str(nh), src, count=1)
            open(fp, 'w', encoding='utf-8', newline='').write(src)
        else:
            heights[stem] = max(heights.get(stem, 0), nh)
    json.dump(dict(sorted(heights.items())), open(hp, 'w'), indent=1)
    print('fixed:', ', '.join(f'{k} {v}' for k, v in fixes.items()))
