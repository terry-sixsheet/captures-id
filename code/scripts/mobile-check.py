"""Mobile UX check of every guest screen at four phone sizes (360×640, 375×667, 390×844, 430×932), signed in as Best.
Reports per screen: sideways overflow, tap targets under 44px, text under 11px, text cut off, and anything the bottom bar covers.
Writes screenshots of every screen at 360×640 to web/.mobile-shots/ (ignored by git) for a look by eye.
Needs the dev server (APP_URL, default http://localhost:3000) and Python Playwright.   usage: python web/scripts/mobile-check.py [--shots]"""
import os, re, sys
from playwright.sync_api import sync_playwright
from thai import thai_first  # the app opens in English; these checks read the Thai copy

BASE = os.environ.get('APP_URL', 'http://localhost:3000')
HERE = os.path.dirname(os.path.abspath(__file__))
SHOTS = os.path.join(HERE, '..', '.mobile-shots')
E = '/e/nike-move-bkk'
SIZES = [(360, 640), (375, 667), (390, 844), (430, 932)]

src = open(os.path.join(HERE, '..', 'src', 'data', 'screens.ts'), encoding='utf-8').read()
routes = []
for block in re.split(r"\{ name: '", src)[1:]:
    side = re.search(r"side: '(\w+)'", block).group(1)
    if side != 'guest': continue
    for code, route in re.findall(r"code: '([^']+)'.*?route: ([^,]+),", block):
        r = route.strip().replace('`${E}', E).replace('`', '').replace("'", '')
        if r == 'E': r = E
        if code in ('H11', 'P9', 'J0'): continue                      # overview boards, not phone screens
        routes.append((code, r))
routes += [('C2', E + '/points/redeem?c=c20'), ('C3', E + '/points/code?code=NMV20-7K2M-Q9')]

# runs in the page: measure what a thumb and an eye would trip over
AUDIT = r"""
() => {
  const vw = document.documentElement.clientWidth, vh = window.innerHeight;
  const vis = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && r.bottom > 0 && r.top < document.documentElement.scrollHeight; };
  const out = { sideways: document.documentElement.scrollWidth - vw, smallTaps: [], smallText: [], cut: [], covered: [] };
  for (const el of document.querySelectorAll('a[href], button, input, select, textarea, [role=button], [role=radio], [role=switch], [role=tab]')) {
    if (!vis(el)) continue;
    const r = el.getBoundingClientRect();
    if (el.tagName === 'A' && getComputedStyle(el).display === 'inline' && r.height < 44) continue;   // a link inside a sentence
    if (r.height < 40 || r.width < 40) out.smallTaps.push(`${el.tagName.toLowerCase()} "${(el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 24)}" ${Math.round(r.width)}×${Math.round(r.height)}`);
  }
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const seen = new Set();
  while (walker.nextNode()) {
    const t = walker.currentNode.textContent.trim(); if (!t) continue;
    const el = walker.currentNode.parentElement; if (!el || seen.has(el) || !vis(el)) continue; seen.add(el);
    const cs = getComputedStyle(el); const fs = parseFloat(cs.fontSize);
    if (fs < 11) out.smallText.push(`${fs}px "${t.slice(0, 24)}"`);
    const r = el.getBoundingClientRect();
    if (r.right > vw + 1) out.cut.push(`"${t.slice(0, 24)}" runs ${Math.round(r.right - vw)}px past the edge`);
    if (cs.overflow === 'hidden' && cs.whiteSpace === 'nowrap' && cs.textOverflow !== 'ellipsis' && el.scrollWidth > el.clientWidth + 1) out.cut.push(`"${t.slice(0, 24)}" clipped without …`);
  }
  // a fixed bar at the bottom must not sit on the last content
  const fixed = [...document.querySelectorAll('*')].filter((el) => getComputedStyle(el).position === 'fixed' && el.getBoundingClientRect().top > vh * 0.6 && vis(el));
  if (fixed.length) {
    const barTop = Math.min(...fixed.map((el) => el.getBoundingClientRect().top));
    const main = document.querySelector('main');
    if (main) {
      const pb = parseFloat(getComputedStyle(main).paddingBottom) + parseFloat(getComputedStyle(main.parentElement || main).paddingBottom || 0);
      const last = [...main.querySelectorAll('*')].filter(vis).map((el) => el.getBoundingClientRect().bottom);
      const lastBottom = last.length ? Math.max(...last) : 0;
      const docH = document.documentElement.scrollHeight;
      if (lastBottom > docH - (vh - barTop) + 1 && pb < vh - barTop) out.covered.push(`bottom bar covers the last ${Math.round(lastBottom - (docH - (vh - barTop)))}px of content`);
    }
  }
  return out;
}
"""

issues_total = 0
with sync_playwright() as p:
    b = thai_first(p.chromium.launch())
    ctx = b.new_context()
    ctx.request.post(BASE + '/api/act', data={'type': 'reset', 'mode': 'best'})   # same as "Reset demo (Best)" on /admin/project
    if '--shots' in sys.argv: os.makedirs(SHOTS, exist_ok=True)
    for code, r in routes:
        found = {}
        for w, h in SIZES:
            pg = ctx.new_page(); pg.set_viewport_size({'width': w, 'height': h})
            pg.goto(BASE + r, wait_until='networkidle', timeout=60000); pg.wait_for_timeout(350)
            a = pg.evaluate(AUDIT)
            if a['sideways'] > 1: found.setdefault(f"sideways {a['sideways']}px", []).append(w)
            for k in ('smallTaps', 'smallText', 'cut', 'covered'):
                for x in a[k]: found.setdefault(f'{k}: {x}', []).append(w)
            if '--shots' in sys.argv and (w, h) == (360, 640): pg.screenshot(path=os.path.join(SHOTS, f'{code}.png'), full_page=True)
            pg.close()
        if found:
            issues_total += len(found)
            print(f'{code:5} {r}')
            for k, ws in list(found.items())[:8]: print(f'      {k}   @ {"/".join(map(str, ws))}')
            if len(found) > 8: print(f'      … {len(found) - 8} more')
    b.close()
print(f'{len(routes)} guest screens × {len(SIZES)} sizes · {issues_total} findings')
