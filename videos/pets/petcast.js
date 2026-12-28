// Seven pets, drawn with the pen from ../animal-homes/cast.js. Origin: on the ground, between the feet.
'use strict';
let SIL = null;                       // when set, everything is painted in this one colour (a silhouette)
{ const _s = shape, _f = fl, _l = line; shape = (p, f, o = {}) => SIL ? _s(p, SIL, { ...o, shade: null, inside: null }) : _s(p, f, o); fl = (p, col, a) => _f(p, SIL || col, SIL ? 1 : a); line = (p, w, col) => _l(p, w, SIL && col !== INK ? SIL : col); }
const nose = (x, y, k, col = '#4a2f3d') => G(x, y, 0, k, k, () => { shape(pc('M-26 -10Q0 -22 26 -10Q22 12 0 20Q-22 12 -26 -10Z'), col, { lw: 6 }); fl(ell(-8, -7, 7, 4), '#fff', .6); });
const mouth3 = (x, y, w, lw = 7) => { c.strokeStyle = INK; c.lineWidth = lw; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w * .5, y + w * .7, x, y); c.quadraticCurveTo(x + w * .5, y + w * .7, x + w, y); c.stroke(); };
const collar = (y, w, col, tag) => { shape(P(`M${-w} ${y}Q0 ${y + 44} ${w} ${y}L${w - 4} ${y + 30}Q0 ${y + 76} ${-w + 4} ${y + 30}Z`), col, { lw: 8 }); shape(ell(0, y + 68, 22, 22), tag, { lw: 7, shade: '#d99a24', dx: -4, dy: -5 }); };

function dogTail(t, k = 1) { const w = sin(t * 15) * 62 * k, p = bez([0, 0], [30, -60], [50 + w * .4, -130], [40 + w, -196]); shape(tubePath(p, q => 56 - q * 22), '#e09a52', { shade: '#b8733a' }); const e = p[20]; shape(ell(e[0], e[1] - 6, 25, 32, w / 160), '#fff6e6', { lw: 8 }); }
function dog(t, o = {}) {              // sitting puppy, ~540 tall; ball: holds it in the mouth
  const { happy = 0, pant = 0, ball = 0, lx = 0, ly = 0, jump = 0 } = o, A = '#e8a45c', B = '#bf7a3e', br = sin(t * (pant ? 12 : 2.4)) * 4;
  G(96, -54, .3, 1, 1, () => dogTail(t, .8));
  for (const s of [-1, 1]) { shape(ell(s * 100, -62, 68, 64), A, { shade: B }); shape(ell(s * 122, -12 + jump * 26, 56, 24), '#fff6e6', { shade: '#dccbb2' }); }
  shape(P(`M0 ${-300 - br}C84 -290 112 -170 102 -60C96 -8 50 0 0 0C-50 0 -96 -8 -102 -60C-112 -170 -84 -290 0 ${-300 - br}Z`), A, { shade: B, inside: () => fl(ell(0, -130, 58, 150), '#fff6e6') });
  for (const s of [-1, 1]) shape(P(`M${s * 14} -160L${s * 18} -26Q${s * 12} 4 ${s * 44} 6Q${s * 84} 4 ${s * 74} -30L${s * 76} -160`), '#fff6e6', { shade: '#dccbb2', dx: -8 });
  collar(-268, 84, '#ff5a5f', '#ffd34a');
  G(0, -372 + br * .4, sin(t * 1.4) * .05, 1, 1, () => {
    const f = sin(t * 5) * .06 - jump * .5;
    shape(pc('M0 -150C96 -152 146 -92 142 -10C138 80 80 124 0 124C-80 124 -138 80 -142 -10C-146 -92 -96 -152 0 -150Z'), '#fff6e6', { shade: '#e0cfb4', inside: () => { fl(pc('M-160 -170L-14 -170C-20 -80 -4 -30 -52 22C-90 60 -140 50 -170 20Z'), A); fl(pc('M160 -170L30 -170C40 -90 26 -20 66 14C100 40 140 40 170 20Z'), A); } });
    for (const s of [-1, 1]) G(s * 112, -112, s * (-.12 + f), s, 1, () => shape(pc('M-20 -20C30 -50 84 -10 88 62C90 130 60 166 26 156C-14 142 -30 60 -20 -20Z'), '#a8622f', { shade: '#82481f' }));
    cheeks(0, 46, 96, 18, '#ff8a7a', .5); eye(-54, -20, 29, t, 2, lx, ly, { happy }); eye(54, -20, 29, t, 2, lx, ly, { happy });
    if (ball) { shape(ell(0, 82, 46, 44), '#c9ec3e', { shade: '#93b926', inside: () => { c.strokeStyle = '#fff'; c.lineWidth = 7; c.beginPath(); c.arc(-46, 82, 40, -1, 1); c.stroke(); } }); }
    else if (pant || happy) { shape(pc('M-46 54Q0 74 46 54Q40 104 0 106Q-40 104 -46 54Z'), '#8c2f3f', { lw: 7 }); const q = 1 + sin(t * 12) * .12; G(6, 84, 0, 1, q, () => shape(pc('M-24 0L-22 34Q0 60 22 34L24 0Z'), '#ff8f9b', { shade: '#e0687a', lw: 7 })); }
    shape(pc('M0 14C26 2 66 14 62 46C58 74 20 72 0 54C-20 72 -58 74 -62 46C-66 14 -26 2 0 14Z'), '#fffaf0', { shade: '#e6d6bd', lw: 7, dx: -4, dy: -6 }); nose(0, 18, 1.15);
  });
}
function cat(t, o = {}) {              // sitting cat, ~520 tall
  const { happy = 0, lx = 0, ly = 0, head = 0, swat = 0 } = o, A = '#8fa3c7', B = '#6a7da6', br = sin(t * 2.2) * 4;
  if (!head) { const w = sin(t * 2.4) * 40; shape(tubePath(bez([80, -30], [210, -10], [230 + w * .3, -120], [190 + w, -230]), k => 46 - k * 10), A, { shade: B, inside: () => { c.fillStyle = B; for (const y of [-70, -120, -170, -220]) c.fillRect(100, y, 260, 20); } });
    for (const s of [-1, 1]) shape(ell(s * 88, -56, 62, 58), A, { shade: B });
    shape(P(`M0 ${-300 - br}C76 -290 104 -160 94 -50C88 -6 46 0 0 0C-46 0 -88 -6 -94 -50C-104 -160 -76 -290 0 ${-300 - br}Z`), A, { shade: B, inside: () => fl(ell(0, -170, 50, 100), '#fbfaf6') });
    for (const s of [-1, 1]) shape(P(`M${s * 8} -150L${s * 12} -22Q${s * 8} 4 ${s * 36} 6Q${s * 70} 4 ${s * 62} -26L${s * 62} -150`), A, { shade: B, dx: -7, inside: () => fl(ell(s * 36, -4, 50, 34), '#fbfaf6') }); collar(-262, 74, '#ff8fc0', '#ffd34a'); }
  G(0, -362 + br * .4, sin(t * 1.3) * .05, 1, 1, () => {
    for (const s of [-1, 1]) G(s * 84, -88, s * (.14 + bump(sin(t * .9 + s), .9, .1) * .3), s, 1, () => { shape(pc('M-64 16C-58 -44 -20 -100 24 -126C54 -84 66 -30 58 34Z'), A, { shade: B }); fl(pc('M-30 6C-24 -36 0 -68 20 -86C36 -56 40 -22 36 18Z'), '#ffb3c4'); });
    shape(pc('M0 -126C100 -128 158 -72 152 6C146 84 82 114 0 114C-82 114 -146 84 -152 6C-158 -72 -100 -128 0 -126Z'), A, { shade: B, inside: () => { fl(ell(0, 74, 84, 62), '#fbfaf6'); c.fillStyle = B; for (const [x, h] of [[-34, 46], [0, 60], [34, 46]]) c.fill(P(`M${x - 11} -140L${x + 11} -140L${x} ${-140 + h + 20}Z`)); for (const s of [-1, 1]) for (const y of [4, 36]) c.fill(P(`M${s * 170} ${y - 10}L${s * 170} ${y + 12}L${s * 108} ${y + 4}Z`)); } });
    cheeks(0, 48, 96, 16, '#ff8fa3', .55); eye(-58, -10, 30, t, 4, lx, ly, { happy }); eye(58, -10, 30, t, 4, lx, ly, { happy });
    for (const s of [-1, 1]) for (const k of [0, 1]) line([[s * 80, 52 + k * 16], [s * 176, 40 + k * 34 + sin(t * 3) * 3]], 5, INK);
    nose(0, 36, .72, '#ff7d9a'); mouth3(0, 54, 26);
  });
}
function rabbitEars(t, up = 1) { for (const s of [-1, 1]) G(s * 46, 0, s * (.12 + .05 * sin(t * 3 + s)) + bump((t + s * .3) % 1.7, .2, .4) * s * .25, s, up, () => { shape(pc('M-30 20C-52 -80 -46 -210 0 -262C46 -210 50 -80 30 20Z'), '#fbf4ec', { shade: '#dccdc4' }); fl(pc('M-13 0C-26 -80 -22 -170 0 -212C22 -170 26 -80 13 0Z'), '#ffb3c0'); }); }
function rabbit(t, o = {}) {           // sitting rabbit, ~420 + ears; munch 0..1 eats hay
  const { happy = 0, munch = 0, hop = 0, lx = 0, ly = 0 } = o, A = '#fbf4ec', B = '#d9cac2', br = sin(t * 3) * 3, m = munch * sin(t * 20);
  shape(ell(112, -72, 40, 38), '#ffffff', { shade: B });
  for (const s of [-1, 1]) shape(ell(s * 72, -10 + hop * 26, 66, 24), A, { shade: B });
  shape(P(`M0 ${-236 - br}C90 -230 122 -130 108 -50C100 -6 56 0 0 0C-56 0 -100 -6 -108 -50C-122 -130 -90 -230 0 ${-236 - br}Z`), A, { shade: B, inside: () => fl(ell(0, -76, 62, 76), '#ffffff') });
  G(0, -290 + br * .3, sin(t * 1.7) * .04, 1, 1, () => {
    G(0, -92, 0, 1, 1, () => rabbitEars(t));
    shape(pc('M0 -118C92 -120 136 -64 134 6C132 76 82 104 0 104C-82 104 -132 76 -134 6C-136 -64 -92 -120 0 -118Z'), A, { shade: B });
    cheeks(0, 38, 88, 18, '#ff9aa8', .6); eye(-54, -20, 28, t, 5, lx, ly, { happy }); eye(54, -20, 28, t, 5, lx, ly, { happy });
    shape(P(`M-16 ${54 + m * 3}L-15 ${84 + m * 3}L15 ${84 + m * 3}L16 ${54 + m * 3}Z`), '#fff', { lw: 6 }); line([[0, 58 + m * 3], [0, 82 + m * 3]], 4, INK);
    for (const s of [-1, 1]) shape(ell(s * 27, 42 + m * 3 * s, 33, 25), '#fff', { shade: '#e6dad3', lw: 6, dx: -3, dy: -5 }); nose(0, 22 + m * 2, .66, '#ff7d9a');
  });
  if (munch) for (let i = 0; i < 9; i++) line([[(i - 4) * 9, -96], [(i - 4) * 17, -160], [(i - 4) * 20 + m * 5, -206 - (i % 3) * 14]], 9, i % 2 ? '#e3c04a' : '#b9c34a');
  for (const s of [-1, 1]) shape(ell(s * (munch ? 34 : 50), munch ? -104 : -34, 30, munch ? 30 : 42), A, { shade: B, lw: 8, dx: -5, dy: -8 });
}
function goldfish(t, o = {}) {         // origin centre, facing left
  const w = sin(t * 7), A = '#ff9a2e', B = '#e06a16';
  for (const [r, k] of [[.35, 1], [-.35, 1.05]]) G(104, 0, r + w * .14, 1 - .16 * w, k, () => shape(pc('M-16 0C50 -50 120 -76 196 -56C166 -20 160 10 176 44C110 46 40 34 -16 0Z'), '#ffbd5c', { shade: '#f0882a', lw: 8 }));
  shape(P(`M-50 -84C-20 -150 60 ${-160 + w * 6} 96 -104C90 -80 80 -66 60 -54Z`), '#ffbd5c', { shade: '#f0882a', lw: 8 });
  shape(pc('M-146 4C-136 -76 -50 -106 20 -92C90 -78 122 -30 126 0C122 34 84 82 14 92C-60 100 -138 72 -146 4Z'), A, { shade: B, dy: -22, inside: () => { c.strokeStyle = '#ffca78'; c.lineWidth = 7; for (let r = 0; r < 4; r++) for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(-16 + i * 30 + r % 2 * 15, -46 + r * 28, 15, .2, PI - .2); c.stroke(); } fl(ell(-20, 84, 100, 34), '#ffd99a'); } });
  G(6, 34, -.3 + w * .35, 1, 1, () => shape(pc('M0 -16C44 -36 84 -14 80 14C66 38 22 34 -4 16Z'), '#ffbd5c', { shade: '#f0882a', lw: 8 }));
  fl(ell(-74, 32, 20, 13), '#ff5f5f', .45); eye(-84, -18, 31, t, 3, -.4, 0, o); if (o.blow) shape(ell(-142, 26, 13, 15), '#a8323f', { lw: 7 }); else smile(-116, 30, 20, .25, 6);
}
function hamster(t, o = {}) {          // front view, ~330 tall; cheeks 0..1
  const { happy = 0, cheeks: ck = 0, lx = 0, ly = 0, run = 0 } = o, A = '#f0b56a', B = '#cc8a42', br = sin(t * 4) * 3;
  for (const s of [-1, 1]) shape(ell(s * 54, -6 + run * sin(t * 26 + s) * 12, 34, 16), '#ffb9a8', { shade: '#e0907f', lw: 7 });
  for (const s of [-1, 1]) shape(ell(s * 92, -286 - br, 40, 40), A, { shade: B, inside: () => fl(ell(s * 92, -280, 22, 22), '#ffb9a8') });
  shape(P(`M0 ${-318 - br}C100 -318 140 -240 140 -140C140 -40 100 0 0 0C-100 0 -140 -40 -140 -140C-140 -240 -100 -318 0 ${-318 - br}Z`), A, { shade: B, inside: () => { fl(ell(0, -56, 88, 92), '#fff8ea'); fl(ell(0, -170, 76, 46), '#fff8ea'); } });
  for (const s of [-1, 1]) if (ck > .02) shape(ell(s * (92 + ck * 26), -166, 34 + ck * 26, 34 + ck * 24), '#fff3dc', { shade: '#e8cfa4', lw: 8 });
  cheeks(0, -166, 84 + ck * 26, 17, '#ff8a8a', .55); eye(-50, -226, 25, t, 6, lx, ly, { happy }); eye(50, -226, 25, t, 6, lx, ly, { happy });
  shape(P('M-11 -164L-10 -144L10 -144L11 -164Z'), '#fff', { lw: 5 }); mouth3(0, -172, 20, 6); nose(0, -190, .55, '#ff7d8a');
  for (const s of [-1, 1]) shape(ell(s * 30, -108, 20, 24), '#ffb9a8', { shade: '#e0907f', lw: 7 });
}
function seed(x, y, r = 0, s = 1) { G(x, y, r, s, s, () => { shape(pc('M0 -30C22 -8 20 26 0 28C-20 26 -22 -8 0 -30Z'), '#f7efe0', { lw: 6, inside: () => { for (const k of [-9, 1, 10]) { c.fillStyle = INK; c.fillRect(k, -40, 4, 80); } } }); }); }
function parrot(t, o = {}) {           // on a perch at y=0, facing left, ~430 tall + tail below
  const { talk = 0, happy = 0, flap = 0, lx = -.4, ly = 0 } = o, bob = sin(t * 3) * 6, f = flap * (1.1 + sin(t * 22) * .6);
  for (const [r, col, sh] of [[-.16, '#3a8df0', '#2465bd'], [-.02, '#ffd23d', '#e0a01f'], [-.09, '#f0453c', '#bd2a33']]) G(52, -60, r - .28, 1, 1, () => shape(pc('M-30 0C-34 90 -18 200 4 270C28 200 36 90 30 0Z'), col, { shade: sh, lw: 8 }));
  shape(pc('M-60 -300C20 -330 96 -230 100 -120C100 -40 60 6 8 6C-60 6 -104 -50 -104 -130C-104 -200 -92 -280 -60 -300Z'), '#f0453c', { shade: '#bd2a33', dx: -16, inside: () => fl(ell(-62, -110, 46, 96), '#ff7a62') });
  G(28, -226, -.1 - f * 1.1, 1, 1, () => shape(pc('M-30 -20C40 -50 96 40 90 150C84 200 60 226 44 226C0 170 -44 70 -30 -20Z'), '#f0453c', { shade: '#bd2a33', inside: () => { fl(pc('M-60 70C0 40 60 40 120 70L120 260L-60 260Z'), '#ffd23d'); fl(pc('M-60 122C0 92 60 92 120 122L120 260L-60 260Z'), '#3a8df0'); } }));
  for (const x of [-34, 26]) for (const k of [-13, 0, 13]) limb([[x + k, -2], [x + k * 1.2, 16]], 9, '#8b93a5', 6);
  G(-34, -318 + bob, sin(t * 2) * .06 - talk * .08, 1, 1, () => {
    shape(pc('M10 -112C84 -110 110 -52 104 6C98 70 50 98 -10 96C-74 94 -106 54 -104 -4C-102 -66 -54 -114 10 -112Z'), '#f0453c', { shade: '#bd2a33', inside: () => fl(ell(-28, 4, 66, 58), '#fff6ec') });
    shape(pc('M20 -104C30 -140 60 -156 86 -150C76 -130 72 -112 66 -88Z'), '#f0453c', { shade: '#bd2a33', lw: 8 }); eye(-32, -14, 28, t, 7, lx, ly, { happy }); fl(ell(12, 34, 17, 12), '#ff8a7a', .5);
    G(-84, 40, -talk * .55, 1, 1, () => shape(pc('M-20 6C-24 30 -4 48 22 36L30 4Z'), '#3d3548', { lw: 7 }));
    shape(pc('M-58 -36C-110 -44 -156 -6 -146 52C-130 34 -96 30 -58 40C-46 16 -46 -14 -58 -36Z'), '#ffd23d', { shade: '#e0a01f', lw: 8, dx: -4, dy: -8 });
  });
}
function turtle(t, o = {}) {           // facing left; out 0 = hidden in its shell (a "rock"), 1 = out
  const { out = 1, happy = 0, walk = 0, plain = 0 } = o, A = '#8fd06a', B = '#5fa04a', w = walk * sin(t * 6);
  if (out > .02) { shape(P(`M150 -44L${150 + 76 * out} -14L148 -8Z`), A, { shade: B, lw: 8 });
    for (const [x, p] of [[-104, 0], [112, 1.6]]) G(x + walk * sin(t * 6 + p) * 14, -34 + 34 * (1 - out) * -1, walk * sin(t * 6 + p) * .2, 1, out, () => shape(pc('M-44 -30L-46 24Q-40 40 0 40Q42 40 46 24L42 -30Z'), A, { shade: B }));
    G(-196 + 150 * (1 - out), -112 + 40 * (1 - out), sin(t * 1.8) * .05, 1, 1, () => { shape(tubePath(bez([90, 40], [40, 40], [0, 30], [-40, -20]), () => 76), A, { shade: B }); shape(pc('M40 -30C34 24 -20 44 -70 36C-124 26 -142 -16 -132 -58C-120 -106 -66 -128 -18 -116C28 -104 46 -70 40 -30Z'), '#9fdc78', { shade: '#6cae54' }); fl(ell(-34, -8, 20, 13), '#ff8a7a', .55); eye(-88, -56, 25, t, 8, -.3, 0, { happy }); eye(-30, -58, 28, t, 8, -.3, 0, { happy }); smile(-76, -14, 28, happy ? .25 : 0, 7); }); }
  const sh = ['#b98a55', '#8f6238'], rk = ['#9a9aa6', '#74747f'], p = plain;
  const mix = (a, b) => '#' + [1, 3, 5].map(i => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), p)).toString(16).padStart(2, '0')).join('');
  shape(P('M-196 -30Q0 14 200 -30L190 -62L-188 -62Z'), mix('#f0dca4', '#8a8a96'), { shade: mix('#cfb273', '#6d6d78'), lw: 8 });
  shape(pc('M-190 -54C-186 -170 -100 -250 4 -250C108 -250 190 -170 194 -54Q0 -16 -190 -54Z'), mix(sh[0], rk[0]), { shade: mix(sh[1], rk[1]), dx: -20, dy: -24, inside: () => { if (p < 1) { c.save(); c.globalAlpha *= 1 - p; for (const [x, y, r] of [[0, -160, 58], [-104, -120, 46], [104, -120, 46], [-52, -60, 40], [52, -60, 40], [-156, -58, 32], [156, -58, 32], [-58, -226, 34], [58, -226, 34]]) { const h = new Path2D(); for (let i = 0; i < 6; i++) h.lineTo(x + cos(i / 6 * TAU) * r, y + sin(i / 6 * TAU) * r * .9); h.closePath(); shape(h, '#d6a96c', { shade: '#b07f48', lw: 6, dx: -6, dy: -7 }); } c.restore(); } if (p > 0) { c.save(); c.globalAlpha *= p; const r = rnd(4); for (let i = 0; i < 22; i++) fl(ell(-170 + r() * 340, -230 + r() * 190, 12, 7), i % 2 ? '#74747f' : '#b9b9c4', .7); c.restore(); } } });
}
