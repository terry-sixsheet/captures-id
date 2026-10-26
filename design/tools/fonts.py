"""One calm font on every board (27 Oct 2026, Krit: "font ดู modern ไป — ให้ดูไม่รก minimal"): IBM Plex Sans Thai Looped for Thai and
English, headings and text, normal letter spacing; customer phone screens get slightly smaller headlines (same as the app in web/).
Runs last in build_all.sh over every board in ../project, so hand-written boards (B6, B7, M1) follow too. Safe to run twice:
a board already done carries the MARK comment (right after the doctype) and is skipped.
usage: python fonts.py"""
import os, re, glob

HERE = os.path.dirname(os.path.abspath(__file__))
PROJ = os.path.join(HERE, '..', 'project')
MARK = '<!-- fonts: calm (27 Oct 2026) -->'
FAMILY = "'IBM Plex Sans Thai Looped', sans-serif"
LINK = 'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Thai+Looped:wght@400;500;600{mono}&display=swap'
LINK_RE = re.compile(r'https://fonts\.googleapis\.com/css2\?[^"\']*')
FAM_RE = re.compile(r"(font-family:\s*)([^;\"}]*?)(\s*!important)?(?=[;\"}])")
# guest headline sizes, as in the app; only on customer phone screens (H, P, T, C) and their -EN twins
SIZES = {'34px': '28px', '30px': '26px', '32px': '28px', '38px': '30px', '44px': '34px'}
SIZE_RE = re.compile(r'font-size: (34px|30px|32px|38px|44px)')

def calm(html, guest):
    html = LINK_RE.sub(lambda m: LINK.format(mono='&family=JetBrains+Mono:wght@400..700' if 'JetBrains' in m.group(0) else ''), html)
    html = FAM_RE.sub(lambda m: m.group(0) if 'mono' in m.group(2).lower() else m.group(1) + FAMILY + (m.group(3) or ''), html)
    html = re.sub(r'letter-spacing:\s*-0\.0[1-3]em', 'letter-spacing: 0', html)
    if guest:
        html = SIZE_RE.sub(lambda m: 'font-size: ' + SIZES[m.group(1)], html)
    if html.lower().startswith('<!doctype html>'):
        return html[:15] + '\n' + MARK + html[15:]
    return MARK + '\n' + html

def run():
    n = 0
    for p in sorted(glob.glob(os.path.join(PROJ, '*.dc.html'))):
        name = os.path.basename(p)
        html = open(p, encoding='utf-8').read()
        if MARK in html[:200]:
            continue
        open(p, 'w', encoding='utf-8', newline='').write(calm(html, name[0] in 'HPTC' and name[1].isdigit()))
        n += 1
    print(f'fonts: {n} boards updated')

if __name__ == '__main__':
    run()
