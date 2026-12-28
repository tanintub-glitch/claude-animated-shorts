// The cast of vehicles. Every one drives toward +x, stands on y = 0, and has frog eyes on the bonnet and a painted mouth.
import { THREE, part, mat, flat, G, slab, canvasTex, card, PLUM, lerp, INKX, ink } from './engine.js';
const { Group } = THREE;
export const GLASS = '#a9e2f5', TYRE = '#38343f', CHROME = '#dfe4ec', DARK = '#4a4652';

const mouths = {};
function mouth(kind) {
  return mouths[kind] ||= canvasTex(384, 256, x => {
    x.translate(192, 110); x.lineWidth = 15; x.strokeStyle = PLUM;
    const open = (w, h, teeth) => {
      const p = new Path2D(); p.moveTo(-w, -h * .3); p.quadraticCurveTo(0, h * .0, w, -h * .3); p.bezierCurveTo(w, h * 1.1, -w, h * 1.1, -w, -h * .3); p.closePath();
      x.fillStyle = '#7a1b30'; x.fill(p); x.save(); x.clip(p); x.fillStyle = '#ff7d8c'; x.beginPath(); x.ellipse(0, h * .85, w * .62, h * .45, 0, 0, 7); x.fill();
      if (teeth) { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(-w * .8, -h * .4); x.lineTo(w * .8, -h * .4); x.lineTo(w * .7, h * .02); x.quadraticCurveTo(0, h * .3, -w * .7, h * .02); x.fill(); } x.restore(); x.stroke(p);
    };
    if (kind === 'smile') { x.beginPath(); x.moveTo(-105, -22); x.quadraticCurveTo(0, 82, 105, -22); x.stroke(); for (const s of [-1, 1]) { x.beginPath(); x.arc(s * 105, -24, 16, s > 0 ? 2.2 : -.9 + .2, s > 0 ? 5 : 1.0); x.stroke(); } }
    if (kind === 'small') open(80, 48); if (kind === 'big') open(105, 104, 1); if (kind === 'grin') open(125, 90, 1);
    if (kind === 'o') { x.fillStyle = '#7a1b30'; x.beginPath(); x.ellipse(0, 10, 44, 56, 0, 0, 7); x.fill(); x.stroke(); }
    if (kind === 'hmm') { x.beginPath(); x.moveTo(-60, 18); x.quadraticCurveTo(-20, -14, 10, 10); x.quadraticCurveTo(35, 28, 66, 4); x.stroke(); }
    if (kind === 'wobble') { x.beginPath(); x.moveTo(-90, 10); for (let i = 0; i < 6; i++) x.quadraticCurveTo(-75 + i * 30, i % 2 ? 48 : -28, -60 + i * 30, 10); x.stroke(); }
  });
}
export class Vehicle {
  constructor(paint, wheels, r, tw = .42, hub = CHROME) {
    this.root = new Group(); this.body = new Group(); this.root.add(this.body); this.paint = paint; this.r = r; this.w = []; this.blinkOff = Math.random() * 0;
    for (const [x, z, rr = r, front] of wheels) {
      const st = new Group(), sp = new Group(); st.position.set(x, rr, z); st.add(sp); this.root.add(st);
      part(sp, G.cyl(rr, tw, rr, 28), TYRE, 0, 0, 0, { r: [Math.PI / 2, 0, 0] });
      const s = Math.sign(z);
      part(sp, G.cyl(rr * .6, .08, rr * .6), hub, 0, 0, s * tw / 2, { r: [Math.PI / 2, 0, 0], thin: 1 });
      for (let i = 0; i < 5; i++) part(sp, G.cyl(rr * .1, .06, rr * .1, 10), DARK, Math.cos(i * 1.2566) * rr * .37, Math.sin(i * 1.2566) * rr * .37, s * (tw / 2 + .05), { r: [Math.PI / 2, 0, 0], ink: false, cast: false });
      this.w.push({ st, sp, r: rr, front });
    }
  }
  add(geo, m, x, y, z, o) { return part(this.body, geo, m, x, y, z, o); }
  /** glass between two profile points across the width (windscreens) */
  screen(a, b, w, m = GLASS) {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy);
    this.add(G.box(.05, l, w, .02), m, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0, { r: [0, 0, Math.atan2(-dx, dy)], thin: 1 });
    this.body.children.at(-1);
  }
  /** window or stripe panel on both sides */
  sides(pts, z, m, o = {}) { const g = slab(pts, .06, o.r ?? .1, .02); for (const s of [-1, 1]) this.add(g, m, 0, 0, s * z, { thin: 1, ...o }); }
  face(ex, ey, ez, er, mx, my, mw) {
    this.eyes = [];
    for (const s of [-1, 1]) {
      const e = new Group(); e.position.set(ex, ey, s * ez); this.body.add(e); const ball = part(e, G.sph(er, 32), mat('#ffffff', { emissive: '#666666' }));
      const gaze = new Group(); e.add(gaze);
      part(gaze, G.sph(er * .52, 24), flat('#1d1426'), er * .82, 0, 0, { s: [.42, 1, 1], ink: false, cast: false });
      part(gaze, G.sph(er * .16, 12), flat('#ffffff'), er * 1.0, er * .2, s * .01 + er * .16, { s: [.5, 1, 1], ink: false, cast: false });
      const lid = part(e, HALF(er * 1.09), this.paint, 0, 0, 0); lid.rotation.z = 1; this.eyes.push({ e, gaze, lid, ball });
    }
    this.mouthM = card(mouth('smile'), mw, mw * .667, { side: THREE.FrontSide }); this.mouthM.position.set(mx + .02, my, 0); this.mouthM.rotation.y = Math.PI / 2; this.body.add(this.mouthM);
  }
  /** look [side, up] -1..1; lid 0 open..1 shut */
  emote({ look = [0, 0], lid = 0, m = 'smile', wide = 1 }) {
    for (const { e, gaze, lid: L } of this.eyes) { gaze.rotation.set(0, -look[0] * .75, look[1] * .6); L.rotation.z = lerp(1.05, -1.25, lid); e.scale.setScalar(wide); }
    if (this.mk !== m) { this.mk = m; this.mouthM.material.map = mouth(m); }
  }
  /** x position -> wheels roll without slipping */
  roll(dist) { for (const w of this.w) w.sp.rotation.z = -dist / w.r; }
  steer(a) { for (const w of this.w) if (w.front) w.st.rotation.y = a; }
  /** squash > 0 = flatter */
  squash(q, pitch = 0, tilt = 0) { this.body.scale.set(1 + q * .5, 1 - q, 1 + q * .5); this.body.rotation.set(tilt, 0, pitch); }
  siren(t, on = true) { if (this.lamps) this.lamps.forEach((l, i) => { const a = on && Math.floor(t * 7) % 2 === i % 2; l.material = flat(a ? l.userData.hi : l.userData.lo); l.scale.setScalar(a ? 1.18 : 1); }); }
  lamp(x, y, z, hi, lo) { const l = part(this.body, G.cyl(.2, .3, .16, 16), flat(lo), x, y, z); l.userData = { hi, lo }; (this.lamps ||= []).push(l); }
}
const HG = {}; const HALF = r => HG[r] ||= new THREE.SphereGeometry(r, 28, 12, 0, 6.2832, 0, Math.PI / 2);
const heads = (v, x, y, z, r = .16) => { for (const s of [-1, 1]) v.add(G.cyl(r, .1, r, 20), mat('#fff3a6', { emissive: '#7a6a20' }), x, y, s * z, { r: [0, 0, Math.PI / 2], thin: 1 }); };
const kid = (x, cx, cy, r, skin, hair, style, mood) => {
  x.lineWidth = r * .13; x.strokeStyle = PLUM; x.fillStyle = hair;
  if (style === 1) { for (const s of [-1, 1]) { x.beginPath(); x.arc(cx + s * r * 1.05, cy - r * .1, r * .42, 0, 7); x.fill(); x.stroke(); } }
  if (style === 3) { x.beginPath(); x.arc(cx, cy, r * 1.25, 0, 7); x.fill(); x.stroke(); }
  x.fillStyle = skin; x.beginPath(); x.ellipse(cx, cy, r, r * .97, 0, 0, 7); x.fill(); x.stroke();
  x.fillStyle = hair; x.beginPath(); x.arc(cx, cy, r, Math.PI * 1.03, Math.PI * 1.97); x.quadraticCurveTo(cx, cy - r * (style === 2 ? .2 : .75), cx - r * .98, cy - r * .1); x.fill(); x.stroke();
  x.fillStyle = PLUM; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(cx + s * r * .36, cy + r * .08, r * .11, r * .16, 0, 0, 7); x.fill(); }
  x.beginPath(); if (mood === 'open') { x.fillStyle = '#7a1b30'; x.arc(cx, cy + r * .4, r * .32, 0, Math.PI); x.closePath(); x.fill(); } else x.arc(cx, cy + r * .28, r * .34, .3, Math.PI - .3); x.stroke();
};
export { kid };
const SKINS = ['#ffe0c2', '#c98a5b', '#f6c89a', '#8d5a3a', '#ffe7d0'], HAIRS = ['#6b3a22', '#241a1f', '#e8a13a', '#1f1720', '#c4502e'];
/** row of side windows with children in them, both sides of the bus */
function kidWindows(v, x0, x1, y, h, z, n) {
  const L = x1 - x0, px = 260, draw = mood => canvasTex(Math.round(L * px), Math.round(h * px), (x, W, H) => {
    const w = W / n; for (let i = 0; i < n; i++) {
      x.save(); x.beginPath(); x.roundRect(i * w + 14, 12, w - 28, H - 24, 34); x.fillStyle = GLASS; x.fill(); x.clip();
      x.fillStyle = '#ffffff70'; x.beginPath(); x.moveTo(i * w + w * .55, 0); x.lineTo(i * w + w * .8, 0); x.lineTo(i * w + w * .45, H); x.lineTo(i * w + w * .2, H); x.fill();
      kid(x, i * w + w / 2, H * .66, w * .29, SKINS[i % 5], HAIRS[i % 5], i % 4, mood); x.restore(); x.lineWidth = 11; x.strokeStyle = PLUM; x.stroke();
    }
  });
  const T = [draw('shut'), draw('open')]; v.kids = [];
  for (const s of [-1, 1]) { const c = card(T[0], L, h); c.position.set((x0 + x1) / 2, y, s * z); if (s < 0) c.rotation.y = Math.PI; c.material.side = THREE.FrontSide; v.body.add(c); v.kids.push(c); }
  v.kidsTalk = on => v.kids.forEach(c => c.material.map = T[on ? 1 : 0]);
}

export function sedan(color = '#ee3b36', o = {}) {
  const v = new Vehicle(color, [[1.0, .78, .43, 1], [1.0, -.78, .43, 1], [-1.0, .78, .43], [-1.0, -.78, .43]], .43, .36);
  v.shell = [
    v.add(slab([[-1.62, .42], [1.6, .42, .12], [1.62, 1.0, .3], [.5, 1.2, .3], [-1.62, 1.16, .35]], 1.8, .2, .16), color),
    v.add(slab([[-1.15, 1.2], [.62, 1.2], [.12, 1.98, .3], [-.95, 1.98, .3]], 1.56, .2, .13), color)];
  v.screen([.66, 1.3], [.28, 1.96], 1.2);
  v.sides([[-1.08, 1.34], [-.36, 1.34], [-.36, 1.9], [-.9, 1.9]], .79, GLASS); v.sides([[-.24, 1.34], [.44, 1.34], [.1, 1.9], [-.24, 1.9]], .79, GLASS);
  v.add(G.box(.2, .2, 1.9, .08), CHROME, 1.74, .44, 0); v.add(G.box(.2, .2, 1.9, .08), CHROME, -1.76, .44, 0); heads(v, 1.75, .92, .68, .17);
  for (const s of [-1, 1]) { v.add(G.box(.1, .2, .26, .03), '#ff6a5a', -1.77, .95, s * .62, { thin: 1 }); v.add(G.box(.26, .06, .06, .02), CHROME, -.2, 1.06, s * .92, { thin: 1 }); }
  v.face(1.08, 1.4, .37, .35, 1.79, .8, 1.02);
  if (o.taxi) { v.add(G.box(.34, .28, .8, .06), mat('#fff6c9', { emissive: '#55502a' }), -.4, 2.24, 0); for (let i = 0; i < 9; i++) v.sides([[-1.35 + i * .3, .72 + (i % 2) * .12], [-1.2 + i * .3, .72 + (i % 2) * .12], [-1.2 + i * .3, .84 + (i % 2) * .12], [-1.35 + i * .3, .84 + (i % 2) * .12]], .9, DARK, { r: 0, ink: false }); }
  if (o.police) { v.sides([[-.95, .55], [.55, .55], [.55, 1.08], [-.95, 1.08]], .89, '#ffffff'); v.lamp(-.4, 2.2, .3, '#ff4a4a', '#b8353a'); v.lamp(-.4, 2.2, -.3, '#4ab4ff', '#2f62b8'); }
  return v;
}
/** Beep, plus the see-through version for "how does a car go" */
export function beep(xray) {
  const v = sedan('#ee3b36');
  v.add(G.cyl(.02, .5, .02, 8), DARK, -1.25, 1.45, .5, { thin: 1 }); v.add(G.sph(.09), '#ffd23f', -1.25, 1.72, .5);
  // family in the side windows
  const fam = belts => canvasTex(640, 256, (x, W, H) => {
    x.save(); const p = new Path2D('M20 236 L300 236 L300 24 L120 24 Z M340 236 L612 236 L478 24 L340 24 Z'); x.fillStyle = GLASS; x.fill(p); x.clip(p);
    x.lineWidth = 8; x.strokeStyle = PLUM; for (const [cx, c] of [[205, '#7f5fc4'], [425, '#ffb52e']]) { x.fillStyle = c; x.beginPath(); x.ellipse(cx, 236, 72, 74, 0, 0, 7); x.fill(); x.stroke(); }
    x.fillStyle = '#e6e6ee'; x.lineWidth = 7; x.beginPath(); x.arc(205, 62, 20, 0, 7); x.fill(); x.stroke(); kid(x, 205, 118, 48, '#f6c89a', '#e6e6ee', 0, 'shut'); x.lineWidth = 5; for (const s of [-1, 1]) { x.beginPath(); x.arc(205 + s * 17, 122, 14, 0, 7); x.stroke(); }
    kid(x, 425, 118, 46, '#f6c89a', '#6b3a22', 1, belts ? 'open' : 'shut');
    if (belts) for (const cx of [205, 425]) { x.lineWidth = 32; x.strokeStyle = PLUM; x.beginPath(); x.moveTo(cx - 58, 160); x.lineTo(cx + 62, 246); x.stroke(); x.lineWidth = 19; x.strokeStyle = '#ff5a2c'; x.stroke(); }
    x.restore(); x.lineWidth = 9; x.strokeStyle = PLUM; x.stroke(p);
  });
  const T = [fam(0), fam(1)]; v.fam = [];
  for (const s of [1, -1]) { const c = card(T[0], 1.68, .68, { side: THREE.FrontSide }); c.position.set(-.34, 1.62, s * .835); if (s < 0) { c.rotation.y = Math.PI; } c.visible = false; v.body.add(c); v.fam.push(c); }
  v.family = n => v.fam.forEach(c => { c.visible = n > 0; c.material.map = T[n > 1 ? 1 : 0]; });
  if (xray) {
    const glass = new THREE.MeshBasicMaterial({ color: '#ffb3b8', transparent: true, opacity: .3, depthWrite: false, stencilWrite: true, stencilRef: 1, stencilZPass: THREE.ReplaceStencilOp });
    v.glass = glass;
    for (const c of v.body.children) if (c.isMesh && c !== v.mouthM && !v.fam.includes(c)) { c.material = glass; c.castShadow = v.shell.includes(c); c.renderOrder = 1; for (const h of c.children) { h.material = INKX; h.renderOrder = 2; if (!v.shell.includes(c)) h.visible = false; } }
    const M = v.mech = new Group(); v.root.add(M);
    const E = v.eng = new Group(); M.add(E); part(E, G.box(.8, .5, .8, .06), '#8fa3b8', .85, .72, 0); part(E, G.box(.7, .1, .84, .03), '#5c6f86', .85, 1.0, 0);
    v.pist = [0, 1, 2].map(i => { const g = new Group(); g.position.set(.6 + i * .25, 1.05, 0); E.add(g); part(g, G.cyl(.09, .26, .09, 16), '#ffd23f', 0, .13, 0); part(g, G.cyl(.04, .3, .04, 8), CHROME, 0, -.1, 0, { ink: false }); return g; });
    v.fan = new Group(); v.fan.position.set(1.32, .74, 0); E.add(v.fan); for (let i = 0; i < 4; i++) part(v.fan, G.box(.05, .36, .14, .02), '#ff9f2e', 0, Math.cos(i * 1.5708) * .17, Math.sin(i * 1.5708) * .17, { r: [i * 1.5708, 0, 0], thin: 1 });
    v.shaft = new Group(); v.shaft.position.set(-.3, .45, 0); M.add(v.shaft); part(v.shaft, G.cyl(.09, 1.7, .09, 16), '#ffd23f', 0, 0, 0, { r: [0, 0, Math.PI / 2] });
    for (let i = 0; i < 4; i++) part(v.shaft, G.box(1.5, .05, .05, .01), '#d9822b', 0, Math.cos(i * 1.57) * .09, Math.sin(i * 1.57) * .09, { ink: false });
    v.axles = [-1, 1].map(x => { const g = new Group(); g.position.set(x, .43, 0); M.add(g); part(g, G.cyl(.075, 1.3, .075, 14), '#43c1b4', 0, 0, 0, { r: [Math.PI / 2, 0, 0] }); part(g, G.box(.24, .05, 1.1, .01), '#2b8f86', 0, 0, 0, { ink: false }); return g; });
    part(M, G.sph(.2), '#8fa3b8', -1.0, .45, 0);
    v.wheel = new Group(); v.wheel.position.set(.12, 1.3, .32); v.wheel.rotation.set(0, 0, .45); M.add(v.wheel); const sw = v.sw = new Group(); v.wheel.add(sw);
    part(sw, new THREE.TorusGeometry(.27, .05, 10, 28), '#3a56c8', 0, 0, 0, { r: [0, Math.PI / 2, 0] }); for (let i = 0; i < 3; i++) part(sw, G.box(.05, .27, .07, .02), '#3a56c8', 0, Math.cos(i * 2.094) * .13, Math.sin(i * 2.094) * .13, { r: [i * 2.094, 0, 0], ink: false }); part(sw, G.sph(.08), '#ffd23f');
    part(M, G.cyl(.035, .62, .035, 10), '#3a56c8', .38, 1.12, .32, { r: [0, 0, 1.0] });
  }
  return v;
}
export function bus() {
  const v = new Vehicle('#ffbf1f', [[1.9, .95, .52, 1], [1.9, -.95, .52, 1], [-1.9, .95, .52], [-1.9, -.95, .52]], .52, .42, '#fff');
  v.add(slab([[-3.1, .5], [1.75, .5], [1.75, 3.0, .35], [-3.1, 3.0, .4]], 2.3, .1, .14), '#ffbf1f'); v.add(slab([[1.6, .5], [2.95, .5, .1], [2.95, 1.35, .3], [1.6, 1.5]], 2.1, .1, .14), '#ffbf1f');
  v.screen([1.9, 1.72], [1.9, 2.72], 1.8); v.sides([[-3.1, 1.28], [1.7, 1.28], [1.7, 1.42], [-3.1, 1.42]], 1.15, DARK, { r: 0 }); v.sides([[-3.1, .78], [2.6, .78], [2.6, .9], [-3.1, .9]], 1.13, DARK, { r: 0 });
  kidWindows(v, -3.0, 1.5, 2.12, .95, 1.17, 5); v.add(G.box(.24, .24, 2.3, .08), DARK, 3.1, .55, 0); heads(v, 3.1, 1.2, .82, .16);
  v.add(G.box(.24, .34, 1.9, .06), '#ffbf1f', 1.8, 3.14, 0); const sg = card(canvasTex(512, 88, x => { x.font = '900 68px "Lilita One","DejaVu Sans"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = PLUM; x.fillText('SCHOOL BUS', 256, 47, 490); }), 1.7, .29); sg.position.set(1.95, 3.15, 0); sg.rotation.y = Math.PI / 2; sg.material.side = THREE.FrontSide; v.body.add(sg);
  for (const s of [-1, 1]) v.add(G.cyl(.12, .1, .12, 14), '#ff5a4a', 1.95, 2.92, s * .85, { r: [0, 0, 1.57], thin: 1 });
  v.face(2.35, 1.72, .45, .42, 3.1, .98, 1.15); return v;
}
export function fire() {
  const v = new Vehicle('#e0262b', [[2.0, .98, .56, 1], [2.0, -.98, .56, 1], [-1.7, .98, .56], [-1.7, -.98, .56]], .56, .42, '#fff');
  v.add(slab([[-3.1, .5], [.7, .5], [.7, 2.1, .12], [-3.1, 2.1, .15]], 2.3, .1, .13), '#e0262b'); v.add(slab([[.75, .5], [3.0, .5, .1], [3.0, 1.45, .3], [2.35, 2.75, .3], [.75, 2.75, .25]], 2.3, .1, .15), '#e0262b');
  v.screen([2.98, 1.78], [2.56, 2.68], 1.8); v.sides([[1.0, 1.65], [2.55, 1.65], [2.25, 2.5], [1.0, 2.5]], 1.15, GLASS); v.sides([[-3.1, 1.0], [3.0, 1.0], [3.0, 1.22], [-3.1, 1.22]], 1.16, '#ffffff', { r: 0 });
  for (let i = 0; i < 3; i++) v.sides([[-2.95 + i * 1.18, 1.34], [-1.95 + i * 1.18, 1.34], [-1.95 + i * 1.18, 1.98], [-2.95 + i * 1.18, 1.98]], 1.15, '#c9ced8');
  v.add(G.box(.26, .3, 2.4, .08), CHROME, 3.16, .6, 0); heads(v, 3.18, 1.1, .88, .17);
  v.lamp(1.5, 3.0, .6, '#ff5a4a', '#b02c30'); v.lamp(1.5, 3.0, -.6, '#5ac0ff', '#2f62b8');
  const L = v.ladder = new Group(); L.position.set(-2.6, 2.4, 0); v.body.add(L); for (const s of [-1, 1]) part(L, G.box(4.4, .14, .12, .03), '#f2f4f8', 1.9, .15, s * .42); for (let i = 0; i < 9; i++) part(L, G.box(.1, .1, .84, .03), '#f2f4f8', .1 + i * .48, .15, 0, { thin: 1 });
  const N = v.nozzle = new Group(); N.position.set(.2, 2.35, .85); v.body.add(N); part(N, G.cyl(.2, .4, .2, 16), DARK); part(N, G.cyl(.09, 1, .14, 14), '#ffd23f', .4, .35, 0, { r: [0, 0, -1.1] });
  v.face(2.92, 1.72, .5, .4, 3.18, .98, 1.1); return v;
}
export function ambulance() {
  const v = new Vehicle('#ffffff', [[1.55, .92, .48, 1], [1.55, -.92, .48, 1], [-1.4, .92, .48], [-1.4, -.92, .48]], .48, .4);
  v.add(slab([[-2.5, .45], [.75, .45], [.75, 2.75, .3], [-2.5, 2.75, .3]], 2.2, .1, .15), '#ffffff'); v.add(slab([[.6, .45], [2.45, .45, .1], [2.45, 1.15, .3], [1.75, 1.35, .3], [1.15, 2.2, .3], [.6, 2.2]], 2.0, .1, .15), '#ffffff');
  v.screen([1.92, 1.45], [1.4, 2.16], 1.55); v.sides([[.85, 1.38], [1.62, 1.38], [1.2, 2.05], [.85, 2.05]], 1.0, GLASS); v.sides([[-2.5, .85], [.75, .85], [.75, 1.1], [-2.5, 1.1]], 1.1, '#ff6a3c', { r: 0 }); v.sides([[.7, .85], [2.3, .85], [2.3, 1.1], [.7, 1.1]], 1.0, '#ff6a3c', { r: 0 });
  const h = canvasTex(256, 256, x => { x.beginPath(); x.moveTo(128, 222); x.bezierCurveTo(-30, 110, 50, 10, 128, 82); x.bezierCurveTo(206, 10, 286, 110, 128, 222); x.fillStyle = '#f0414b'; x.fill(); x.lineWidth = 12; x.strokeStyle = PLUM; x.stroke(); });
  for (const s of [-1, 1]) { const c = card(h, 1.15, 1.15, { side: THREE.FrontSide }); c.position.set(-.9, 1.9, s * 1.12); if (s < 0) c.rotation.y = Math.PI; v.body.add(c); } const hf = card(h, .5, .5, { side: THREE.FrontSide }); hf.position.set(.92, 2.55, 0); hf.rotation.y = Math.PI / 2; v.body.add(hf);
  v.add(G.box(.2, .24, 2.1, .08), CHROME, 2.62, .5, 0); heads(v, 2.62, 1.02, .78, .16); v.lamp(.5, 3.02, .6, '#ff4a4a', '#b8353a'); v.lamp(.5, 3.02, -.6, '#4ab4ff', '#2f62b8');
  v.paint = '#ff6a3c'; v.face(1.98, 1.55, .42, .37, 2.63, .85, 1.05); return v;
}
export function dump() {
  const v = new Vehicle('#ff8a1f', [[2.0, 1.05, .72, 1], [2.0, -1.05, .72, 1], [-1.0, 1.05, .72], [-1.0, -1.05, .72], [-2.35, 1.05, .72], [-2.35, -1.05, .72]], .72, .5, '#ffd23f');
  v.add(G.box(5.4, .4, 1.4, .08), DARK, -.2, .95, 0); v.add(slab([[.9, .9], [3.0, .9, .1], [3.0, 1.85, .3], [2.35, 2.0], [2.15, 3.2, .3], [.9, 3.2, .25]], 2.3, .1, .15), '#ff8a1f');
  v.screen([2.5, 2.2], [2.34, 3.1], 1.8); v.sides([[1.15, 2.05], [2.15, 2.05], [2.0, 2.95], [1.15, 2.95]], 1.15, GLASS); v.add(G.box(.26, .34, 2.4, .08), DARK, 3.15, .95, 0); heads(v, 3.16, 1.5, .9, .17); v.add(G.cyl(.1, 1.2, .1, 12), CHROME, .75, 3.4, .85);
  const B = v.bed = new Group(); B.position.set(-3.0, 1.35, 0); v.body.add(B); part(B, slab([[-.1, 0], [3.4, 0, .1], [3.75, 1.45, .1], [3.45, 1.45], [3.15, .3], [-.1, .3]], 2.5, .05, .06), '#ffc83a');
  for (const s of [-1, 1]) { part(B, slab([[-.1, 0], [3.4, 0], [3.75, 1.45], [.1, 1.45, .3]], .16, .06, .05), '#ffc83a', 0, 0, s * 1.2); for (let i = 0; i < 4; i++) part(B, G.box(.16, 1.2, .12, .04), '#f09a1c', .45 + i * .85, .72, s * 1.3, { thin: 1 }); }
  v.face(2.55, 2.12, .5, .42, 3.17, 1.36, 1.15); return v;
}
export function racer(col = '#2f7bf0', num = '7') {
  const v = new Vehicle(col, [[1.45, .95, .46, 1], [1.45, -.95, .46, 1], [-1.35, 1.0, .56], [-1.35, -1.0, .56]], .46, .5, '#ffd23f');
  v.add(slab([[-1.9, .3], [2.15, .3, .1], [2.2, .72, .2], [.4, 1.02, .4], [-1.9, 1.1, .3]], 1.5, .1, .15), col); v.add(slab([[-1.2, 1.0], [.55, .98], [0, 1.5, .3], [-.8, 1.5, .3]], 1.1, .1, .12), col); v.screen([.56, 1.08], [.14, 1.5], .85);
  v.sides([[-.95, 1.1], [.25, 1.1], [-.05, 1.42], [-.75, 1.42]], .56, GLASS);
  v.add(G.box(.7, .1, 2.2, .04), '#ffd23f', -1.9, 1.75, 0); for (const s of [-1, 1]) { v.add(G.box(.4, .7, .08, .03), '#ffd23f', -1.8, 1.4, s * .6); v.add(G.box(.5, .1, 2.4, .04), '#ffd23f', 2.25, .32, 0); }
  const n = canvasTex(192, 192, x => { x.beginPath(); x.arc(96, 96, 84, 0, 7); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 9; x.strokeStyle = PLUM; x.stroke(); x.font = '900 130px "DejaVu Sans"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = PLUM; x.fillText(num, 96, 104); });
  for (const s of [-1, 1]) { const c = card(n, .72, .72, { side: THREE.FrontSide }); c.position.set(-.2, .7, s * .77); if (s < 0) c.rotation.y = Math.PI; v.body.add(c); }
  v.face(1.1, 1.16, .36, .32, 2.38, .62, .9); return v;
}
