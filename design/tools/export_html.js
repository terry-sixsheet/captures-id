// Export the customer (frontend) screens as ONE playable HTML file — no server needed.
// Double-click the file: it opens on the landing page in the real-phone layout (like the viewer's /go);
// links, register steps, the staff stamp and game buttons all work. A small "เมนู" button opens the stage menu.
// usage: node export_html.js   ->  ../exports/CAPTURES-ID-customer-prototype.html
const fs = require('fs');
const path = require('path');

const HERE = __dirname;
const PROJ = path.join(HERE, '..', 'project');
const OUT = path.join(HERE, '..', 'exports', 'CAPTURES-ID-customer-prototype.html');
const idx = JSON.parse(fs.readFileSync(path.join(PROJ, 'canvas.json'), 'utf8'));
const menu = JSON.parse(fs.readFileSync(path.join(HERE, 'menu.json'), 'utf8')).customer;

// every frontend phone/booth screen (held screens included so no link is ever dead; they're just not in the menu)
const files = idx.order.filter((f) => idx.boards[f].page === 'participant' && /^[PTKHC]\d/.test(f));
const FILES = {};
for (const f of files) FILES[f] = fs.readFileSync(path.join(PROJ, f), 'utf8');
const MENU = [...menu.main, ...menu.more].map((g) => ({ title: g.title, sub: g.sub || '', screens: g.screens.filter((s) => FILES[s.file]) })).filter((g) => g.screens.length);

function runtime() {
  const FILES = window.__FILES, MENU = window.__MENU;
  const heads = new Set();
  let instances = {};
  const handlers = [];
  const decode = (s) => s.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
  class DCLogic {
    constructor(p) { this.props = p || {}; this.state = {}; }
    setState(s) { Object.assign(this.state, typeof s === 'function' ? s(this.state) : s); schedule(); }
    forceUpdate() { schedule(); }
  }
  let pending = false;
  function schedule() { if (!pending) { pending = true; queueMicrotask(() => { pending = false; draw(); }); } }
  const cache = {};
  function load(name) {
    if (cache[name]) return cache[name];
    const src = FILES[name];
    if (!src) throw new Error('Screen not included: ' + name);
    const sm = src.match(/<script type="text\/x-dc" data-dc-script data-props='([^']*)'>([\s\S]*?)<\/script>/);
    const decl = sm ? JSON.parse(decode(sm[1])) : {};
    const defaults = {};
    for (const [k, v] of Object.entries(decl)) if (!k.startsWith('$') && v && 'default' in v) defaults[k] = v.default;
    const Comp = new Function('DCLogic', (sm ? sm[2] : 'class Component extends DCLogic { renderVals(){ return {}; } }') + '\nreturn Component;')(DCLogic);
    return (cache[name] = { helmet: (src.match(/<helmet>([\s\S]*?)<\/helmet>/) || [, ''])[1], tpl: (src.match(/<\/helmet>([\s\S]*?)<\/x-dc>/) || [, ''])[1], defaults, Comp });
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
  function renderFile(name, key) {
    const f = load(name);
    heads.add(f.helmet);
    let inst = instances[key];
    if (!inst) { inst = new f.Comp(Object.assign({}, f.defaults)); instances[key] = inst; }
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
    return t.replace(/\{\{([^}]*)\}\}/g, (m, p) => { const v = resolve(vals, p); return typeof v === 'function' || v == null ? '' : String(v); });
  }
  const headEl = document.createElement('div');
  document.head.appendChild(headEl);
  const stage = document.getElementById('stage');
  const menuBtn = document.getElementById('menu-btn');
  let current = null;
  function screenFromHash() {
    const h = decodeURIComponent(location.hash.replace(/^#\/?/, ''));
    return h === 'menu' ? 'menu' : (FILES[h] ? h : 'P1-Landing.dc.html');
  }
  function drawMenu() {
    stage.innerHTML = '<div class="menu"><div class="mhead"><span class="dot"></span>CAPTURES ID · prototype</div><h1>เมนูลูกค้า</h1>' +
      '<p>เรียงตามเส้นทาง กดชื่อสเตจเพื่อเปิดหน้าแรก ปุ่มเล็กคือหน้าย่อย</p><ol>' +
      MENU.map((g, i) => `<li><a class="st" href="#/${g.screens[0].file}"><span class="n">${i + 1}</span><span><b>${g.title}</b><small>${g.sub}</small></span></a>` +
        `<div class="subs">${g.screens.map((s) => `<a href="#/${s.file}">${s.title.replace(/^\S+\s/, '')}</a>`).join('')}</div></li>`).join('') +
      '</ol><a class="start" href="#/P1-Landing.dc.html">เริ่มจากหน้าแคมเปญ →</a></div>';
    menuBtn.style.display = 'none';
  }
  function draw() {
    const name = screenFromHash();
    if (name !== current) { instances = {}; current = name; window.scrollTo(0, 0); }
    if (name === 'menu') return drawMenu();
    menuBtn.style.display = '';
    handlers.length = 0;
    let html;
    try { html = renderFile(name, 'root'); } catch (e) { stage.innerHTML = '<pre style="padding:16px;color:#9B3B2F;white-space:pre-wrap">' + e.message + '</pre>'; return; }
    const h = [...heads].join('\n');
    if (headEl.innerHTML !== h) headEl.innerHTML = h;
    stage.innerHTML = html;
    stage.querySelectorAll('[data-dc-h]').forEach((el) => { const [ev, fn] = handlers[el.dataset.dcH]; el.addEventListener(ev, (e) => { e.preventDefault(); fn(e); }); });
    stage.querySelectorAll('a[href]').forEach((a) => {
      const href = a.getAttribute('href');
      if (/\.dc\.html$/.test(href)) a.setAttribute('href', '#/' + href);
      else if (href.startsWith('#')) a.addEventListener('click', (e) => e.preventDefault());
    });
  }
  window.addEventListener('hashchange', draw);
  draw();
}

const html = `<!doctype html>
<html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>CAPTURES ID — customer prototype</title>
<style>
html,body{margin:0;background:#F5F4EF}
#stage{width:100%;max-width:430px;margin:0 auto;min-height:100vh;min-height:100dvh;position:relative}
@media (min-width:600px){body{background:#E9E7E0}#stage{box-shadow:0 0 0 1px #E4E1DA;background:#F5F4EF}}
#menu-btn{position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:99;height:32px;padding:0 14px;border-radius:999px;background:rgba(35,31,32,.78);color:#fff;
  font:500 13px 'DM Sans','IBM Plex Sans Thai',sans-serif;text-decoration:none;display:flex;align-items:center;gap:6px}
.menu{padding:28px 20px 48px;font:16px/1.5 'DM Sans','IBM Plex Sans Thai',sans-serif;color:#231F20}
.menu h1{font:500 32px/1.15 'Figtree','Anuphan',sans-serif;margin:8px 0 6px}.menu p{color:#5A5654;margin:0 0 18px;font-size:15px}
.mhead{font-size:14px;color:#5A5654;display:flex;align-items:center;gap:8px}.dot{width:9px;height:9px;border-radius:9px;background:#DEFF4C;display:inline-block}
.menu ol{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}
.menu li{background:#fff;border-radius:24px;padding:14px 16px}
.st{display:flex;gap:12px;align-items:center;text-decoration:none;color:#231F20}.st b{display:block;font-weight:600}.st small{display:block;color:#5A5654;font-size:14px}
.n{width:36px;height:36px;border-radius:36px;background:#E7EDED;display:flex;align-items:center;justify-content:center;flex:none;font-weight:600}
.subs{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.subs a{font-size:13px;color:#5A5654;text-decoration:none;border:1px solid #E4E1DA;border-radius:999px;padding:6px 10px}
.start{display:flex;align-items:center;justify-content:center;height:56px;border-radius:999px;background:#231F20;color:#fff;text-decoration:none;margin-top:18px;font-weight:500}
</style></head>
<body class="fluid">
<a id="menu-btn" href="#/menu" aria-label="เมนูสเตจ">☰ เมนู</a>
<div id="stage"></div>
<script>window.__FILES=${JSON.stringify(FILES).replace(/<\/script/gi, '<\\/script')};window.__MENU=${JSON.stringify(MENU)};</script>
<script>(${runtime.toString()})();</script>
</body></html>
`;
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, html);
console.log('saved', OUT, files.length, 'screens', (fs.statSync(OUT).size / 1e6).toFixed(1), 'MB');
