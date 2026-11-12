import os, re, json
from html.parser import HTMLParser
from lib import SCREENS
import os as _os
PROJ=_os.path.join(_os.path.dirname(_os.path.abspath(__file__)),'..','project')
idx=json.load(open(os.path.join(PROJ,'canvas.json'),encoding='utf-8'))
files=set(f for f in os.listdir(PROJ) if f.endswith('.dc.html'))
boards=set(idx['boards'])
print('files not in index:', files-boards); print('index not in files:', boards-files)
assert idx['order'] and set(idx['order'])==boards and len(idx['order'])==len(boards)
stems=dict(SCREENS)
VOID={'area','base','br','col','embed','hr','img','input','link','meta','source','track','wbr','path','rect','circle','polyline','line','polygon','ellipse','stop'}
class P(HTMLParser):
    def __init__(s): super().__init__(); s.st=[]; s.err=[]
    def handle_starttag(s,t,a):
        if t not in VOID: s.st.append(t)
    def handle_startendtag(s,t,a): pass
    def handle_endtag(s,t):
        if t in VOID: return
        if not s.st or s.st[-1]!=t: s.err.append(('mismatch',t,s.st[-3:])); 
        if t in s.st:
            while s.st and s.st.pop()!=t: pass
bad=0
for f in sorted(files):
    src=open(os.path.join(PROJ,f),encoding='utf-8').read()
    body=re.search(r'<x-dc>([\s\S]*)</x-dc>',src).group(1)
    p=P(); p.feed(body)
    if p.err or p.st: print('TAG', f, p.err[:3], p.st[:5]); bad+=1
    for h in re.findall(r'href="([^"]+)"',body):
        if h.startswith('#') or h.startswith('http'): continue
        m=re.match(r'\{\{to\.(\w+)\}\}',h)
        if m:
            k=m.group(1)
            if k not in stems: print('BADKEY',f,k); bad+=1
            elif stems[k]+'.dc.html' not in files: print('MISSING TARGET',f,k); bad+=1
            continue
        if '{{' in h: print('HOLE HREF',f,h); continue
        if h not in files: print('DEAD',f,h); bad+=1
    for m in re.finditer(r'<sc-if [^>]*>',body):
        if 'hint-placeholder-val' not in m.group(0): print('NOHINT',f); bad+=1
    for m in re.finditer(r'<dc-import name="([^"]+)"',body):
        if m.group(1)+'.dc.html' not in files: print('IMPORT MISSING',f,m.group(1)); bad+=1
    dp=re.search(r"data-props='([^']*)'",src)
    try: pr=json.loads(dp.group(1).replace('&#39;',"'").replace('&amp;','&'))
    except Exception as e: print('PROPS',f,e); bad+=1; continue
    b=idx['boards'][f]
    if pr.get('$preview') and (pr['$preview']['width'],pr['$preview']['height'])!=(b['w'],b['h']): print('PREVIEW≠BOARD',f,pr['$preview'],b['w'],b['h'])
print('problems:',bad)
