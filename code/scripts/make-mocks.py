"""Home page → Features tab: small mock pictures of the designed screens, cut from the design previews.
Phone boards: the first screenful (390×844). Booth boards (720×1280): scaled to phone width. Admin boards: the top 1440×900, scaled to 960×600.
Run again after the design previews change:   python web/scripts/make-mocks.py"""
import os, re
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
PREV = os.path.join(HERE, '..', '..', 'docs', 'design', 'previews')
OUT = os.path.join(HERE, '..', 'public', 'mocks')
os.makedirs(OUT, exist_ok=True)

stems = set(re.findall(r"design: '([^']+)'", open(os.path.join(HERE, '..', 'src', 'data', 'screens.ts'), encoding='utf-8').read()))
made = 0
for part in os.listdir(PREV):
    d = os.path.join(PREV, part)
    if part.startswith('_') or not os.path.isdir(d):
        continue
    for f in os.listdir(d):
        stem = f[:-4]
        if not f.endswith('.png') or stem not in stems:
            continue
        im = Image.open(os.path.join(d, f)).convert('RGB')
        w, h = im.size
        if w == 390:
            im = im.crop((0, 0, 390, min(h, 844)))
        elif w == 720:
            im = im.resize((390, round(h * 390 / 720)), Image.LANCZOS)
        elif w == 1440:
            im = im.crop((0, 0, 1440, min(h, 900))).resize((960, round(min(h, 900) * 960 / 1440)), Image.LANCZOS)
        else:
            continue   # wide document boards (journey map, cover, edge-state sheets) have no small mock
        im.save(os.path.join(OUT, stem + '.webp'), 'WEBP', quality=82, method=6)
        made += 1
size = sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT))
print('mocks: %d pictures, %d KB in web/public/mocks' % (made, size // 1024))
