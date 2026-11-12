import sys, os, subprocess
from playwright.sync_api import sync_playwright
HERE=os.path.dirname(os.path.abspath(__file__)); PROJ=os.path.join(HERE,'..','project'); OUT=os.path.join(HERE,'..','previews','_scratch')
os.makedirs(OUT, exist_ok=True)
def measure(f, w, shot=True, scale=0.5):
    html=os.path.join(OUT,f.replace('.dc.html','.html'))
    subprocess.run(['node',os.path.join(HERE,'preview.js'),PROJ,f,html,'{}'],check=True)
    with sync_playwright() as p:
        b=p.chromium.launch(); pg=b.new_page(viewport={'width':w,'height':1000}, device_scale_factor=scale)
        pg.goto('file://'+html); pg.wait_for_timeout(500)
        h=pg.evaluate("() => { const e=document.body.firstElementChild; return Math.ceil(e.getBoundingClientRect().height); }")
        if shot: pg.screenshot(path=os.path.join(OUT,f.replace('.dc.html','.png')), full_page=True)
        b.close()
    return h
if __name__=='__main__':
    for a in sys.argv[1:]:
        f,w=a.split(':'); print(f, measure(f,int(w)))
