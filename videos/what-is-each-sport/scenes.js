// The ten scenes. Each: draw(t, c, d) with t = seconds since scene start, c = spoken-line cues [[start, end], ...], d = duration.
// ev(c, d) returns sound events [time, name, gain] from the same cues, so picture and sound cannot drift apart.
const hz = () => proj([cam.pos[0], 0, cam.pos[2] + 400])[1];
const grass = (a = '#7ed957', b = '#6fcb4b', z0 = -10, z1 = 60, st = 3) => { ground(-90, z0, 90, z1 + 90, a); for (let z = z0; z < z1; z += st * 2) ground(-90, z, 90, z + st, b); };
const hills = (y, cs) => { cs.forEach((c, i) => { const pts = []; for (let k = -1; k <= 9; k++) pts.push([k * W / 8, y - 60 - 70 * (cs.length - i) - 60 * Math.sin(k * 1.7 + i * 2.3)]); g.beginPath(); smooth([...pts, [W * 1.2, y + 80], [-W * .2, y + 80]], false); g.fillStyle = c; g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke(); }); };
const arc3 = (a, b, h, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k) + 4 * h * k * (1 - k), lerp(a[2], b[2], k)];
const ballAt = (type, p, r, rot, bias = 0) => { if (p[1] < 6) shadow(p[0], p[2], r * clamp(1.2 - p[1] * .1, .5, 1.2), .22); sprite(p, () => ball(type, r, rot), bias); };
const K = (name, x, z, pose, o = {}, bias = 0) => { shadow(x + (pose.px || 0), z, .3 * (1 - .4 * clamp(pose.y || 0)), .3, o.gy || 0); sprite([x, o.gy || 0, z], () => kid(name, pose, o), bias); };
const D = (x, z, t, mode, o = {}, bias = 0) => { shadow(x, z, .32, .28, o.gy || 0); sprite([x, o.gy || 0, z], () => { g.scale(1.15, 1.15); dog(t, mode, o); }, bias); };
const blink = (t, k = 0) => ((t + k) % 2.3) < .12;
const sit01 = (t, a, b) => ss(a, a + .3, t) * (1 - ss(b - .3, b, t));

function net3(p00, p10, p11, p01, n, m, w = 3, bulge = [0, 0, 0]) { // woven quad, optional bulge at the middle
  const P = (u, v) => { const a = mix(p00, p10, u), b = mix(p01, p11, u), q = mix(a, b, v), k = Math.sin(Math.PI * u) * Math.sin(Math.PI * v); return q.map((x, i) => x + bulge[i] * k); };
  for (let i = 0; i <= n; i++) line3(Array.from({ length: 9 }, (_, j) => P(i / n, j / 8)), 'rgba(255,255,255,.85)', w);
  for (let j = 0; j <= m; j++) line3(Array.from({ length: 9 }, (_, i) => P(i / 8, j / m)), 'rgba(255,255,255,.85)', w);
}

const S = {};

// ------------------------------------------------------------------ intro
{
  const T = c => { const [a, b] = c[1], f = k => lerp(a, b, k); return { move: f(.2), rules: f(.52), fun: f(.79) }; };
  const park = (t, y) => {
    sky('#3fa9f5', '#c9f0ff', .5); sun(850, 330, 90); cloud(120 + t * 14, 330, 1.1); cloud(700 + t * 9, 560, .8); cloud(-80 + t * 20, 720, .7);
    hills(y, ['#a7e07a', '#8fd468']); grass('#86dc5c', '#79d150');
    tree(-3.6, 7, 1.25); tree(3.9, 8, 1.4, '#57bd4a'); tree(-6, 13, 1.6, '#4cb455'); tree(6.8, 14, 1.5); tree(1.2, 16, 1.3, '#4cb455');
    for (let i = 0; i < 26; i++) { const x = (rnd(i) - .5) * 9, z = -1.2 + rnd(i + 40) * 7; sprite([x, 0, z], () => { rod([[0, 0], [0, .12]], '#3c9a3c', .012, .01); for (let k = 0; k < 5; k++) ell(.04 * Math.cos(k * 1.257), .14 + .04 * Math.sin(k * 1.257), .028, .028, CF[i % 5], .008); ell(0, .14, .022, .022, '#ffe14d', .006); }, .3); }
  };
  S.intro = {
    ball: 'park', ev: c => { const m = T(c); return [[c[0][0], 'boing', .5], [m.move - .1, 'whoosh', .6], [m.rules, 'whistle', .7], [m.fun, 'cheer', .9], [m.fun, 'pop', .8]]; },
    draw(t, c, d) {
      const m = T(c), w = ss(c[1][0] - .2, m.move + .3, t);
      camera([lerp(.14, 0, w), lerp(1.05, 1.45, w) + t * .02, lerp(-2.7, -4.9, w) + t * .06], [lerp(.1, 0, w), lerp(.95, .9, w), 0], 50); park(t, hz());
      const jack = t2 => { const k = .5 - .5 * Math.cos(t2 * 9); return { ...STAND, y: .16 * k, fL: [-.13 - .2 * k, 0], fR: [.13 + .2 * k, 0], hL: [-.38, .6 + .72 * k], hR: [.38, .6 + .72 * k], face: 'laugh' }; };
      const line = (k) => ({ ...idle(t, k), look: [0, .3], hL: [-.2, .58], hR: [.2, .58] });
      const wonder = { ...idle(t), tilt: .16 * Math.sin(t * 2.4), look: [.5 * Math.sin(t * 1.7), .8], hR: [.17, .9 + .015 * Math.sin(t * 9)], hL: [-.36, .72], blink: blink(t, .9) };
      const st = (k, base) => t > m.fun ? cheer(t, k) : t > m.rules ? mixPose(jack(m.rules), line(k), ss(m.rules, m.rules + .2, t)) : t > m.move ? jack(t - m.move) : base;
      K('mia', 0, 0, st(0, wonder), { itemL: t < m.move ? () => { g.translate(-.02, .12); ball('park', .17, 0); } : null });
      if (t > m.move && t < 90) { const b = t - m.move; ballAt('park', [-.45 - b * .2, .17 + 1.1 * Math.abs(Math.sin(b * 4.2)) * Math.exp(-b * .5), -.5], .17, b * 5); }
      const inn = (x0, x1, z, name, k, dir) => { const q = lin(m.move - 1.1, m.move + .1, t), x = lerp(x0, x1, q); if (q <= 0) return; K(name, x, z, q < 1 ? run(t * 15 + k) : st(k, idle(t)), { dir: q < 1 ? dir : 1 }); };
      inn(-5, -1.05, .7, 'leo', 1, 1); inn(5, 1.08, .75, 'ava', 2, -1); inn(6, .62, 1.9, 'zuri', 3, -1);
      const q = lin(m.move - 1, m.move + .1, t); if (q > 0) { const wh = ss(m.rules - .2, m.rules, t) * (1 - ss(m.fun - .2, m.fun, t)); K('kai', lerp(-6, -.62, q), 1.9, q < 1 ? run(t * 15) : wh > 0 && t < m.fun ? mixPose(st(2, idle(t)), { ...idle(t), hR: [.2, 1.5], hL: [-.05, .98], face: 'effort' }, wh) : st(4, idle(t)), { gear: 'cap', gearCol: '#3a3f6b', itemL: t > m.rules - .2 && t < m.fun ? () => ell(.02, .05, .05, .04, '#ffd23e', .02) : null }); }
      D(lerp(.98, .82, w), lerp(.45, -.4, w), t, t > m.fun ? 'stand' : 'sit', { dir: -1, happy: t > m.move, y: t > m.fun ? .3 * Math.abs(Math.sin(t * 7)) : 0, nod: t < m.move ? .25 : 0 });
      flush(); confetti(t - m.fun);
    }
  };
}

// ------------------------------------------------------------------ soccer
{
  const T = c => ({ kick: c[1][0] + .12, goal: c[1][0] + .72, cut: c[2][0] - .12, grab: c[2][0] + .28, cut2: c[3][0] - .06 });
  const field = (t, hype) => {
    sky('#2f97ee', '#bfe9ff', .55); sun(180, 260, 80); cloud(560 + t * 10, 300, 1); cloud(40 + t * 15, 540, .7);
    grass('#63cc4c', '#52bd3f', -12, 9.3, 1.5); ground(-90, 9.4, 90, 100, '#4fb7a0');
    crowd(-9, 9, 12, 5, t, '#3d63d8', hype, 1.4); poly3([[-9, 0, 11.2], [9, 0, 11.2], [9, .95, 11.2], [-9, .95, 11.2]], '#ffd23e', 6); for (let i = -8; i < 9; i += 2) sprite([i, .47, 11.15], () => ball('soccer', .26, .3), .1);
    mark([-20, 8], [20, 8], .12); mark([-3.4, 8], [-3.4, 4.2], .1); mark([3.4, 8], [3.4, 4.2], .1); mark([-3.4, 4.2], [3.4, 4.2], .1); markRing(0, 1, 2.6, .1); markRing(0, 1, .1, .1);
  };
  const goal = b => { const x = 1.9, h = 1.95; thing([0, 1, 9.2], () => { net3([-x, 0, 9.3], [x, 0, 9.3], [x, h, 8.9], [-x, h, 8.9], 16, 9, 3, [b * .4, 0, b * .8]); net3([-x, 0, 8], [-x, 0, 9.3], [-x, h, 8.9], [-x, h, 8], 5, 9); net3([x, 0, 8], [x, 0, 9.3], [x, h, 8.9], [x, h, 8], 5, 9); }); thing([0, 1, 8.05], () => { bar3([-x, 0, 8], [-x, h, 8], '#fff', .11); bar3([x, 0, 8], [x, h, 8], '#fff', .11); bar3([-x, h, 8], [x, h, 8], '#fff', .11); }); };
  S.soccer = {
    ball: 'soccer', ev: c => { const m = T(c); return [[m.kick, 'kick', 1], [m.goal, 'net', .8], [m.goal + .05, 'cheer', .8], [m.grab, 'catch', .8], [m.grab + .12, 'whistle', .8], [m.cut2 + .5, 'catch', .9], [m.cut2 + 1.15, 'bark', .6]]; },
    draw(t, c, d) {
      const m = T(c);
      if (t < m.cut) {
        const f = ss(m.kick, m.goal, t); camera([-.1 + .75 * f, 1.4 + t * .05, -3.1 + 1.5 * f + t * .1], [.15 + f * .45, .95, 6], 50); field(t, t > m.goal ? 1 : .15);
        const k = lin(m.kick, m.goal, t), B = t < m.kick ? [.1, .16, 1] : t < m.goal ? arc3([.1, .16, 1], [1.2, 1.35, 8.7], .5, k) : [1.2, Math.max(.16, 1.35 - (t - m.goal) ** 2 * 6), 8.8];
        goal(t > m.goal ? Math.exp(-(t - m.goal) * 4) * Math.cos((t - m.goal) * 14) : 0);
        if (k > 0 && k < 1) thing(B, () => trail(Array.from({ length: 8 }, (_, i) => arc3([.1, .16, 1], [1.2, 1.35, 8.7], .5, Math.max(0, k - .24 + i * .034))), .15), .1);
        ballAt('soccer', B, .17, t < m.goal ? k * 9 : 9);
        // keeper dives the wrong way a little late
        const dv = ss(m.goal - .28, m.goal + .1, t); K('zuri', -.1 + .75 * dv, 7.6, mixPose({ ...idle(t * 2), py: .4, fL: [-.26, 0], fR: [.26, 0], hL: [-.42, .8], hR: [.42, .8], face: 'effort' }, { ...STAND, y: .1, rot: -1.0, hL: [-.1, 1.4], hR: [.15, 1.42], face: 'shock' }, dv), { shirt: '#ff9d2e', shorts: '#3a3f6b', glove: '#7ff0d8', sleeve: 1 });
        // kicker, from behind
        const ap = lin(0, m.kick, t), sw = lin(m.kick - .14, m.kick + .16, t), x = lerp(-1.3, -.28, ap), z = lerp(-.5, .8, ap);
        let p = run(t * 14); if (t > m.kick - .14) p = keys(t, [[m.kick - .14, { ...run(4), fR: [-.38, .34] }], [m.kick + .04, { ...STAND, lean: -.12, hL: [-.4, 1.0], hR: [.36, .85], fR: [.34, .2], fL: [-.08, 0] }], [m.kick + .25, { ...STAND, lean: -.2, hL: [-.42, 1.05], hR: [.38, .8], fR: [.42, .52], fL: [-.06, 0] }], [m.goal, { ...STAND }]]);
        if (t > m.goal) p = cheer(t); K('mia', x, z, p, { back: true, dir: 1 });
        D(-1.3 + t * .2, 2.6, t, t > m.goal ? 'stand' : 'run', { y: t > m.goal ? .3 * Math.abs(Math.sin(t * 7)) : 0, happy: t > m.goal }); flush();
        if (t > m.kick) { const q = proj([.1, .3, 1]); burst(q[0], q[1], 130, (t - m.kick) / .3, '#ffe14d'); }
        if (t > m.goal) confetti(t - m.goal, 50, 700, 500);
      } else if (t < m.cut2) {
        const u = t - m.cut; camera([.1, 1.15, -2.9 + u * .25], [0, .92, 4], 46); field(t, .1); goal(0);
        const gr = ss(m.grab - .1, m.grab, t), B = t < m.grab ? arc3([2.2, 1.6, 0], [0, .7, -.4], .3, lin(m.cut - .1, m.grab, t)) : [0, .7, -.4], hide = ss(m.grab + .42, m.grab + .6, t);
        K('leo', 0, 0, mixPose({ ...idle(t), hL: [-.34, .95], hR: [.34, .95], look: [.7, .3], face: 'open', armsFront: 1 }, { ...idle(t), sq: 1 - .08 * Math.exp(-(t - m.grab) * 6), hL: [-.2, .7], hR: [.2, .7], look: [.5 * Math.sin((t - m.grab) * 14) * gr, .1], face: 'shock', armsFront: 1 }, gr), { shirt: '#3aa8ff' });
        ballAt('soccer', [B[0], B[1], B[2] + .25], .19, t * 3 * (1 - gr), -.05);
        const no = ss(m.grab + .05, m.grab + .25, t); if (no > 0) K('kai', .92, 1.1, { ...idle(t), hR: [.16, 1.5], hL: [-.05, .98], look: [-.9, 0], face: 'effort', y: .05 * Math.abs(Math.sin(t * 12)) }, { shirt: '#2f3150', shorts: '#22233a', gear: 'cap', gearCol: '#2f3150', itemL: () => ell(.02, .05, .05, .04, '#ffd23e', .02), itemR: () => { shape([[-.07, 0], [.09, 0], [.09, .26], [-.07, .26]], '#ffd23e'); } });
        D(-1.0, 1.0, t, 'sit', { shut: true, nod: .1 }); flush();
      } else {
        const u = t - m.cut2, hug = ss(.42, .55, u); camera([-.1 + u * .05, 1.05, -2.7 + u * .16], [0, .9, 6], 46);
        g.save(); field(t, .7); g.restore(); goal(0);
        const B = arc3([-1.6, 2.1, -.6], [0, .7, -.3], .5, lin(0, .5, u));
        K('zuri', 0, 0, mixPose({ ...STAND, py: .42, fL: [-.24, 0], fR: [.24, 0], hL: [-.36, 1.3], hR: [.36, 1.3], look: [-.6, .8], face: 'open', armsFront: 1 }, { ...idle(t), hL: [-.19, .7], hR: [.19, .7], face: 'happy', armsFront: 1, tilt: .1 * Math.sin(t * 5) }, hug), { shirt: '#ff9d2e', shorts: '#3a3f6b', glove: '#7ff0d8', sleeve: 1 });
        ballAt('soccer', [B[0], B[1], B[2] + .1], .19, u < .5 ? u * 12 : 0, 0);
        D(.98, .7, t, 'sit', { dir: -1, happy: u > 1 }); flush(); if (u > .5) burst(W / 2, H * .5, 330, (u - .5) / .35, '#fff', 12);
      }
    }
  };
}

// ------------------------------------------------------------------ basketball
{
  const HX = .75, HZ = 3.3, HY = 2.35;
  const T = c => ({ jump: c[1][0] + (c[1][1] - c[1][0]) * .52, rel: c[2][0] + .1, score: lerp(...c[2], .5), peach: c[3][0] - .1, plop: c[3][0] + .75, pop: lerp(...c[3], .72) });
  const court = t => {
    sky('#ff7e6b', '#ffe0a0', .55); sun(270, 610, 130, '#fff0b0', 'rgba(255,230,150,'); cloud(620 + t * 9, 260, .9, '#ffd0b8', 'rgba(230,110,140,.4)'); cloud(60 + t * 13, 420, .6, '#ffd0b8', 'rgba(230,110,140,.4)');
    ground(-90, -10, 90, 130, '#7c5aa8');
    [[-7, 3, 5.5, '#8d5bb0'], [-4, 2.6, 4, '#c2618f'], [-1.2, 2.7, 6.4, '#7a55ad'], [1.7, 2.4, 4.6, '#d3708a'], [4.3, 3, 6, '#8d5bb0']].forEach(([x, w, h, c2], i) => { box3([x, 0, 12], [x + w, h, 14], c2); for (let r = 0; r < Math.floor(h) - 1; r++) for (let k = 0; k < 3; k++) { const a = x + .35 + k * (w - .5) / 3, y = 1.1 + r; poly3([[a, y, 11.95], [a + .45, y, 11.95], [a + .45, y + .6, 11.95], [a, y + .6, 11.95]], rnd(i * 31 + r * 7 + k) > .4 ? '#ffe08a' : '#5b3f8c', 4); } });
    ground(-4.2, -9, 4.6, 7.2, '#e8743b'); for (const [a, b] of [[[-4.1, 7], [4.5, 7]], [[-4.1, -9], [-4.1, 7]], [[4.5, -9], [4.5, 7]]]) mark(a, b, .1);
    poly3([[HX - 1.1, 0, 0], [HX + 1.1, 0, 0], [HX + 1.1, 0, HZ + 1.2], [HX - 1.1, 0, HZ + 1.2]], '#3f7fd0'); markRing(HX, 0, 1.1, .08); mark([HX - 1.1, 0], [HX - 1.1, HZ + 1.2], .08); mark([HX + 1.1, 0], [HX + 1.1, HZ + 1.2], .08); mark([HX - 1.1, 0], [HX + 1.1, 0], .08);
    for (let x = -5.6; x < 6; x += .42) line3([[x, 0, 8], [x + 1.4, 2.3, 8]], 'rgba(70,40,110,.55)', 3), line3([[x + 1.4, 0, 8], [x, 2.3, 8]], 'rgba(70,40,110,.55)', 3); bar3([-6, 2.3, 8], [7, 2.3, 8], '#9aa3c8', .08);
  };
  const hoop = (peach, sw) => {
    thing([HX, 1, HZ + 1.2], () => { bar3([HX, 0, HZ + 1.1], [HX, HY + .2, HZ + 1.1], '#5b6184', .14); bar3([HX, HY + .1, HZ + 1.1], [HX, HY + .1, HZ + .4], '#5b6184', .1); const z = HZ + .36; if (!peach) { poly3([[HX - .72, HY - .15, z], [HX + .72, HY - .15, z], [HX + .72, HY + .85, z], [HX - .72, HY + .85, z]], '#fff', 9); poly3([[HX - .24, HY + .05, z], [HX + .24, HY + .05, z], [HX + .24, HY + .42, z], [HX - .24, HY + .42, z]], null, 9); } else poly3([[HX - .72, HY - .15, z], [HX + .72, HY - .15, z], [HX + .72, HY + .85, z], [HX - .72, HY + .85, z]], '#d79a5c', 9); });
    const R = .27, P = (a, y, r) => [HX + r * Math.cos(a), HY + y, HZ + r * Math.sin(a)];
    const half = (s) => { for (let i = 0; i < 6; i++) { const a = s * i / 6 * Math.PI, b = s * (i + 1) / 6 * Math.PI; const w = y => R * (1 - .42 * y / .42) + sw * .06 * Math.sin(y * 12); line3([P(a, 0, R), P(b, -.14, w(.14)), P(a, -.28, w(.28)), P(b, -.42, w(.42))], '#fff', 5); line3([P(b, 0, R), P(a, -.14, w(.14)), P(b, -.28, w(.28)), P(a, -.42, w(.42))], '#fff', 5); } line3(Array.from({ length: 13 }, (_, i) => P(s * i / 12 * Math.PI, 0, R)), INK, 17); line3(Array.from({ length: 13 }, (_, i) => P(s * i / 12 * Math.PI, 0, R)), '#ff4b2e', 10); };
    if (!peach) { thing([HX, HY, HZ + .3], () => half(1)); thing([HX, HY, HZ - .3], () => half(-1), -.05); }
  };
  const basket = front => { if (!front) ell(0, 0, .36, .1, '#7d4a2a'); else { const b = [[-.36, 0], [-.27, -.46], [0, -.52], [.27, -.46], [.36, 0], [0, -.1]]; g.beginPath(); g.moveTo(-.36, 0); g.lineTo(-.27, -.44); g.quadraticCurveTo(0, -.56, .27, -.44); g.lineTo(.36, 0); g.ellipse(0, 0, .36, .1, 0, 0, Math.PI, true); g.closePath(); g.fillStyle = '#e0a257'; g.fill(); g.save(); g.clip(); for (let i = -4; i < 5; i++) stroke([[i * .09, .1], [i * .068, -.6]], .016, '#a86a30'); for (let y = -.45; y < 0; y += .13) stroke([[-.4, y], [0, y - .1], [.4, y]], .04, '#c4843e'); g.restore(); g.strokeStyle = INK; g.lineWidth = LW; g.stroke(); } };
  S.basketball = {
    ball: 'basket', ev: c => { const m = T(c), e = []; for (let k = 0; k * .42 < m.jump - .1; k++) e.push([.2 + k * .42, 'bounce', .8]); return [...e, [m.jump, 'whoosh', .5], [m.score, 'swish', 1], [m.score + .1, 'cheer', .55], [m.score + .45, 'bounce', .6], [m.peach + .1, 'pop', .9], [m.plop, 'thud', .8], [m.pop, 'boing', .9], [m.pop + .25, 'bark', .7]]; },
    draw(t, c, d) {
      const m = T(c); if (t < m.peach) {
        const q = ss(m.jump, m.rel + .3, t); camera([-.35 + .3 * q, 1.0 + .5 * q, -3.7 + 1.0 * q + t * .07], [.2 + .22 * q, 1.1 + .62 * q, 3], 55); court(t);
        const ap = ss(.1, m.jump, t), X = lerp(-1.05, -.02, ap), Z = lerp(0, 1.0, ap), j = clamp((t - m.jump) / (m.rel + .42 - m.jump)), y = t > m.jump ? .85 * 4 * j * (1 - j) : 0;
        const bph = ((t - .2) % .42 + .42) % .42 / .42, by = .15 + .6 * Math.abs(1 - 2 * Math.abs(bph - .5) * 1) * 0 + .62 * Math.abs(Math.cos(Math.PI * (bph - .5)) );
        const drib = { ...run(t * 11, .6), look: [.7, .1], hR: [.4, .62 + .16 * Math.abs(Math.sin(Math.PI * bph))], eR: 1, face: 'effort' };
        const shoot = { ...STAND, lean: -.05, py: .52, hL: [-.16, 1.4], hR: [.38, 1.38], fL: [-.16, .05], fR: [.1, -.02], look: [.7, .9], face: 'open', armsFront: 1 };
        const p = t < m.jump ? drib : t < m.score ? { ...mixPose(drib, shoot, ss(m.jump, m.jump + .22, t)), y } : { ...cheer(t) };
        const o = { shirt: '#7a4fe0', shorts: '#ffffff', band: '#ffd23e' }; K('kai', X, Z, p, o);
        const hold = [X + .14, y + 1.56, Z - .05]; let B; if (t < m.jump) B = [X + .45, by, Z]; else if (t < m.rel) B = mix([X + .42, .7, Z - .05], hold, ss(m.jump, m.jump + .2, t)); else if (t < m.score) B = arc3([X + .14, y + 1.56, Z], [HX, HY + .02, HZ], .75, lin(m.rel, m.score, t)); else { const u = t - m.score; B = [HX, u < .55 ? Math.max(.17, HY - 7 * u * u) : .17 + .5 * Math.abs(Math.sin((u - .55) * 6)) * Math.exp(-(u - .55) * 1.5), HZ - .1 - Math.max(0, u - .5) * .7]; }
        ballAt('basket', B, .17, t * 5, t < m.rel ? -.12 : 0); hoop(false, t > m.score ? Math.exp(-(t - m.score) * 4) * 1.5 : 0);
        // teammate in a sports wheelchair
        const wx = 1.62; K('ava', wx, 2.3, { ...idle(t), py: .43, fL: [.12, .1], fR: [.26, .1], kL: 1, kR: 1, hL: t > m.score ? [-.4, 1.35] : [-.26, .6], hR: t > m.score ? [.4, 1.35] : [.28, .6], look: [-.5, .6], face: t > m.score ? 'laugh' : 'smile', armsFront: t > m.score ? 1 : 0 }, { shirt: '#7a4fe0', shorts: '#ffffff', wheel: .4 + .5 * Math.sin(t * 2) });
        D(-1.2, 3.4, t, t > m.score ? 'stand' : 'sit', { y: t > m.score ? .3 * Math.abs(Math.sin(t * 7)) : 0, nod: .3, happy: t > m.score }); flush();
        if (t > m.score) { const s = proj([HX, HY, HZ]); burst(s[0], s[1], 230, (t - m.score) / .4, '#ffe14d', 12); }
      } else {
        const u = t - m.peach; camera([HX - .2 + u * .04, 2.05 + u * .02, .6 + u * .12], [HX, 2.3, HZ], 52); court(t); hoop(true, 0);
        const sq = Math.exp(-Math.max(0, t - m.plop) * 7) * Math.sin(Math.max(0, t - m.plop) * 30) * .12, pop = back((t - m.pop) / .3) * (t > m.pop ? 1 : 0);
        const B = arc3([HX - 1.6, 2.2, HZ - .1], [HX, HY + .06, HZ], .7, lin(m.peach + .1, m.plop, t));
        sprite([HX, HY, HZ], () => { basket(false); if (pop) { g.save(); g.beginPath(); g.rect(-1, -.05, 2, 2); g.clip(); g.translate(-.04, -.12 + .32 * pop + .015 * Math.sin(t * 14)); g.scale(1.25, 1.25); dogHead({ mouth: 1, happy: t > m.pop + .4 }); g.translate(.02, .28); g.rotate(t * 6); ball('basket', .13); g.restore(); } else if (t > m.plop) { g.translate(0, .06); ball('basket', .17, 2); } });
        if (t <= m.plop) ballAt('basket', B, .17, t * 6);
        sprite([HX, HY, HZ - .02], () => { g.scale(1 + sq, 1 - sq); basket(true); }, -.2);
        flush(); if (t > m.pop) burst(...proj([HX, HY + .3, HZ]).slice(0, 2), 330, (t - m.pop) / .4, '#fff', 12);
      }
    }
  };
}

// ------------------------------------------------------------------ tennis
{
  const T = c => { const h1 = c[1][0] + .1, h2 = h1 + .95, h3 = h2 + .95, b = c[2][0] + .55; return { h1, h2, h3: Math.min(h3, c[2][0] - .1), miss: c[2][0] + .62, pt: lerp(...c[2], .66) }; };
  const racket = () => { rod([[0, -.05], [0, .16]], '#3a3f6b', .035); g.beginPath(); g.ellipse(0, .38, .15, .2, 0, 0, TAU); g.fillStyle = 'rgba(255,255,255,.35)'; g.fill(); inside(() => g.ellipse(0, .38, .15, .2, 0, 0, TAU), () => { for (let i = -3; i < 4; i++) { stroke([[i * .045, .1], [i * .045, .7]], .008, '#fff'); stroke([[-.2, .38 + i * .055], [.2, .38 + i * .055]], .008, '#fff'); } }); ell(0, .38, .15, .2, null, .075); g.beginPath(); g.ellipse(0, .38, .15, .2, 0, 0, TAU); g.lineWidth = .035; g.strokeStyle = '#ff5a5a'; g.stroke(); };
  S.tennis = {
    ball: 'tennis', ev: c => { const m = T(c); return [[m.h1, 'pock', 1], [m.h2, 'pock', .6], [m.h3, 'pock', 1], [m.miss, 'whoosh', .6], [m.miss - .1, 'bounce', .4], [m.pt, 'ding', .9], [m.pt, 'cheer', .7]]; },
    draw(t, c, d) {
      const m = T(c); camera([-.22 + .1 * Math.sin(t * .5), 1.95 - t * .02, -3.7 + t * .08], [.02, .72, 3.5], 51);
      sky('#28b6e8', '#d6f7ff', .5); sun(900, 220, 70); cloud(150 + t * 12, 260, .9); cloud(640 + t * 9, 440, .6); ground(-90, -12, 90, 120, '#2fae7c');
      crowd(-8, 8, 12.5, 4, t, '#ff8f5a', t > m.pt ? 1 : .05, 1.3); poly3([[-9, 0, 11.6], [9, 0, 11.6], [9, 1, 11.6], [-9, 1, 11.6]], '#1f7f6e', 6);
      ground(-2.5, -3, 2.5, 9.6, '#2f6fe0'); for (const [a, b] of [[[-2.5, -3], [-2.5, 9.6]], [[2.5, -3], [2.5, 9.6]], [[-2, -3], [-2, 9.6]], [[2, -3], [2, 9.6]], [[-2.5, 9.6], [2.5, 9.6]], [[-2, 6.6], [2, 6.6]], [[0, .4], [0, 6.6]], [[-2, .4], [2, .4]]]) mark(a, b, .08);
      thing([0, .5, 3.5], () => { net3([-2.8, .05, 3.5], [2.8, .05, 3.5], [2.8, .82, 3.5], [-2.8, .82, 3.5], 36, 6, 3); poly3([[-2.8, .8, 3.5], [2.8, .8, 3.5], [2.8, .93, 3.5], [-2.8, .93, 3.5]], '#fff', 5); bar3([-2.8, 0, 3.5], [-2.8, .95, 3.5], '#3a3f6b', .1); bar3([2.8, 0, 3.5], [2.8, .95, 3.5], '#3a3f6b', .1); });
      const N = [-.12, .95, .1], F = [.75, 1.0, 5.9], bz = [1.75, .1, 5.2], out = [3.0, 1.0, 9.5];
      const B = t < m.h1 ? arc3(N, N, 0, 0).map((v, i) => i === 1 ? .95 + 1.0 * (1 - (lin(m.h1 - .8, m.h1, t) * 2 - 1) ** 2) : v) : t < m.h2 ? arc3(N, F, .8, lin(m.h1, m.h2, t)) : t < m.h3 ? arc3(F, N, .9, lin(m.h2, m.h3, t)) : t < m.miss - .1 ? arc3(N, bz, .75, lin(m.h3, m.miss - .1, t)) : t < m.miss + .6 ? arc3(bz, out, .45, lin(m.miss - .1, m.miss + .6, t)) : null;
      if (B) ballAt('tennis', B, .1, t * 9);
      const near = k => keys(t, [[k - .42, { hR: [.42, .85], iR: -.9, lean: .05, hL: [-.3, .85] }], [k - .16, { hR: [.46, 1.15], iR: -1.6, lean: .12, hL: [-.38, .95] }], [k + .03, { hR: [.36, .98], iR: -.35, lean: -.05, hL: [-.32, .8] }], [k + .2, { hR: [-.1, 1.22], iR: 1.2, lean: -.12, hL: [-.36, .8] }], [k + .5, { hR: [.42, .85], iR: -.9, lean: .05, hL: [-.3, .85] }]]);
      const hop = .05 * Math.abs(Math.sin(t * 8)); let p = { ...STAND, py: .45, y: hop, fL: [-.22, 0], fR: [.22, 0], ...near(t < (m.h1 + m.h3) / 2 ? m.h1 : m.h3) }; if (t > m.pt) p = { ...cheer(t), iR: 0 };
      K('zuri', -.55, -.1, p, { back: t < m.pt, shirt: '#ffffff', shorts: '#ff8fc4', band: '#ff8fc4', itemR: racket });
      const q = ss(m.miss - .45, m.miss + .05, t), fk = m.h2, sw = keys(t, [[fk - .3, { hR: [.45, 1.1], iR: -1.3 }], [fk, { hR: [.4, .95], iR: -.3 }], [fk + .22, { hR: [-.05, 1.15], iR: 1.1 }], [fk + .5, { hR: [.4, .8], iR: -.4 }]]);
      const fp = mixPose({ ...idle(t * 2), py: .45, y: hop, fL: [-.2, 0], fR: [.2, 0], ...sw, face: 'effort' }, { ...STAND, y: .06, rot: -1.15, hR: [.1, 1.42], hL: [-.25, 1.2], iR: 0, face: 'shock' }, q); const down = t > m.miss + .5; K('leo', lerp(.38, 1.15, q), 5.9, fp, { shirt: '#ffd23e', shorts: '#3a3f6b', itemR: racket, dir: 1 });
      if (t > m.miss) D(1.6 + (t - m.miss) * .4, 7.6, t, 'run', { }); else D(1.75, 3.0, t, 'sit', { dir: -1, nod: B ? clamp((B[2] - 3.5) * .06, -.3, .3) : 0 });
      flush(); for (const h of [m.h1, m.h3]) if (t > h) { const s = proj(N); burst(s[0], s[1], 120, (t - h) / .25, '#ffe14d', 8); } if (t > m.pt) confetti(t - m.pt, 60, W / 2, 700);
    }
  };
}

// ------------------------------------------------------------------ baseball
{
  const T = c => ({ pitch: c[1][0] + .35, hit: lerp(...c[1], .56), cut: c[2][0] - .1, safe: lerp(...c[2], .88) });
  const B4 = [[0, 0], [4, 4], [0, 8], [-4, 4]];
  const dia = t => {
    grass('#79cf4c', '#6cc241', -14, 40, 2); poly3([[0, 0, -2.2], [6.2, 0, 4], [0, 0, 10.2], [-6.2, 0, 4]], '#e9a05b'); poly3([[0, 0, 1.6], [2.9, 0, 4.2], [0, 0, 6.8], [-2.9, 0, 4.2]], '#6fc744');
    poly3(ringG(0, 0, 1.5), '#e9a05b'); poly3(ringG(0, 4, .75), '#e9a05b'); mark([0, 0], [14, 14], .1); mark([0, 0], [-14, 14], .1);
    B4.slice(1).forEach(([x, z]) => { poly3([[x, .05, z - .35], [x + .35, .05, z], [x, .05, z + .35], [x - .35, .05, z]], '#fff', 5); }); poly3([[-.24, .02, .2], [.24, .02, .2], [.24, .02, -.05], [0, .02, -.28], [-.24, .02, -.05]], '#fff', 5);
  };
  const bg = (t, h) => { sky('#ffb04a', '#fff0c2', .5); sun(820, 380, 105, '#fffbe0', 'rgba(255,240,180,'); cloud(80 + t * 12, 300, 1, '#fff4de', 'rgba(240,150,110,.35)'); };
  const wall = (t, hype) => { crowd(-12, 12, 17, 4, t, '#c2476a', hype, 2.2); poly3([[-14, 0, 16], [14, 0, 16], [14, 1.7, 16], [-14, 1.7, 16]], '#1f8a5b', 6); };
  const bat = () => { rod([[0, -.08], [0, .3], [0, .66]], '#e0a257', .05); rod([[0, .42], [0, .68]], '#e0a257', .085); rod([[0, .44], [0, .66]], '#efbd7c', .05, 0); };
  S.baseball = {
    ball: 'baseball', ev: c => { const m = T(c); return [[m.pitch, 'whoosh', .4], [m.hit - .12, 'whoosh', .6], [m.hit, 'crack', 1], [m.hit + .15, 'cheer', .8], ...Array.from({ length: 9 }, (_, i) => [m.cut + .15 + i * .24, 'step', .4]), [m.safe - .25, 'slide', .8], [m.safe + .05, 'cheer', .9]]; },
    draw(t, c, d) {
      const m = T(c), kit = { shirt: '#e2413b', shorts: '#ffffff', long: 1, gear: 'helmet', gearCol: '#3057c9', sleeve: 0 };
      if (t < m.cut) {
        const a = t - m.hit, z = a > 0 ? ss(0, .7, a) : 0; camera([-.3, 1.1 + .25 * z, -3.3 + t * .16], [-.2, .98 + .6 * z, 3], 51); bg(t); dia(t); wall(t, a > 0 ? 1 : .1);
        const con = [.26, .78, .05], P = [.3, 1.15, 3.9], B = t < m.pitch ? null : a < 0 ? arc3(P, con, .15, lin(m.pitch, m.hit, t)) : arc3(con, [1.6, 7.5, 22], 1.2, clamp(a / 1.1)); if (B) { if (a > 0) thing(B, () => trail(Array.from({ length: 9 }, (_, i) => arc3(con, [1.6, 7.5, 22], 1.2, clamp(a / 1.1 - .2 + i * .025))), .12), .1); ballAt('baseball', B, .095 + (a > 0 ? .1 : 0), t * 12); }
        const p = keys(t, [[m.hit - .5, { ...STAND, py: .44, fL: [-.24, 0], fR: [.22, 0], hL: [-.4, .78], hR: [-.37, .85], iR: .25 + .1 * Math.sin(t * 9), look: [.8, 0], lean: 0, face: 'effort', armsFront: 1 }], [m.hit - .18, { ...STAND, py: .44, fL: [-.24, 0], fR: [.3, .08], hL: [-.46, .8], hR: [-.43, .87], iR: .75, look: [.8, 0], lean: -.12, face: 'effort', armsFront: 1 }], [m.hit, { ...STAND, py: .44, fL: [-.24, 0], fR: [.32, 0], hL: [.2, .72], hR: [.28, .74], iR: -1.55, look: [.8, 0], lean: .06, face: 'effort', armsFront: 1 }], [m.hit + .2, { ...STAND, py: .47, fL: [-.2, .02], fR: [.3, 0], hL: [-.3, .84], hR: [-.36, .88], iR: -5.2, look: [.8, .7], lean: -.05, face: 'open', armsFront: 1 }]]);
        K('leo', -.5, .1, p, { ...kit, itemR: bat });
        const th = lin(m.pitch - .45, m.pitch + .1, t); K('ava', .15, 4.0, { ...idle(t), hR: [.3 * Math.cos(2.6 - th * 3) + .05, 1.0 + .38 * Math.sin(2.6 - th * 3)], fR: [.13, th > 0 && th < .7 ? .25 : 0], face: a > 0 ? 'shock' : 'effort', look: a > 0 ? [.4, 1] : [0, 0] }, { shirt: '#3aa8ff', shorts: '#fff', long: 1, gear: 'cap', gearCol: '#2857b8' });
        D(1.0, 1.3, t, 'sit', { dir: a > 0 ? 1 : -1, nod: a > 0 ? .4 : 0, cap: '#e2413b' }); flush(); if (a > 0) { const s = proj(con); burst(s[0], s[1], 380, a / .4, '#ffe14d', 14); if (a < .07) { g.fillStyle = `rgba(255,255,255,${.6 * (1 - a / .07)})`; g.fillRect(0, 0, W, H); } }
      } else {
        const k = clamp((t - m.cut) / (m.safe - m.cut)) * 4, i = Math.min(3, Math.floor(k)), f = k >= 4 ? 1 : k - i, A = B4[i], C = B4[(i + 1) % 4], x = lerp(A[0], C[0], f), z = lerp(A[1], C[1], f), e = ss(m.safe - .9, m.safe, t);
        camera([.3 * Math.sin(t), lerp(8.8, 1.7, e), lerp(-5.2, -4.0, e)], [0, lerp(-.6, .85, e), lerp(4.4, 1.6, e)], lerp(56, 50, e)); bg(t); dia(t); wall(t, 1);
        const dir = C[0] > A[0] ? 1 : -1, sl = ss(m.safe - .3, m.safe - .08, t), big = lerp(1.65, 1, e);
        const p = t > m.safe + .05 ? cheer(t) : mixPose({ ...run(t * 22), face: 'open' }, { ...STAND, py: .16, lean: -.95, fR: [.55, .06], fL: [.42, .1], hL: [-.6, .5], hR: [.1, .85], look: [.6, .3], face: 'laugh' }, sl);
        shadow(x, z, .33 * big); sprite([x, 0, z], () => { g.scale(big, big); kid('leo', p, { ...kit, dir, back: z > 0 && i === 0 && 0 }); });
        const bx = B4.slice(1); [['ava', .75, 4.4], ['kai', -.8, 8.6], ['mia', 4.7, 4.5]].forEach(([n, X, Z], q) => { shadow(X, Z, .3 * big); sprite([X, 0, Z], () => { g.scale(big, big); kid(n, { ...idle(t, q), look: [clamp((x - X) * .4, -1, 1), clamp((4 - z) * -.2, -1, 1)], face: q ? 'open' : 'shock' }, { shirt: '#3aa8ff', shorts: '#fff', long: 1, gear: 'cap', gearCol: '#2857b8' }); }); });
        const kb = Math.max(0, k - .42), ib = Math.min(3, Math.floor(kb)), fb = kb - ib, a1 = B4[ib], c1 = B4[(ib + 1) % 4], dx = lerp(a1[0], c1[0], fb), dz = lerp(a1[1], c1[1], fb); const done = t > m.safe + .1; shadow(done ? 1.05 : dx, done ? .2 : dz, .35 * big); sprite([done ? 1.05 : dx, 0, done ? .2 : dz], () => { g.scale(big, big); dog(t, done ? 'stand' : 'run', { dir: done ? -1 : c1[0] > a1[0] ? 1 : -1, cap: '#e2413b', happy: done, y: done ? .25 * Math.abs(Math.sin(t * 7)) : 0 }); });
        for (let n = 0; n < 7; n++) { const u = ((t * 3 + n / 7) % 1); sprite([x - dir * (.2 + u * .7), .1 + u * .25, z + .1], () => { g.globalAlpha = (1 - u) * .8; ell((rnd(n) - .5) * .3, 0, (.09 + .14 * u) * big * (1 + sl), (.08 + .12 * u) * big, '#f6cf9b', .012); }); }
        flush(); if (t > m.safe) confetti(t - m.safe, 80);
      }
    }
  };
}

// ------------------------------------------------------------------ swimming
{
  const T = c => ({ touch: lerp(...c[2], .72), go: .1 });
  const LX = [-.9, 0, .9];
  S.swimming = {
    ball: 'beach', ev: c => { const m = T(c); return [[0, 'splash', .8], ...Array.from({ length: 11 }, (_, i) => [.3 + i * .4, 'paddle', .55]).filter(e => e[0] < m.touch), [m.touch, 'splash', .9], [m.touch + .05, 'ding', .8], [m.touch + .1, 'cheer', .8], [m.touch + .45, 'bark', .7]]; },
    draw(t, c, d) {
      const m = T(c), q = ss(m.touch - 1.2, m.touch, t); camera([lerp(-.45, 0, q), lerp(2.2, 1.95, q), -5.15 + .09 * t], [0, lerp(.62, .5, q), 1.2], 48);
      const wl = g.createLinearGradient(0, 0, 0, H * .4); wl.addColorStop(0, '#0e7fa8'); wl.addColorStop(1, '#7fe3e6'); g.fillStyle = wl; g.fillRect(0, 0, W, H);
      ground(-12, -9, 12, 26, '#eafcff'); for (let i = -6; i < 7; i++) { const x = i * 1.6; poly3([[x, 2.6, 26], [x + 1.2, 2.6, 26], [x + 1.2, 5.2, 26], [x, 5.2, 26]], '#d9fbff', 5); }
      crowd(-11, 11, 22, 3, t, '#ff9d5a', t > m.touch ? 1 : .2, 1.1);
      ground(-1.62, -1.1, 1.62, 19, '#19b9dd'); ground(-1.62, 6, 1.62, 19, 'rgba(120,235,245,.35)'); for (const x of LX) { ground(x - .1, -.6, x + .1, 18, 'rgba(10,80,150,.35)'); }
      for (let i = 0; i < 46; i++) { const z = ((rnd(i) * 19 + t * .5) % 19) - .8, x = -1.4 + rnd(i + 70) * 2.8, w = .1 + .14 * rnd(i + 5); line3(Array.from({ length: 7 }, (_, k) => [x + w * (k / 6 - .5) * 2, 0, z + .05 * Math.sin(k * 1.6 + t * 4 + i)]), 'rgba(255,255,255,.6)', 5); }
      for (const x of [-1.62, 1.62]) { poly3([[x, 0, -1.1], [x, 0, 19], [x + Math.sign(x) * .3, .02, 19], [x + Math.sign(x) * .3, .02, -1.1]], '#ff9d5a', 5); }
      for (const x of [-.49, .49]) for (let z = 18; z > -.9; z -= .32) { const s = proj([x, .02 + .02 * Math.sin(z * 3 + t * 5), z]); g.beginPath(); g.ellipse(s[0], s[1], .065 * s[2], .05 * s[2], 0, 0, TAU); g.fillStyle = Math.round(z / .32) % 6 < 3 ? '#ff4b4b' : '#ffffff'; g.fill(); g.lineWidth = Math.min(5, s[2] * .02); g.strokeStyle = INK; g.stroke(); }
      const wash = (x, z, a) => { for (let n = 0; n < 12; n++) { const u = (t * 2.2 + n / 12) % 1; sprite([x + (rnd(n) - .5) * .6, u * .1, z + .2 + u * 1.1], () => { g.globalAlpha = 1 - u; ell(0, 0, .1 + .1 * u, .07 + .06 * u, '#ffffff', .01); }); } };
      const done = t > m.touch, zz = [lerp(5.6, .3, ss(-1, m.touch + .5, t)), lerp(5.0, -.2, ss(-1, m.touch + .3, t)), lerp(6.0, -.55, ss(-1, m.touch, t))];
      const sw = (n, x, z, k, cc) => { wash(x, z, 1); sprite([x, 0, z], () => { // front crawl seen from the wall
        const ph = t * 7.8 + k, fin = done && n === 'ava', roll = Math.sin(ph) * .14; ell(0, .0, .5, .13, 'rgba(255,255,255,.85)', 0);
        g.save(); g.beginPath(); g.rect(-2, 0, 4, 3); g.clip();
        for (const s of [-1, 1]) { const a = ph + (s > 0 ? Math.PI : 0), up = Math.sin(a); if (up > 0) { const h = [s * (.3 + .1 * Math.cos(a)) + .0, .62 * up]; rod([[s * .2, 0], [s * .46, .34 * up], h], KIDS[n].skin, .1); ell(h[0], h[1], .07, .07, KIDS[n].skin); } }
        g.restore(); g.save(); g.beginPath(); g.rect(-2, .0, 4, 3); g.clip(); g.translate(0, .2); g.rotate(roll); head({ ...KIDS[n], gear: 'swim', gearCol: cc }, { ...STAND, face: 'open', look: [0, 0] }, [0, 0]); g.restore(); stroke([[-.4, .01], [-.2, -.03], [0, .015], [.2, -.03], [.4, .01]], .05, '#fff');
      }); };
      sw('mia', LX[0], zz[0], 0, '#ff5fa8'); sw('kai', LX[1], zz[1], 1.6, '#ffd23e');
      wash(LX[2], zz[2]); sprite([LX[2], 0, zz[2]], () => { const ph = t * 13; g.scale(-1.35, 1.35); ell(0, 0, .42, .1, 'rgba(255,255,255,.85)', 0); g.save(); g.beginPath(); g.rect(-2, 0, 4, 3); g.clip(); const up = done ? .22 + .12 * Math.abs(Math.sin((t - m.touch) * 7)) : .16 + .02 * Math.sin(ph); for (const s of [0, Math.PI]) { const y = Math.max(-.1, .13 * Math.sin(ph + s)); rod([[.05, 0], [.3, y]], FUR, .08); } g.translate(0, up); dogHead({ mouth: 1, happy: done, cap: '#3aa8ff', ear: .05 * Math.sin(ph) }); g.restore(); stroke([[-.36, .01], [-.15, -.02], [.1, .01], [.36, -.01]], .04, '#fff'); });
      thing([0, 0, -1.15], () => { box3([-3.4, -.25, -1.75], [3.4, .1, -1.1], '#ffffff', 6); for (let i = 0; i < 17; i++) ground(-3.4 + i * .4, -1.75, -3.2 + i * .4, -1.1, i % 2 ? '#23a6d8' : '#bff3ff', .105); }); flush();
      if (done) { const s = proj([LX[2], .1, -.8]); burst(s[0], s[1], 300, (t - m.touch) / .45, '#ffffff', 14); for (let i = 0; i < 16; i++) { const u = t - m.touch - rnd(i) * .1, a = Math.PI * (.15 + .7 * rnd(i + 3)), v = 700 + 500 * rnd(i + 8); if (u > 0 && u < .8) { g.beginPath(); g.arc(s[0] + Math.cos(a) * v * u, s[1] - Math.sin(a) * v * u + 1500 * u * u, 13 * (1 - u * .8), 0, TAU); g.fillStyle = '#bff3ff'; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); } } confetti(t - m.touch, 60); }
    }
  };
}

// ------------------------------------------------------------------ running
{
  const T = c => ({ go: c[3][0] + .04, win: lerp(...c[4], .55) });
  const LZ = [0, 1.05, 2.1], R = [['ava', { shirt: '#ff5fa8', shorts: '#3a3f6b' }], ['zuri', { shirt: '#28c79a', shorts: '#14495e' }], ['leo', { shirt: '#3aa8ff', shorts: '#22336b' }]];
  S.running = {
    ball: 'medal', ev: c => { const m = T(c); return [[c[1][0], 'tick', .6], [c[2][0], 'tick', .6], [m.go, 'pop', 1], ...Array.from({ length: 16 }, (_, i) => [m.go + .15 + i * .145, 'step', .45]).filter(e => e[0] < m.win), [m.win, 'swish', .9], [m.win + .05, 'cheer', 1]]; },
    draw(t, c, d) {
      const m = T(c), v = 6.4, u = Math.max(0, t - m.go), WX = (m.win - m.go) * v - .35, X = i => { const s = [.93, 1.0, .965][i]; let x = v * s * u - .25 * Math.min(u, .35) * v * .5; if (t > m.win) { const e = t - m.win; x = v * s * (m.win - m.go) - .35 + 2.1 * (1 - Math.exp(-e * 2.4)); } return x; };
      const lead = X(1) * .5 + X(0) * .5, q = ss(m.go, m.go + .7, t), cx = lead + lerp(.75, 1.05, q); camera([cx + lerp(.9, .55, q), lerp(1.05, 1.25, q), lerp(-3.3, -4.3, q)], [cx - lerp(.6, .75, q), lerp(.75, .95, q), 1.2], 52);
      sky('#5a6cf0', '#ffd3e6', .5); sun(200, 300, 85, '#fff6d0'); for (let i = 0; i < 4; i++) cloud(((i * 420 - cx * 22) % 1500 + 1500) % 1500 - 250, 230 + 130 * (i % 2), .8 - .1 * i);
      ground(-90, -20, 90, 120, '#68c84f'); const x0 = Math.floor(cx / 24) * 24; crowd(Math.max(-12, cx - 14), cx - (-14), 9.5, 4, t, '#7a55d8', t > m.win ? 1 : t > m.go ? .6 : .05, 1.5);
      poly3([[cx - 20, 0, 8.6], [cx + 20, 0, 8.6], [cx + 20, 1.05, 8.6], [cx - 20, 1.05, 8.6]], '#fff', 6); for (let i = Math.floor(cx - 10); i < cx + 10; i += 1) if (i % 2 === 0) poly3([[i, 0, 8.58], [i + 1, 0, 8.58], [i + 1, 1.05, 8.58], [i, 1.05, 8.58]], '#ffd23e', 5);
      ground(-60, -1.7, 90, 4.0, '#e2603f'); ground(-60, -.52, 90, .52, '#d9543a'); ground(-60, 1.58, 90, 2.62, '#d9543a'); for (const z of [-1.6, -.52, .52, 1.58, 2.62, 3.7]) mark([-60, z], [90, z], .07);
      mark([.42, -1.6], [.42, 3.7], .12); for (let k = 0; k < 3; k++) for (let i = 0; i < 16; i++) ground(WX + .42 + k * .2, -1.6 + i * .33, WX + .62 + k * .2, -1.27 + i * .33, (i + k) % 2 ? '#2a2338' : '#fff');
      const rib = t > m.win ? t - m.win : 0;
      thing([WX, 0, 3.8], () => { bar3([WX + .5, 0, 3.8], [WX + .5, 2.6, 3.8], '#ffd23e', .12); for (let r = 0; r < 4; r++) for (let q2 = 0; q2 < 6; q2++) { const P2 = (x, y) => [WX + .56 + x * .2, 2.55 - y * .2 + .05 * Math.sin(x * 1.2 + t * 7), 3.8]; poly3([P2(q2, r), P2(q2 + 1, r), P2(q2 + 1, r + 1), P2(q2, r + 1)], (r + q2) % 2 ? INK : '#fff', 2); } });
      thing([WX, 0, -1.2], () => bar3([WX + .5, 0, -1.2], [WX + .5, .95, -1.2], '#ffd23e', .08));
      if (!rib) thing([WX + .5, 1, 1], () => line3([[WX + .5, .85, -1.2], [WX + .5, .85, 3.8]], '#ff3b5c', 14)); else sprite([X(1) + .18, .85, LZ[1] - .1], () => { for (const s of [-1, 1]) rod(Array.from({ length: 6 }, (_, i) => [-i * .2, s * i * .06 + .07 * Math.sin(i * 1.3 + t * 16 + s)]), '#ff3b5c', .05, .02); }, -.1);
      R.forEach(([n, o], i) => { const ready = { ...STAND, py: .3, lean: 1.0, px: -.12, hL: [.42, .06], hR: [.5, .06], fL: [-.42, .02], fR: [-.05, 0], kL: 1, kR: 1, eL: -1, eR: -1, look: [.7, .1] }, set = { ...ready, py: .47, lean: 1.25, face: 'effort' };
        const st = { ...idle(t * 1.4, i), look: [.4, 0] }; let p = keys(t, [[c[1][0] - .35, st], [c[1][0], ready], [c[2][0], ready], [c[2][0] + .2, set]]); if (t > m.go) p = mixPose(set, { ...run(t * 21 + i * 1.3, 1.15), face: i ? 'open' : 'effort' }, ss(m.go, m.go + .16, t)); if (t > m.win + .75) p = { ...cheer(t, i) }; K(n, X(i), LZ[i], p, { ...o, band: ['#ffd23e', '#fff', '#ffd23e'][i] });
        if (t > m.go && t < m.win + .5) for (let k = 0; k < 4; k++) { const w = (t * 4 + k / 4) % 1; sprite([X(i) - .3 - w * .7, .06 + w * .2, LZ[i] + .05], () => { g.globalAlpha = 1 - w; ell(0, 0, .06 + .1 * w, .05 + .08 * w, '#ffd6c2', .01); }); } });
      D(t < m.go ? -.75 : X(1) - .95, -.95, t, t < m.go ? 'sit' : 'run', { happy: t > m.win }); flush();
      if (t > m.go && t < m.win) { g.globalAlpha = .55; for (let i = 0; i < 9; i++) { const y = 250 + rnd(i) * 1300, x = W * 1.4 - ((t * 3200 + rnd(i + 30) * 2200) % (W * 2.2)); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 300, y); g.strokeStyle = '#fff'; g.lineWidth = 7; g.lineCap = 'round'; g.stroke(); } g.globalAlpha = 1; }
      if (t > m.go) burst(W * .5, H * .42, 420, (t - m.go) / .3, '#fff', 14); if (t > m.win) confetti(t - m.win, 110);
    }
  };
}

// ------------------------------------------------------------------ ice hockey
{
  const T = c => ({ shot: lerp(...c[2], .33), goal: lerp(...c[2], .52) });
  const GX = 1.05, GZ = 6.8;
  S.icehockey = {
    ball: 'puck', ev: c => { const m = T(c); return [...Array.from({ length: 6 }, (_, i) => [.35 + i * .48, 'skate', .6]).filter(e => e[0] < m.shot - .3), [m.shot, 'crack', .7], [m.goal, 'net', .8], [m.goal + .05, 'horn', .7], [m.goal + .1, 'cheer', .9], [m.goal + .7, 'slide', .5]]; },
    draw(t, c, d) {
      const m = T(c), f = ss(m.shot - .2, m.goal, t); camera([lerp(-.9, -.25, f) + t * .03, lerp(1.25, 1.45, f), lerp(-3.9, -2.4, f) + t * .06], [lerp(.0, .55, f), .92, 4], 51);
      const b = g.createLinearGradient(0, 0, 0, H * .55); b.addColorStop(0, '#1d2466'); b.addColorStop(1, '#5a6fd6'); g.fillStyle = b; g.fillRect(0, 0, W, H);
      const on = t > m.goal; for (let i = 0; i < 4; i++) { const x = 130 + i * 275, a = Math.sin(t * 1.2 + i) * .12; g.save(); g.translate(x, 60); g.rotate(a); const l = g.createLinearGradient(0, 0, 0, 1050); l.addColorStop(0, 'rgba(255,255,220,.45)'); l.addColorStop(1, 'rgba(255,255,220,0)'); g.beginPath(); g.moveTo(-26, 0); g.lineTo(-210, 1050); g.lineTo(210, 1050); g.lineTo(26, 0); g.fillStyle = l; g.fill(); g.restore(); ell(x, 60, 46, 28, '#fffbe0', 7); }
      crowd(-9, 9, 11.6, 5, t, '#3b46a8', on ? 1 : .15, 1.6); ground(-60, -12, 60, 10.6, '#e6f7ff');
      for (let i = 0; i < 26; i++) { const x = (rnd(i) - .5) * 9, z = -1.5 + rnd(i + 33) * 11, l = .5 + rnd(i + 4); line3(Array.from({ length: 7 }, (_, k) => [x + l * k / 6, 0, z + .3 * Math.sin(k * .5 + i)]), 'rgba(120,180,230,.55)', 4); }
      mark([-30, 3.4], [30, 3.4], .2, '#3f7ff0'); mark([-30, GZ], [30, GZ], .1, '#ff4b5c'); poly3(ringG(GX, GZ, 1.35, 0, Math.PI, TAU), '#a9dcff', 0); markRing(GX, GZ, 1.35, .08, '#ff4b5c', Math.PI, TAU); markRing(-2.3, 5.2, 1, .08, '#ff4b5c'); poly3(ringG(-2.3, 5.2, .14), '#ff4b5c');
      poly3([[-30, 0, 10.6], [30, 0, 10.6], [30, 1.05, 10.6], [-30, 1.05, 10.6]], '#ffffff', 6); poly3([[-30, 0, 10.58], [30, 0, 10.58], [30, .22, 10.58], [-30, .22, 10.58]], '#ffd23e', 4); poly3([[-30, 1.05, 10.6], [30, 1.05, 10.6], [30, 1.18, 10.6], [-30, 1.18, 10.6]], '#3f7ff0', 5); 
      const bx = on ? Math.exp(-(t - m.goal) * 4) * Math.cos((t - m.goal) * 14) : 0; thing([GX, .5, GZ + 1], () => { net3([GX - .85, 0, GZ + .8], [GX + .85, 0, GZ + .8], [GX + .85, 1.2, GZ + .5], [GX - .85, 1.2, GZ + .5], 12, 8, 3, [0, 0, .5 * bx]); }); thing([GX, .5, GZ], () => { for (const s of [-1, 1]) bar3([GX + s * .85, 0, GZ], [GX + s * .85, 1.2, GZ], '#ff4b5c', .1); bar3([GX - .85, 1.2, GZ], [GX + .85, 1.2, GZ], '#ff4b5c', .1); });
      sprite([GX, 2.0, 10.4], () => { if (on) { g.globalAlpha = .4 + .3 * Math.sin(t * 25); ell(0, .1, .75, .75, '#ff4b4b', 0); g.globalAlpha = 1; } shape([[-.2, -.1], [-.2, .15], [0, .32], [.2, .15], [.2, -.1]], on && Math.sin(t * 25) > -.3 ? '#ff5a4b' : '#a83248', .04); rod([[-.26, -.12], [.26, -.12]], '#8890b0', .1); }, -.5);
      const gl = ss(m.shot + .02, m.goal, t); K('kai', GX - .1 - .3 * gl, GZ - .45, { ...idle(t * 2), py: .4, fL: [-.32, 0], fR: [.32, 0], hL: [-.42, .7 + .3 * gl], hR: [.42, .6], look: on ? [.9, -.9] : [-.5, 0], face: on ? 'shock' : 'effort' }, { shirt: '#ffd23e', shorts: '#3a3f6b', long: 1, sleeve: 1, gear: 'helmet', gearCol: '#ffd23e', cage: 1, glove: '#6b4630', skate: 1, itemR: () => rod([[0, .15], [.05, -.52], [-.2, -.55]], '#e0a257', .06) });
      // skater glides an S-curve, winds up, slaps the puck
      const gp = ss(.0, m.shot, t), x = lerp(-1.25, -.35, gp) + .38 * Math.sin(gp * 5) * (1 - gp), z = lerp(-.6, 1.9, gp), ph = t * 6.5, sk = Math.sin(ph);
      let p = { ...STAND, py: .42, lean: .42, fL: [-.12 - .34 * Math.max(0, sk), .06 + .16 * Math.max(0, sk)], fR: [.12 - .34 * Math.max(0, -sk), .06 + .16 * Math.max(0, -sk)], kL: 1, kR: 1, hL: [.08, .62], hR: [.34, .54], iR: 0, look: [.7, .1], face: 'effort', armsFront: 1 }; const base = { ...p, fL: [-.24, .06], fR: [.2, .06] };
      if (t > m.shot - .4) p = keys(t, [[m.shot - .4, base], [m.shot - .14, { ...base, lean: -.05, hL: [-.14, .74], hR: [-.36, .8], iR: -1.7 }], [m.shot, { ...base, lean: .4, hL: [.1, .62], hR: [.36, .54], iR: .1 }], [m.shot + .16, { ...base, lean: .1, hL: [.18, .7], hR: [.46, .76], iR: 1.6, face: 'open' }], [m.goal + .15, { ...base, lean: 0, py: .47, hL: [.0, .7], hR: [.42, .78], iR: 1.2, face: 'open' }]]); if (t > m.goal + .2) p = { ...cheer(t), y: .1 * Math.abs(Math.sin(t * 6)), fL: [-.18, .06], fR: [.18, .06], iR: 2.6 };
      K('mia', x, z, p, { shirt: '#e23b5c', shorts: '#2c2f55', long: 1, sleeve: 1, gear: 'helmet', gearCol: '#e23b5c', glove: '#2c2f55', skate: 1, itemR: () => { rod([[-.05, .16], [.0, 0], [.16, -.5]], '#e0a257', .045); rod([[.16, -.5], [.4, -.52]], '#3a3f6b', .06); } });
      if (t < m.shot) for (let k = 0; k < 5; k++) { const w = (t * 3 + k / 5) % 1; sprite([x - .3 - w * .5, .05 + .2 * w, z], () => { g.globalAlpha = 1 - w; ell(0, 0, .05 + .06 * w, .05 + .05 * w, '#fff', .01); }); }
      const s0 = [x + .56, .04, z - .05], s1 = [GX + .45, .3, GZ + .35], k = lin(m.shot, m.goal, t), P = t < m.shot ? s0 : on ? [s1[0], .04, s1[2]] : mix(s0, s1, k); if (k > 0 && k < 1) thing(P, () => trail(Array.from({ length: 8 }, (_, i) => mix(s0, s1, Math.max(0, k - .4 + i * .057))), .1, 'rgba(63,127,240,.8)'), .1); shadow(P[0], P[2], .13, .25); sprite(P, () => { g.beginPath(); g.ellipse(0, 0, .12, .05, 0, 0, TAU); g.rect(-.12, 0, .24, .06); ell(0, 0, .12, .05, '#22233a', .02); ell(0, .055, .12, .05, '#474667', .02); }, -.1);
      const dq = lin(m.goal + .3, d + .4, t); if (dq > 0) { const xx = lerp(-3.2, 2.2, dq); K('zuri', -90, 5, STAND); shadow(xx, .1, .4); sprite([xx, 0, .1], () => { g.translate(0, .08); g.scale(1.3, 1.3); dog(t * .4, 'stand', { rot: Math.PI + .25 * Math.sin(t * 9), happy: true, y: .02 }); }); } else D(-1.6, 4.4, t, 'sit', { nod: .1 });
      flush(); for (let i = 0; i < 40; i++) { const y = (rnd(i) * H + t * (90 + 80 * rnd(i + 5))) % H; g.beginPath(); g.arc((rnd(i + 60) * W + 40 * Math.sin(t + i)) % W, y, 4 + 5 * rnd(i + 9), 0, TAU); g.fillStyle = 'rgba(255,255,255,.75)'; g.fill(); } if (on) confetti(t - m.goal, 70, 700, 700);
    }
  };
}

// ------------------------------------------------------------------ gymnastics
{
  const T = c => { const [a, b] = c[1]; return { cw: a - .1, cw2: lerp(a, b, .56), flip: lerp(a, b, .6), land: c[2][0] + .02, wob: c[2][0] + .5, ok: lerp(...c[2], .8), fall: c[3][0] + .1, sit: c[3][0] + .55 }; };
  S.gymnastics = {
    ball: 'star', ev: c => { const m = T(c); return [[m.cw, 'whoosh', .7], [m.cw + .5, 'whoosh', .5], [m.flip, 'boing', .8], [m.land, 'thud', .8], [m.wob, 'wobble', .7], [m.sit, 'thud', .9], [m.sit + .05, 'slide', .2], [m.sit + .35, 'ding', .8], [m.sit + .4, 'cheer', .9]]; },
    draw(t, c, d) {
      const m = T(c), z = ss(m.land - .1, m.wob + .3, t); camera([.1 * Math.sin(t * .7), 1.35, lerp(-4.8, -3.35, z) + t * .03], [0, lerp(1.12, .9, z), 2], 50);
      const b = g.createLinearGradient(0, 0, 0, H * .6); b.addColorStop(0, '#8b4fe0'); b.addColorStop(1, '#ffb3e0'); g.fillStyle = b; g.fillRect(0, 0, W, H);
      ground(-40, -12, 40, 10, '#f7c98b'); for (let i = -14; i < 15; i++) line3([[i * .8, 0, -8], [i * .8, 0, 9]], 'rgba(150,80,60,.35)', 3); poly3([[-20, 0, 9], [20, 0, 9], [20, 9, 9], [-20, 9, 9]], '#c98cf2', 0); for (let i = -5; i < 6; i++) { poly3([[i * 2, 0, 8.98], [i * 2 + 1, 0, 8.98], [i * 2 + 1, 9, 8.98], [i * 2, 9, 8.98]], '#bd7dea'); }
      for (const x of [-2.6, 2.6]) { poly3([[x - .9, 2.7, 8.9], [x + .9, 2.7, 8.9], [x + .9, 5.0, 8.9], [x - .9, 5.0, 8.9]], '#bff3ff', 9); poly3([[x - .9, 2.7, 8.9], [x - .2, 2.7, 8.9], [x + .5, 5, 8.9], [x - .2, 5, 8.9]], 'rgba(255,255,255,.55)'); }
      line3(Array.from({ length: 25 }, (_, i) => [-6 + i * .5, 5.9 - .5 * Math.abs(Math.sin(i * .52)), 8.5]), INK, 6); for (let i = 0; i < 24; i++) { const x = -6 + i * .5, y = 5.9 - .5 * Math.abs(Math.sin(i * .52)); poly3([[x, y, 8.5], [x + .4, y, 8.5], [x + .2, y - .45, 8.5]], CF[i % 5], 5); }
      // rings and a beam in the background
      thing([-3, 0, 7], () => { for (const x of [-3.1, -2.4]) { line3([[x, 9, 7], [x, 2.6, 7]], '#fff2', 1); line3([[x, 9, 7], [x, 2.5, 7]], INK, 6); const s = proj([x, 2.35, 7]); g.beginPath(); g.arc(s[0], s[1], .16 * s[2], 0, TAU); g.lineWidth = 15; g.strokeStyle = INK; g.stroke(); g.lineWidth = 8; g.strokeStyle = '#ffd23e'; g.stroke(); } }); thing([2.8, 0, 6.6], () => { bar3([1.9, 0, 6.4], [1.9, .9, 6.4], '#8890b0', .12); bar3([4.4, 0, 6.4], [4.4, .9, 6.4], '#8890b0', .12); box3([1.5, .9, 6.2], [4.9, 1.1, 6.6], '#ff8f5a'); });
      box3([-2.9, 0, -.95], [2.9, .12, 3.2], '#3f7ff0', 7); poly3(quadG(-2.5, -.6, 2.5, 2.8, .121), '#5f9bff'); poly3(ringG(0, .4, .75, .122), '#8fbcff');
      const X = keys(t, [[m.cw, -.95], [m.cw2, .25], [m.land, 0]]), cw = lin(m.cw, m.cw2, t), fl = lin(m.flip, m.land, t); let p, o = {};
      const wob = Math.sin((t - m.land) * 11) * (t < m.ok ? .5 : .12), W2 = { hL: [-.5, 1.3], hR: [.5, 1.3] };
      if (t < m.cw) p = { ...idle(t), hL: [-.42, 1.28], hR: [.42, 1.28], look: [.5, 0] };
      else if (t < m.cw2) p = { ...STAND, rot: -TAU * cw, y: .12 * Math.sin(Math.PI * cw), hL: [-.42, 1.36], hR: [.42, 1.36], fL: [-.42, .06], fR: [.42, .06], face: 'happy' };
      else if (t < m.land) { const tk = Math.sin(Math.PI * clamp(fl * 1.1)); p = { ...mixPose({ ...STAND, hL: [-.3, 1.35], hR: [.3, 1.35] }, { ...STAND, hL: [.18, .6], hR: [.24, .6], fL: [.1, .42], fR: [.18, .42], kL: 1, kR: 1, lean: .3 }, ss(.1, .4, fl) * (1 - ss(.7, .95, fl))), y: 1.15 * 4 * fl * (1 - fl), rot: -TAU * ss(.05, .97, fl), face: 'open' }; }
      else if (t < m.fall) { const im = Math.exp(-(t - m.land) * 7); p = { ...STAND, py: .5 - .16 * im, sq: 1 - .1 * im, rot: wob * .5 * ss(m.land + .15, m.wob, t) * (t < m.ok ? 1 : .25), hL: [-.5, 1.1 + .35 * Math.sin((t - m.land) * 15)], hR: [.5, 1.1 - .35 * Math.sin((t - m.land) * 15)], fL: [-.12, .0], fR: [.12, t < m.ok ? .12 * Math.max(0, wob * 2) : 0], look: [-wob, -.4], face: t < m.ok ? 'effort' : 'smile' }; if (t > m.ok) p = mixPose(p, { ...STAND, hL: [-.46, 1.24], hR: [.46, 1.24], face: 'happy' }, ss(m.ok, m.ok + .2, t)); }
      else { const k = ss(m.fall, m.sit, t), im = t > m.sit ? Math.exp(-(t - m.sit) * 8) * .15 : 0; p = mixPose({ ...STAND, hL: [-.46, 1.24], hR: [.46, 1.24] }, { ...STAND, py: .12, sq: 1 - im, lean: -.06, fL: [-.42, .02], fR: [.42, .02], hL: [-.38, .16], hR: [.38, .16], kL: 1, kR: -1, face: 'shock' }, k); if (t > m.sit + .3) p = { ...p, face: 'laugh', hL: [-.36, .95 + .05 * Math.sin(t * 14)], hR: [.36, .95 - .05 * Math.sin(t * 14)] }; }
      K('ava', X, .4, p, { shirt: '#ff5fa8', shorts: '#ff5fa8', barefoot: 1, gy: .12 });
      // Biscuit nails it: flips in and lands perfectly next to Ava
      const f2 = lin(m.fall + .1, m.sit + .3, t), dn = f2 >= 1; if (f2 > 0) { const xx = lerp(2.6, .82, f2); shadow(xx, .1, .3, .28, .12); sprite([xx, .12, .1], () => { g.scale(1.15, 1.15); dog(t, dn ? 'sit' : 'stand', { dir: -1, rot: TAU * f2, y: 1.0 * 4 * f2 * (1 - f2), happy: dn }); }); } else D(1.35, 1.7, t, 'sit', { dir: -1, gy: .12, nod: .1 });
      [['kai', -1.55, 2.5], ['mia', -.75, 2.75], ['leo', .7, 2.75]].forEach(([n, x, zz], i) => { const hy = t > m.sit + .35; K(n, x, zz, hy ? cheer(t, i) : { ...idle(t, i), look: [clamp((X - x) * .5, -1, 1), .1], face: t > m.land && t < m.ok ? 'shock' : t > m.fall ? 'shock' : 'open' }, { gy: .12 }); });
      flush(); if (t > m.land) burst(...proj([0, .15, .4]).slice(0, 2), 300, (t - m.land) / .35, '#fff'); if (t > m.sit) burst(...proj([0, .15, .4]).slice(0, 2), 320, (t - m.sit) / .35, '#ffe14d'); if (t > m.sit + .35) confetti(t - m.sit - .35, 80);
      if (t < m.cw2 && t > m.cw) { }
    }
  };
}

// ------------------------------------------------------------------ outro
{
  const T = c => ({ rain: c[0][0] + .3, best: c[1][0], play: lerp(...c[1], .62), end: c[1][1] + .15 });
  const cast = [['kai', -1.05, 1.3, { shirt: '#7a4fe0', shorts: '#fff', band: '#ffd23e' }], ['zuri', 1.08, 1.3, { shirt: '#ffffff', shorts: '#ff8fc4', band: '#ff8fc4' }], ['leo', -.62, .35, { shirt: '#e2413b', shorts: '#fff', long: 1, gear: 'helmet', gearCol: '#3057c9' }], ['ava', .66, .35, { shirt: '#ff5fa8', shorts: '#3a3f6b' }], ['mia', 0, -.35, {}]];
  S.outro = {
    ball: 'park', ev: (c, d) => { const m = T(c); return [...[0, .25, .5, .75, 1.0, 1.3].map((x, i) => [m.rain + .55 + x, 'bounce', .4 - .03 * i]), [m.play, 'cheer', 1], [m.play, 'pop', .8], [m.end + .35, 'bark', .8], [m.end + .75, 'bark', .7]]; },
    draw(t, c, d) {
      const m = T(c), z = ss(m.end - .1, m.end + .7, t); camera([lerp(.2 * Math.sin(t * .6), .42, z), lerp(1.5, .85, z), lerp(-5.2, -3.7, z) + t * .05], [lerp(0, .42, z), lerp(.95, .68, z), 0], 50);
      sky('#3fa9f5', '#c9f0ff', .5); sun(850, 330, 90); cloud(140 + t * 14, 330, 1.1); cloud(700 + t * 9, 560, .8); hills(hz(), ['#a7e07a', '#8fd468']); grass('#86dc5c', '#79d150'); tree(-3.6, 7, 1.25); tree(3.9, 8, 1.4, '#57bd4a'); tree(-6, 13, 1.6, '#4cb455'); tree(6.8, 14, 1.5);
      ['soccer', 'basket', 'tennis', 'baseball', 'beach', 'star'].forEach((b, i) => { const u = t - m.rain - i * .25; if (u < 0) return; const x = [-1.1, 1.18, -.62, .05, -1.2, 1.3][i], zz = [-.7, -.35, -1.25, -1.45, .5, .6][i], r = [.2, .2, .12, .12, .26, .2][i], y = u < .55 ? 4.6 - 14.5 * u * u : Math.abs(Math.sin((u - .55) * 5.2)) * 1.0 * Math.exp(-(u - .55) * 1.1); ballAt(b, [x + .1 * Math.min(u, 2) * Math.sign(-x), r + Math.max(0, y), zz], r, u * 3 * Math.exp(-u * .25)); });
      cast.forEach(([n, x, zz, o], i) => { const think = { ...idle(t, i), look: [Math.sin(t * 2.2 + i) * .8, .7], hR: [.17, .9], tilt: .1 * Math.sin(t * 2.4 + i), blink: blink(t, i * .5) }; let p = t > m.play ? cheer(t, i * 1.1) : t > m.best ? mixPose(think, { ...idle(t, i), look: [0, 0], face: 'open' }, ss(m.best, m.best + .3, t)) : think; K(n, x, zz, p, o); });
      const da = ss(m.best - .2, m.best + .9, t); D(lerp(3.4, .68, da), -.95, t, da < 1 && da > 0 ? 'run' : 'sit', { dir: -1, carry: 'park', shut: true, happy: t > m.play, nod: z * .15, y: t > m.end + .3 ? .14 * Math.abs(Math.sin((t - m.end) * 8)) : 0 });
      flush(); if (t > m.play) confetti(t - m.play, 120);
    }
  };
}
const ORDER = ['intro', 'soccer', 'basketball', 'tennis', 'baseball', 'swimming', 'running', 'icehockey', 'gymnastics', 'outro'];

/** draw the whole film at time T (seconds) */
function film(T, TL) {
  let i = TL.scenes.length - 1; while (i && T < TL.scenes[i].start) i--;
  const s = TL.scenes[i], t = T - s.start, c = s.cues, d = s.dur;
  g.save(); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); S[s.id].draw(t, c, d); g.restore(); g.globalAlpha = 1;
  const v = g.createRadialGradient(W / 2, H * .47, H * .36, W / 2, H * .5, H * .68); v.addColorStop(0, 'rgba(60,20,100,0)'); v.addColorStop(1, 'rgba(60,20,100,.2)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  // the next sport's ball rolls up to the lens and opens onto its scene
  const big = 1240, inn = .3, out = .34, n = TL.scenes[i + 1];
  if (n && d - t < inn) { const k = 1 - (d - t) / inn, r = 60 + big * k * k; g.save(); g.translate(W / 2, H / 2 + 300 * (1 - k)); g.scale(1, -1); ball(S[n.id].ball, r, (1 - k) * 2.2); g.restore(); }
  if (i && t < out) { const k = t / out, r = k * k * big; const o = document.createElement('canvas'); g.save(); g.beginPath(); g.rect(0, 0, W, H); g.arc(W / 2, H / 2, r, 0, TAU, true); g.clip(); g.translate(W / 2, H / 2); g.scale(1, -1); ball(S[s.id].ball, big + 60, -k * 1.2); g.restore(); g.beginPath(); g.arc(W / 2, H / 2, r, 0, TAU); g.lineWidth = 16; g.strokeStyle = INK; g.stroke(); }
}
