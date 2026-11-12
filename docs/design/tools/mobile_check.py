"""Mobile-first check for customer phone screens.
Renders each screen the way a real phone shows it (body.fluid: full width, scrolls, sticky tab bar / main action)
at 360x640, 375x667, 390x844 and 430x932, and reports: sideways scroll, anything past the right edge,
clipped text and tap targets under 44px. Also tests register steps 2-6, the Captures booth with Live Gallery consent ticked and the saved Play result.
usage: python mobile_check.py            (add "shots" to save 360px full-page screenshots in ../previews/_mobile)"""
import os, sys, json, subprocess, pathlib
from playwright.sync_api import sync_playwright

TOOLS = os.path.dirname(os.path.abspath(__file__))
SHOTS = 'shots' in sys.argv[1:]
PROJ = os.path.join(TOOLS, '..', 'project')
OUT = os.path.join(TOOLS, '..', 'previews', '_mobile')
os.makedirs(OUT, exist_ok=True)
menu = json.load(open(os.path.join(TOOLS, 'menu.json'), encoding='utf-8'))
files = []
for g in menu['customer']['main'] + menu['customer']['more']:
    for s in g['screens']:
        f = s['file']
        if f[0] in 'PTHC' and f[1].isdigit() and f not in files and '-States' not in f:
            files.append(f)
CASES = ([(f, None) for f in files] + [('P2-Register.dc.html', {'step': n}) for n in range(2, 7)]
         + [('P6-Moments.dc.html', {'lg': True})]
         + [('T5c-Quiz-Result.dc.html', {'stamped': True})] + [('H2-SignIn.dc.html', {'step': n}) for n in (2, 3)]
         + [('H5-QuickJoin.dc.html', {'step': n}) for n in (2, 3)] + [('H6-EditProfile.dc.html', {'mode': 'phone'}), ('H7-ManageEvent.dc.html', {'ask': True})]
         + [('H8-DeleteID.dc.html', {'step': n}) for n in (2, 3)] + [('H10-ClaimPhotos.dc.html', {'step': n}) for n in (2, 3, 4)])
SIZES = [(360, 640), (375, 667), (390, 844), (430, 932)]

JS = """() => {
  const W = innerWidth, out = [];
  if (document.documentElement.scrollWidth > W + 1) out.push('PAGE scrolls sideways: ' + document.documentElement.scrollWidth + 'px');
  const txt = (el) => (el.innerText || el.getAttribute('aria-label') || el.tagName).trim().replace(/\\s+/g, ' ').slice(0, 40);
  const seen = new Set();
  for (const el of document.querySelectorAll('.pt *')) {
    const r = el.getBoundingClientRect();
    if (!r.width) continue;
    const cs = getComputedStyle(el);
    if (r.right > W + 1 && cs.position !== 'absolute' && !el.closest('svg')) {
      const k = 'EDGE ' + txt(el);
      if (!seen.has(k)) { seen.add(k); out.push(k + ' → right ' + Math.round(r.right)); }
    }
    if ((cs.whiteSpace === 'nowrap' || cs.overflow === 'hidden') && el.scrollWidth > el.clientWidth + 2 && el.children.length < 6 && !el.closest('svg')) {
      const k = 'CLIPPED ' + txt(el);
      if (!seen.has(k)) { seen.add(k); out.push(k); }
    }
  }
  for (const el of document.querySelectorAll('.pt a, .pt button')) {
    const r = el.getBoundingClientRect();
    if (!r.width) continue;
    const inline = getComputedStyle(el).display === 'inline';
    if (!inline && (r.height < 44 || r.width < 44)) out.push('SMALL TAP ' + txt(el) + ' ' + Math.round(r.width) + '×' + Math.round(r.height));
  }
  const h = document.documentElement.scrollHeight;
  return { problems: out, scroll: h > innerHeight + 1 ? h - innerHeight : 0 };
}"""

report = {}
with sync_playwright() as p:
    b = p.chromium.launch()
    for f, state in CASES:
        name = f.replace('.dc.html', '') + (('#' + '-'.join(f'{k}{v}' for k, v in state.items())) if state else '')
        html = os.path.join(OUT, name.replace('#', '_') + '.html')
        subprocess.run(['node', os.path.join(TOOLS, 'preview.js'), PROJ, f, html, '{}'] + ([json.dumps(state)] if state else []), check=True)
        src = open(html, encoding='utf-8').read().replace('<body>', '<body class="fluid">', 1)
        src = src.replace('<head>', '<head><meta name="viewport" content="width=device-width,initial-scale=1">', 1)
        open(html, 'w', encoding='utf-8').write(src)
        for w, h in SIZES:
            pg = b.new_page(viewport={'width': w, 'height': h})
            pg.goto(pathlib.Path(html).resolve().as_uri())
            pg.wait_for_timeout(250)
            r = pg.evaluate(JS)
            report.setdefault(name, {})[f'{w}x{h}'] = r
            if SHOTS and w == 360:
                pg.screenshot(path=os.path.join(OUT, name.replace('#', '_') + '_360.png'), full_page=True)
            pg.close()
    b.close()

# summary: problems grouped by screen (union over sizes, with the smallest size that shows it)
for name, sizes in report.items():
    probs = {}
    for size, r in sizes.items():
        for q in r['problems']:
            probs.setdefault(q, size)
    scroll = {s: r['scroll'] for s, r in sizes.items() if r['scroll']}
    line = f"{name:28s} {'ok' if not probs else str(len(probs)) + ' problem(s)'}"
    print(line)
    for q, s in probs.items():
        print('    ', s, q)
json.dump(report, open(os.path.join(OUT, 'report.json'), 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
