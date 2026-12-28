// "Where Do Animals Live?" - eight worlds, camera, transitions. draw(f) paints frame f; fully deterministic.
'use strict';
const W = 1080, H = 1920;
let TL, C, MO, X, SC = 1, V, items = [], T = 0;
const cache = {}, defs = {};

// ------------------------------------------------------------------ engine: pinhole camera over flat cards
function add(z, x, y, fn) { items.push([z, x, y, fn]); }
function def(n, w, h, ox, oy, draw, o = {}) { defs[n] = { w, h, ox, oy, draw, blur: 0, res: 1, ...o }; }
function bake(n) {                 // paint a prop once, with its own lens blur and distance haze
  const d = defs[n], m = d.blur * 3 + 12, r = d.res * SC, mk = () => { const k = document.createElement('canvas'); k.width = (d.w + m * 2) * r; k.height = (d.h + m * 2) * r; return k; };
  const a = mk(), g = a.getContext('2d'), old = c; g.scale(r, r); g.translate(m + d.ox, m + d.oy); c = g; d.draw(rnd(n.length * 31 + n.charCodeAt(0) + n.charCodeAt(n.length - 1))); c = old;
  if (d.haze) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = d.haze[1]; g.fillStyle = d.haze[0]; g.fillRect(0, 0, a.width, a.height); }
  let out = a; if (d.blur) { out = mk(); const q = out.getContext('2d'); q.filter = `blur(${d.blur * r}px)`; q.drawImage(a, 0, 0); }
  return cache[n] = { k: out, m, d, r };
}
function img(n) { const b = cache[n] || bake(n), d = b.d; c.drawImage(b.k, -d.ox - b.m, -d.oy - b.m, d.w + b.m * 2, d.h + b.m * 2); }
function spr(n, z, x, y, s = 1, flip = 1, sway = 0) { add(z, x, y, () => { if (sway) c.transform(1, 0, sin(T * 1.6 + x * .01 + z) * sway, 1, 0, 0); c.scale(s * flip, s); img(n); }); }
const proj = (x, y, z) => { const s = 1000 / (z - V.z); return [540 + (x - V.x) * s, V.hy + (y + V.h) * s, s]; };
function flush() {
  items.sort((a, b) => b[0] - a[0]);
  for (const [z, x, y, fn] of items) { if (z - V.z < 60) continue; const [sx, sy, s] = proj(x, y, z); c.save(); c.translate(sx, sy); c.scale(s, s); fn(); c.restore(); }
  items = [];
}
// camera keys: [start, glide seconds, {x,h,z,hy,roll}]; every hold keeps creeping in
function cam(keys, creep = 9) {
  let v = { x: 0, h: 500, z: 0, hy: 960, roll: 0, ...keys[0][2] };
  let last = keys[0][0];
  for (const [a, d, k] of keys.slice(1)) { const q = step(T, a, d); if (q > 0) { const n = { ...v }; for (const i in k) n[i] = lerp(v[i], k[i], q); v = n; last = a; } }
  v.z += creep * (T - keys[0][0]); V = v;
}
// keyed path for a character: [t, x, y] with eased legs of the given length
function path(keys) { let x = keys[0][1], y = keys[0][2], vx = 0; for (const [a, X1, Y1, d = .8] of keys.slice(1)) { const q = step(T, a, d); if (q > 0) { if (q < 1) vx = X1 - x; x = lerp(x, X1, q); y = lerp(y, Y1, q); } } return [x, y, vx]; }
function lg(y0, y1, stops) { const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach((s, i) => g.addColorStop(Array.isArray(s) ? s[0] : i / (stops.length - 1), Array.isArray(s) ? s[1] : s)); return g; }
const sky = (...s) => { c.fillStyle = lg(-200, V.hy + 60, s); c.fillRect(-300, -400, W + 600, H + 800); };
function ground(stops, patches = [], seed = 5, n = 60, size = 90) {
  c.fillStyle = lg(V.hy, Math.max(V.hy + 400, H), stops); c.fillRect(-300, V.hy, W + 600, H + 900 - V.hy);
  const r = rnd(seed); for (let i = 0; i < n; i++) { const z = 700 + Math.pow(r(), 1.6) * 5200, x = (r() - .5) * z * 2.4 + 500, col = patches[i % patches.length], q = size * (.5 + r()); if (z - V.z < 80) continue; const [sx, sy, s] = proj(x, 0, z); fl(ell(sx, sy, q * s * 2, Math.max(1, q * s * s * V.h / 1000 * .9)), col, .5); }
}
const shadow = (z, x, rx, a = .3, col = '#3a1c3f', y = 4) => add(z + 1, x, y, () => fl(ell(20, 0, rx, rx * .2), col, a));
function glow(x, y, r, col, a = 1) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,255,255,0)'); c.save(); c.globalAlpha *= a; c.globalCompositeOperation = 'screen'; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
function sun(x, y, r, col, halo) { glow(x, y, r * 5, halo, .8); c.save(); c.translate(x, y); c.rotate(T * .12); for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); fl(P(`M${-r * .2} ${-r * 1.18}L0 ${-r * (1.75 + .1 * sin(T * 3 + i * 2))} L${r * .2} ${-r * 1.18}Z`), col, .9); } c.restore(); fl(ell(x, y, r, r), col); }
function shafts(col, a, n = 5) { c.save(); c.globalCompositeOperation = 'screen'; for (let i = 0; i < n; i++) { const x = 60 + i * 260 + sin(T * .5 + i * 2) * 50, w = 60 + i % 3 * 50; c.globalAlpha = a * (.6 + .4 * sin(T * .9 + i * 1.8)); c.fillStyle = lg(0, 1500, [col, 'rgba(255,255,255,0)']); c.fill(P(`M${x} -20L${x + w} -20L${x + w - 210} 1500L${x - 420} 1500Z`)); } c.restore(); }
function tint(stops, mode = 'soft-light', a = .5) { c.save(); c.globalCompositeOperation = mode; c.globalAlpha = a; c.fillStyle = lg(0, H, stops); c.fillRect(-300, -300, W + 600, H + 600); c.restore(); }
function motes(n, col, vy, r0, seed = 9, vx = 20) { const r = rnd(seed); for (let i = 0; i < n; i++) { const p = .5 + r(), x = ((r() * 1300 + T * vx * p + sin(T + i) * 26) % 1300 + 1300) % 1300 - 110, y = ((r() * 2100 + T * vy * p) % 2100 + 2100) % 2100 - 90; fl(ell(x, y, r0 * p, r0 * p), col, .75); } }
const mouth = () => MO[Math.min(MO.length - 1, T * 30 | 0)] || 0;
function host(z, x, y, s, o = {}, vx = 0) { add(z, x, y + sin(T * 4) * 12, () => { c.rotate(clamp(vx / 1500, -.4, .4)); c.scale(s * (vx < -60 ? -1 : 1) * (o.face || 1), s); pip(T, { talk: mouth(), ...o }); }); }

// ------------------------------------------------------------------ props
const dabs = (r, n, x, y, w, h, cols, a = .3, q = 16) => { for (let i = 0; i < n; i++) { const s = q * (.4 + r()); fl(ell(x + r() * w, y + r() * h, s * 1.6, s * .7, r() * 3), cols[i % cols.length], a); } };
function blob(r, n, x, y, w, h, k) { const p = new Path2D(); for (let i = 0; i <= n; i++) { const a = i / n * TAU, q = [x + cos(a) * w, y + sin(a) * h], m = a - TAU / n / 2; if (!i) p.moveTo(...q); else p.quadraticCurveTo(x + cos(m) * w * k, y + sin(m) * h * k, ...q); } return p; }
const cloudP = 'M-170 40C-230 40 -236 -30 -176 -38C-180 -100 -96 -128 -62 -84C-40 -146 62 -146 78 -78C116 -112 182 -84 170 -30C232 -26 226 40 168 40Z';
const hill = (n, w, h, col, sh, o = {}, deco) => def(n, w, h + 60, w / 2, h, r => shape(P(`M${-w / 2} 60C${-w * .4} ${-h * .5} ${-w * .22} ${-h} 0 ${-h + 12}C${w * .2} ${-h} ${w * .36} ${-h * .5} ${w / 2} 60Z`), col, { shade: sh, lw: 14, dx: -50, dy: -34, inside: () => { dabs(r, 90, -w / 2, -h, w, h, [sh, col], .35, 40); deco && deco(r); } }), { res: .5, ...o });
function tree(n, a, b, o = {}) { def(n, 520, 760, 260, 740, r => { shape(P('M-34 10C-24 -160 -34 -240 -60 -330L-10 -290L6 -350L22 -290L70 -340C40 -240 30 -160 44 10Z'), '#9a6238', { shade: '#6d4028', inside: () => dabs(r, 14, -60, -340, 120, 340, ['#6d4028'], .5, 12) }); shape(blob(r, 11, 0, -500, 210, 190, 1.24), a, { shade: b, dx: -34, dy: -40, inside: () => dabs(r, 60, -230, -720, 460, 440, [b, '#c8ef7a'], .35, 22) }); }, { res: .8, ...o }); }
function tuft(n, cols, h, o = {}) { def(n, h * 1.7, h * 1.15, h * .85, h * 1.08, r => { const L = []; for (const i of [-3, 3, -2, 2, -1, 1, 0]) { const x = i * h * .11, l = h * (1 - abs(i) * .13 + (r() - .5) * .12), b = i * h * .13, w = h * .085; L.push([P(`M${x - w} 6Q${x + b * .3 - w * .6} ${-l * .55} ${x + b} ${-l}Q${x + b * .4 + w * 1.5} ${-l * .5} ${x + w} 6Z`), cols[(i + 3) % cols.length]]); } const lw = o.lw ?? Math.max(5, h * .03); if (lw) for (const [p] of L) { c.strokeStyle = INK; c.lineJoin = 'round'; c.lineWidth = lw * 2; c.stroke(p); } for (const [p, col] of L) { fl(p, col); c.save(); c.clip(p); c.strokeStyle = 'rgba(30,60,30,.35)'; c.lineWidth = h * .035; c.stroke(p); c.restore(); } }, o); }
const near = (n, dx, s, flip = 1) => { const z = V.z + 430; spr(n, z, V.x + dx, (H - V.hy) * .43 - V.h + 30, s, flip, .03); };   // blurred framing prop, base below the frame
const bed = (z, x, rx, col, y = 24) => add(z - 1, x, y, () => fl(ell(0, 0, rx, rx * .1), col));
function flower(n, col, sh, mid, petals, o = {}) { def(n, 320, 620, 160, 600, r => { limb([[0, 0], [-26, -260], [6, -430]], 20, '#5cb046'); for (const s of [-1, 1]) shape(P(`M-8 -${s > 0 ? 150 : 210}C${s * 40} -260 ${s * 120} -250 ${s * 140} -210C${s * 100} -150 ${s * 40} -150 -8 -${s > 0 ? 130 : 190}Z`), '#77cc55', { shade: '#4b9a42' }); for (let i = 0; i < petals; i++) G(6, -440, i / petals * TAU, 1, 1, () => shape(P('M-16 -20C-62 -70 -50 -136 0 -140C50 -136 62 -70 16 -20Z'), col, { shade: sh, dx: -6, dy: -8 })); shape(ell(6, -440, 46, 46), mid, { shade: '#d98a24', inside: () => dabs(r, 16, -40, -484, 90, 90, ['#b86a1c'], .6, 5) }); }, o); }
function props() {
  def('cloud', 480, 200, 240, 150, () => shape(P(cloudP), '#ffffff', { shade: '#cfe2f7', lw: 8, dx: -10, dy: -26 }), { res: 1 });
  def('cloudw', 480, 200, 240, 150, () => shape(P(cloudP), '#fff2d0', { shade: '#ffd08a', lw: 0, dx: -10, dy: -26 }), { blur: 2 });
  // hello
  hill('hillA', 2600, 620, '#86cf74', '#5fb06a', { haze: ['#a8dcf5', .45], blur: 2 }); hill('hillB', 2300, 480, '#8fdb58', '#62b84c', { haze: ['#a8dcf5', .15] });
  tree('tree', '#6cc94a', '#43983f'); tree('treeF', '#5cbb52', '#3b8c46', { haze: ['#a8dcf5', .35], blur: 2 });
  tuft('grass', ['#5fbd46', '#7ad455', '#4da63f'], 130); tuft('grassN', ['#4da63f', '#3c8f3b', '#5fbd46'], 420, { blur: 9, lw: 9 });
  flower('flA', '#ff7eb0', '#e0508c', '#ffd64a', 8); flower('flB', '#fff6ea', '#dcd6ef', '#ffc53a', 10); flower('flC', '#a98bff', '#7c5fdc', '#ffd64a', 7);
  flower('flNear', '#ff8d5c', '#e0603a', '#ffd64a', 8, { blur: 10 });
  // savanna
  hill('mesaS', 2800, 520, '#c98a86', '#a8687c', { haze: ['#ffc98a', .5], blur: 3 });
  def('acacia', 1060, 900, 530, 880, r => { shape(P('M-40 10C-20 -200 -30 -330 -210 -560L-160 -576C-60 -470 -20 -420 0 -390C10 -470 60 -560 190 -620L226 -590C110 -500 50 -400 40 10Z'), '#8a5636', { shade: '#5f3828' }); for (const [x, y, w, h] of [[190, -640, 300, 84], [-210, -610, 280, 78], [0, -740, 360, 104]]) shape(blob(r, 13, x, y, w, h, 1.2), '#8fae3c', { shade: '#5f8334', dx: -20, dy: -34, inside: () => dabs(r, 50, x - w, y - h, w * 2, h * 2, ['#c3cf50', '#5f8334'], .4, 18) }); }, { res: .8 });
  def('acaciaF', 1060, 900, 530, 880, r => defs.acacia.draw(r), { res: .5, haze: ['#ffc37a', .5], blur: 4 });
  tuft('dry', ['#e8b440', '#d39a34', '#f4c95a'], 190); tuft('dryN', ['#c98a30', '#dba23a', '#b4762c'], 560, { blur: 10, lw: 10 });
  // ocean
  const coral = (n, a, b) => def(n, 420, 460, 210, 440, () => { for (const L of [[[0, 0], [0, -200], [-10, -390]], [[0, -90], [-120, -130], [-140, -300]], [[0, -120], [120, -160], [130, -330]], [[-90, -150], [-60, -230], [-76, -330]], [[80, -170], [50, -240], [62, -320]]]) line(L, 74, INK); for (const L of [[[0, 0], [0, -200], [-10, -390]], [[0, -90], [-120, -130], [-140, -300]], [[0, -120], [120, -160], [130, -330]], [[-90, -150], [-60, -230], [-76, -330]], [[80, -170], [50, -240], [62, -320]]]) { line(L, 56, b); c.save(); c.translate(-7, -4); line(L, 38, a); c.restore(); } });
  coral('corP', '#ff7fa8', '#d94f86'); coral('corO', '#ffa257', '#e07034'); def('corF', 420, 460, 210, 440, () => defs.corP.draw(), { blur: 5, haze: ['#1f8fd0', .6] });
  def('fan', 520, 480, 260, 460, r => { shape(P('M0 0C-40 -80 -240 -140 -230 -300C-220 -430 -80 -450 0 -440C80 -450 220 -430 230 -300C240 -140 40 -80 0 0Z'), '#b57bff', { shade: '#8450d4', dx: -24, dy: -20, inside: () => { c.strokeStyle = '#8450d4'; c.lineWidth = 8; for (let i = -6; i <= 6; i++) { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(i * 20, -220, i * 42, -460); c.stroke(); } for (let i = 1; i < 5; i++) { c.beginPath(); c.arc(0, 0, i * 98, PI * 1.05, PI * 1.95); c.stroke(); } } }); });
  def('anem', 460, 260, 230, 240, () => { for (let k = 0; k < 2; k++) for (let i = 0; i < 11; i++) { const x = (i - 5) * 34 + k * 16, h = 150 + (i * 37 % 60) - k * 40; limb([[x * .8, 0], [x, -h * .6], [x * 1.12 + (i % 2 ? 16 : -16), -h]], 26, k ? '#8be3c2' : '#5dc4a8', 7); fl(ell(x * 1.12 + (i % 2 ? 16 : -16), -h, 14, 14), '#e8ffd8'); } });
  def('rock', 620, 330, 310, 310, r => shape(P('M-300 10C-310 -120 -210 -160 -170 -240C-120 -320 20 -310 80 -270C160 -260 180 -170 240 -140C300 -110 310 -40 296 10Z'), '#7e8fb5', { shade: '#56658f', dx: -24, dy: -30, inside: () => dabs(r, 34, -300, -310, 600, 320, ['#56658f', '#a3b3d3'], .4, 20) }));
  def('farRock', 1500, 760, 750, 700, r => shape(P('M-740 60C-700 -240 -520 -260 -470 -480C-420 -660 -240 -640 -200 -420C-160 -260 60 -240 120 -420C190 -640 420 -600 460 -320C500 -160 700 -160 740 60Z'), '#2f7fb8', { shade: '#256a9f', lw: 0 }), { res: .5, blur: 8, haze: ['#2a9fd6', .45] });
  // desert
  hill('dune', 2600, 330, '#ffc96b', '#eda04f', { haze: ['#ffe2b0', .2] }); hill('duneF', 2800, 420, '#f7b566', '#dd8a4e', { haze: ['#ffe0b8', .5], blur: 2 });
  def('mesa', 1200, 760, 600, 740, r => shape(P('M-590 20L-440 -330L-400 -640Q-200 -690 60 -660L380 -690L420 -350L590 20Z'), '#e2794a', { shade: '#b9533f', lw: 12, dx: -50, dy: -18, inside: () => { for (const [y, k] of [[-560, '#f39a5c'], [-430, '#c95f42'], [-300, '#f39a5c'], [-170, '#c95f42']]) fl(P(`M-620 ${y}Q-200 ${y + 40} 0 ${y}T620 ${y}L620 ${y + 46}Q200 ${y + 80} 0 ${y + 46}T-620 ${y + 46}Z`), k, .7); } }), { res: .6, haze: ['#ffdcae', .38], blur: 2 });
  def('cactus', 420, 640, 210, 620, () => { const L = [[[-0, 0], [0, -300], [0, -520]], [[0, -190], [-140, -190], [-140, -360]], [[0, -260], [130, -260], [130, -410]]]; const w = [104, 74, 70]; L.forEach((l, i) => line([[...l[0]], [l[1][0], l[1][1]], [...l[2]]].map(q => q), w[i] + 18, INK)); L.forEach((l, i) => { line(l, w[i], '#3f9a55'); c.save(); c.translate(-9, -3); line(l, w[i] - 26, '#5cc06c'); c.restore(); }); c.strokeStyle = '#2f7d46'; c.lineWidth = 6; for (const x of [-24, 4, 30]) { c.beginPath(); c.moveTo(x, -10); c.lineTo(x, -520); c.stroke(); } for (let i = 0; i < 16; i++) line([[(i % 4 - 1.5) * 26, -60 - i * 29], [(i % 4 - 1.5) * 26 + 8, -72 - i * 29]], 5, '#fff3d0'); shape(blob(null, 6, 0, -572, 30, 26, 1.7), '#ff6fa0', { shade: '#d94a80', lw: 7 }); });
  def('cactusF', 420, 640, 210, 620, () => defs.cactus.draw(), { blur: 3, haze: ['#ffdcae', .3] });
  def('slab', 1000, 260, 500, 120, r => shape(P('M-480 120C-500 20 -420 -60 -300 -70C-120 -100 160 -96 320 -74C440 -60 500 10 480 120Z'), '#d98f63', { shade: '#a9604c', dx: -20, dy: -30, inside: () => dabs(r, 50, -500, -90, 1000, 230, ['#a9604c', '#f0b585'], .4, 20) }));
  // pond
  tree('ptree', '#4fae5a', '#2f7f4c', { haze: ['#c9efc0', .25], blur: 3 }); tree('ptreeF', '#6cc07a', '#469a66', { haze: ['#d8f5cf', .5], blur: 6 });
  def('reed', 260, 760, 130, 740, () => { for (const [x, h, b] of [[-60, 560, -20], [0, 700, 14], [56, 480, 30]]) { limb([[x, 0], [x, -h * .6], [x + b, -h]], 12, '#5aa648', 7); limb([[x + b * .8, -h + 150], [x + b, -h + 80], [x + b, -h + 30]], 36, '#8f5530', 8); } for (const [x, b, h] of [[-90, -30, 420], [30, 60, 460], [84, 40, 330]]) shape(P(`M${x - 14} 0Q${x} ${-h * .6} ${x + b} ${-h}Q${x + 22} ${-h * .5} ${x + 16} 0Z`), '#77c653', { shade: '#4a9743' }); });
  def('lily', 520, 170, 260, 85, () => { shape(P('M20 -4L170 -58C130 -76 60 -80 0 -78C-140 -76 -240 -44 -240 0C-240 46 -130 76 0 76C150 76 262 50 236 2Z'), '#62c25a', { shade: '#3f9a4d', dy: -8, inside: () => { c.strokeStyle = '#3f9a4d'; c.lineWidth = 6; for (let i = 0; i < 8; i++) { const a = .3 + i * .72; c.beginPath(); c.moveTo(0, 0); c.lineTo(cos(a) * 230, sin(a) * 70); c.stroke(); } } }); });
  def('lotus', 260, 200, 130, 180, () => { for (const [a, k] of [[-1.1, 0], [1.1, 0], [-.6, 1], [.6, 1], [0, 2]]) G(0, 0, a, 1, 1, () => shape(P('M-6 0C-60 -50 -44 -120 0 -160C44 -120 60 -50 6 0Z'), ['#f58cc0', '#ff9fce', '#ffc3e0'][k], { shade: '#e06aa6', dx: -6 })); });
  // ice
  const berg = (n, d, o) => def(n, 1200, 700, 600, 680, () => { shape(P(d), '#e9f7ff', { shade: '#8fc4ea', lw: 10, dx: -90, dy: -10 }); c.strokeStyle = '#b5daf2'; c.lineWidth = 9; c.beginPath(); c.moveTo(-200, -420); c.lineTo(-140, -260); c.lineTo(-210, -120); c.moveTo(180, -340); c.lineTo(230, -200); c.stroke(); }, { res: .7, ...o });
  berg('bergA', 'M-560 20L-440 -300L-300 -360L-180 -640L-40 -560L80 -620L230 -380L380 -330L560 20Z', { haze: ['#bfe3fa', .25], blur: 2 }); berg('bergB', 'M-580 20L-520 -200L-300 -260L-120 -420L120 -380L300 -200L500 -160L580 20Z', { haze: ['#bfe3fa', .45], blur: 4 });
  hill('snowH', 2600, 300, '#f6fcff', '#c3def5', { lw: 0 });
  // garden
  flower('gA', '#ff6f91', '#d94672', '#ffd64a', 9, { res: 1.5 }); flower('gB', '#ffcf3f', '#ee9f22', '#a8612c', 11, { res: 1.5 }); flower('gC', '#8f7bff', '#6652d0', '#ffd64a', 7, { res: 1.5 });
  flower('gF', '#ff9ec0', '#e06a98', '#ffd64a', 8, { blur: 7, haze: ['#bfe89a', .25] }); flower('gG', '#b9a4ff', '#8a74e0', '#ffd64a', 7, { blur: 7, haze: ['#bfe89a', .25] });
  tuft('blade', ['#6ecb4c', '#57b044', '#86dc5c'], 760, { lw: 9 }); tuft('bladeF', ['#8fd46a', '#6fbf58', '#a5e07a'], 900, { blur: 8, haze: ['#d6f2a4', .35], lw: 0 }); tuft('bladeN', ['#3d8f3b', '#4fa544', '#2f7a36'], 900, { blur: 14, lw: 0 });
  def('leaf', 1300, 1000, 650, 500, r => shape(P('M-620 380C-600 -60 -300 -440 160 -460C400 -470 560 -420 630 -340C600 60 380 420 -80 450C-300 466 -460 440 -620 380Z'), '#74cc52', { shade: '#469a42', lw: 12, dx: -34, dy: -30, inside: () => { dabs(r, 70, -620, -460, 1250, 900, ['#469a42', '#a6e872'], .22, 40); c.strokeStyle = '#4da646'; c.lineCap = 'round'; c.lineWidth = 18; c.beginPath(); c.moveTo(-620, 380); c.quadraticCurveTo(-60, 100, 630, -340); c.stroke(); c.lineWidth = 9; for (const [x, y, a, b] of [[-380, 262, -330, -40], [-160, 146, -60, -270], [80, 10, 220, -400], [-300, 222, -80, 420], [-60, 88, 200, 360], [200, -62, 460, 120]]) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo((x + a) / 2 + 30, (y + b) / 2, a, b); c.stroke(); } } }));
}

// ------------------------------------------------------------------ worlds
const at = (id, d = 0) => C[id].t + d, end = id => C[id].t + C[id].d;
const S = {
  hello(a, b) {
    cam([[a, 0, { h: 620, hy: 1240, z: -160 }], [at('where', .1), 1.6, { z: 60, hy: 1180, x: 60 }], [b - .8, 1, { x: 420, z: 260, hy: 1320 }]], 14);
    sky('#3f97e6', '#79c3f5', '#d5f1fb'); sun(850, 330, 105, '#ffe15c', '#ffc94a');
    for (const [z, x, y, s] of [[5200, -2300, -5200, 4.6], [5600, 1500, -4100, 5], [4400, -500, -3100, 3], [6000, -3500, -2900, 4.4], [6000, 3600, -6300, 5]]) spr('cloud', z, x + T * 60, y, s);
    spr('hillA', 4800, -1500, 80, 1.6); spr('hillA', 4600, 1900, 80, 1.5); spr('hillB', 3000, 500, 60, 1.35); spr('hillB', 2900, -1900, 60, 1.2);
    for (const [z, x, s] of [[2750, -820, 1], [2700, 1180, 1.15], [2850, 260, .8], [2720, -1300, .8]]) spr('treeF', z, x, 0, s);
    spr('tree', 1650, -720, 10, 1.05); spr('tree', 1750, 860, 10, 1.1);
    ground(['#8fdb58', '#6cc548', '#4fae43'], ['#a8e86a', '#5cb846'], 5, 80);
    const r = rnd(3); for (let i = 0; i < 46; i++) { const z = 780 + r() * 1500, x = (r() - .5) * 2700 + 150; spr(['grass', 'flA', 'grass', 'flB', 'grass', 'flC'][i % 6], z, x, 0, i % 2 ? .36 + r() * .14 : 1, 1, .04); }
    near('grassN', -225, .5); near('grassN', 230, .42, -1);
    const [x, y, vx] = path([[0, -900, -300], [.02, 0, -640, .75], [at('where', .5), 90, -780, 1], [at('where', 1.9), -110, -620, .9], [b - .75, 1500, -1050, 1.1]]);
    host(820, x, y, 1.12, { wave: T > .7 && T < 2 ? 1 : 0, happy: T > 1.35 && T < 1.8 }, vx);
    flush(); motes(16, '#fffbd0', -30, 5); tint(['#fff3b8', '#ffffff', '#5fae7a'], 'soft-light', .4);
  },
  savanna(a, b) {
    const L = at('lion'), E = at('ele'), M = at('mam'), F = at('fur');
    cam([[a, 0, { x: 330, h: 520, z: -900, hy: 1010 }], [a + .2, 3, { x: 200, z: -700 }], [L - .5, .9, { x: 20, h: 470, z: 130, hy: 1130 }], [E - .45, 1, { x: 1440, h: 470, z: 20, hy: 1120 }], [M - .35, 1, { x: 790, h: 470, z: -930, hy: 1180 }], [F - .25, .85, { x: 0, h: 430, z: 420, hy: 960 }], [F + 1.35, .9, { x: 1500, h: 290, z: 250, hy: 1060 }]], 6);
    sky('#ff9a4f', '#ffc267', '#ffeeb0'); const sx = 700 - V.x * .12; sun(sx, V.hy - 330, 150, '#fff3b0', '#ffb347');
    for (const [z, x, y, s] of [[5200, -1700, -3700, 4], [5600, 1800, -4500, 5], [5000, 3600, -3100, 4]]) spr('cloudw', z, x + T * 40, y, s);
    spr('mesaS', 5600, -1300, 60, 1.6); spr('mesaS', 5400, 3000, 60, 1.4);
    for (const [z, x, s] of [[3600, -1100, 1], [3900, 1500, 1.1], [3300, 3000, .9], [4200, 400, .8]]) spr('acaciaF', z, x, 0, s);
    spr('acacia', 1900, -760, 0, 1.15); spr('acacia', 2000, 2350, 0, 1.2, -1);
    ground(['#f2c25a', '#e6ab45', '#c98a38'], ['#ffd977', '#cf9238'], 8, 80);
    const r = rnd(21); for (let i = 0; i < 74; i++) { const z = 1130 + r() * 2300, x = (r() - .4) * 4600; spr('dry', z, x, 0, .8 + r() * .6, 1, .06); }
    for (const x of [-420, -250, 300, 480, 860, 1010, 1980, 2140]) spr('dry', 900, x, 20, .75, 1, .06);
    const roar = bump(T, end('lion') + .02, .95); shadow(1000, 0, 280);
    add(1000, 0, 0, () => { if (roar > .2) c.translate(sin(T * 90) * 4, 0); lion(T, { roar: Math.pow(roar, .5), happy: T > M && T < F, lx: T > E - .3 && T < M ? .8 : 0 }); });
    const tr = clamp(bump(T, end('ele') - .1, 1.2) * 1.6), nurse = step(T, F + .9, .6); shadow(1120, 1520, 330);
    add(1120, 1500, 0, () => elephant(T, { trunk: tr, reach: nurse, happy: T > F + 1.6 || (T > M && T < F), ly: nurse * .6 }));
    shadow(1000, 1560, 160); add(1000, 1560, 0, () => { c.scale(.5, .5); elephant(T + .6, { calf: 1, trunk: Math.max(tr * .8, nurse * .5), happy: T > F + 1.7 || tr > .4 }); });
    if (T > F + 1.7) for (let i = 0; i < 4; i++) { const u = (T - F - 1.7 - i * .28); if (u > 0) add(980, 1400 + i * 62 + sin(u * 5 + i) * 14, -330 - u * 110, () => heart(0, 0, .5 + pop(u, 0) * .3, 1.6 - u)); }
    const [x, y, vx] = path([[a, -700, -900], [a + .1, 420, -760, 1.1], [L - .3, 270, -700, .7], [E - .5, 1650, -620, 1.1], [F - .3, 1720, -640, .5]]);
    host(1010, x + roar * 60, y - roar * 60, .72, { fly: T < E + .6 || T > F + 9 ? 1 : 0, happy: roar > .3, face: T > E ? -1 : 1 }, roar > .2 ? 500 : vx);
    near('dryN', -215, .45); near('dryN', 225, .38, -1);
    flush(); motes(18, '#fff0b0', -26, 5); tint(['#ffd27a', '#ffffff', '#9a4f7a'], 'soft-light', .5);
  },
  ocean(a, b) {
    const FI = at('fish'), GI = at('gill'), FN = at('fin'), t = T - a;
    cam([[a, 0, { x: 0, h: 620, z: -500, hy: 1120 }], [FI - .3, 1.2, { z: -180, x: 60 }], [GI - .35, .9, { x: 60, h: 690, z: 430, hy: 930 }], [FN - .3, .8, { x: 120, h: 640, z: -330, hy: 1090 }]], 10);
    c.fillStyle = lg(0, H, ['#7fe3f2', '#2fb1e2', '#1c7cc4', '#1a5aa5']); c.fillRect(-300, -300, W + 600, H + 600);
    glow(620, -40, 900, '#e6ffff', .8);
    spr('farRock', 3600, -1300, 100, 1.5); spr('farRock', 3900, 1500, 100, 1.7, -1);
    const sc = V.hy; ground(['#79c3c9', '#ecd9a0', '#dcbb7a'], ['#fff0c0', '#cba968'], 12, 60); c.save(); c.globalAlpha = .55; c.fillStyle = lg(sc, sc + 420, ['#2388c8', 'rgba(35,136,200,0)']); c.fillRect(-300, sc, W + 600, 420); c.restore(); c.fillStyle = lg(sc - 150, sc + 30, ['rgba(35,140,205,0)', '#2388c8']); c.fillRect(-300, sc - 150, W + 600, 180);
    for (const [z, x, s] of [[2400, -900, 1.2], [2600, 700, 1.4], [2500, -100, .9], [2700, 1500, 1.3]]) spr('corF', z, x, 0, s);
    spr('rock', 1500, -560, 20, 1.2); spr('corP', 1430, -600, -300, .75); spr('fan', 1400, -300, 20, .9); spr('rock', 1500, 760, 20, 1.3, -1); spr('corO', 1350, 480, 10, 1.05); spr('corP', 1250, 860, 10, 1);
    spr('anem', 1080, -190, 20, 1.15, 1, .05); spr('anem', 1150, 250, 20, .9, 1, .05); spr('corO', 960, -560, 40, .8); for (const [z, x, r] of [[1500, -560, 420], [1400, -300, 160], [1500, 760, 440], [1350, 480, 130], [1250, 860, 130], [1080, -190, 280], [1150, 250, 220], [960, -560, 120]]) bed(z, x, r, '#dcc48c');
    for (const [z, x, h] of [[1300, -760, 700], [1250, 660, 620], [1200, 60, 420], [1350, -420, 520]]) add(z, x, 10, () => { for (const o of [-34, 20]) { const p = []; for (let i = 0; i <= 18; i++) p.push([o + sin(i * .45 - T * 2 + x) * i * 2.6, -i / 18 * h * (o > 0 ? .8 : 1)]); shape(tubePath(p, k => 34 * (1 - k * .8)), '#4cc07a', { shade: '#2a8f63', dx: -5, dy: 0, lw: 8 }); } });
    // school far away
    for (let i = 0; i < 12; i++) add(2100 + i * 30, ((i * 613 + T * 210) % 3800) - 1900, -1250 - (i * 271 % 620) + sin(T * 2 + i) * 30, () => { c.scale(.75, .75); c.globalAlpha = .75; fish('small', T, { ph: i }); });
    const sw = T > FN ? sin((T - FN) * 3.2) : 0, dash = step(T, FN - .1, .5);
    const co = path([[a, -900, -520], [FI - .4, 0, -560, 1.1], [GI - .4, 40, -690, .8], [FN, 60, -520, .7]]);
    add(1000, co[0] + sw * 250, co[1] + dash * sin(T * 3) * 50, () => { c.rotate(sin(T * 2) * .05); c.scale(1.3 * (dash && cos((T - FN) * 3.2) < 0 && T > FN + .3 ? -1 : 1), 1.3); fish('clown', T * (1 + dash * .5), { gill: 1, happy: T > FN, talk: .15 + .15 * sin(T * 5) }); });
    if (T > GI - .1 && T < FN) for (let i = 0; i < 5; i++) { const u = ((T - GI) * .8 + i / 5) % 1; if (T > GI + i * .16) add(995, co[0] + 10 - u * 60 + sin(u * 9 + i) * 16, co[1] - 20 - u * 330, () => { c.globalAlpha = 1 - u; shape(ell(0, 0, 13 + i % 3 * 6, 13 + i % 3 * 6), 'rgba(225,250,255,.65)', { lw: 5 }); }); }
    const ta = path([[a, 1200, -900], [FI - .1, 330, -1010, 1.2], [FN - .1, 220, -980, .8]]); add(1150, ta[0] - sw * 280, ta[1] + sin(T * 2.4) * 30, () => { c.scale(-1.25 * (dash && cos((T - FN) * 3.2) < 0 && T > FN + .3 ? -1 : 1), 1.25); fish('tang', T * (1 + dash * .5), { ph: 2, happy: T > FN + .2 }); });
    const pu = path([[a, -1000, -1300], [FI + .15, -290, -1220, 1.2]]); add(1200, pu[0] + sw * 90, pu[1] + sin(T * 1.8) * 40, () => { c.scale(1.15, 1.15); puffer(T, pop(T, FI + 1.1, .4) * (1 - step(T, FI + 2, .7)) + pop(T, FN + 1.2, .3) * .9); });
    for (let i = 0; i < 4; i++) add(1050 + i * 40, -1300 + (T - FI) * 420 + i * -150, -330 + i % 2 * 100 + sin(T * 3 + i) * 20, () => { c.scale(.6, .6); fish('small', T, { ph: i + 3 }); });
    const [x, y] = path([[a, 260, -1900], [a + .1, 280, -840, 1.3], [FI - .5, 330, -430, 1], [GI - .5, 520, -640, .9], [FN - .3, 330, -330, .8]]);
    host(940, x, y, .74, { gear: 'bubble', face: -1, happy: T > FN + 1.2 });
    flush(); shafts('#d9fbff', .34); motes(26, '#d8f8ff', -120, 8, 9, 6); tint(['#c8ffff', '#4aa8e8', '#1b4a9c'], 'soft-light', .4);
  },
  desert(a, b) {
    const SN = at('snake'), LI = at('liz'), R = at('rep');
    cam([[a, 0, { x: 160, h: 560, z: -760, hy: 1060 }], [SN - .5, .9, { x: 30, h: 330, z: 120, hy: 1190 }], [LI - .5, 1, { x: 1100, h: 300, z: 60, hy: 1080 }], [R - .1, 1, { x: 660, h: 330, z: -420, hy: 1180 }], [R + 1.35, 1, { x: 1110, h: 160, z: 480, hy: 1020 }]], 7);
    sky('#37b1ea', '#8ed9ee', '#ffe9b8'); sun(790, 330, 150, '#fff2a0', '#ffd24a');
    spr('mesa', 4200, -1300, 20, 1.3); spr('mesa', 4700, 2600, 20, 1.5, -1); spr('mesa', 5200, 700, 20, 1);
    spr('duneF', 3200, 900, 40, 1.4); spr('duneF', 3300, -1900, 40, 1.4); spr('dune', 2300, -500, 50, 1.1); spr('dune', 2350, 2300, 50, 1.2);
    spr('cactusF', 2100, 420, 0, 1); spr('cactusF', 2250, 2050, 0, 1.2); spr('cactusF', 2500, -900, 0, 1.1); spr('cactus', 1450, -520, 0, 1.15); spr('cactus', 1550, 700, 0, 1.05, -1); spr('cactus', 1500, 1980, 0, 1.2);
    ground(['#ffce74', '#fbbd62', '#e79a4c'], ['#ffe09a', '#eda654'], 14, 60, 120);
    const r = rnd(4); for (let i = 0; i < 22; i++) { const z = 800 + r() * 1300, x = (r() - .3) * 3400, s = 14 + r() * 26; if (x < 450 || z > 1200) add(z, x, 0, () => shape(blob(r, 7, 0, -s * .4, s * 1.5, s * .8, 1.1), '#c9875c', { shade: '#965645', lw: 7 })); }
    const sx = lerp(-700, 260, step(T, SN - 1.3, 2.5)); add(1000, sx, 0, () => { c.scale(1.1, 1.1); snake(T, {}); });
    bed(1080, 1150, 640, '#f6b863', 176); add(1080, 1150, 60, () => { c.scale(1.05, 1.05); img('slab'); }); add(1000, 1180, -34, () => { fl(ell(0, 4, 210, 22), '#5a2a2a', .3); lizard(T); });
    if (T > R + 2) for (const [i, x, y] of [[0, 1100, -118], [1, 1200, -140], [2, 1270, -96], [3, 1150, -76]]) { const u = bump(T, R + 2.1 + i * .3, .6); add(990, x, y, () => star(0, 0, 44 * u, 1, '#fffbe0')); }
    const [x, y, vx] = path([[a, -900, -1000], [a + .1, 230, -900, 1.2], [SN - .5, 210, -700, .9], [LI - .6, 960, -580, 1.1], [R - .1, 640, -760, .9], [R + 1.4, 1010, -430, 1]]);
    host(1000, x, y, .78, { gear: 'hat', happy: T > R + 2.6, lx: T > R + 1.4 ? .6 : .2, ly: .5 }, vx);
    flush();
    if (T < SN) for (let i = 0; i < 3; i++) { const u = ((T - a) * 1.1 + i * .33) % 1; const [px, py] = proj(x, y, 1000); fl(P(`M${px + 80 + i * 22 + u * 40} ${py - 50 + u * 130}q-14 22 0 30q14 -8 0 -30Z`), '#5cc8f5', 1 - u); }
    tint(['#fff0b0', '#ffe0a0', '#c05a5a'], 'soft-light', .45);
  },
  pond(a, b) {
    const FR = at('frog'), TA = at('tad'), HO = at('hop'), J = HO + 1.3;
    cam([[a, 0, { x: -60, h: 620, z: -420, hy: 960 }], [FR + .8, .9, { x: 0, h: 420, z: 180, hy: 1140 }], [TA - .3, 1, { x: 40, h: -430, z: 20, hy: 960 }], [J - .25, .9, { x: 420, h: 360, z: -180, hy: 1000 }]], 8);
    sky('#6cc8f0', '#a8e4e8', '#f3fbd0');
    if (V.h > -300) { spr('cloud', 5000, -900 + T * 30, -3300, 3.4); spr('cloud', 5200, 2100 + T * 30, -4300, 4); }
    for (const [z, x, s] of [[4200, -2200, 2.3], [4300, -900, 2], [4200, 300, 2.4], [4300, 1500, 2.1], [4200, 2500, 2.4]]) spr('ptreeF', z, x, 0, s);
    for (const [z, x, s] of [[3050, -1500, 1.5], [3100, 1500, 1.7], [3150, -500, 1.2], [3000, 2300, 1.4]]) spr('ptree', z, x, 0, s);
    if (V.h > 6) {               // water surface behind the glass front
      const y0 = proj(0, 0, 2900)[1], y1 = proj(0, 0, 1000)[1]; c.fillStyle = '#74c95a'; c.fillRect(-300, V.hy, W + 600, y0 - V.hy + 4);
      c.fillStyle = lg(y0, y1, ['#b8ecdc', '#5cc4d0', '#2f9fc0']); c.fillRect(-300, y0, W + 600, y1 - y0 + 5); line([[-300, y0], [W + 300, y0]], 7, INK);
      const r = rnd(8); for (let i = 0; i < 34; i++) { const z = 1050 + r() * 1700, x = (r() - .5) * 3000, [sx, sy, s] = proj(x + sin(T * .8 + i) * 30, 0, z); fl(ell(sx, sy, 90 * s, 4 * s + 1), '#eafff6', .55); }
      for (const [z, x, s] of [[1700, -700, .9], [2000, 420, 1], [1500, 330, .7], [2300, -300, 1]]) spr('lily', z, x, 0, s); spr('lotus', 1690, -720, -10, .8); spr('lotus', 1490, 340, -8, .7);
    }
    spr('reed', 1300, -640, 0, 1.05, 1, .03); spr('reed', 1800, 780, 0, 1.1, 1, .03);
    // cut-away water and bank
    add(1001, 0, 0, () => {
      const p = new Path2D(); p.moveTo(-2200, 1400); p.lineTo(-2200, 0); for (let x = -2200; x <= 700; x += 40) p.lineTo(x, sin(x * .018 + T * 3) * 5); p.lineTo(700, 1400); p.closePath();
      c.save(); c.clip(p); c.fillStyle = lg(0, 1100, ['#5fcbd6', '#2f9dbf', '#1d6f9c']); c.fillRect(-2200, -20, 2900, 1500); c.globalCompositeOperation = 'screen';
      for (let i = 0; i < 7; i++) { c.globalAlpha = .22 + .1 * sin(T + i * 2); c.fillStyle = lg(0, 900, ['#dcfff0', 'rgba(220,255,240,0)']); const x = -900 + i * 230 + sin(T * .6 + i) * 30; c.fill(P(`M${x} 0L${x + 90} 0L${x - 70} 900L${x - 260} 900Z`)); } c.restore();
      shape(P('M-2200 1500L-2200 860C-1200 800 -700 900 -200 850C100 820 300 860 700 800L700 1500Z'), '#a98a5c', { shade: '#7c6146', dx: 0, dy: 22 });
      c.strokeStyle = '#effff8'; c.lineWidth = 12; c.beginPath(); for (let x = -2200; x <= 700; x += 40) c.lineTo(x, sin(x * .018 + T * 3) * 5); c.stroke();
      for (const [x, y, s] of [[-520, 850, 40], [-300, 856, 26], [200, 850, 44], [420, 838, 30], [-60, 864, 30]]) shape(ell(x, y, s * 1.5, s), '#8fa0b0', { shade: '#64758a', lw: 8 });
      for (const [x, h] of [[-460, 420], [-400, 300], [330, 460], [400, 330], [-20, 240]]) { const q = []; for (let i = 0; i <= 16; i++) q.push([x + sin(i * .5 - T * 1.8 + x) * i * 2, 850 - i / 16 * h]); shape(tubePath(q, k => 32 * (1 - k * .85)), '#59b868', { shade: '#338a55', lw: 8, dx: -5, dy: 0 }); }
      shape(P('M470 1600C440 1000 500 700 470 420C450 240 500 90 540 -14C900 -40 1500 -30 2300 -20L2300 1600Z'), '#a5713f', { shade: '#7b4f31', dx: 26, dy: -10, inside: () => { const r = rnd(6); dabs(r, 60, 460, 0, 1400, 1200, ['#7b4f31', '#c08a52'], .5, 22); } });
      shape(P('M500 60C520 10 530 -30 600 -34C900 -60 1500 -50 2300 -40L2300 40C2100 80 2000 30 1800 60C1500 90 1400 36 1200 66C1000 90 900 40 760 70C660 92 560 40 500 60Z'), '#7ed052', { shade: '#54a844', dx: 0, dy: -18 });
    });
    for (const [x, s] of [[640, 1], [1010, 1.2], [880, .8], [1180, 1]]) spr('grass', 1010, x, -30, s, 1, .05); spr('flA', 1015, 1060, -30, .5, 1, .03); spr('flC', 1015, 590, -28, .36, 1, .03);
    spr('lily', 1000, 0, 0, 1);
    const cr = Math.max(bump(T, end('frog') + .02, .42), bump(T, end('frog') + .46, .42));
    add(996, 0, -18, () => frog(T, { croak: cr, happy: T > J + .4, lx: T > J ? .9 : 0 }));
    // tadpoles -> legs -> leap
    const gl = clamp((T - HO) / .95), up = step(T, HO + .7, .65);
    for (let i = 0; i < 6; i++) { if (i === 0 && T > J) continue; const main = i === 0, u = T * .9 + i * 1.9, x = main ? lerp(-20 + sin(T * 1.6) * 60, 160, up) : cos(u) * (150 + i * 42), y = main ? lerp(290 + sin(T * 2.2) * 24, 30, up) : 400 + i * 66 + sin(u * 1.7) * 30, d = main ? 1 : -Math.sign(sin(u)); add(994 - (main ? 4 : 0), x, y, () => { const s = main ? 1.35 : .72; c.rotate(main ? -up * 1.1 : 0); c.scale(s * d, s); tadpole(T, main ? gl : 0, i); }); }
    for (let i = 0; i < 8; i++) { const u = (T * .35 + i * .13) % 1; add(992, -380 + i * 105, 820 - u * 800, () => shape(ell(0, 0, 9 + i % 3 * 5, 9 + i % 3 * 5), 'rgba(230,255,255,.5)', { lw: 5 })); }
    if (T > J) { const u = clamp((T - J) / .8), land = pop(T, J + .8, .35), x = lerp(170, 790, u), y = -34 * u - sin(PI * u) * 560; add(985, x, y, () => { const q = u < 1 ? 1 : .7 + .3 * land; c.scale(.8 * (2 - q), .8 * q); frog(T, { jump: u < 1 ? sin(PI * Math.min(1, u * 1.15)) : 0, happy: 1, open: 1 }); }); if (u >= 1) shadow(986, 790, 130, .3, '#1f4a30', -30);
      const w = T - J; if (w < .8) for (let i = 0; i < 13; i++) { const v = (i - 6) * 62; add(984, 170 + v * w * 1.6, -w * (820 - abs(v) * .9 + (i * 7 % 5) * 110) + 1300 * w * w, () => shape(P('M0 -26C20 6 16 24 0 24C-16 24 -20 6 0 -26Z'), '#c8f6ff', { shade: '#6cc9e6', lw: 6 })); }
      if (w < .9) add(983, 170, 0, () => { c.globalAlpha = 1 - w / .9; c.strokeStyle = '#fff'; c.lineWidth = 12; c.stroke(ell(0, 0, 60 + w * 260, 10 + w * 34)); }); }
    const [x, y, vx] = path([[a, 700, -1200], [a + .05, 250, -900, 1.1], [FR + .8, 270, -640, .8], [J - .5, 850, -930, .9]]);
    host(1005, x, y, .78, { face: -1, happy: T > J + .6, lx: .4, ly: .4 }, 0);
    flush(); motes(14, '#ffffdf', -24, 5); tint(['#fffbd0', '#ffffff', '#2f7a8a'], 'soft-light', .4);
  },
  ice(a, b) {
    const PE = at('pen'), BI = at('bird'), EG = at('egg'), CR = EG + 1.45;
    cam([[a, 0, { x: -90, h: 560, z: -620, hy: 1080 }], [PE - .6, 1.1, { x: 0, h: 330, z: -120, hy: 1110 }], [BI - .3, .8, { x: 90, h: 390, z: 150, hy: 1100 }], [EG - .3, 1, { x: 1090, h: 210, z: 330, hy: 1090 }]], 7);
    sky('#5fb2ec', '#a9dcf7', '#eefaff'); glow(250, 420, 700, '#fff6d8', .8); shape(ell(250, 420, 80, 80), '#fffbe6', { lw: 0 });
    spr('bergB', 4600, -1500, 20, 1.7); spr('bergA', 4200, 900, 20, 1.6); spr('bergB', 4800, 2900, 20, 1.6, -1); spr('bergA', 3000, -1300, 20, 1); spr('bergA', 3300, 2500, 20, 1.1, -1);
    { const y0 = proj(0, 0, 5200)[1], y1 = proj(0, 0, 2500)[1]; c.fillStyle = lg(V.hy, y1, ['#7cc3ea', '#3f94cf']); c.fillRect(-300, V.hy, W + 600, H); }
    add(2500, 0, 0, () => { shape(P('M-6000 0C-3000 -60 -1500 -20 0 -40C1500 -70 3000 -10 6000 -30L6000 90L-6000 90Z'), '#ffffff', { shade: '#b8dcf3', lw: 10 }); });
    { const y = proj(0, 0, 2480)[1]; add(2490, 0, 0, () => { c.fillStyle = lg(0, 1700, ['#f4fbff', '#ddeefa', '#bcd9f0']); c.fillRect(-8000, 20, 18000, 9000); }); }
    spr('snowH', 1900, -1100, 60, .8); spr('snowH', 2000, 1900, 60, .9);
    const r = rnd(17); for (let i = 0; i < 26; i++) { const z = 850 + r() * 1300, x = (r() - .35) * 3400, s = 60 + r() * 130; add(z, x, 10, () => fl(ell(0, 0, s * 1.6, s * .22), i % 2 ? '#ffffff' : '#c4dff3', .8)); }
    const wk = T < PE + .5 ? 1 : 0, dx = lerp(-900, 0, clamp((T - a - .4) / (PE + .1 - a)));
    const dance = T > BI + .9 && T < EG;
    for (const [z, x, s, p] of [[1450, -430, .95, 3], [1500, 660, 1, 4], [1250, -250, 1, 2], [1000, 0, 1.12, 0]]) { shadow(z, x + dx, 150 * s, .25, '#3d6ea5'); add(z, x + dx, 0, () => { c.scale(s, s); penguin(T, { waddle: wk || dance, ph: p, flap: dance ? 1 : bump(T, PE + .5, .8), happy: dance, lx: T > BI - .3 && !p ? .7 : 0, ly: T > BI - .3 && !p ? -.4 : 0 }); }); }
    // parent, egg, chick
    shadow(1100, 1090, 170, .28, '#3d6ea5'); add(1100, 1090, 0, () => { c.scale(1.1, 1.1); penguin(T, { ph: 5, ly: .9, happy: T > CR + .5 }); });
    shadow(1000, 1080, 90, .3, '#3d6ea5');
    add(1000, 1080, 0, () => { const wob = T > EG + .2 && T < CR ? sin(T * 26) * .09 * step(T, EG + .3, .9) : 0, o = T > CR; c.scale(1.12, 1.12); c.rotate(wob);
      if (!o) { shape(P('M0 -204C-44 -204 -90 -130 -88 -72C-86 -20 -50 2 0 2C50 2 86 -20 88 -72C90 -130 44 -204 0 -204Z'), '#fff8ea', { shade: '#e3d5c4', dx: -16, inside: () => dabs(rnd(2), 12, -80, -190, 160, 180, ['#d9c7ad'], .5, 7) }); const k = step(T, EG + .5, .85); if (k > 0) { c.save(); c.beginPath(); c.rect(-90, -200, 180 * k, 220); c.clip(); line([[-84, -92], [-56, -70], [-30, -98], [-4, -68], [24, -98], [52, -70], [84, -92]], 8, INK); c.restore(); } }
      else { const u = T - CR, h = pop(T, CR, .45); G(0, -40 * h - 6, 0, .92, .92 * (.7 + .3 * h), () => { chick(T, { flap: 1, happy: u > .3, talk: .6 + .4 * sin(T * 16) }); G(4, -184, .12 + sin(T * 5) * .05, .72, .62, () => { c.translate(0, 92); shape(P(SHELL_UP), '#fff8ea', { shade: '#e3d5c4' }); }); }); shape(P(SHELL_LO), '#fff8ea', { shade: '#e3d5c4', dx: -16 });
        if (u < .7) for (let i = 0; i < 8; i++) { const v = (i - 3.5) * 110; G(v * u * 1.7, -100 - 620 * u + 1100 * u * u, u * 9 + i, 1, 1, () => shape(P('M-26 18L2 -28L28 14Z'), '#fff8ea', { lw: 6 })); } } });
    const [x, y, vx] = path([[a, -900, -1100], [a + .1, 60, -900, 1.2], [PE - .5, 270, -760, .8], [BI - .3, 285, -470, .7], [EG - .4, 1300, -560, 1]]), sh = T < PE ? sin(T * 70) * 5 : 0;
    host(985, x + sh, y, .78, { gear: 'scarf', face: T > PE - .3 ? -1 : 1, happy: dance || T > CR + .4 }, T > EG - .4 && T < EG + .4 ? 0 : vx * (T < PE - .4 ? 1 : 0));
    flush(); motes(60, '#ffffff', 150, 8, 9, -50); tint(['#ffffff', '#e8f4ff', '#5a7fc0'], 'soft-light', .4);
  },
  garden(a, b) {
    const BE = at('bee'), IN = at('ins'), SI = at('six');
    cam([[a, 0, { x: -80, h: 700, z: -420, hy: 1080 }], [a + .1, 1.8, { z: -150, x: 0 }], [BE + .5, .8, { x: 250, h: 760, z: -90 }], [BE + 1.35, .8, { x: 1050, h: 560, z: -40, hy: 1040 }], [IN - .2, .8, { x: 560, h: 640, z: -620, hy: 1060 }], [SI - .4, .9, { x: 1150, h: 520, z: 180, hy: 940 }]], 8);
    c.fillStyle = lg(0, H, ['#8fdcf0', '#c4ee9a', '#7fcb5c', '#3f9448']); c.fillRect(-300, -300, W + 600, H + 600); glow(760, 260, 1000, '#fff7b0', .9);
    { const r = rnd(31); for (let i = 0; i < 26; i++) { const q = 40 + r() * 100, x = r() * 1700 - V.x * .14 - 100, y = r() * 1500; glow(x, y, q * 1.5, ['#fff6a8', '#e6ffb0', '#ffd7e6'][i % 3], .28); fl(ell(x, y, q, q), '#fdffd8', .1); } }
    for (let i = 0; i < 16; i++) spr('bladeF', 2300 + i * 30, -1700 + i * 300, 60, 1.3 + (i * 7 % 5) * .12, i % 2 ? 1 : -1, .02);
    for (const [z, x, s, n] of [[1900, -620, 1.7, 'gF'], [2000, 420, 2, 'gG'], [1950, 1500, 1.9, 'gF'], [2050, 2150, 2, 'gG'], [2000, 980, 1.6, 'gF']]) spr(n, z, x, 40, s, 1, .02);
    for (let i = 0; i < 12; i++) spr('blade', 1350 + i % 3 * 60, -900 + i * 280, 60, .8 + (i * 3 % 4) * .1, i % 2 ? 1 : -1, .03);
    spr('gB', 1150, -330, 40, 1.45, 1, .02); spr('gA', 1100, 260, 40, 1.7, 1, .02); spr('gC', 1200, 640, 40, 1.4, 1, .02); spr('gB', 1250, 1720, 40, 1.8, 1, .02);
    // leaf + ladybug
    add(1030, 1150, -520, () => { c.rotate(sin(T * 1.2) * .015); c.scale(.98, .98); img('leaf'); });
    const arr = step(T, BE + .4, 1.7), cnt = clamp((T - end('six') - .02) / .17, 0, 6);
    add(1000, lerp(940, 1140, arr), lerp(-330, -500, arr), () => { c.rotate(.75 - .75 * step(T, SI - .5, .7) * .75); c.save(); c.translate(16, 22); fl(ell(0, 0, 150, 170), '#1e5a30', .35); c.restore(); c.scale(.92, .92); ladybug(T, { walk: arr < 1 && T > BE, lit: cnt }); });
    if (cnt >= 6) for (let i = 0; i < 9; i++) { const u = T - end('six') - 1.05, q = i / 9 * TAU; if (u > 0 && u < .7) add(990, 1140 + cos(q) * (240 + u * 260), -500 + sin(q) * (240 + u * 260), () => star(0, 0, 50 * (1 - u / .7), 1, '#fff27a')); }
    const be = path([[a, -900, -1200], [BE - .75, -40, -800, 1], [BE + 1.2, 500, -1130, 1], [SI - .5, 640, -1500, .8]]);
    add(960, be[0] + sin(T * 2.2) * 40, be[1] + sin(T * 5) * 26, () => { c.rotate(sin(T * 3) * .1); c.scale(1.15, 1.15); bee(T, { happy: T > IN && T < SI }); });
    for (let i = 1; i < 6; i++) add(970, be[0] - 130 - i * 38 + sin(T * 2.2 - i * .1) * 40, be[1] + sin(T * 5 - i * .55) * 34, () => fl(ell(0, 0, 7, 7), '#fffbe0', .8 - i * .13));
    for (const [x, y, s, z, ph, A, B, d] of [[330, -1020, 1.35, 980, 0, '#ff6fae', '#d9468c', .3], [560, -760, .95, 1080, 2, '#5fb8ff', '#3486dc', .5], [830, -1270, .85, 1150, 4, '#ffa63d', '#e27622', .65]]) { const u = step(T, BE + d - .5, 1); add(z, lerp(x + 900, x, u) + sin(T * 1.7 + ph) * 46, lerp(y - 900, y, u) + sin(T * 3 + ph) * 34, () => { c.rotate(sin(T * 1.7 + ph) * .25); c.scale(s, s); butterfly(T, { ph, a: A, b: B }); }); }
    const [x, y, vx] = path([[a, -800, -1300], [a + .1, 180, -1010, 1.1], [BE - .6, 380, -480, .8], [BE + 1.2, 860, -940, 1], [SI - .4, 1370, -950, .9]]);
    host(1010, x, y, .72, { face: T > BE - .6 ? -1 : 1, happy: cnt >= 6, ly: .4 }, T > BE - .6 ? 0 : vx);
    for (let k = 0; k < 3; k++) for (let i = 0; i < 13; i++) spr('blade', 960 - k * 14, -1000 + i * 250 + k * 90, 340 + k * 290, .74 + (i * 5 % 4) * .06, i % 2 ? 1 : -1, .03);
    near('bladeN', -215, .3); near('bladeN', 235, .26, -1);
    flush(); motes(22, '#fffcc0', -34, 7); shafts('#fff9c0', .22); tint(['#fff6b0', '#ffffff', '#1f6a5a'], 'soft-light', .45);
  },
  earth(a, b) {
    const Y = at('types'), HM = at('home'), ON = at('one'), BY = at('bye'), t0 = [0, .7, 1.2, 1.9, 2.57, 3.0].map(d => Y + d - .1);
    cam([[a, 0, { h: 470, z: 520, hy: 940 }], [HM - .1, 1.6, { h: 60, z: -60, hy: 1010 }], [ON - .1, 1.6, { h: 40, z: -120 }], [BY - .4, 1.2, { h: 60, z: -130, hy: 960 }]], 5);
    c.fillStyle = lg(0, H, ['#2a2a7c', '#4a45ad', '#8a62c9', '#f09ac0']); c.fillRect(-300, -300, W + 600, H + 600);
    { const r = rnd(77); for (let i = 0; i < 90; i++) { const x = r() * 1200 - 60, y = r() * 1900, q = 3 + r() * 10; star(x, y, q * (1 + .5 * sin(T * 3 + i)) * (i % 7 ? 1 : 2.2), .9, i % 3 ? '#fff' : '#ffe680'); } }
    { const m = proj(0, 0, 1000); glow(m[0], m[1], 760 * m[2], '#9fe4ff', .75); }
    let rot = 0; t0.forEach((q, i) => { rot = lerp(rot, -i * TAU / 6, step(T, q - .22, .42)); }); if (T > HM) rot -= (T - HM) * .16 * step(T, HM, 1);
    const R = 300, wv = T > ON + 1 ? 1 : 0;
    add(1000, 0, 0, () => {
      shape(ell(0, 0, R, R), '#3fa9f0', { shade: '#2477c9', lw: 11, dx: -34, dy: -38, inside: () => { c.save(); c.rotate(rot); for (const [x, y, s, k, q] of [[-120, -190, 1.25, 0, 0], [150, -150, 1.1, 1, .6], [180, 130, 1.2, 0, 2], [-30, 210, 1.1, 1, 3], [-210, 70, 1.1, 0, 4.2]]) G(x, y, q, s, s, () => shape(P(k ? 'M-90 -30C-60 -80 10 -70 40 -50C90 -60 110 0 70 30C60 70 0 80 -30 50C-80 60 -110 10 -90 -30Z' : 'M-80 -70C-20 -100 70 -80 80 -30C60 0 60 20 40 60C20 100 -10 80 -20 30C-60 20 -110 -30 -80 -70Z'), '#7ed25a', { shade: '#4fa548', lw: 8, dx: -8, dy: -10 })); c.restore();
        const g = c.createRadialGradient(-90, -120, 40, 0, 0, R * 1.05); g.addColorStop(0, 'rgba(255,255,255,.28)'); g.addColorStop(.6, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(20,20,90,.35)'); c.fillStyle = g; c.fillRect(-R, -R, R * 2, R * 2); } });
      const fc = step(T, HM + .3, .6); if (fc > .01) { c.save(); c.globalAlpha = fc; const hp = T > ON + 1.5; eye(-72, -14, 40, T, 2, 0, 0, { happy: hp }); eye(72, -14, 40, T, 2, 0, 0, { happy: hp }); cheeks(0, 48, 140, 26, '#ff7fa0', .65); smile(0, 42, 48, .45 + .2 * sin(T * 5) * wv, 9); c.restore(); }
      for (let i = 0; i < 6; i++) { const k = pop(T, t0[i], .4); if (k <= 0) continue; const h = wv ? abs(sin(T * 6 + i)) * 22 : 0; c.save(); c.rotate(rot + i * TAU / 6); c.translate(0, -R + 6 - h); c.scale(k, k);
        if (i === 0) { c.scale(.32, .32); lion(T, { happy: wv }); }
        if (i === 1) { c.translate(0, -84); const g = P('M-92 -34C-120 20 -90 84 0 84C90 84 120 20 92 -34Z'); fl(g, '#8fe0ff', .9); c.save(); c.scale(.42, .42); fish('clown', T, { happy: wv }); c.restore(); c.save(); c.globalAlpha *= .3; fl(g, '#fff', .4); c.restore(); ink(pc('M-84 -62C-140 10 -100 86 0 86C100 86 140 10 84 -62Z'), 7); c.strokeStyle = '#fff'; c.lineWidth = 7; c.beginPath(); c.moveTo(-92, -10); c.quadraticCurveTo(-102, 20, -84, 48); c.stroke(); }
        if (i === 2) { c.scale(.42, .42); lizard(T); }
        if (i === 3) { c.scale(.6, .6); frog(T, { happy: wv, open: 1 }); }
        if (i === 4) { c.scale(.42, .42); penguin(T, { flap: wv, happy: wv }); }
        if (i === 5) { c.translate(0, -88 + sin(T * 5) * 8); c.scale(.62, .62); bee(T, { happy: wv }); }
        c.restore();
        const u = T - t0[i]; if (u < .5) { c.save(); c.rotate(rot + i * TAU / 6); for (let j = 0; j < 7; j++) { const q = -PI * (j + .5) / 7; star(cos(q) * (90 + u * 260), -R - 90 + sin(q) * (90 + u * 220), 24 * (1 - u * 2)); } c.restore(); } }
    });
    const p = path([[a, 400, -900], [a + .1, 150, -640, .9], [HM - .1, 0, -830, 1.3], [BY - .5, 0, 640, .01], [BY - .45, 0, 640, .7]]);
    const by = T > BY - .45; const px = by ? lerp(900, 0, step(T, BY - .45, .7)) : lerp(p[0], 900, step(T, BY - 1.1, .6)), py = by ? 700 : p[1];
    host(by ? 940 : 990, px, py, by ? .95 : .5, { wave: T > BY ? 1 : 0, happy: T > BY + .6, face: by || T > HM + 1 ? 1 : -1, ly: by ? 0 : .4 });
    if (T > ON + 1.3) for (let i = 0; i < 8; i++) { const u = ((T - ON - 1.3) * .42 + i * .23) % 1; add(980, -430 + i * 122 + sin(u * 6 + i) * 24, 560 - u * 1500, () => heart(0, 0, .6 + i % 3 * .2, sin(PI * u) * 1.4)); }
    flush(); tint(['#8f7bff', '#ffffff', '#ff9ac0'], 'soft-light', .3);
  },
};

// ------------------------------------------------------------------ transitions: a scalloped wave sweeps over the cut
const WIPE = { savanna: ['#ffffff', '#d8ecfb', '#b5d9f5', 0], ocean: ['#e8fdff', '#5fd0ee', '#2a9fdc', 1], desert: ['#ffe7ad', '#ffcf78', '#f0ab55', 0], pond: ['#b9ec7c', '#7fd05a', '#4fae4a', 0], ice: ['#ffffff', '#dff2ff', '#aed8f5', 0], garden: ['#ffd1e2', '#ff9ec0', '#f0709f', 0], earth: ['#ffffff', '#c9c2ff', '#8f86ea', 0] };
const WI = .42, WO = .46;
function wipe(id, B) {
  const k = (T - (B - WI)) / (WI + WO); if (k <= 0 || k >= 1) return; const [a, b, d, wave] = WIPE[id];
  const e = k < .5 ? 2 * k * k * .5 + k * .5 : 1 - (2 * (1 - k) * (1 - k) * .5 + (1 - k) * .5), th = 2350, y0 = lerp(H + 420, -th - 420, e);
  [[a, 0, 130], [b, 90, 120], [d, 190, 110]].forEach(([col, o, rr], j) => {
    const p = new Path2D(), n = wave ? 4 : 6, w = (W + 400) / n, sh = sin(T * 5 + j * 2) * 50 + j * 60 - 200; p.moveTo(-300, y0 + o); p.lineTo(sh - 40, y0 + o);
    for (let i = 0; i < n + 1; i++) p.quadraticCurveTo(sh + (i + .5) * w, y0 + o - rr * (i % 2 ? 1.5 : 2.1), sh + (i + 1) * w, y0 + o);
    p.lineTo(W + 500, y0 + o); p.lineTo(W + 500, y0 + th - o); for (let i = n + 1; i > 0; i--) p.quadraticCurveTo(sh + (i - .5) * w, y0 + th - o + rr * (i % 2 ? 2.1 : 1.5), sh + (i - 1) * w, y0 + th - o); p.lineTo(-300, y0 + th - o); p.closePath();
    fl(p, col); if (j < 1 || wave) ink(p, 11);
  });
}
function init(cv, tl, scale) { X = cv.getContext('2d', { alpha: false }); SC = scale; TL = tl; C = tl.cues; MO = tl.mouth; props(); }
function draw(f) {
  T = f / TL.fps; c = X; c.setTransform(SC, 0, 0, SC, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  const s = TL.scenes.find(q => T < q.b) || TL.scenes[TL.scenes.length - 1];
  c.save(); S[s.id](s.a, s.b); c.restore();
  const g = c.createRadialGradient(540, 960, 700, 540, 960, 1250); g.addColorStop(0, 'rgba(30,10,50,0)'); g.addColorStop(1, 'rgba(30,10,50,.17)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (const q of TL.scenes) if (WIPE[q.id]) wipe(q.id, q.a);
}
