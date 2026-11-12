// Local clickable viewer for the .dc.html artboards (no install needed, Node only).
// Stand-in for the claude.ai canvas runtime: renders holes, sc-if, dc-import,
// follows links between screens and runs onClick handlers / setState.
// usage: node play.js [port]   then open http://localhost:4173
//
//   /            home: two parts — Customer (frontend) and Admin (backend)
//   /customer    customer menu, in journey order (menu.json, written by layout.py)
//   /admin       admin menu, by area
//   /go          direct customer link: opens the landing page in a clean phone view
//   /register    direct link to registration
//   /pdf         the latest customer-screens PDF (design/exports)
const http = require('http');
const fs = require('fs');
const path = require('path');

const PROJ = path.join(__dirname, '..', 'project');
const PORT = Number(process.argv[2]) || 4173;
const load = () => ({
  idx: JSON.parse(fs.readFileSync(path.join(PROJ, 'canvas.json'), 'utf8')),
  menu: JSON.parse(fs.readFileSync(path.join(__dirname, 'menu.json'), 'utf8')),
});

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

// ---------------- pages (styled with the CAPTURES soft UI tokens)
const CSS = `<link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600&family=DM+Sans:wght@400;500&family=IBM+Plex+Sans+Thai:wght@400;500&family=Anuphan:wght@500&display=swap" rel="stylesheet">
<style>
:root{--paper:#F5F4EF;--card:#FFFFFF;--line:#E4E1DA;--ink:#231F20;--ink-2:#5A5654;--lime:#DEFF4C;--lime-wash:#F2F8D9;--teal-wash:#E7EDED}
body{margin:0;background:var(--paper);color:var(--ink);font:17px/1.6 'Google Sans','DM Sans','IBM Plex Sans Thai',sans-serif}
main{max-width:880px;margin:0 auto;padding:48px 20px 80px;display:flex;flex-direction:column;gap:32px}
h1,h2,h3{font-family:'Neulis Alt','Figtree','Anuphan',sans-serif;font-weight:500;line-height:1.15;margin:0}
h1{font-size:44px}h2{font-size:26px}h3{font-size:20px}
a{color:var(--ink)}p{margin:0;color:var(--ink-2)}.muted{color:var(--ink-2);font-size:15px}
.dot{display:inline-block;width:10px;height:10px;border-radius:999px;background:var(--lime);margin-right:8px;vertical-align:middle}
.card{background:var(--card);border-radius:24px;padding:28px;display:flex;flex-direction:column;gap:14px;text-decoration:none}
.two{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px}
.pill{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:48px;padding:0 24px;border-radius:999px;background:var(--ink);color:#fff;text-decoration:none;font-weight:500}
.pill.sec{background:transparent;color:var(--ink);border:1px solid var(--line)}
.tag{display:inline-flex;align-items:center;height:32px;padding:0 14px;border-radius:999px;background:var(--card);border:1px solid var(--line);font-size:14px;color:var(--ink-2);text-decoration:none}
.url{font-family:inherit;background:var(--lime-wash);border-radius:12px;padding:10px 14px;font-size:15px;word-break:break-all}
ol.stages{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}
ol.stages>li{background:var(--card);border-radius:24px;padding:18px 22px;display:grid;grid-template-columns:44px 1fr;gap:4px 14px;align-items:start}
.num{width:44px;height:44px;border-radius:999px;background:var(--teal-wash);display:flex;align-items:center;justify-content:center;font-weight:500;font-size:15px;grid-row:span 2}
.row{display:flex;flex-wrap:wrap;gap:6px}
details{background:var(--card);border-radius:24px;padding:18px 22px}summary{cursor:pointer;font-weight:500}
details ol.stages>li{background:var(--paper)}
.back{font-size:15px;text-decoration:none;color:var(--ink-2)}
</style>`;

function shell(title, body) {
  return `<!doctype html><html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title>${CSS}</head><body><main>${body}</main></body></html>`;
}

function homePage(base) {
  return shell('CAPTURES ID', `
<div><span class="muted"><span class="dot"></span>CAPTURES ID · design prototype</span><h1 style="margin-top:8px">เลือกฝั่งที่จะดู</h1></div>
<div class="two">
  <a class="card" href="/customer"><span class="muted">Frontend</span><h2>ลูกค้า</h2>
    <p>สิ่งที่ผู้ร่วมงานเห็นบนมือถือและที่บูธ เรียงตามเส้นทาง 8 สเตจ</p><span class="pill" style="align-self:flex-start">เปิดเมนูลูกค้า →</span></a>
  <a class="card" href="/admin"><span class="muted">Backend</span><h2>แอดมิน</h2>
    <p>หน้าที่ผู้จัดงานและทีมงานใช้ ตั้งแต่สร้างงาน ไปจนถึงดูผลลัพธ์</p><span class="pill sec" style="align-self:flex-start">เปิดเมนูแอดมิน →</span></a>
</div>
<div class="card"><h3>ลิงก์ตรงสำหรับลูกค้า</h3><p>ส่งลิงก์นี้ให้คนลองเล่น: เปิดหน้าแคมเปญ กด Start แล้วเดินตามเส้นทางได้เลย</p>
  <div class="url">${base}/go</div><div class="row"><a class="pill" href="/go">ลองเปิดเป็นลูกค้า</a><a class="pill sec" href="/register">ไปหน้าลงทะเบียนเลย</a></div></div>`);
}

function screensRow(group, guest) {
  return `<div class="row">${group.screens.map((s, i) => `<a class="tag" href="/view/${s.file}${guest ? '?guest=1' : ''}"${i === 0 ? ' style="border-color:#231F20;color:#231F20"' : ''}>${esc(s.title)}</a>`).join('')}</div>`;
}

function menuPage(kind, base) {
  const { menu } = load();
  const m = menu[kind];
  const isC = kind === 'customer';
  const list = (groups, numbered) => `<ol class="stages">${groups.map((g, i) => `<li><span class="num">${numbered ? i + 1 : '·'}</span>
    <div><h3><a href="/view/${g.screens[0].file}" style="text-decoration:none">${esc(g.title)}</a></h3>${g.sub ? `<span class="muted">${esc(g.sub)}</span>` : ''}</div>${screensRow(g)}</li>`).join('')}</ol>`;
  return shell(isC ? 'Customer — menu' : 'Admin — menu', `
<a class="back" href="/">← เลือกฝั่ง</a>
<div><span class="muted">${isC ? 'Frontend' : 'Backend'}</span><h1>${isC ? 'ลูกค้า' : 'แอดมิน'}</h1>
  <p style="margin-top:8px">${isC ? 'เรียงตามที่ลูกค้าเดินจริง กดชื่อสเตจเพื่อเปิดหน้าแรกของสเตจนั้น ปุ่มเล็กคือหน้าย่อย' : 'เรียงตามลำดับงานของผู้จัด: สร้างงาน → ลงทะเบียน → ภารกิจ → บูธ → รางวัล → ผลลัพธ์ → ตั้งค่า'}</p></div>
${isC ? `<div class="card" style="background:var(--lime-wash)"><h3>เริ่มเป็นลูกค้า</h3><div class="url">${base}/go</div><div class="row"><a class="pill" href="/go">เปิดหน้าแคมเปญ</a><a class="pill sec" href="/register">ไปหน้าลงทะเบียน</a></div></div>` : ''}
<section style="display:flex;flex-direction:column;gap:12px"><h2>เมนูหลัก</h2>${list(m.main, true)}</section>
${m.more.length ? `<details><summary>เพิ่มเติม (${m.more.reduce((n, g) => n + g.screens.length, 0)} หน้า)</summary><div style="margin-top:14px">${list(m.more, false)}</div></details>` : ''}
${(m.hold || []).length ? `<details style="background:transparent;border:1px dashed #E4E1DA"><summary>พักไว้ก่อน · on hold (${m.hold.reduce((n, g) => n + g.screens.length, 0)} หน้า)</summary><p style="margin-top:8px">เก็บไว้ ยังไม่ลบ แต่ไม่อยู่ในเส้นทางตอนนี้</p><div style="margin-top:14px">${list(m.hold, false)}</div></details>` : ''}`);
}

function flow(menu) {
  // Customer main path in journey order, phone screens only (booth screens are side views).
  return menu.customer.main.flatMap((g) => g.screens.map((s) => s.file)).filter((f) => !f.startsWith('K'));
}

function viewPage(file, guest) {
  const { idx, menu } = load();
  const b = idx.boards[file] || { w: 390, h: 844, title: file };
  const isCustomer = (idx.boards[file] || {}).page === 'participant';
  const order = flow(menu);
  const i = order.indexOf(file);
  const q = guest ? '?guest=1' : '';
  const prev = i > 0 ? `<a href="/view/${order[i - 1]}${q}">← ก่อนหน้า</a>` : '';
  const next = i >= 0 && i < order.length - 1 ? `<a href="/view/${order[i + 1]}${q}">ถัดไป →</a>` : '';
  const bar = guest
    ? ''   // customer link: no prototype chrome at all (go back via /customer)
    : `<div id="bar"><a href="${isCustomer ? '/customer' : '/admin'}">← เมนู${isCustomer ? 'ลูกค้า' : 'แอดมิน'}</a><span>${esc(b.title)}</span><span style="flex:1"></span>${prev}${next}</div>`;
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(b.title)}</title>
<style>html,body{margin:0;background:#E9E7E0}
#bar{position:fixed;top:0;left:0;right:0;height:44px;display:flex;align-items:center;gap:18px;padding:0 16px;font:15px 'DM Sans',system-ui,sans-serif;background:#F5F4EF;color:#5A5654;border-bottom:1px solid #E4E1DA;z-index:99999}
#bar a{color:#231F20;text-decoration:none;font-weight:500}
#menu{position:fixed;top:12px;right:12px;width:44px;height:44px;border-radius:999px;background:#fff;border:1px solid #E4E1DA;display:flex;align-items:center;justify-content:center;text-decoration:none;color:#231F20;z-index:99999;font-size:18px}
#stage{margin:64px auto 24px;width:${b.w}px;min-height:${b.h}px;position:relative;overflow:hidden;border-radius:${b.w <= 430 ? 28 : 0}px;box-shadow:0 0 0 1px #E4E1DA}
body.fluid{background:#F5F4EF}body.fluid #stage{margin:0 auto;width:100%;max-width:${b.w <= 430 ? 430 : b.w}px;min-height:100vh;border-radius:0;box-shadow:none;overflow:visible}
@media (max-width:430px){#stage{margin:0;border-radius:0;box-shadow:none}}</style>
</head><body class="${guest ? 'fluid' : ''}">${bar}
<div id="stage"></div><script>window.DC_FILE=${JSON.stringify(file)};</script><script src="/runtime.js"></script></body></html>`;
}

// ---------------- browser runtime (sent as /runtime.js)
function runtime() {
  const cache = {};
  const instances = {};
  const handlers = [];
  const heads = new Set();
  const keep = new URLSearchParams(location.search).get('guest') ? '?guest=1' : '';
  const decode = (s) => s.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
  class DCLogic {
    constructor(p) { this.props = p || {}; this.state = {}; }
    setState(s) { Object.assign(this.state, typeof s === 'function' ? s(this.state) : s); schedule(); }
    forceUpdate() { schedule(); }
  }
  let pending = false;
  function schedule() { if (!pending) { pending = true; queueMicrotask(() => { pending = false; draw(); }); } }

  function load(name) {
    if (cache[name] !== undefined) return cache[name];
    const x = new XMLHttpRequest();
    x.open('GET', '/raw/' + encodeURIComponent(name), false);
    x.send();
    if (x.status !== 200) throw new Error('Missing file ' + name);
    const src = x.responseText;
    const sm = src.match(/<script type="text\/x-dc" data-dc-script data-props='([^']*)'>([\s\S]*?)<\/script>/);
    const decl = sm ? JSON.parse(decode(sm[1])) : {};
    const defaults = {};
    for (const [k, v] of Object.entries(decl)) if (!k.startsWith('$') && v && 'default' in v) defaults[k] = v.default;
    const Comp = new Function('DCLogic', (sm ? sm[2] : 'class Component extends DCLogic { renderVals(){ return {}; } }') + '\nreturn Component;')(DCLogic);
    return (cache[name] = {
      helmet: (src.match(/<helmet>([\s\S]*?)<\/helmet>/) || [, ''])[1],
      tpl: (src.match(/<\/helmet>([\s\S]*?)<\/x-dc>/) || [, ''])[1],
      defaults, Comp,
    });
  }
  function resolve(vals, p) {
    p = p.trim();
    if (p === 'true') return true;
    if (p === 'false') return false;
    if (/^-?\d+(\.\d+)?$/.test(p)) return Number(p);
    let v = vals;
    for (const k of p.split('.')) { if (v == null) return undefined; v = v[k]; }
    return v;
  }
  function renderFile(name, props, key) {
    const f = load(name);
    heads.add(f.helmet);
    const all = Object.assign({}, f.defaults, props || {});
    let inst = instances[key];
    if (!inst || inst.__name !== name) { inst = new f.Comp(all); inst.__name = name; instances[key] = inst; }
    inst.props = all;
    const vals = inst.renderVals() || {};
    let t = f.tpl;
    const re = /<sc-if value="\{\{([^}]*)\}\}"[^>]*>((?:(?!<sc-if)[\s\S])*?)<\/sc-if>/;
    let guard = 0;
    while (re.test(t) && guard++ < 500) t = t.replace(re, (m, c, inner) => (resolve(vals, c) ? inner : ''));
    t = t.replace(/\son([A-Z][a-zA-Z]*)="\{\{([^}]*)\}\}"/g, (m, ev, p) => {
      const fn = resolve(vals, p);
      if (typeof fn !== 'function') return '';
      handlers.push([ev.toLowerCase(), fn]);
      return ` data-dc-h="${handlers.length - 1}"`;
    });
    let n = 0;
    t = t.replace(/<dc-import([^>]*)><\/dc-import>/g, (m, attrs) => {
      const p = {};
      let nm = null;
      attrs.replace(/([a-zA-Z-]+)="([^"]*)"/g, (mm, k, v) => {
        const hv = v.match(/^\{\{([^}]*)\}\}$/);
        const val = hv ? resolve(vals, hv[1]) : v.replace(/\{\{([^}]*)\}\}/g, (x, q) => String(resolve(vals, q) ?? ''));
        if (k === 'name') nm = val;
        else if (!k.startsWith('hint-')) p[k.replace(/-([a-z])/g, (x, c) => c.toUpperCase())] = val;
        return mm;
      });
      return renderFile(nm + '.dc.html', p, key + '/' + n++ + ':' + nm);
    });
    return t.replace(/\{\{([^}]*)\}\}/g, (m, p) => {
      const v = resolve(vals, p);
      return typeof v === 'function' || v == null ? '' : String(v);
    });
  }
  const headEl = document.createElement('div');
  document.head.appendChild(headEl);
  const stage = document.getElementById('stage');
  const props = {};
  function draw() {
    handlers.length = 0;
    let html;
    try { html = renderFile(window.DC_FILE, props, 'root'); }
    catch (e) { stage.innerHTML = '<pre style="color:#9B3B2F;padding:16px;white-space:pre-wrap">' + e.stack + '</pre>'; console.error(e); return; }
    const h = [...heads].join('\n');
    if (headEl.innerHTML !== h) headEl.innerHTML = h;
    stage.innerHTML = html;
    stage.querySelectorAll('[data-dc-h]').forEach((el) => {
      const [ev, fn] = handlers[el.dataset.dcH];
      el.addEventListener(ev, (e) => { e.preventDefault(); fn(e); });
    });
    stage.querySelectorAll('a[href]').forEach((a) => {
      const h = a.getAttribute('href');
      if (/\.dc\.html$/.test(h)) a.setAttribute('href', '/view/' + h + keep);
      else if (h.startsWith('#')) a.addEventListener('click', (e) => e.preventDefault());
    });
  }
  draw();
}

http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  const p = decodeURIComponent(u.pathname);
  const base = 'http://' + (req.headers.host || 'localhost:' + PORT);
  const send = (code, type, body) => { res.writeHead(code, { 'content-type': type + '; charset=utf-8', 'cache-control': 'no-store' }); res.end(body); };
  const go = (to) => { res.writeHead(302, { location: to }); res.end(); };
  try {
    if (p === '/') return send(200, 'text/html', homePage(base));
    if (p === '/customer' || p === '/admin') return send(200, 'text/html', menuPage(p.slice(1), base));
    if (p === '/go') return go('/view/P1-Landing.dc.html?guest=1');
    if (p === '/register') return go('/view/P2-Register.dc.html?guest=1');
    if (p === '/pdf') {   // latest export from export_pdf.py
      const f = path.join(__dirname, '..', 'exports', 'CAPTURES-ID-customer-screens.pdf');
      if (!fs.existsSync(f)) return send(404, 'text/plain', 'No PDF yet — run: python design/tools/export_pdf.py');
      res.writeHead(200, { 'content-type': 'application/pdf', 'content-disposition': 'inline; filename="CAPTURES-ID-customer-screens.pdf"', 'cache-control': 'no-store' });
      return res.end(fs.readFileSync(f));
    }
    if (p === '/runtime.js') return send(200, 'text/javascript', '(' + runtime.toString() + ')();');
    const m = p.match(/^\/(view|raw)\/([A-Za-z0-9_.-]+\.dc\.html)$/);
    if (m) {
      const fp = path.join(PROJ, m[2]);
      if (!fs.existsSync(fp)) return send(404, 'text/plain', 'Not found: ' + m[2]);
      return m[1] === 'view' ? send(200, 'text/html', viewPage(m[2], u.searchParams.has('guest'))) : send(200, 'text/plain', fs.readFileSync(fp, 'utf8'));
    }
    send(404, 'text/plain', 'Not found');
  } catch (e) {
    send(500, 'text/plain', String(e.stack || e));
  }
}).listen(PORT, () => console.log(`CAPTURES ID viewer: http://localhost:${PORT}  ·  customer link: http://localhost:${PORT}/go`));
