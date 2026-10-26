// Minimal static renderer for .dc.html artboards, for local visual checks only.
// usage: node preview.js <dir> <File.dc.html> <out.html> [propsJSON] [stateJSON]
const fs = require('fs');
const path = require('path');

const [dir, file, out, propsArg, stateArg] = process.argv.slice(2);
const heads = new Set();

function decode(s) {
  return s.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
}

function resolve(vals, p) {
  p = p.trim();
  if (p === 'true') return true;
  if (p === 'false') return false;
  if (/^-?\d+(\.\d+)?$/.test(p)) return Number(p);
  let v = vals;
  for (const k of p.split('.')) {
    if (v == null) return undefined;
    v = v[k];
  }
  return v;
}

function renderFile(name, props, state) {
  const src = fs.readFileSync(path.join(dir, name), 'utf8');
  const helmet = (src.match(/<helmet>([\s\S]*?)<\/helmet>/) || [, ''])[1];
  heads.add(helmet);
  const tpl = (src.match(/<\/helmet>([\s\S]*?)<\/x-dc>/) || [, ''])[1];
  const sm = src.match(/<script type="text\/x-dc" data-dc-script data-props='([^']*)'>([\s\S]*?)<\/script>/);
  const decl = sm ? JSON.parse(decode(sm[1])) : {};
  const defaults = {};
  for (const [k, v] of Object.entries(decl)) if (!k.startsWith('$') && v && 'default' in v) defaults[k] = v.default;
  const allProps = Object.assign({}, defaults, props || {});
  const DCLogic = class { constructor(p) { this.props = p || {}; this.state = {}; } setState(s) { Object.assign(this.state, typeof s === 'function' ? s(this.state) : s); } forceUpdate() {} };
  const Comp = new Function('DCLogic', (sm ? sm[2] : 'class Component extends DCLogic { renderVals(){ return {}; } }') + '\nreturn Component;')(DCLogic);
  const inst = new Comp(allProps);
  if (state) Object.assign(inst.state, state);
  const vals = inst.renderVals() || {};
  return renderTpl(tpl, vals);
}

function renderTpl(tpl, vals) {
  let t = tpl;
  if (/<sc-for/.test(t)) console.error('warning: sc-for not supported in preview');
  // sc-if innermost first
  const re = /<sc-if value="\{\{([^}]*)\}\}"[^>]*>((?:(?!<sc-if)[\s\S])*?)<\/sc-if>/;
  let guard = 0;
  while (re.test(t) && guard++ < 500) {
    t = t.replace(re, (m, cond, inner) => (resolve(vals, cond) ? inner : ''));
  }
  // event handlers
  t = t.replace(/\son[A-Z][a-zA-Z]*="\{\{[^}]*\}\}"/g, '');
  // dc-import
  t = t.replace(/<dc-import([^>]*)><\/dc-import>/g, (m, attrs) => {
    const props = {};
    let name = null;
    attrs.replace(/([a-zA-Z-]+)="([^"]*)"/g, (mm, k, v) => {
      const hv = v.match(/^\{\{([^}]*)\}\}$/);
      const val = hv ? resolve(vals, hv[1]) : v.replace(/\{\{([^}]*)\}\}/g, (x, p) => String(resolve(vals, p) ?? ''));
      if (k === 'name') name = val;
      else if (!k.startsWith('hint-')) props[k.replace(/-([a-z])/g, (x, c) => c.toUpperCase())] = val;
      return mm;
    });
    return renderFile(name + '.dc.html', props);
  });
  // holes
  t = t.replace(/\{\{([^}]*)\}\}/g, (m, p) => {
    const v = resolve(vals, p);
    return typeof v === 'function' || v == null ? '' : String(v);
  });
  return t;
}

const props = propsArg ? JSON.parse(propsArg) : {};
const state = stateArg ? JSON.parse(stateArg) : null;
const body = renderFile(file, props, state);
const html = '<!doctype html><html><head><meta charset="utf-8">' + [...heads].join('\n') + '</head><body>' + body + '</body></html>';
fs.writeFileSync(out, html);
