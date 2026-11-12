// Node port of verify.py (for machines without Python): checks the canvas index,
// dead links, {{to.key}} targets, sc-if hints, dc-import targets, props JSON, tag balance.
// usage: node check.js
const fs = require('fs');
const path = require('path');

const PROJ = path.join(__dirname, '..', 'project');
const idx = JSON.parse(fs.readFileSync(path.join(PROJ, 'canvas.json'), 'utf8'));
const files = new Set(fs.readdirSync(PROJ).filter((f) => f.endsWith('.dc.html')));
const boards = new Set(Object.keys(idx.boards));
const stems = Object.fromEntries(
  [...fs.readFileSync(path.join(__dirname, 'lib.py'), 'utf8').matchAll(/\('(\w+)', '([\w-]+)'\)/g)].map((m) => [m[1], m[2]])
);
const VOID = new Set('area base br col embed hr img input link meta source track wbr path rect circle polyline line polygon ellipse stop'.split(' '));
let bad = 0;
const report = (...a) => { console.log(...a); bad++; };

for (const f of files) if (!boards.has(f)) report('FILE NOT IN INDEX', f);
for (const f of boards) if (!files.has(f)) report('INDEX ENTRY WITHOUT FILE', f);
if (new Set(idx.order).size !== boards.size || idx.order.some((f) => !boards.has(f))) report('ORDER does not match boards');

for (const f of [...files].sort()) {
  const src = fs.readFileSync(path.join(PROJ, f), 'utf8');
  const body = (src.match(/<x-dc>([\s\S]*)<\/x-dc>/) || [, ''])[1];
  // tag balance
  const st = [];
  const errs = [];
  for (const m of body.replace(/<!--[\s\S]*?-->/g, '').matchAll(/<(\/?)([a-zA-Z][\w-]*)([^>]*?)(\/?)>/g)) {
    const [, close, tag0, , self] = m;
    const tag = tag0.toLowerCase();
    if (VOID.has(tag) || self) continue;
    if (!close) st.push(tag);
    else {
      if (st[st.length - 1] !== tag) errs.push(`</${tag}> after <${st.slice(-3).join('><')}>`);
      if (st.includes(tag)) while (st.length && st.pop() !== tag);
    }
  }
  if (errs.length || st.length) report('TAGS', f, errs.slice(0, 3), st.slice(0, 5));
  for (const [, h] of body.matchAll(/href="([^"]+)"/g)) {
    if (h.startsWith('#') || h.startsWith('http')) continue;
    const k = h.match(/^\{\{to\.(\w+)\}\}$/);
    if (k) {
      if (!stems[k[1]]) report('BAD LINK KEY', f, k[1]);
      else if (!files.has(stems[k[1]] + '.dc.html')) report('MISSING TARGET', f, k[1]);
      continue;
    }
    if (h.includes('{{')) { console.log('HOLE HREF', f, h); continue; }
    if (!files.has(h)) report('DEAD LINK', f, h);
  }
  for (const [m] of body.matchAll(/<sc-if [^>]*>/g)) if (!m.includes('hint-placeholder-val')) report('SC-IF WITHOUT HINT', f);
  for (const [, n] of body.matchAll(/<dc-import name="([^"]+)"/g)) if (!files.has(n + '.dc.html')) report('IMPORT MISSING', f, n);
  const dp = src.match(/data-props='([^']*)'/);
  let pr;
  try { pr = JSON.parse(dp[1].replace(/&#39;/g, "'").replace(/&amp;/g, '&')); } catch (e) { report('PROPS', f, e.message); continue; }
  const b = idx.boards[f];
  if (b && pr.$preview && (pr.$preview.width !== b.w || pr.$preview.height !== b.h)) console.log('PREVIEW SIZE ≠ BOARD', f, pr.$preview, b.w, b.h);
}
console.log(`${files.size} files checked · problems: ${bad}`);
process.exitCode = bad ? 1 : 0;
