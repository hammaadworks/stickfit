// Renderers: animated SVG (SMIL, plays inside <img>) and RGBA raster frames (signed-distance, anti-aliased).
import zlib from 'node:zlib';

export const PALETTE = { bgTop: '#20242c', bgBot: '#111317', Y: '#ffd43b', Yd: '#c9a227', P: '#8ec5ff', Pd: '#5f87ad', G: '#3a3f4a', S: '#000000' };
const SIZE = 120;
const f1 = (n) => (Math.round(n * 10) / 10).toString();

const ATTRS = {
  cap: (q) => ({ x1: q.a[0], y1: q.a[1], x2: q.b[0], y2: q.b[1] }),
  dot: (q) => ({ cx: q.c[0], cy: q.c[1], r: q.r }),
  ring: (q) => ({ cx: q.c[0], cy: q.c[1], r: q.r }),
  path: (q) => ({ d: 'M' + q.pts.map((p) => f1(p[0]) + ' ' + f1(p[1])).join(' L') }),
  ell: (q) => ({ cx: q.c[0], cy: q.c[1], rx: q.rx, ry: q.ry }),
};
const TAG = { cap: 'line', dot: 'circle', ring: 'circle', path: 'path', ell: 'ellipse' };
const attrsOf = (q) => (q.o == null ? ATTRS[q.k](q) : { ...ATTRS[q.k](q), opacity: q.o });

// Colours are CSS variables, so a page (or the URL, see SVG_SCRIPT) can recolour the figure.
const VAR = { Y: '--figure', Yd: '--figure-far', P: '--prop', Pd: '--prop-far', G: '--floor', S: '--shadow' };
const SVG_STYLE = `:root{--figure:${PALETTE.Y};--figure-far:${PALETTE.Yd};--prop:${PALETTE.P};--prop-far:${PALETTE.Pd};` +
  `--floor:${PALETTE.G};--shadow:#000;--bg-top:${PALETTE.bgTop};--bg-bottom:${PALETTE.bgBot};--bg-opacity:1;--fx:inline}` +
  Object.entries(VAR).map(([k, v]) => `.${k}{color:var(${v})}`).join('') +
  `.fx{display:var(--fx)}#bgt{stop-color:var(--bg-top)}#bgb{stop-color:var(--bg-bottom)}#bgr{opacity:var(--bg-opacity)}`;

// Runs only when the SVG is opened directly, in an <iframe> or <object> (never inside <img>):
// ?color=ff6b6b&prop=ffffff&bg=transparent|light|1d3557&size=200&speed=1.5&glow=0
const SVG_SCRIPT = `(function(){var q=new URLSearchParams(location.search),r=document.documentElement,s=r.style;` +
  `function h(v){v=(v||'').replace('#','');return /^([0-9a-f]{3}){1,2}$/i.test(v)?'#'+v:null}` +
  `function dim(c){if(c.length==4)c='#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3];return '#'+[1,3,5].map(function(i){return Math.round(parseInt(c.substr(i,2),16)*.78).toString(16).padStart(2,'0')}).join('')}` +
  `var c=h(q.get('color'));if(c){s.setProperty('--figure',c);s.setProperty('--figure-far',dim(c))}` +
  `var p=h(q.get('prop'));if(p){s.setProperty('--prop',p);s.setProperty('--prop-far',dim(p))}` +
  `var b=q.get('bg');if(b=='transparent'||b=='none')s.setProperty('--bg-opacity','0');` +
  `else if(b=='light'){s.setProperty('--bg-top','#f7f5ef');s.setProperty('--bg-bottom','#e9e6dc');s.setProperty('--floor','#c9c5b8')}` +
  `else if(h(b)){s.setProperty('--bg-top',h(b));s.setProperty('--bg-bottom',h(b))}` +
  `if(q.get('glow')=='0')s.setProperty('--fx','none');` +
  `var z=parseInt(q.get('size'));if(z>0){r.setAttribute('width',z);r.setAttribute('height',z)}` +
  `var v=parseFloat(q.get('speed'));if(v>0)[].forEach.call(document.querySelectorAll('animate'),function(a){a.setAttribute('dur',parseFloat(a.getAttribute('dur'))/v+'s')});` +
  `})()`;

const softId = (v) => 'soft' + String(v).replace('.', '_');

function paint(q) {
  const cls = `class="${q.col}${q.fx ? ' fx' : ''}"`;
  const blur = q.soft ? ` filter="url(#${softId(q.soft)})"` : '';
  if (q.k === 'dot' || q.k === 'ell') return `${cls} fill="currentColor"${blur}`;
  if (q.k === 'ring') return `${cls} fill="none" stroke="currentColor" stroke-width="${f1(q.w * 2)}"`;
  return `${cls} fill="none" stroke="currentColor" stroke-width="${f1(q.r * 2)}" stroke-linecap="round" stroke-linejoin="round"${blur}`;
}

export function toSvg(frames, dur, title) {
  const els = frames[0].map((q0, i) => {
    const series = frames.map((f) => attrsOf(f[i]));
    const attrs = [], anims = [];
    for (const name of Object.keys(series[0])) {
      const vals = series.map((s) => (typeof s[name] !== 'number' ? s[name] : name === 'opacity' ? s[name].toFixed(2) : f1(s[name])));
      vals.push(vals[0]);
      attrs.push(`${name}="${vals[0]}"`);
      if (vals.some((v) => v !== vals[0])) {
        anims.push(`<animate attributeName="${name}" dur="${dur}s" repeatCount="indefinite" values="${vals.join(';')}"/>`);
      }
    }
    const tag = TAG[q0.k];
    return anims.length
      ? `<${tag} ${attrs.join(' ')} ${paint(q0)}>${anims.join('')}</${tag}>`
      : `<${tag} ${attrs.join(' ')} ${paint(q0)}/>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}" width="320" height="320" role="img" aria-label="${title}">` +
    `<title>${title}</title><style>${SVG_STYLE}</style><defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">` +
    `<stop id="bgt" offset="0"/><stop id="bgb" offset="1"/></linearGradient>` +
    [...new Set(frames[0].filter((q) => q.soft).map((q) => q.soft))].map((v) =>
      `<filter id="${softId(v)}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${f1(v * 0.6)}"/></filter>`).join('') + `</defs>` +
    `<rect id="bgr" width="${SIZE}" height="${SIZE}" rx="8" fill="url(#bg)"/>${els.join('')}<script>${SVG_SCRIPT}</script></svg>\n`;
}

// ---------- raster ----------
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const RGB = Object.fromEntries(Object.entries(PALETTE).map(([k, v]) => [k, hex(v)]));

function segDist(px, py, a, b) {
  const vx = b[0] - a[0], vy = b[1] - a[1];
  const l2 = vx * vx + vy * vy;
  const t = l2 ? Math.max(0, Math.min(1, ((px - a[0]) * vx + (py - a[1]) * vy) / l2)) : 0;
  return Math.hypot(px - a[0] - vx * t, py - a[1] - vy * t);
}

function sdf(q, x, y) {
  switch (q.k) {
    case 'cap': return segDist(x, y, q.a, q.b) - q.r;
    case 'dot': return Math.hypot(x - q.c[0], y - q.c[1]) - q.r;
    case 'ring': return Math.abs(Math.hypot(x - q.c[0], y - q.c[1]) - q.r) - q.w;
    case 'ell': return (Math.hypot((x - q.c[0]) / q.rx, (y - q.c[1]) / q.ry) - 1) * Math.min(q.rx, q.ry);
    case 'path': {
      let m = Infinity;
      for (let i = 1; i < q.pts.length; i++) m = Math.min(m, segDist(x, y, q.pts[i - 1], q.pts[i]));
      return m - q.r;
    }
  }
}

function bbox(q) {
  const pts = q.k === 'cap' ? [q.a, q.b] : q.k === 'path' ? q.pts : [q.c];
  const soft = (q.soft ?? 0) * 2;
  const px = (q.k === 'ell' ? q.rx : q.k === 'ring' ? q.r + q.w : q.r) + 1 + soft;
  const py = (q.k === 'ell' ? q.ry : q.k === 'ring' ? q.r + q.w : q.r) + 1 + soft;
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  return [Math.min(...xs) - px, Math.min(...ys) - py, Math.max(...xs) + px, Math.max(...ys) + py];
}

export function raster(prims, px) {
  const s = px / SIZE;
  const buf = new Uint8Array(px * px * 4);
  const top = RGB.bgTop, bot = RGB.bgBot;
  for (let y = 0; y < px; y++) {
    const k = y / (px - 1), row = top.map((c, i) => Math.round(c + (bot[i] - c) * k));
    for (let x = 0; x < px; x++) buf.set([...row, 255], (y * px + x) * 4);
  }
  for (const q of prims) {
    const [x0, y0, x1, y1] = bbox(q);
    const [r, g, b] = RGB[q.col];
    for (let py = Math.max(0, Math.floor(y0 * s)); py < Math.min(px, Math.ceil(y1 * s)); py++) {
      for (let pxi = Math.max(0, Math.floor(x0 * s)); pxi < Math.min(px, Math.ceil(x1 * s)); pxi++) {
        const d = sdf(q, (pxi + 0.5) / s, (py + 0.5) / s);
        const edge = q.soft ? 0.5 - d / (q.soft * 2) : 0.5 - d * s;
        const cov = Math.max(0, Math.min(1, edge)) * (q.o ?? 1);
        if (!cov) continue;
        const o = (py * px + pxi) * 4;
        buf[o] += (r - buf[o]) * cov; buf[o + 1] += (g - buf[o + 1]) * cov; buf[o + 2] += (b - buf[o + 2]) * cov;
      }
    }
  }
  return buf;
}

const CRC = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
const crc32 = (b) => { let c = -1; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
export function png(rgba, px) {
  const raw = Buffer.alloc((px * 4 + 1) * px);
  for (let y = 0; y < px; y++) { raw[y * (px * 4 + 1)] = 0; Buffer.from(rgba.buffer, y * px * 4, px * 4).copy(raw, y * (px * 4 + 1) + 1); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(px, 0); ihdr.writeUInt32BE(px, 4); ihdr.set([8, 6, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
