// Pen helpers and the animal cast. Every animal is drawn live on Canvas2D: origin at its feet (or centre for
// flyers/swimmers), y up is negative, about 1 unit = 1 px at 1080x1920 when it stands 1000 units from the camera.
'use strict';
let c = null;                       // current 2D context
const INK = '#2a1a2b', TAU = Math.PI * 2;
const sin = Math.sin, cos = Math.cos, abs = Math.abs, PI = Math.PI;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ss = k => { k = clamp(k); return k * k * k * (k * (k * 6 - 15) + 10); };
const step = (t, a, d) => ss((t - a) / d);
const back = k => { k = clamp(k); const s = 1.9, q = k - 1; return q * q * ((s + 1) * q + s) + 1; };   // pop with overshoot
const pop = (t, a, d = .4) => t < a ? 0 : back((t - a) / d);
const bump = (t, a, d) => t < a || t > a + d ? 0 : sin(PI * (t - a) / d);
const rnd = seed => { let s = seed * 7919 + 13; return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; };
const P = d => new Path2D(d);
const PC = {};
const pc = d => PC[d] || (PC[d] = new Path2D(d));
const ell = (x, y, rx, ry, r = 0) => { const p = new Path2D(); p.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), r, 0, TAU); return p; };
function G(x, y, r, sx, sy, fn) { c.save(); c.translate(x, y); if (r) c.rotate(r); c.scale(sx, sy); fn(); c.restore(); }

function ink(p, lw = 9) {
  c.strokeStyle = INK; c.lineJoin = c.lineCap = 'round'; c.lineWidth = lw; c.stroke(p);
  c.save(); c.translate(lw * .12, lw * .26); c.stroke(p); c.restore();
}
// filled shape: cel shade on the lower right, optional pattern inside, ink outline (heavier below)
function shape(p, fill, o = {}) {
  const { lw = 9, shade, dx = -13, dy = -17, inside } = o;
  c.save(); c.clip(p);
  c.fillStyle = shade || fill; c.fill(p);
  if (shade) { c.save(); c.translate(dx, dy); c.fillStyle = fill; c.fill(p); c.restore(); }
  if (inside) inside();
  c.restore();
  if (lw) ink(p, lw);
}
const fl = (p, col, a = 1) => { c.save(); c.globalAlpha *= a; c.fillStyle = col; c.fill(p); c.restore(); };
function line(pts, w, col) {
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  if (pts.length === 3) c.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]);
  else for (const q of pts.slice(1)) c.lineTo(q[0], q[1]);
  c.stroke();
}
function limb(pts, w, col, lw = 9) { line(pts, w + lw * 2, INK); line(pts, w, col); }
// tapered tube through sampled points; width given by fn(k)
function tubePath(pts, wf) {
  const L = [], R = [], n = pts.length;
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d, w = wf(i / (n - 1)) / 2;
    L.push([pts[i][0] + nx * w, pts[i][1] + ny * w]); R.push([pts[i][0] - nx * w, pts[i][1] - ny * w]);
  }
  const p = new Path2D(); p.moveTo(...L[0]); L.forEach(q => p.lineTo(...q));
  const e = pts[n - 1], a = Math.atan2(L[n - 1][1] - e[1], L[n - 1][0] - e[0]);
  p.arc(e[0], e[1], Math.max(.1, wf(1) / 2), a, a - PI, true);
  R.reverse().forEach(q => p.lineTo(...q)); p.closePath(); return p;
}
const bez = (a, b, d, e, n = 22) => Array.from({ length: n + 1 }, (_, i) => {
  const k = i / n, m = 1 - k; return [0, 1].map(j => m * m * m * a[j] + 3 * m * m * k * b[j] + 3 * m * k * k * d[j] + k * k * k * e[j]);
});
const blinkAt = (t, seed) => { const u = (t + seed * 1.37) % (2.3 + seed % 3 * .4); return u < .13 ? .08 : 1; };
function eye(x, y, r, t, seed, lx = 0, ly = 0, o = {}) {
  const b = o.happy ? 0 : o.open ? 1 : blinkAt(t, seed);
  if (o.happy) { c.strokeStyle = INK; c.lineWidth = r * .34; c.lineCap = 'round'; c.beginPath(); c.arc(x, y + r * .3, r * .72, PI * 1.12, PI * 1.88); c.stroke(); return; }
  if (b < .5) { c.strokeStyle = INK; c.lineWidth = r * .3; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - r * .8, y); c.quadraticCurveTo(x, y + r * .4, x + r * .8, y); c.stroke(); return; }
  shape(ell(x, y, r, r * 1.08), '#fffdf6', { lw: o.lw || Math.max(4, r * .2) });
  const px = x + lx * r * .3, py = y + ly * r * .3;
  fl(ell(px, py, r * .62, r * .7), INK);
  fl(ell(px - r * .2, py - r * .26, r * .22, r * .24), '#fff'); fl(ell(px + r * .2, py + r * .24, r * .1, r * .1), '#fff', .8);
}
function smile(x, y, w, open, lw = 7) {
  if (open > .08) {
    const p = P(`M${-w} 0Q0 ${w * .35} ${w} 0Q${w * .8} ${w * (.5 + open)} 0 ${w * (.55 + open)}Q${-w * .8} ${w * (.5 + open)} ${-w} 0Z`);
    G(x, y, 0, 1, 1, () => shape(p, '#8c2f3f', { lw, inside: () => fl(ell(0, w * (.72 + open), w * .6, w * .42), '#ff8f8f') }));
  } else { c.strokeStyle = INK; c.lineWidth = lw; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y + w * .85, x + w, y); c.stroke(); }
}
const cheeks = (x, y, d, r, col = '#ff8a7a', a = .5) => { fl(ell(x - d, y, r * 1.25, r), col, a); fl(ell(x + d, y, r * 1.25, r), col, a); };
function heart(x, y, s, a = 1) { G(x, y, 0, s, s, () => { c.globalAlpha *= clamp(a); shape(pc('M0 30C-46 -2 -34 -40 -8 -34C-2 -32 0 -26 0 -22C0 -26 2 -32 8 -34C34 -40 46 -2 0 30Z'), '#ff5d73', { shade: '#d93a58', lw: 7, dx: -5, dy: -6 }); }); }
function star(x, y, r, a = 1, col = '#ffe680') { c.save(); c.globalAlpha *= clamp(a); c.fillStyle = col; c.beginPath(); for (let i = 0; i < 8; i++) { const q = i % 2 ? r * .32 : r, h = i * PI / 4; c.lineTo(x + sin(h) * q, y - cos(h) * q); } c.fill(); c.restore(); }

// ------------------------------------------------------------------ Pip the bluebird (origin: body centre)
function pip(t, o = {}) {
  const { talk = 0, wave = 0, fly = 1, gear = '', happy = 0, lx = .4, ly = 0 } = o;
  const w = fly ? sin(t * 30) : sin(t * 3) * .1;
  // tail
  G(-70, 34, .35 + sin(t * 5) * .06, 1, 1, () => { shape(pc('M10 -22L-92 -34Q-104 -14 -84 -6Q-104 8 -86 22Q-60 30 14 20Z'), '#2d7fd0', { shade: '#1f5da6', lw: 8 }); });
  // far wing
  G(-6, -26, -.5 - w * .75, 1, 1, () => shape(pc('M0 14C-20 -40 6 -112 60 -128C64 -84 58 -20 34 20Z'), '#1f5da6', { lw: 8 }));
  // feet
  for (const s of [-1, 1]) { line([[s * 18, 74], [s * 20 - (fly ? 14 : 0), 100]], 8, INK); line([[s * 20 - (fly ? 26 : 12), 102], [s * 20 + (fly ? 2 : 14), 102]], 8, INK); }
  // body + belly
  shape(pc('M0 -96C62 -98 96 -48 92 6C88 62 46 86 0 86C-52 86 -92 58 -92 4C-92 -52 -58 -94 0 -96Z'), '#4aa8f0', { shade: '#2f7fcb',
    inside: () => { fl(ell(26, 58, 66, 58), '#ffb469'); fl(ell(40, 66, 58, 50), '#ff9d4d'); fl(ell(30, 78, 34, 22), '#fff3dc'); } });
  // crest
  shape(pc('M-14 -90C-26 -122 -10 -142 6 -146C2 -130 10 -124 26 -132C24 -112 20 -98 12 -92Z'), '#4aa8f0', { shade: '#2f7fcb', lw: 8 });
  cheeks(34, 4, 48, 13, '#ff7f7f', .55);
  eye(6, -26, 25, t, 1, lx, ly, { happy }); eye(66, -28, 23, t, 1, lx, ly, { happy });
  // beak
  const op = talk * 20;
  if (op > 2) shape(P(`M26 2Q44 ${22 + op} 62 2Z`), '#d9683a', { lw: 7 });
  shape(pc('M20 0Q32 -18 46 -18Q66 -16 78 4Q48 18 20 0Z'), '#ffc23d', { shade: '#e8962a', lw: 7, dx: -3, dy: -6 });
  // near wing (waves hello when asked)
  if (wave) G(-60, -14, 2.75 + sin(t * 14) * .38 * wave, 1.05, 1.05, () => shape(pc('M-20 -10C-26 34 -6 88 34 104C52 74 48 14 22 -14Z'), '#3d93dd', { shade: '#2567ad', lw: 8 }));
  else G(-46, 0, fly ? 2.5 + w * .85 : .35, 1.08, 1.08, () => shape(pc('M-20 -10C-26 34 -6 88 34 104C52 74 48 14 22 -14Z'), '#3d93dd', { shade: '#2567ad', lw: 8 }));
  if (gear === 'bubble') { // air bubble for the dive
    c.save(); const g = c.createRadialGradient(-40, -60, 20, 0, 0, 176); g.addColorStop(0, 'rgba(255,255,255,.32)'); g.addColorStop(.6, 'rgba(190,240,255,.08)'); g.addColorStop(1, 'rgba(200,245,255,.5)');
    c.fillStyle = g; const p = ell(0, -8, 168 + sin(t * 4) * 4, 168 - sin(t * 4) * 4); c.fill(p); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 7; c.stroke(p);
    c.lineWidth = 13; c.lineCap = 'round'; c.beginPath(); c.arc(0, -8, 138, PI * 1.12, PI * 1.38); c.stroke(); c.restore();
  }
  if (gear === 'hat') { shape(pc('M-72 -80Q10 -128 108 -78Q20 -54 -72 -80Z'), '#ffd873', { shade: '#e0ab45', lw: 8 }); shape(pc('M-34 -90C-34 -146 -8 -152 20 -152C50 -152 68 -140 68 -92Q16 -74 -34 -90Z'), '#ffe08a', { shade: '#e6b34d', lw: 8, inside: () => { c.fillStyle = '#e8523f'; c.fillRect(-60, -108, 160, 18); } }); }
  if (gear === 'scarf') { G(-60, 40, .5 + sin(t * 9) * .16, 1, 1, () => shape(pc('M8 -14L-84 -20L-92 22L4 18Z'), '#e8453f', { shade: '#b92e35', lw: 8, inside: () => { c.fillStyle = '#ffe9c7'; c.fillRect(-66, -30, 16, 60); c.fillRect(-36, -30, 16, 60); } }));
    shape(pc('M-88 22Q0 62 90 22L84 54Q0 92 -78 54Z'), '#e8453f', { shade: '#b92e35', lw: 8 }); }
}

// ------------------------------------------------------------------ mammals
function lion(t, o = {}) {           // sitting, front view, ~620 tall
  const { roar = 0, happy = 0, lx = 0, ly = 0 } = o;
  const br = sin(t * 2.4) * 5;
  const tw = sin(t * 2.2) * 40, tail = bez([120, -40], [260, -20], [280 + tw * .4, -170], [250 + tw, -270]);
  shape(tubePath(tail, () => 30), '#f2ac3f', { shade: '#cf8330' });
  G(250 + tw, -276, tw / 160, 1, 1, () => shape(pc('M-30 18C-46 -20 -16 -60 6 -78C30 -50 44 -14 26 20Q0 34 -30 18Z'), '#8f4424', { shade: '#6c301c' }));
  // haunches, body
  for (const s of [-1, 1]) { shape(ell(s * 118, -72, 78, 74), '#f2ac3f', { shade: '#cf8330' }); shape(ell(s * 140, -14, 62, 26), '#f7bb55', { shade: '#d58c35' }); }
  shape(P(`M0 ${-350 - br}C100 -340 128 -200 118 -70C112 -10 60 0 0 0C-60 0 -112 -10 -118 -70C-128 -200 -100 -340 0 ${-350 - br}Z`), '#f6b64c', { shade: '#d58c35', inside: () => fl(ell(0, -170, 66, 150), '#ffdf9c') });
  for (const s of [-1, 1]) { shape(P(`M${s * 18} -190L${s * 22} -30Q${s * 14} 4 ${s * 50} 6Q${s * 94} 4 ${s * 84} -34L${s * 84} -190`), '#f6b64c', { shade: '#dd9739', dx: -8 }); c.strokeStyle = INK; c.lineWidth = 6; for (const k of [40, 62]) { c.beginPath(); c.moveTo(s * k, -8); c.lineTo(s * k, -24); c.stroke(); } }
  G(0, -400 + br * .4 - roar * 14, sin(t * 1.3) * .035, 1, 1, () => {
    const mane = new Path2D(), n = 15; // scalloped mane, puffs up on a roar
    for (let i = 0; i <= n; i++) { const a = i / n * TAU - PI / 2, r = 212 + roar * 24 + sin(t * 3 + i * 1.7) * 4, a2 = a - TAU / n / 2; if (!i) mane.moveTo(cos(a) * r, sin(a) * r); else mane.quadraticCurveTo(cos(a2) * (r + 74), sin(a2) * (r + 74), cos(a) * r, sin(a) * r); }
    shape(mane, '#a9512a', { shade: '#7f381f', dx: -20, dy: -24, inside: () => { c.strokeStyle = '#c86a36'; c.lineWidth = 11; c.lineCap = 'round'; for (let i = 0; i < 30; i++) { const a = i / 30 * TAU; c.beginPath(); c.moveTo(cos(a) * 178, sin(a) * 178); c.lineTo(cos(a + .07) * (206 + i % 2 * 20), sin(a + .07) * (206 + i % 2 * 20)); c.stroke(); } } });
    for (const s of [-1, 1]) { shape(ell(s * 118, -128, 44, 44), '#f6b64c', { shade: '#d58c35' }); fl(ell(s * 116, -122, 22, 22), '#d9745a'); }
    shape(pc('M0 -160C104 -162 164 -92 158 -4C152 88 88 142 0 142C-88 142 -152 88 -158 -4C-164 -92 -104 -162 0 -160Z'), '#fbc25c', { shade: '#de9a3d' });
    cheeks(0, 46, 118, 21, '#ff7d62', .5);
    eye(-60, -28, 32, t, 2, lx, ly, { happy: happy || roar > .5 }); eye(60, -28, 32, t, 2, lx, ly, { happy: happy || roar > .5 });
    for (const s of [-1, 1]) line([[s * 38, -86 - roar * 8], [s * 62, -98 + roar * 6], [s * 86, -84]], 11, '#7f381f');
    if (roar > .05) shape(P(`M-54 58Q0 82 54 58Q${60 + roar * 8} ${86 + roar * 66} 0 ${92 + roar * 74}Q${-60 - roar * 8} ${86 + roar * 66} -54 58Z`), '#8c2f3f', { inside: () => { fl(ell(0, 84 + roar * 72, 40, 30), '#ff8f8f'); } });
    shape(pc('M0 22C30 8 78 22 74 58C70 90 22 88 0 66C-22 88 -70 90 -74 58C-78 22 -30 8 0 22Z'), '#fff0cf', { shade: '#f0d3a0', lw: 8, dx: -5, dy: -8 });
    for (const s of [-1, 1]) for (const k of [0, 1, 2]) fl(ell(s * (36 + k % 2 * 14), 44 + k * 9, 4, 4), INK);
    shape(pc('M-34 8Q0 -8 34 8Q28 36 0 42Q-28 36 -34 8Z'), '#7a3140', { lw: 7 }); fl(ell(-10, 12, 9, 5), '#fff', .55);
  });
}
function elephant(t, o = {}) {       // side view facing left, ~620 tall. trunk 0 relaxed .. 1 raised
  const { trunk = 0, happy = 0, calf = 0, walk = 0, lx = -.5, ly = 0, reach = 0 } = o;
  const A = calf ? '#a9bfd6' : '#93a9c4', B = calf ? '#7f97b6' : '#6b82a4', br = sin(t * 2) * 4;
  shape(tubePath(bez([262, -350], [330, -330], [330 + sin(t * 3) * 30, -240], [318 + sin(t * 3) * 46, -170]), k => 24 - k * 10), A, { shade: B });
  fl(ell(318 + sin(t * 3) * 46, -160, 16, 24), INK);
  const leg = (x, col, sh, ph) => { const w = sin(walk * 6 + ph) * 26 * (walk ? 1 : 0); shape(P(`M${x - 56} -230L${x - 54 + w} -18Q${x - 52 + w} 4 ${x + w} 4Q${x + 52 + w} 4 ${x + 54 + w} -18L${x + 58} -230`), col, { shade: sh }); for (const k of [-30, 0, 30]) fl(ell(x + k + w, -4, 12, 9), '#e9eef4'); };
  leg(-70, B, '#566d90', 1.5); leg(208, B, '#566d90', 4.6);
  shape(P(`M-120 -330C-90 ${-470 - br} 170 ${-500 - br} 262 -380C312 -300 300 -180 240 -150C120 -110 -60 -120 -112 -170C-150 -210 -146 -280 -120 -330Z`), A, { shade: B, dx: -16, dy: -26 });
  leg(-10, A, B, 0); leg(150, A, B, 3.1);
  fl(P('M-64 -250L62 -250L62 -178L-64 -178Z'), A); fl(P('M94 -250L205 -250L205 -178L94 -178Z'), A);
  G(-150, -400 + br, sin(t * 1.6) * .03 + trunk * .12, calf ? 1.12 : 1, calf ? 1.12 : 1, () => {
    const a = bez([-104, 30], [-178, 90], [lerp(-170, -250, trunk), lerp(230, 60, trunk)], [lerp(-120 + sin(t * 2.2) * 24, -262 + sin(t * 9) * 12, trunk), lerp(300, -170, trunk)]);
    const r = bez([-104, 30], [-170, 110], [-160, 150], [reach ? -120 : 0, 190]);
    const pts = reach ? a.map((q, i) => [lerp(q[0], r[i][0], reach), lerp(q[1], r[i][1], reach)]) : a;
    if (!calf) shape(tubePath(bez([-62, 72], [-90, 130], [-140, 150], [-176, 134]), k => 30 - k * 22), '#fff6df', { shade: '#e2d3ae', lw: 8 });
    smile(-52, 84, 26, .2 + trunk * .5);
    shape(tubePath(pts, k => 96 - k * 48), A, { shade: B, dx: -8, dy: -10, inside: () => { c.strokeStyle = B; c.lineWidth = 6; for (let i = 4; i < pts.length - 1; i += 2) { const q = pts[i], n = pts[i + 1], d = Math.hypot(n[0] - q[0], n[1] - q[1]) || 1, nx = -(n[1] - q[1]) / d, ny = (n[0] - q[0]) / d; c.beginPath(); c.moveTo(q[0] + nx * 12, q[1] + ny * 12); c.lineTo(q[0] - nx * 60, q[1] - ny * 60); c.stroke(); } } });
    shape(pc('M0 -150C76 -146 112 -84 104 -6C98 66 44 110 -18 108C-84 106 -140 60 -144 -10C-146 -90 -84 -152 0 -150Z'), A, { shade: B, lw: 0 });
    c.save(); c.beginPath(); c.rect(-300, -300, 700, 334); c.rect(-52, -300, 500, 600); c.clip(); ink(pc('M0 -150C76 -146 112 -84 104 -6C98 66 44 110 -18 108C-84 106 -140 60 -144 -10C-146 -90 -84 -152 0 -150Z')); c.restore();
    fl(ell(-60, 48, 28, 20), '#ff8a8a', .5);
    eye(-104, -28, 24, t, calf ? 5 : 3, lx, ly, { happy }); eye(-34, -30, 27, t, calf ? 5 : 3, lx, ly, { happy });
    const e = sin(t * 2.6) * .09 + trunk * .16; // flapping ear
    G(56, -40, e, 1 - e * .5, 1, () => shape(pc('M-10 -78C70 -148 190 -110 196 -4C200 90 130 170 60 146C18 130 -14 60 -10 -78Z'), A, { shade: B, inside: () => fl(pc('M22 -56C76 -98 150 -72 154 0C156 70 108 118 66 102C38 90 18 36 22 -56Z'), '#f0a9b4') }));
  });
}

// ------------------------------------------------------------------ fish (origin: body centre, facing right)
function fish(kind, t, o = {}) {
  const w = sin(t * 9 + (o.ph || 0)), fan = sin(t * 7 + (o.ph || 0)), pd = P => P;
  const K = {
    clown: { a: '#ff8a2b', b: '#e0601c', body: 'M150 6C140 -70 60 -104 -20 -92C-84 -82 -130 -40 -140 0C-130 44 -84 82 -20 92C60 102 140 74 150 6Z', tail: 'M10 0C-30 -66 -84 -70 -98 -52C-86 -20 -86 20 -98 52C-84 70 -30 66 10 0Z' },
    tang: { a: '#2f7df0', b: '#1f55c2', body: 'M150 0C130 -84 40 -118 -40 -98C-96 -82 -132 -34 -142 0C-132 34 -96 82 -40 98C40 118 130 84 150 0Z', tail: 'M10 0C-20 -40 -70 -86 -110 -88C-90 -30 -90 30 -110 88C-70 86 -20 40 10 0Z', tc: '#ffd63d' },
    small: { a: '#ffd84a', b: '#eeab2c', body: 'M130 0C110 -60 30 -76 -30 -62C-80 -50 -110 -20 -120 0C-110 20 -80 50 -30 62C30 76 110 60 130 0Z', tail: 'M10 0L-72 -56Q-50 0 -72 56Z' },
  }[kind];
  G(-128, 0, 0, 1 - .28 * (w * .5 + .5), 1, () => shape(pc(K.tail), K.tc || K.a, { shade: K.tc ? '#e5a928' : K.b, inside: () => { if (kind === 'clown') { c.strokeStyle = INK; c.lineWidth = 34; c.stroke(pc(K.tail)); } } }));
  if (kind === 'tang') { shape(pc('M96 -72C40 -146 -70 -138 -112 -58L-90 -30Z'), '#2f7df0', { shade: '#1f55c2' }); shape(pc('M80 74C30 136 -70 130 -112 58L-90 30Z'), '#1f55c2'); }
  if (kind === 'clown') { shape(P(`M70 -80C50 -140 0 ${-146 + fan * 6} -20 -112C-46 -136 -92 -118 -96 -58Z`), K.a, { shade: K.b }); shape(P(`M20 84C10 130 -40 ${138 + fan * 6} -70 76Z`), K.b); }
  if (kind === 'small') { shape(pc('M50 -58C20 -106 -40 -98 -70 -44Z'), K.a, { shade: K.b }); shape(pc('M20 62C0 96 -40 90 -60 46Z'), K.b); }
  shape(pc(K.body), K.a, { shade: K.b, dy: -24, inside: () => {
    if (kind === 'clown') for (const [x, q] of [[58, 24], [-36, 30], [-116, 16]]) { const p = P(`M${x - q} -120Q${x + q * .9} 0 ${x - q} 120L${x + q} 120Q${x + q * 2.6} 0 ${x + q} -120Z`); shape(p, '#fffaf0', { shade: '#dfe3ee', lw: 8, dx: 0, dy: -60 }); }
    if (kind === 'tang') { fl(pc('M96 -52C40 -96 -60 -92 -150 -20L-150 26C-110 24 -70 40 -30 48C20 56 40 20 6 4C-10 -8 20 -30 96 -52Z'), '#152a63'); fl(ell(-44, 2, 40, 18, -.1), '#2f7df0'); }
    if (kind === 'small') { c.strokeStyle = '#ff9a3d'; c.lineWidth = 15; for (const y of [-26, 6, 36]) { c.beginPath(); c.moveTo(-120, y * .5); c.quadraticCurveTo(-10, y * 1.2, 40, y); c.stroke(); } }
  } });
  if (o.gill) { c.save(); c.strokeStyle = INK; c.lineWidth = 8; c.lineCap = 'round'; for (const k of [0, 1, 2]) { c.beginPath(); c.arc(44 - k * 17, 6, 34 + fan * 3, -.8, .8); c.stroke(); } c.restore(); }
  G(6, 34, .35 + fan * .4, 1, 1, () => shape(pc('M0 -20C-50 -40 -84 -16 -78 10C-66 40 -24 38 4 18Z'), kind === 'tang' ? '#ffd63d' : K.a, { shade: kind === 'tang' ? '#e5a928' : K.b, lw: 8 }));
  fl(ell(96, 26, 18, 13), '#ff6b6b', .45);
  eye(100, -18, kind === 'small' ? 21 : 26, t, 4 + (o.ph || 0) | 0, .4, 0, o);
  smile(128, 26, 15, o.talk || .12, 6);
}
function puffer(t, puff = 0) {
  const r = 104 + puff * 34, f = sin(t * 12);
  const sp = new Path2D(), n = 22; for (let i = 0; i < n; i++) { const a = i / n * TAU, q = r + 12 + puff * 22; sp.moveTo(cos(a - .09) * r * .96, sin(a - .09) * r * .92); sp.lineTo(cos(a) * q, sin(a) * q * .96); sp.lineTo(cos(a + .09) * r * .96, sin(a + .09) * r * .92); }
  G(-r + 6, 0, 0, 1 - .3 * f, 1, () => shape(pc('M10 0L-60 -40Q-44 0 -60 40Z'), '#ffd97a', { shade: '#e0a64a' }));
  ink(sp, 8); fl(sp, '#fff0c4');
  shape(ell(0, 0, r, r * .95), '#ffd97a', { shade: '#e2a94c', dy: -24, inside: () => { fl(ell(10, r * .75, r * .95, r * .62), '#fff7e2'); for (const [x, y] of [[-50, -50], [-10, -74], [-66, -8], [-30, -26], [34, -84]]) fl(ell(x, y, 11, 9), '#c98436'); } });
  G(-28, 20, f * .35, 1, 1, () => shape(pc('M0 -18C-40 -34 -60 -6 -56 10C-46 30 -16 28 4 14Z'), '#ffc552', { lw: 8 }));
  eye(28, -26, 27, t, 7, .3, 0); eye(84, -26, 23, t, 7, .3, 0); fl(ell(14, 16, 17, 11), '#ff7d6b', .5);
  shape(ell(62, 20, 11 + puff * 4, 9 + puff * 6), '#c9585a', { lw: 7 });
}

// ------------------------------------------------------------------ reptiles
function snake(t, o = {}) {          // slithers right; origin under the raised head
  const pts = []; for (let i = 0; i <= 60; i++) { const k = i / 60; pts.push([-620 + k * 560, -26 + sin(k * 15 - t * 5) * 34 * (1 - k * .35)]); }
  const nk = bez(pts[60], [70, -10], [-50 + sin(t * 2) * 12, -110], [26 + sin(t * 2) * 16, -232], 26);
  const all = pts.concat(nk.slice(1)), W = k => k < .35 ? 12 + k / .35 * 50 : 62 - Math.max(0, k - .75) * 30;
  c.save(); c.globalAlpha *= .22; c.translate(0, 34); fl(tubePath(pts, k => 20 + k * 50), '#5a2a2a'); c.restore();
  shape(tubePath(all, W), '#58b84d', { shade: '#36893c', dx: -4, dy: -16, inside: () => { for (let i = 4; i < all.length - 6; i += 5) { const w = W(i / all.length) * .3; fl(ell(all[i][0], all[i][1] - 3, w * 1.25, w), '#f7d24a'); fl(ell(all[i][0], all[i][1] - 3, w * .6, w * .45), '#e2823a'); } } });
  const h = nk[26]; G(h[0], h[1], sin(t * 2) * .06, 1, 1, () => {
    const tg = clamp(sin(t * 5) * 2.2 - .9); if (tg > .02) { line([[86, 12], [86 + 56 * tg, 14]], 8, '#e0364f'); line([[84 + 54 * tg, 14], [84 + 78 * tg, 2]], 7, '#e0364f'); line([[84 + 54 * tg, 14], [84 + 78 * tg, 28]], 7, '#e0364f'); }
    shape(pc('M-54 6C-56 -48 -10 -70 36 -58C84 -46 106 -14 96 12C84 42 20 48 -20 42C-42 38 -54 26 -54 6Z'), '#66c95a', { shade: '#3f9a45' });
    eye(4, -34, 24, t, 8, .4, 0); eye(56, -34, 21, t, 8, .4, 0); fl(ell(2, 8, 17, 11), '#ff8a7a', .5);
    c.strokeStyle = INK; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(22, 14); c.quadraticCurveTo(58, 30, 90, 6); c.stroke();
  });
}
function lizard(t, o = {}) {         // facing left on a rock; origin under the belly
  const up = (sin(t * 4.2) * .5 + .5) * 26, A = '#ff9a3c', B = '#d8662a';
  const y = -58 - up;
  shape(tubePath(bez([120, y + 6], [260, y + 20], [330, -10], [400, -70 + sin(t * 2.4) * 34]), k => 74 - k * 62), A, { shade: B, inside: () => { c.fillStyle = B; for (let i = 0; i < 6; i++) c.fillRect(170 + i * 40, -200, 14, 260); } });
  const leg = (x, d, col) => { limb([[x, y + 14], [x + d * 58, y + 6], [x + d * 44, -10]], 24, col, 8); for (const k of [-16, 0, 16]) line([[x + d * 44, -8], [x + d * 44 + k - 12, 2]], 9, INK); };
  leg(-100, -.7, B); leg(110, .9, B);
  const body = P(`M-150 ${y - 12}C-100 ${y - 66} 70 ${y - 78} 150 ${y - 26}C170 ${y + 10} 110 ${y + 42} 0 ${y + 44}C-90 ${y + 46} -150 ${y + 26} -150 ${y - 12}Z`);
  // back spikes
  const s = new Path2D(); for (let i = 0; i < 8; i++) { const x = -110 + i * 30, yy = y - 46 - sin((i + 1) / 9 * PI) * 16; s.moveTo(x, yy + 10); s.lineTo(x + 18, yy - 24); s.lineTo(x + 32, yy + 10); } shape(s, '#4fbfa8', { lw: 8 });
  shape(body, A, { shade: B, inside: () => { // rows of scales
    c.strokeStyle = '#c4551f'; c.lineWidth = 4.5; for (let r = 0; r < 6; r++) for (let i = 0; i < 14; i++) { c.beginPath(); c.arc(-160 + i * 25 + r % 2 * 12.5, y - 66 + r * 17, 13, .15, PI - .15); c.stroke(); }
    fl(P(`M-170 ${y + 26}Q0 ${y + 40} 170 ${y + 14}L170 ${y + 80}L-170 ${y + 80}Z`), '#ffe2a6'); } });
  leg(-62, -.8, A); leg(70, .8, A);
  G(-186, y - 40, -.05 + sin(t * 2.1) * .05, 1, 1, () => {
    shape(pc('M64 18C54 58 -10 60 -60 48C-104 38 -116 6 -92 -16C-64 -50 0 -74 40 -52C68 -36 72 -8 64 18Z'), '#ffab50', { shade: '#df7430' });
    eye(-44, -36, 23, t, 9, -.4, 0); eye(8, -40, 27, t, 9, -.4, 0); fl(ell(6, 8, 18, 11), '#ff6f5c', .5);
    c.strokeStyle = INK; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(-90, 10); c.quadraticCurveTo(-52, 38, -8, 18); c.stroke();
  });
}

// ------------------------------------------------------------------ amphibians
function frog(t, o = {}) {           // front view, squat; jump 0..1 stretches the legs
  const { croak = 0, jump = 0, happy = 0, lx = 0, ly = 0 } = o, A = '#6fce4a', B = '#43983a', br = sin(t * 3) * 3;
  for (const s of [-1, 1]) {
    if (jump > .1) limb([[s * 70, -40], [s * 150, 10 + jump * 30], [s * 96, 60 + jump * 80]], 34, A);
    else shape(P(`M${s * 60} -20C${s * 90} -120 ${s * 186} -120 ${s * 184} -50C${s * 182} -14 ${s * 130} 0 ${s * 60} -2Z`), A, { shade: B });
    const fy = jump > .1 ? 66 + jump * 80 : 0, fx = jump > .1 ? s * 96 : s * 150;
    for (const k of [-32, 0, 32]) limb([[fx, fy - 8], [fx + k + s * 6, fy + 2]], 13, A, 7);
  }
  shape(P(`M0 ${-196 - br}C90 -196 126 -110 116 -50C108 -8 60 2 0 2C-60 2 -108 -8 -116 -50C-126 -110 -90 -196 0 ${-196 - br}Z`), A, { shade: B, inside: () => fl(ell(0, -34, 76, 74), '#e9f7b0') });
  for (const s of [-1, 1]) { limb([[s * 62, -70], [s * 80, -30], [s * 58 + jump * s * 60, -4 - jump * 110]], 24, A, 8); for (const k of [-16, 0, 16]) line([[s * 58 + jump * s * 60, -6 - jump * 110], [s * 58 + jump * s * 60 + k, 4 - jump * 110]], 11, INK); }
  if (croak > .03) shape(ell(0, -112 + croak * 14, 60 + croak * 44, 26 + croak * 52), '#f6ffc9', { shade: '#cfe58d' });
  G(0, -196 - br, sin(t * 1.5) * .03, 1, 1, () => {
    for (const s of [-1, 1]) shape(ell(s * 74, -84, 50, 50), A, { shade: B });
    shape(pc('M0 -96C110 -98 168 -50 162 6C156 58 84 78 0 78C-84 78 -156 58 -162 6C-168 -50 -110 -98 0 -96Z'), '#7bd956', { shade: '#4da63f' });
    for (const s of [-1, 1]) fl(ell(s * 74, -74, 44, 42), '#7bd956');
    eye(-74, -86, 34, t, 6, lx, ly, { happy }); eye(74, -86, 34, t, 6, lx, ly, { happy });
    cheeks(0, 14, 112, 18, '#ff8a7a', .5); fl(ell(-12, -28, 5, 4), INK); fl(ell(12, -28, 5, 4), INK);
    if (croak > .3) { c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.moveTo(-86, 14); c.quadraticCurveTo(0, 34, 86, 14); c.stroke(); } else smile(0, 6, 72, o.open ? .1 : 0, 8);
  });
}
function tadpole(t, legs = 0, ph = 0) { // facing right
  const pts = []; for (let i = 0; i <= 24; i++) { const k = i / 24; pts.push([-34 - k * 128 * (1 - legs * .35), sin(k * 6 - t * 13 + ph) * 22 * k]); }
  shape(tubePath(pts, k => 40 * (1 - k * .8) + sin(k * PI) * 20), '#5d9c50', { shade: '#417a3f', lw: 7 });
  if (legs > .05) for (const s of [-1, 1]) limb([[-24, s * 26], [-54 * legs, s * (30 + 34 * legs)], [-54 * legs - 26 * legs, s * (30 + 26 * legs)]], 11 * legs, '#7bd956', 6);
  shape(ell(0, 0, 58, 46), legs > .5 ? '#6fbf4d' : '#64a854', { shade: '#417a3f', lw: 8, inside: () => fl(ell(0, 34, 44, 22), '#dff0a8') });
  eye(24, -12, 17, t, 3 + ph | 0, .4, 0); smile(38, 14, 11, 0, 5);
}

// ------------------------------------------------------------------ birds
function penguin(t, o = {}) {        // front view ~480 tall
  const { waddle = 0, happy = 0, flap = 0, lx = 0, ly = 0, ph = 0 } = o, r = waddle ? sin(t * 7 + ph) * .09 : sin(t * 1.7 + ph) * .015;
  for (const s of [-1, 1]) G(s * 52, waddle ? -Math.max(0, sin(t * 7 + ph) * s) * 22 : 0, 0, 1, 1, () => shape(pc('M-44 0Q-40 -26 0 -28Q40 -26 44 0Q22 10 0 4Q-22 10 -44 0Z'), '#ffa52e', { shade: '#db7a1f', lw: 8 }));
  G(0, -12, r, 1, 1, () => {
    for (const s of [-1, 1]) G(s * 122, -262, s * (-.28 - flap * (1 + .35 * sin(t * 16))), 1, 1, () => shape(P(`M${-s * 24} -20C${s * 30} -20 ${s * 44} 90 ${s * 22} 176C${-s * 10} 160 ${-s * 40} 80 ${-s * 24} -20Z`), '#2f3b57', { shade: '#1f2940' }));
    shape(pc('M0 -470C100 -470 134 -390 136 -300C140 -200 160 -120 138 -50C122 -6 60 0 0 0C-60 0 -122 -6 -138 -50C-160 -120 -140 -200 -136 -300C-134 -390 -100 -470 0 -470Z'), '#35425f', { shade: '#222c45', dx: -20, inside: () => {
      fl(ell(0, -120, 112, 170), '#fdfbf4'); fl(ell(26, -80, 100, 130), '#e3e9f4', .6);
      fl(ell(-96, -300, 34, 44), '#ffcf4a'); fl(ell(96, -300, 34, 44), '#ffcf4a');
      fl(pc('M0 -372C-20 -412 -96 -408 -98 -344C-98 -296 -50 -276 0 -276C50 -276 98 -296 98 -344C96 -408 20 -412 0 -372Z'), '#fdfbf4'); } });
    cheeks(0, -312, 68, 14, '#ff8a8a', .55);
    eye(-44, -352, 24, t, 5 + ph, lx, ly, { happy }); eye(44, -352, 24, t, 5 + ph, lx, ly, { happy });
    if (o.talk) shape(P(`M-18 -320Q0 ${-300 + o.talk * 22} 18 -320Z`), '#d9683a', { lw: 6 });
    shape(pc('M-28 -326Q0 -350 28 -326Q0 -300 -28 -326Z'), '#ffb02e', { shade: '#e07f1f', lw: 7, dx: -2, dy: -5 });
  });
}
function chick(t, o = {}) {          // fluffy grey penguin chick; origin at feet, ~210 tall
  const fz = new Path2D(), n = 26; for (let i = 0; i <= n; i++) { const a = i / n * TAU - PI / 2, b = a - TAU / n / 2, q = [cos(a) * 82, -92 + sin(a) * 94]; if (i) fz.quadraticCurveTo(cos(b) * 94, -92 + sin(b) * 106, ...q); else fz.moveTo(...q); }
  for (const s of [-1, 1]) shape(ell(s * 34, -2, 26, 12), '#5b6478', { lw: 7 });
  for (const s of [-1, 1]) G(s * 72, -104, -s * (.4 + (o.flap || 0) * (1 + sin(t * 18) * .4)), 1, 1, () => shape(ell(s * 6, 30, 18, 42), '#a7b3c9', { shade: '#7f8ca6', lw: 7 }));
  shape(fz, '#c2ccdd', { shade: '#95a2bb', lw: 8 });
  shape(pc('M0 -196C56 -196 80 -160 74 -128C-30 -128 -40 -128 -74 -128C-80 -160 -56 -196 0 -196Z'), '#35425f', { lw: 7 });
  fl(ell(-28, -132, 34, 30), '#fdfbf4'); fl(ell(28, -132, 34, 30), '#fdfbf4'); fl(ell(0, -118, 40, 22), '#fdfbf4');
  eye(-28, -134, 17, t, 2, 0, 0, o); eye(28, -134, 17, t, 2, 0, 0, o); cheeks(0, -108, 46, 9, '#ff8a8a', .6);
  if (o.talk) shape(P(`M-11 -116Q0 ${-104 + o.talk * 14} 11 -116Z`), '#d9683a', { lw: 5 });
  shape(pc('M-14 -118Q0 -130 14 -118Q0 -106 -14 -118Z'), '#4c5468', { lw: 5 });
}
const SHELL_LO = 'M-84 -92L-56 -70L-30 -98L-4 -68L24 -98L52 -70L84 -92C88 -30 50 2 0 2C-50 2 -88 -30 -84 -92Z', SHELL_UP = 'M-84 -92L-56 -70L-30 -98L-4 -68L24 -98L52 -70L84 -92C78 -160 40 -204 0 -204C-40 -204 -78 -160 -84 -92Z';

// ------------------------------------------------------------------ insects (all with six legs)
function bee(t, o = {}) {            // facing right, origin centre
  const f = sin(t * 60);
  for (const k of [0, 1]) G(-14 + k * 30, -58, -.5 + k * .55 + f * .28, 1, 1, () => { c.save(); c.globalAlpha *= .85; shape(ell(0, -56, 34, 62), '#e6f7ff', { lw: 7 }); c.restore(); });
  shape(pc('M-96 6L-132 14L-98 30Z'), INK, { lw: 5 });
  for (let i = 0; i < 6; i++) { const x = -44 + (i % 3) * 38, far = i < 3; line([[x + (far ? 14 : 0), 48], [x - 10 + (far ? 16 : 0), 76], [x + (far ? 18 : 2) + sin(t * 9 + i) * 4, 94]], 9, INK); }
  shape(ell(-20, 6, 88, 62), '#ffcf33', { shade: '#eb9f22', inside: () => { c.fillStyle = INK; for (const x of [-78, -36, 6]) c.fill(P(`M${x} -80Q${x + 26} 6 ${x} 90L${x + 22} 90Q${x + 50} 6 ${x + 22} -80Z`)); } });
  for (const s of [0, 1]) { line([[74 + s * 26, -50], [84 + s * 32, -96], [104 + s * 34, -100]], 8, INK); fl(ell(106 + s * 34, -101, 10, 10), INK); }
  shape(ell(78, -4, 56, 54), '#ffd84f', { shade: '#eeb02c' });
  eye(66, -14, 19, t, 3, .4, 0, o); eye(106, -14, 17, t, 3, .4, 0, o); fl(ell(62, 16, 13, 9), '#ff7d62', .55); smile(92, 14, 13, .15, 5);
}
function butterfly(t, o = {}) {      // seen from above-front, origin at the body
  const k = .35 + .65 * abs(sin(t * 5 + (o.ph || 0))), A = o.a || '#ff6fae', B = o.b || '#d9468c';
  for (const s of [-1, 1]) G(0, 0, 0, s * k, 1, () => {
    shape(pc('M6 6C40 -10 120 0 118 62C116 112 60 126 34 92C16 70 6 40 6 6Z'), B, { shade: B, inside: () => { fl(ell(72, 62, 22, 22), '#ffd95e'); } });
    shape(pc('M6 4C10 -70 70 -150 138 -134C172 -122 160 -40 118 -8C80 16 30 14 6 4Z'), A, { shade: B, inside: () => { fl(ell(104, -78, 30, 30), '#ffd95e'); fl(ell(104, -78, 14, 14), '#fff'); fl(ell(56, -34, 13, 13), '#fff', .9); } });
  });
  for (const s of [-1, 1]) for (const i of [0, 1, 2]) line([[s * 10, -8 + i * 20], [s * 32, -4 + i * 24], [s * 36, 14 + i * 26]], 6, INK);
  for (const s of [-1, 1]) { line([[s * 6, -62], [s * 14, -104], [s * 34, -116]], 6, INK); fl(ell(s * 35, -117, 7, 7), INK); }
  shape(ell(0, 14, 17, 62), '#5a3d7a', { lw: 7 }); shape(ell(0, -50, 27, 26), '#7a559e', { lw: 7 });
  eye(-11, -54, 10, t, 4, 0, 0, { lw: 3 }); eye(11, -54, 10, t, 4, 0, 0, { lw: 3 }); smile(0, -40, 7, 0, 4);
}
function ladybug(t, o = {}) {        // top view, head up, origin centre; lit = how many legs have been counted
  const { walk = 0, lit = 0 } = o;
  for (let i = 0; i < 6; i++) {
    const s = i % 2 ? 1 : -1, r = i >> 1, y = -66 + r * 66, w = walk ? sin(t * 11 + (i % 2 + r) * PI) * 14 : 0, on = clamp(lit - i), g = on > 0 && on < 1 ? sin(on * PI) * .35 : 0;
    const L = [[s * 90, y], [s * (156 + g * 60), y - 16 + r * 14 + w], [s * (184 + g * 90), y + 26 + r * 22 + w]];
    if (on > 0) { limb(L, 20, '#ffe14d', 8); shape(ell(L[2][0], L[2][1], 17 + g * 26, 17 + g * 26), '#ffe14d', { lw: 7 }); } else { line(L, 20, INK); fl(ell(L[2][0], L[2][1], 13, 13), INK); }
  }
  for (const s of [-1, 1]) { line([[s * 26, -196], [s * 44, -240], [s * 78, -246]], 10, INK); fl(ell(s * 80, -246, 12, 12), INK); }
  shape(ell(0, -148, 78, 64), '#3a2d44', { shade: '#251b2f' });
  eye(-34, -166, 24, t, 6, 0, -.2, { open: 1 }); eye(34, -166, 24, t, 6, 0, -.2, { open: 1 }); c.strokeStyle = '#fff'; c.lineWidth = 6; c.beginPath(); c.moveTo(-15, -136); c.quadraticCurveTo(0, -122, 15, -136); c.stroke();
  shape(ell(0, 6, 138, 140), '#f0453c', { shade: '#bd2a33', dx: -18, dy: -22, inside: () => { for (const [x, y, r] of [[-70, -50, 25], [70, -50, 25], [-82, 34, 28], [82, 34, 28], [-38, 92, 20], [38, 92, 20]]) fl(ell(x, y, r, r), INK); fl(ell(0, -128, 46, 40), INK); fl(ell(-62, -88, 32, 14, -.6), '#fff', .5); } });
  line([[0, -110], [0, 142]], 9, INK);
}
