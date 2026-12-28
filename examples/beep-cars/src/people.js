// Bean-head paper people, drawn on canvas in the repo's style (plum ink, stick limbs), always facing the camera.
import { THREE, canvasTex, card, PLUM } from './engine.js';
const limb = (x, pts, w = 17, c = PLUM) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(...pts[0]); pts.length > 2 ? x.quadraticCurveTo(...pts[1], ...pts[2]) : x.lineTo(...pts[1]); x.stroke(); };
function draw(o, mood, arms, step) {
  return canvasTex(600, 1000, x => {
    const cx = 300, hy = 330, r = o.r ?? 150, by = o.by ?? 620, ink = () => { x.lineWidth = 13; x.strokeStyle = PLUM; x.stroke(); };
    limb(x, [[270, by + 90], [265 - step * 30, 978 - (step > 0 ? 20 : 0)]]); limb(x, [[330, by + 90], [335 - step * 30, 978 - (step < 0 ? 20 : 0)]]);
    x.fillStyle = PLUM; for (const [a, l] of [[262 - step * 30, step > 0], [342 - step * 30, step < 0]]) { x.beginPath(); x.ellipse(a, 978 - (l ? 20 : 0), 30, 15, 0, 0, 7); x.fill(); }
    if (o.back) o.back(x, cx, hy, r, ink);
    x.beginPath(); if (o.dress) { x.moveTo(250, 470); x.lineTo(350, 470); x.lineTo(415, by + 120); x.quadraticCurveTo(300, by + 155, 185, by + 120); x.closePath(); } else x.roundRect(212, 460, 176, by - 330, 80); x.fillStyle = o.shirt; x.fill(); ink();
    if (o.front) o.front(x, by, ink);
    x.beginPath(); x.moveTo(cx - r, hy); x.bezierCurveTo(cx - r, hy - r * 1.25, cx + r, hy - r * 1.25, cx + r, hy); x.bezierCurveTo(cx + r * .98, hy + r * 1.12, cx - r * .98, hy + r * 1.12, cx - r, hy); x.fillStyle = o.skin; x.fill(); ink();
    if (o.hair) o.hair(x, cx, hy, r, ink);
    x.fillStyle = PLUM; const ey = hy + 5;
    if (mood === 'joy') { for (const s of [-1, 1]) { x.beginPath(); x.arc(cx + s * 52, ey + 8, 22, Math.PI * 1.1, Math.PI * 1.9); x.lineWidth = 11; x.stroke(); } }
    else for (const s of [-1, 1]) { x.fillStyle = '#fff'; x.beginPath(); x.ellipse(cx + s * 52, ey, 27, mood === 'panic' ? 36 : 30, 0, 0, 7); x.fill(); x.lineWidth = 7; x.stroke(); x.fillStyle = PLUM; x.beginPath(); x.arc(cx + s * 52 + (o.gx ?? 6), ey + 3, mood === 'panic' ? 9 : 14, 0, 7); x.fill(); }
    if (o.glasses) for (const s of [-1, 1]) { x.lineWidth = 8; x.strokeStyle = '#a8508a'; x.beginPath(); x.arc(cx + s * 52, ey, 42, 0, 7); x.stroke(); } x.strokeStyle = PLUM;
    x.lineWidth = 11; x.beginPath(); if (mood === 'smile') x.arc(cx, hy + 52, 44, .3, 2.84); if (mood === 'joy') { x.arc(cx, hy + 52, 48, 0, Math.PI); x.closePath(); x.fillStyle = '#7a1b30'; x.fill(); } if (mood === 'panic') { x.ellipse(cx, hy + 88, 30, 38, 0, 0, 7); x.fillStyle = '#7a1b30'; x.fill(); } x.stroke();
    const hand = (a, b) => { x.fillStyle = PLUM; x.beginPath(); x.arc(a, b, 17, 0, 7); x.fill(); };
    const L = { down: [[225, 520], [165, 580], [175, 680]], up: [[225, 520], [120, 500], [95, 395]], bag: [[225, 520], [160, 580], [150, 690]] }, A = { wave: ['down', 'up'], both: ['up', 'up'], down: ['down', 'down'], bags: ['bag', 'bag'], bagwave: ['bag', 'up'] }[arms];
    A.forEach((k, i) => { const p = L[k].map(([a, b]) => i ? [600 - a, b] : [a, b]); if (k === 'bag') { const [a, b] = p[2]; x.lineWidth = 9; x.beginPath(); x.arc(a, b + 28, 28, Math.PI, 0); x.stroke(); x.beginPath(); x.moveTo(a - 56, b + 28); x.lineTo(a + 56, b + 28); x.lineTo(a + 48, b + 158); x.lineTo(a - 48, b + 158); x.closePath(); x.fillStyle = i ? '#ff9e4a' : '#6cc5e8'; x.fill(); ink(); x.fillStyle = '#ffffff80'; x.fillRect(a - 30, b + 72, 60, 38); } limb(x, p); hand(...p[2]); });
  });
}
export class Person {
  constructor(o, h) { this.o = o; this.h = h; this.T = {}; this.m = card(draw(o, 'smile', 'down', 0), h * .6, h); this.root = new THREE.Group(); this.m.position.y = h * .48; this.root.add(this.m);
    const s = new THREE.Mesh(new THREE.CircleGeometry(h * .17, 24), new THREE.MeshBasicMaterial({ color: '#1c1830', transparent: true, opacity: .32, depthWrite: false })); s.rotation.x = -Math.PI / 2; s.position.y = .03; this.sh = s; this.root.add(s); }
  pose(mood, arms, step = 0) { const k = mood + arms + step; this.m.material.map = this.T[k] ||= draw(this.o, mood, arms, step); }
  face(cam) { this.root.rotation.y = Math.atan2(cam.position.x - this.root.position.x, cam.position.z - this.root.position.z); }
}
const bob = c => (x, cx, hy, r, ink) => { x.beginPath(); x.moveTo(cx - r * 1.02, hy + 5); x.bezierCurveTo(cx - r * 1.1, hy - r * 1.4, cx + r * 1.1, hy - r * 1.4, cx + r * 1.02, hy + 5); x.quadraticCurveTo(cx + r * .6, hy - r * .55, cx - r * .1, hy - r * .5); x.quadraticCurveTo(cx - r * .8, hy - r * .4, cx - r * 1.02, hy + 5); x.fillStyle = c; x.fill(); ink(); };
export const mia = () => new Person({ skin: '#ffe3c6', shirt: '#ffb52e', dress: 1, r: 158, by: 640, hair: bob('#6b3a22'), back: (x, cx, hy, r, ink) => { for (const s of [-1, 1]) { x.beginPath(); x.ellipse(cx + s * r * 1.18, hy + 20, 52, 74, s * -.35, 0, 7); x.fillStyle = '#6b3a22'; x.fill(); ink(); x.beginPath(); x.arc(cx + s * r * .98, hy - 32, 20, 0, 7); x.fillStyle = '#ff5f7a'; x.fill(); ink(); } } }, 1.75);
export const grandma = () => new Person({ skin: '#ffe3c6', shirt: '#7f5fc4', dress: 1, glasses: 1, r: 146, by: 690, hair: bob('#e9e9f2'), back: (x, cx, hy, r, ink) => { x.beginPath(); x.arc(cx, hy - r * 1.12, 58, 0, 7); x.fillStyle = '#e9e9f2'; x.fill(); ink(); } }, 2.35);
export const chef = () => new Person({ skin: '#c98a5b', shirt: '#4aa3df', by: 670, gx: -6, hair: (x, cx, hy, r, ink) => { x.beginPath(); x.arc(cx - 62, hy - 190, 60, 0, 7); x.arc(cx + 62, hy - 190, 60, 0, 7); x.arc(cx, hy - 225, 72, 0, 7); x.fillStyle = '#fff'; ink(); x.fill(); x.beginPath(); x.roundRect(cx - 100, hy - 180, 200, 72, 14); x.fill(); ink(); }, front: (x, by, ink) => { x.beginPath(); x.roundRect(240, 540, 120, by - 440, 26); x.fillStyle = '#fff'; x.fill(); ink(); } }, 2.4);
