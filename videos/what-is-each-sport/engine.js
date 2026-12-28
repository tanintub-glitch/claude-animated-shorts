// Tiny 2D-characters-in-a-3D-world engine: perspective camera, painter-sorted world, inked Canvas2D cartoon rigs.
// World: metres, x right, y up, z away from the default camera. Everything is a pure function of time.
const INK = '#241726', TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * k * (k * (6 * k - 15) + 10); };
const lin = (a, b, x) => clamp((x - a) / (b - a));
const back = k => { k = clamp(k); return 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2; };
const rnd = k => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const mix = (a, b, k) => typeof a === 'number' ? lerp(a, b, k) : Array.isArray(a) ? a.map((v, i) => mix(v, b[i], k)) : k < .5 ? a : b;
const mixPose = (a, b, k) => { const o = { ...a, ...b }; for (const n in o) if (n in a && n in b) o[n] = mix(a[n], b[n], k); return o; };
/** keyed value or pose: [[time, value], ...], smooth between keys */
const keys = (t, ks) => {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) {
    const [a, A] = ks[i - 1], [b, B] = ks[i], k = ss(a, b, t);
    return A.constructor === Object ? mixPose(A, B, k) : mix(A, B, k);
  }
  return ks[ks.length - 1][1];
};
const col = (c, k) => { // k<0 darker (towards plum), k>0 lighter
  const n = parseInt(c.slice(1), 16), T = k < 0 ? [40, 20, 70] : [255, 255, 255], a = Math.abs(k);
  return `rgb(${[16, 8, 0].map((s, i) => Math.round(lerp((n >> s) & 255, T[i], a))).join()})`;
};

let g, W = 1080, H = 1920, cam, objs = [];
const setCtx = ctx => { g = ctx; };
function camera(pos, look, fov = 50, roll = 0) {
  const n = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
  const f = n(look.map((v, i) => v - pos[i])), r = n([f[2], 0, -f[0]]);
  const u = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]];
  cam = { pos, f, r, u, k: H / 2 / Math.tan(fov * Math.PI / 360), roll };
}
const view = p => { const d = [p[0] - cam.pos[0], p[1] - cam.pos[1], p[2] - cam.pos[2]], o = v => d[0] * v[0] + d[1] * v[1] + d[2] * v[2]; return [o(cam.r), o(cam.u), o(cam.f)]; };
const scr = v => { const x = v[0] / v[2] * cam.k, y = -v[1] / v[2] * cam.k, c = Math.cos(cam.roll), s = Math.sin(cam.roll); return [W / 2 + x * c - y * s, H / 2 + x * s + y * c]; };
const proj = p => { const v = view(p); return [...scr(v), cam.k / v[2], v[2]]; };
const NEAR = .15;
function path3(pts, close = true) {
  const v = pts.map(view), out = [], n = v.length;
  for (let i = 0; i < n; i++) {
    const a = v[i], b = v[(i + 1) % n];
    if (a[2] >= NEAR) out.push(a);
    if ((close || i < n - 1) && (a[2] >= NEAR) !== (b[2] >= NEAR)) out.push(mix(a, b, (NEAR - a[2]) / (b[2] - a[2])));
  }
  g.beginPath(); out.forEach((p, i) => { const [x, y] = scr(p); i ? g.lineTo(x, y) : g.moveTo(x, y); }); if (close) g.closePath();
  return out.length > 1;
}
const inkW = 6;
function poly3(pts, fill, ink = 0) { if (!path3(pts)) return; if (fill) { g.fillStyle = fill; g.fill(); } if (ink) { g.lineWidth = ink; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); } }
function line3(pts, color, w, close) { if (!path3(pts, !!close)) return; g.strokeStyle = color; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(); }
/** round bar with an ink rim, width in metres */
function bar3(a, b, color, w) { const m = proj(mix(a, b, .5)); if (m[3] < NEAR) return; const px = w * m[2]; line3([a, b], INK, px + inkW * 1.7); line3([a, b], color, px); line3([a, b].map(p => [p[0] - w * .18, p[1] + w * .1, p[2]]), 'rgba(255,255,255,.35)', px * .25); }
const quadG = (x0, z0, x1, z1, y = 0) => [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]];
const ground = (x0, z0, x1, z1, fill, y = 0) => poly3(quadG(x0, z0, x1, z1, y), fill);
const ringG = (x, z, r, y = 0, a0 = 0, a1 = TAU, n = 48) => Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n); return [x + r * Math.cos(a), y, z + r * Math.sin(a)]; });
/** painted line on the ground (real width in metres) */
function mark(a, b, w = .08, fill = '#fff') { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), nx = -dz / l * w / 2, nz = dx / l * w / 2; poly3([[a[0] + nx, 0, a[1] + nz], [b[0] + nx, 0, b[1] + nz], [b[0] - nx, 0, b[1] - nz], [a[0] - nx, 0, a[1] - nz]], fill); }
function markRing(x, z, r, w = .08, fill = '#fff', a0 = 0, a1 = TAU) { poly3([...ringG(x, z, r + w / 2, 0, a0, a1), ...ringG(x, z, r - w / 2, 0, a0, a1).reverse()], fill); }
function box3(a, b, c, ink = inkW) {
  const [x0, y0, z0] = a, [x1, y1, z1] = b, p = cam.pos;
  if (p[2] < z0) { // sides then front
    if (p[0] < x0) poly3([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], col(c, -.28), ink);
    if (p[0] > x1) poly3([[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], col(c, -.28), ink);
  }
  if (p[1] > y1) poly3(quadG(x0, z0, x1, z1, y1), col(c, .18), ink);
  poly3([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], c, ink);
}
const push = (z, fn, bias = 0) => objs.push([z + bias, fn]);
/** queue a camera-facing drawing: inside fn 1 unit = 1 m, y up, origin at p */
function sprite(p, fn, bias = 0) {
  const [x, y, s, d] = proj(p); if (d < .3) return;
  push(d, () => { g.save(); g.translate(x, y); g.rotate(cam.roll); g.scale(s, -s); g.lineCap = g.lineJoin = 'round'; fn(); g.restore(); }, bias);
}
const thing = (p, fn, bias = 0) => push(view(p)[2], fn, bias);
function flush() { objs.sort((a, b) => b[0] - a[0]); for (const o of objs) o[1](); objs = []; }
function shadow(x, z, r, a = .3, y = 0) { if (path3(ringG(x, z, r, y, 0, TAU, 28).map(p => [p[0], y, z + (p[2] - z) * .6]))) { g.fillStyle = `rgba(40,16,70,${a})`; g.fill(); } }

// ---------- 2D pen (metres) ----------
const LW = .03;
function ell(x, y, rx, ry, fill, lw = LW, rot = 0) { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); } }
function shape(pts, fill, lw = LW, close = true) { g.beginPath(); smooth(pts, close); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); } }
function smooth(p, close) { // Catmull-Rom through the points
  const n = p.length, at = i => close ? p[(i + n) % n] : p[clamp(i, 0, n - 1)];
  g.moveTo(...p[0]);
  for (let i = 0; i < (close ? n : n - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); }
  if (close) g.closePath();
}
function rod(pts, color, w, lw = LW) { for (const [c, k] of [[INK, w + 2 * lw * .85], [color, w]]) { g.beginPath(); smooth(pts, false); g.strokeStyle = c; g.lineWidth = k; g.stroke(); } }
const stroke = (pts, w = LW, c = INK) => { g.beginPath(); smooth(pts, false); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
const inside = (fn, body) => { g.save(); g.beginPath(); fn(); g.clip(); body(); g.restore(); };

// ---------- balls ----------
function ball(type, r, rot = 0) {
  const C = { soccer: '#ffffff', basket: '#f4822c', tennis: '#d9f03c', baseball: '#fffaf0', beach: '#ffffff', medal: '#ffc933', puck: '#33324a', star: '#ff5fa8', park: '#ff4b4b' }[type], lw = r * .13;
  g.save(); g.rotate(rot); ell(0, 0, r, r, C, 0);
  inside(() => g.arc(0, 0, r, 0, TAU), () => {
    if (type === 'soccer') {
      const pent = (x, y, s, a) => { g.beginPath(); for (let i = 0; i < 5; i++) g.lineTo(x + s * Math.cos(a + i * TAU / 5), y + s * Math.sin(a + i * TAU / 5)); g.closePath(); g.fillStyle = INK; g.fill(); };
      pent(0, 0, r * .36, 0); for (let i = 0; i < 5; i++) { const a = i * TAU / 5; pent(r * .98 * Math.cos(a), r * .98 * Math.sin(a), r * .34, a + Math.PI); stroke([[r * .3 * Math.cos(a), r * .3 * Math.sin(a)], [r * .7 * Math.cos(a), r * .7 * Math.sin(a)]], lw * .6); }
    }
    if (type === 'basket') { stroke([[-r, 0], [r, 0]], lw * .7); stroke([[0, -r], [0, r]], lw * .7); for (const s of [-1, 1]) { g.beginPath(); g.arc(s * r * 1.25, 0, r * .85, 0, TAU); g.lineWidth = lw * .7; g.strokeStyle = INK; g.stroke(); } }
    if (type === 'tennis') for (const s of [-1, 1]) { g.beginPath(); g.arc(s * r * 1.2, 0, r * .8, 0, TAU); g.lineWidth = lw; g.strokeStyle = '#fff'; g.stroke(); }
    if (type === 'baseball') for (const s of [-1, 1]) { g.beginPath(); g.arc(s * r * 1.25, 0, r * .8, 0, TAU); g.lineWidth = lw * .5; g.strokeStyle = '#e2413b'; g.stroke(); for (let i = -4; i < 5; i++) { const a = (s > 0 ? Math.PI : 0) + i * .2, X = s * r * 1.25; stroke([[X + r * .7 * Math.cos(a), r * .7 * Math.sin(a)], [X + r * .92 * Math.cos(a + .06), r * .92 * Math.sin(a + .06)]], lw * .45, '#e2413b'); } }
    if (type === 'beach') { ['#ff5a5a', '#fff', '#2ea8ff', '#fff', '#ffd23e', '#fff'].forEach((c, i) => { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, i * TAU / 6, (i + 1) * TAU / 6); g.fillStyle = c; g.fill(); }); ell(0, 0, r * .16, r * .16, '#fff', lw * .5); }
    if (type === 'medal') { ell(0, 0, r * .74, r * .74, '#ffdf70', lw * .5); star(0, 0, r * .5, '#fff', lw * .5); }
    if (type === 'puck') { ell(0, 0, r * .72, r * .72, '#474667', 0); star(0, 0, r * .4, '#8fd8ff', 0); }
    if (type === 'star') star(0, 0, r * .62, '#ffe14d', lw * .6);
    if (type === 'park') { ell(0, 0, r, r * .3, '#ffd23e', lw * .6); }
  });
  g.rotate(-rot);
  inside(() => g.arc(0, 0, r, 0, TAU), () => { g.beginPath(); g.arc(0, 0, r * 1.2, 0, TAU); g.arc(-r * .28, r * .3, r * 1.12, 0, TAU, true); g.fillStyle = 'rgba(50,20,90,.25)'; g.fill(); });
  ell(-r * .42, r * .5, r * .2, r * .12, 'rgba(255,255,255,.75)', 0, .7);
  ell(0, 0, r, r, null, lw); g.restore();
}
function star(x, y, r, fill, lw = LW, rot = 0) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + rot + i * TAU / 10, q = i % 2 ? r * .48 : r; g.lineTo(x + q * Math.cos(a), y + q * Math.sin(a)); } g.closePath(); g.fillStyle = fill; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); } }

// ---------- kids ----------
const KIDS = {
  mia: { skin: '#b9744a', hair: '#3a2230', style: 'puffs', shirt: '#ffc928', shorts: '#3d63d8', shoe: '#ff5a5a' },
  leo: { skin: '#ffd9b8', hair: '#d9572b', style: 'spiky', shirt: '#3aa8ff', shorts: '#2c3f7d', shoe: '#ffffff' },
  kai: { skin: '#f0bd86', hair: '#2a2338', style: 'bowl', shirt: '#ff5d4b', shorts: '#ffffff', shoe: '#ffd23e' },
  ava: { skin: '#ffe0c6', hair: '#ffc94a', style: 'pony', shirt: '#a768f0', shorts: '#51308f', shoe: '#7ff0d8' },
  zuri: { skin: '#7d4a35', hair: '#2b1a26', style: 'afro', shirt: '#28c79a', shorts: '#145e63', shoe: '#ff9d2e' },
};
const STAND = { py: .525, lean: 0, rot: 0, tilt: 0, sq: 1, look: [0, 0], hL: [-.32, .55], hR: [.32, .55], fL: [-.13, 0], fR: [.13, 0], eL: 0, eR: 0, kL: -1, kR: 1 };
const idle = (t, k = 0) => ({ ...STAND, py: .52 + .008 * Math.sin(t * 4 + k), hL: [-.31, .56 + .015 * Math.sin(t * 4 + k)], hR: [.31, .56 + .015 * Math.sin(t * 4 + k + .5)], tilt: .04 * Math.sin(t * 2 + k) });
const run = (ph, amp = 1) => { const c = Math.cos(ph), s = Math.sin(ph); return { ...STAND, py: .49 + .05 * Math.abs(Math.cos(ph)), lean: .22 * amp, look: [.7, 0], fL: [-.36 * c * amp - .02, .04 + .26 * Math.max(0, -s) * amp], fR: [.36 * c * amp - .02, .04 + .26 * Math.max(0, s) * amp], hL: [.12 + .3 * c * amp, .68 + .08 * Math.abs(c)], hR: [.12 - .3 * c * amp, .68 + .08 * Math.abs(c)], eL: 2, eR: 2, kL: 1, kR: 1, tilt: -.05 + .04 * c }; };
const cheer = (t, k = 0) => { const j = Math.abs(Math.sin(t * 6.5 + k)); return { ...STAND, y: j * .26, py: .47 + .04 * j, sq: .94 + .08 * j, hL: [-.5, 1.22 + .08 * Math.sin(t * 13 + k)], hR: [.5, 1.22 + .08 * Math.sin(t * 13 + k + 2)], fL: [-.16, -.02 * j], fR: [.16, .05 * j], face: 'laugh', tilt: .08 * Math.sin(t * 6.5 + k) }; };
function limb(a, b, l, bend, color, w, side = 1) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || .001, m = Math.min(d, 2 * l * .998), e = [a[0] + dx / d * m, a[1] + dy / d * m], h = Math.sqrt(Math.max(0, l * l - m * m / 4));
  if (bend === 2) { side = -1; bend = 0; }
  if (!bend) { const o = q => ((a[0] + e[0]) / 2 - dy / d * h * q) * side - ((a[1] + e[1]) / 2 + dx / d * h * q); bend = o(1) > o(-1) ? 1 : -1; }
  const k = [(a[0] + e[0]) / 2 - dy / d * h * bend, (a[1] + e[1]) / 2 + dx / d * h * bend];
  rod([a, k, e], color, w); return [e, Math.atan2(e[1] - k[1], e[0] - k[0])];
}
/** draw a kid at the current sprite origin; p = pose, o = look overrides {shirt, gear, back, item...} */
function kid(name, p, o = {}) {
  const c = { ...KIDS[name], ...o }, dir = o.dir || 1; p = { ...STAND, ...p };
  g.save(); g.translate(0, p.y || 0); g.scale(dir, 1); g.scale(1 / Math.sqrt(p.sq), p.sq);
  if (p.rot) { g.translate(0, p.py + .3); g.rotate(p.rot); g.translate(0, -p.py - .3); }
  const hip = [p.px || 0, p.py], up = [Math.sin(p.lean), Math.cos(p.lean)], neck = [hip[0] + up[0] * .42, hip[1] + up[1] * .42];
  const sh = s => [neck[0] - up[0] * .07 + s * .13, neck[1] - up[1] * .07];
  const sleeve = c.sleeve ? c.shirt : c.skin, leg = c.long ? c.shorts : c.skin;
  const foot = (f, a) => { g.save(); g.translate(...f); g.rotate(p.toe && a ? p.toe : 0); if (c.barefoot) ell(.03, .03, .085, .05, c.skin); else { shape([[-.07, 0], [-.07, .09], [.02, .1], [.13, .055], [.14, 0]], c.shoe); if (c.skate) { rod([[-.08, -.045], [.15, -.045]], '#dff4ff', .02, .012); } } g.restore(); };
  const arm = s => { const n = s < 0 ? 'L' : 'R', [h] = limb(sh(s), p['h' + n], .235, p['e' + n], sleeve, .085, s); const it = c['item' + n]; if (it) { g.save(); g.translate(...h); g.rotate(p['i' + n] || 0); it(); g.restore(); } ell(h[0], h[1], c.glove ? .085 : .062, c.glove ? .085 : .062, c.glove || c.skin); if (!c.sleeve) { const a = sh(s), q = mix(a, h, .2); rod([a, q], c.shirt, .11); } };
  if (o.wheel) wheel(-.0, o.wheel, -1);
  if (!p.armsFront) arm(-1);
  for (const s of [-1, 1]) { const n = s < 0 ? 'L' : 'R', a = [hip[0] + s * .075, hip[1]], [f] = limb(a, p['f' + n].map((v, i) => i ? v + .07 : v), .235, p['k' + n], leg, .095); foot([f[0], f[1] - .07], s > 0); if (!c.long) rod([a, mix(a, f, .32)], c.shorts, .14); }
  // torso
  const w = .175, nx = up[1], ny = -up[0], at = (u, v) => [hip[0] + up[0] * v + nx * u, hip[1] + up[1] * v + ny * u];
  const body = [at(-w * .95, -.05), at(-w * 1.02, .15), at(-w * .82, .36), at(0, .43), at(w * .82, .36), at(w * 1.02, .15), at(w * .95, -.05), at(0, -.09)];
  shape(body, c.shirt);
  inside(() => smooth(body, true), () => { shape([at(-w * 1.3, -.2), at(w * 1.4, -.2), at(w * 1.4, .02), at(0, -.02), at(-w * 1.3, .01)], c.shorts, LW * .8); if (c.number !== 0) star(...at(0, .2), .075, 'rgba(255,255,255,.9)', 0, -p.lean); g.beginPath(); smooth([at(w * .45, -.2), at(w * .7, .2), at(w * .4, .5), at(w * 2, .5), at(w * 2, -.2)], true); g.fillStyle = 'rgba(50,20,90,.2)'; g.fill(); });
  shape(body, null);
  // head
  const hd = [neck[0] + up[0] * .24, neck[1] + up[1] * .24];
  if (!p.armsFront) { const low = p.hR[1] < .92; if (low) arm(1); head(c, p, hd, o.back); if (!low) arm(1); } else { head(c, p, hd, o.back); arm(-1); arm(1); }
  if (o.wheel) wheel(-.0, o.wheel, 1);
  g.restore();
}
function wheel(x, a, s) { g.save(); g.translate(x + s * .05, .33); if (s < 0) { ell(0, 0, .31, .31, '#8890b0'); } else { for (let i = 0; i < 6; i++) stroke([[0, 0], [.3 * Math.cos(a + i * TAU / 6), .3 * Math.sin(a + i * TAU / 6)]], .014, '#5b6184'); ell(0, 0, .31, .31, null, .075); g.beginPath(); g.arc(0, 0, .31, 0, TAU); g.lineWidth = .03; g.strokeStyle = '#ffd23e'; g.stroke(); ell(0, 0, .05, .05, '#ffd23e'); } g.restore(); }
const headPath = () => { const a = .3, b = .285; const pts = []; for (let i = 0; i < 24; i++) { const t = i / 24 * TAU, s = Math.sin(t), e = 2 / (s > 0 ? 2.1 : 2.4), q = v => Math.sign(v) * Math.abs(v) ** e; pts.push([a * q(Math.cos(t)) * (1 + .05 * -s), b * q(s)]); } return pts; };
const HP = headPath();
function head(c, p, at, isBack) {
  const [lx, ly] = p.look, X = lx * .1, Y = ly * .07;
  g.save(); g.translate(...at); g.rotate(-(p.lean * .4) + p.tilt); const hr = c.hair, gear = c.gear;
  if (gear !== 'swim' && gear !== 'helmet' && gear !== 'cap') {
    if (c.style === 'puffs') for (const s of [-1, 1]) { shape(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * TAU, r = .135 * (i % 2 ? 1 : 1.12); return [s * .27 - X * .5 + r * Math.cos(a), .24 + r * Math.sin(a)]; }), hr); }
    if (c.style === 'afro') shape(Array.from({ length: 18 }, (_, i) => { const a = i / 18 * TAU, r = i % 2 ? .37 : .4; return [r * Math.cos(a) - X * .4, .07 + r * Math.sin(a) * .93]; }), hr);
  }
  if (c.style === 'pony') { const w = p.sway || 0; shape([[-.2 - X, .12], [-.42 - X, .16 + w * .3], [-.5 - X, -.05 + w], [-.42 - X, -.2 + w], [-.36 - X, -.02], [-.22 - X, -.02]], hr); }
  for (const s of [-1, 1]) if (!(gear === 'swim' || gear === 'helmet')) ell(s * .3 - X * .6, -.03, .055, .065, c.skin);
  shape(HP, c.skin);
  inside(() => smooth(HP, true), () => {
    g.beginPath(); g.rect(-1, -1, 2, 2); g.ellipse(-.06, .06, .315, .3, 0, 0, TAU, true); g.fillStyle = 'rgba(90,20,90,.17)'; g.fill();
    if (isBack) { g.fillStyle = hr; g.fillRect(-.5, -.12, 1, 1); stroke([[-.4, -.12], [0, -.17], [.4, -.12]]); }
    else face(c, p, X, Y);
    // hair front
    if (!isBack && !gear) {
      if (c.style === 'puffs' || c.style === 'afro') shape([[-.4, .02], [-.27 + X * .6, .1], [-.12 + X, .19], [X, .16], [.13 + X, .19], [.27 + X * .6, .1], [.4, .02], [.4, .5], [-.4, .5]], hr);
      if (c.style === 'bowl') shape([[-.4, -.04], [-.25 + X * .5, -.0], [-.2 + X * .7, .09], [X, .11], [.2 + X * .7, .09], [.25 + X * .5, 0], [.4, -.04], [.4, .5], [-.4, .5]], hr);
      if (c.style === 'pony') shape([[-.4, -.02], [-.25 + X * .5, .06], [-.1 + X, .19], [.12 + X, .1], [.26 + X * .5, .03], [.4, -.02], [.4, .5], [-.4, .5]], hr);
    }
  });
  shape(HP, null);
  if (!gear && c.style === 'spiky') shape([[-.3, .05], [-.36, .2], [-.25, .21], [-.27, .37], [-.13, .31], [-.05, .46], [.05, .33], [.19, .41], [.2, .28], [.34, .27], [.29, .06], [.2 + X * .5, .15], [.08 + X, .11], [-.05 + X, .18], [-.2 + X * .5, .11]], hr);
  if (c.band) { inside(() => smooth(HP, true), () => rod([[-.35, .13], [0, .165 + Y * .3], [.35, .13]], c.band, .06)); }
  if (gear === 'cap') { shape([[-.305, .06], [-.27, .24], [0, .345], [.27, .24], [.305, .06], [0, .11]], c.gearCol); shape(isBack ? [[-.1, .3]] : [[-.22 + X * 2.4, .1], [X * 2.4, .16], [.22 + X * 2.4, .1], [.2 + X * 2.4, .05], [X * 2.4, .085], [-.2 + X * 2.4, .05]], c.gearCol); ell(0, .345, .03, .02, c.gearCol); }
  if (gear === 'helmet') { shape([[-.34, -.12], [-.35, .14], [-.2, .34], [0, .385], [.2, .34], [.35, .14], [.34, -.12], [.24, -.1], [.22 + X * .5, .1], [X, .135], [-.22 + X * .5, .1], [-.24, -.1]], c.gearCol); stroke([[-.12, .35], [-.1 + X * .4, .13]], .025, 'rgba(255,255,255,.7)'); stroke([[.12, .35], [.1 + X * .4, .13]], .025, 'rgba(255,255,255,.7)'); if (c.cage) { for (const y of [-.03, -.12, -.21]) stroke([[-.29, y + .01], [X, y - .015], [.29, y + .01]], .013, '#f4f8ff'); for (const x of [-.15, 0, .15]) stroke([[x + X, .1], [x * 1.05 + X, -.22]], .013, '#f4f8ff'); } }
  if (gear === 'swim') { shape([[-.31, .02], [-.27, .22], [0, .325], [.27, .22], [.31, .02], [.16 + X, .13], [-.16 + X, .13]], c.gearCol); if (!isBack) { stroke([[-.3, .02], [.3, .02]], .035); for (const s of [-1, 1]) { ell(s * .115 + X, .01 + Y, .1, .075, '#8ce9ff', .035); ell(s * .115 + X - .03, .035 + Y, .03, .018, '#fff', 0); } } }
  g.restore();
}
function face(c, p, X, Y) {
  const f = p.face || 'smile', bl = p.blink ? .12 : 1, ey = .01 + Y;
  if (c.gear !== 'swim') for (const s of [-1, 1]) {
    const x = s * .108 + X * 1.15;
    if (f === 'laugh' || f === 'happy') stroke([[x - .05, ey - .015], [x, ey + .035], [x + .05, ey - .015]], .026);
    else { const r = f === 'shock' ? 1.18 : 1; ell(x, ey, .062 * r, .078 * r * bl, '#fff', .02); if (bl === 1) { ell(x + p.look[0] * .022, ey + p.look[1] * .03, .034 / (f === 'shock' ? 1.35 : 1), .044 / (f === 'shock' ? 1.35 : 1), INK, 0); ell(x + p.look[0] * .022 - .012, ey + p.look[1] * .03 + .018, .012, .012, '#fff', 0); } }
    const by = ey + (f === 'shock' ? .15 : .115), tl = f === 'effort' ? -.035 : f === 'shock' ? .015 : .005; stroke([[x - s * .045, by + tl], [x + s * .05, by - tl * .6]], .024);
  }
  for (const s of [-1, 1]) ell(s * .19 + X, -.09 + Y, .04, .026, 'rgba(255,80,90,.33)', 0);
  const my = -.13 + Y, mx = X * 1.2;
  if (f === 'laugh' || f === 'open') { const m = [[mx - .085, my + .02], [mx, my + .005], [mx + .085, my + .02], [mx + .05, my - .07], [mx, my - .09], [mx - .05, my - .07]]; shape(m, '#7a1f38', .022); inside(() => smooth(m, true), () => { ell(mx, my - .09, .055, .035, '#ff7b8a', 0); g.fillStyle = '#fff'; g.fillRect(mx - .1, my, .2, .03); }); shape(m, null, .022); }
  else if (f === 'shock') ell(mx, my - .025, .038, .05, '#7a1f38', .022);
  else if (f === 'effort') { shape([[mx - .06, my + .01], [mx + .06, my + .01], [mx + .055, my - .035], [mx - .055, my - .035]], '#fff', .02); }
  else stroke([[mx - .065, my + .01], [mx, my - .03], [mx + .065, my + .01]], .024);
}

// ---------- Biscuit the dog ----------
const FUR = '#fff1dc', PATCH = '#c9793f';
function dogHead(o = {}) { // faces right
  const e = o.ear || 0;
  shape([[-.17, .1], [-.13, .2], [0, .23], [.12, .17], [.17, .07], [.27, .03], [.3, -.03], [.25, -.1], [.1, -.13], [-.08, -.13], [-.17, -.04]], FUR);
  inside(() => smooth([[-.17, .1], [-.13, .2], [0, .23], [.12, .17], [.17, .07], [.27, .03], [.3, -.03], [.25, -.1], [.1, -.13], [-.08, -.13], [-.17, -.04]], true), () => { ell(.03, .12, .11, .11, PATCH, 0); });
  ell(.29, .015, .04, .032, INK, 0);
  if (o.happy) stroke([[.0, .08], [.04, .115], [.08, .08]], .022); else { ell(.045, .09, .036, .045, '#fff', .016); ell(.056, .09, .02, .027, INK, 0); }
  if (o.mouth) { shape([[.1, -.065], [.24, -.06], [.2, -.14], [.13, -.15]], '#7a1f38', .02); shape([[.14, -.1], [.2, -.1], [.2, -.19 - .02 * o.mouth], [.15, -.19]], '#ff7b8a', .018); } else stroke([[.08, -.05], [.17, -.075], [.25, -.05]], .02);
  if (o.cap) shape([[-.17, .1], [-.13, .2], [0, .245], [.13, .17], [.15, .1], [0, .14]], o.cap);
  shape([[-.13, .17], [-.2, .13 + e * .5], [-.26, -.02 + e], [-.2, -.1 + e], [-.12, -.02 + e * .4], [-.07, .1]], PATCH);
}
/** mode run | sit | stand; t animates */
function dog(t, mode = 'stand', o = {}) {
  g.save(); g.scale(o.dir || 1, 1); g.translate(0, o.y || 0); if (o.rot) { g.translate(0, .25); g.rotate(o.rot); g.translate(0, -.25); }
  const ph = t * 17, R = mode === 'run', sit = mode === 'sit', b = R ? .035 * Math.sin(ph) : .006 * Math.sin(t * 5), wag = Math.sin(t * 20) * .1;
  const legs = R ? [[-.2, Math.cos(ph)], [.17, Math.cos(ph + 2.2)], [-.13, Math.cos(ph + .7)], [.23, Math.cos(ph + 2.9)]] : [[-.18, 0], [.17, 0], [-.11, 0], [.23, 0]];
  const L = (x, k, c) => rod([[x, .22 + b], [x + k * .09, .12], [x + k * .17, .03 + (R ? .05 * Math.max(0, Math.sin(ph + x * 9)) : 0)]], c, .07);
  shape([[-.24, .3 + b], [-.36, .42 + wag], [-.42, .55 + wag * 1.4], [-.36, .55 + wag * 1.4], [-.3, .4 + wag * .5], [-.2, .36 + b]], PATCH);
  if (sit) { g.save(); rod([[.13, .28], [.16, .03]], '#ead7bd', .07); shape([[-.24, .06], [-.22, .28], [-.02, .44], [.14, .42], [.17, .25], [.05, .04]], FUR); rod([[-.15, .04], [.03, .035]], FUR, .08); rod([[.1, .28], [.09, .03]], FUR, .07); g.restore(); }
  else { L(...legs[2], '#ead7bd'); L(...legs[3], '#ead7bd'); const bd = [[-.27, .3 + b], [-.2, .4 + b], [.05, .39 + b], [.23, .42 - b], [.28, .3 - b], [.2, .19 - b], [-.18, .17 + b]]; shape(bd, FUR); inside(() => smooth(bd, true), () => ell(-.12, .4, .13, .1, PATCH, 0)); shape(bd, null); L(...legs[0], FUR); L(...legs[1], FUR); }
  const hx = sit ? .12 : .27, hy = sit ? .55 : .5 - b; rod([[hx - .1, hy - .12], [hx + .02, hy - .15]], '#ff4b4b', .05); g.translate(hx, hy); g.rotate(o.nod || 0); dogHead({ mouth: o.shut ? 0 : 1 + Math.sin(t * 14), ear: R ? .08 + .06 * Math.sin(ph) : 0, ...o });
  if (o.carry) { g.translate(.3, -.08); ball(o.carry, .1); } g.restore();
}

// ---------- scenery ----------
function sky(top, bot, hz = .62) { const l = g.createLinearGradient(0, 0, 0, H * hz); l.addColorStop(0, top); l.addColorStop(1, bot); g.fillStyle = l; g.fillRect(0, 0, W, H); }
function sun(x, y, r, c = '#fff3b0', glow = 'rgba(255,240,170,') { const l = g.createRadialGradient(x, y, r * .8, x, y, r * 5); l.addColorStop(0, glow + '.65)'); l.addColorStop(1, glow + '0)'); g.fillStyle = l; g.fillRect(0, 0, W, H); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = c; g.fill(); }
function cloud(x, y, s, c = '#ffffff', sh = 'rgba(120,150,220,.35)') { g.save(); g.translate(x, y); g.scale(s, s); const b = [[0, 0, 60], [65, -30, 75], [140, -8, 62], [195, 10, 42], [-50, 14, 38]]; const P = (d) => { g.beginPath(); for (const [a, e, r] of b) { g.moveTo(a + r + d, e); g.arc(a, e, r + d, 0, TAU); } g.rect(-50, 0, 245, 52 + d); }; P(7); g.fillStyle = INK; g.fill(); P(0); g.fillStyle = c; g.fill(); g.clip(); g.fillStyle = sh; g.fillRect(-200, 18, 600, 80); g.restore(); }
/** far blurred backdrop: draw(fn) with depth-of-field */
function blurred(px, fn) { g.save(); g.filter = `blur(${px * g.getTransform().a}px)`; fn(); g.restore(); }
function tree(x, z, s = 1, c = '#3fae4c') { sprite([x, 0, z], () => { g.scale(s, s); rod([[0, 0], [0, 1.2]], '#9b5a35', .22); const pts = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * TAU, r = i % 2 ? .95 : 1.08; return [r * Math.cos(a) * .95, 1.95 + r * Math.sin(a)]; }); shape(pts, c, .04); inside(() => smooth(pts, true), () => { ell(-.2, 2.2, .75, .7, 'rgba(255,255,190,.28)', 0); }); shape(pts, null, .04); }); }
/** stands full of bouncing spectators, facing -z */
function crowd(x0, x1, z, rows, t, seat = '#5a6ad0', hype = 0, y0 = .9) {
  for (let r = rows - 1; r >= 0; r--) {
    const y = y0 + r * .75, zz = z + r * .9; poly3([[x0, y - 1.2, zz], [x1, y - 1.2, zz], [x1, y, zz], [x0, y, zz]], col(seat, r % 2 ? -.08 : 0), 4);
    for (let i = 0, x = x0 + .4 + (r % 2) * .4; x < x1 - .2; x += .8, i++) { const k = r * 97 + i * 13, up = hype * .35 * Math.abs(Math.sin(t * 7 + k)), [sx, sy, s, d] = proj([x + .2 * rnd(k), y + .12 + up, zz]); if (d < .5 || sx < -80 || sx > W + 80) continue; g.save(); g.translate(sx, sy); g.scale(s, -s); const C = ['#ff5a5a', '#ffd23e', '#3aa8ff', '#ffffff', '#28c79a', '#ff8fc4'][Math.floor(rnd(k + 1) * 6)], S = ['#ffd9b8', '#b9744a', '#7d4a35', '#f0bd86'][Math.floor(rnd(k + 2) * 4)]; ell(0, -.05, .26, .3, C, .035); if (hype > .4) for (const q of [-1, 1]) rod([[q * .2, .1], [q * .34, .55]], S, .07); ell(0, .38, .2, .2, S, .035); inside(() => g.arc(0, .38, .2, 0, TAU), () => { g.fillStyle = ['#3a2230', '#d9572b', '#ffc94a', '#2a2338'][Math.floor(rnd(k + 3) * 4)]; g.fillRect(-.3, .46, .6, .3); }); ell(-.07, .37, .02, .03, INK, 0); ell(.07, .37, .02, .03, INK, 0); g.restore(); }
  }
}
function burst(x, y, r, k, c = '#fff', n = 10) { if (k <= 0 || k >= 1) return; for (let i = 0; i < n; i++) { const a = i / n * TAU + .2, q = lerp(.35, 1, back(k)) * r, l = r * .4 * (1 - k); g.beginPath(); g.moveTo(x + q * Math.cos(a), y + q * Math.sin(a)); g.lineTo(x + (q + l) * Math.cos(a), y + (q + l) * Math.sin(a)); g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = r * .1 * (1 - k) + 8; g.stroke(); g.strokeStyle = c; g.lineWidth = r * .1 * (1 - k); g.stroke(); } }
const CF = ['#ff5a5a', '#ffd23e', '#3aa8ff', '#28c79a', '#ff8fc4', '#ffffff'];
function confetti(t, n = 90, x0 = W / 2, y0 = H * .45) { if (t <= 0) return; t += .07; for (let i = 0; i < n; i++) { const a = rnd(i) * TAU, v = 500 + 1300 * rnd(i + 200), q = 1 - Math.exp(-t * 2.6), x = x0 + Math.cos(a) * v * q * .55 + 30 * Math.sin(t * 5 + i), y = y0 + Math.sin(a) * v * q * .6 - 500 * q + 420 * t * t * .9 + 260 * t; g.save(); g.translate(x, y); g.rotate(t * 6 * (rnd(i + 9) - .5) + i); g.scale(1, .4 + .6 * Math.abs(Math.cos(t * 9 + i))); g.fillStyle = CF[i % 6]; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.rect(-14, -9, 28, 18); g.stroke(); g.fill(); g.restore(); } }
function trail(pts, w, c = 'rgba(255,255,255,.75)') { const q = pts.map(proj).filter(p => p[3] > .3); if (q.length < 2) return; for (let i = 1; i < q.length; i++) { g.beginPath(); g.moveTo(q[i - 1][0], q[i - 1][1]); g.lineTo(q[i][0], q[i][1]); g.lineWidth = w * q[i][2] * i / q.length * 2; g.lineCap = 'round'; g.strokeStyle = c; g.globalAlpha = i / q.length * .7; g.stroke(); } g.globalAlpha = 1; }
