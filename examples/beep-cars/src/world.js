// Sets: town street, building site, race track, workshop, country road. One is visible at a time.
import { THREE, part, mat, flat, G, slab, canvasTex, card, PLUM, rnd, W, H, clamp, inkU, lerp } from './engine.js';
import { kid } from './cars.js';
const { Group } = THREE;
export const LIGHT = {
  day: { top: '#2f86e6', mid: '#8fd0fb', low: '#d9f1ff', sun: '#fff4dc', si: 2.55, hemi: ['#cfe6ff', '#b8c98f', 1.3], dir: [.55, 1, .65], fog: '#bfe3f7', fr: [35, 170] },
  gold: { top: '#6d6fc0', mid: '#ffb27a', low: '#ffe0a0', sun: '#ffd29a', si: 2.8, hemi: ['#c9b8f0', '#c98f78', 1.35], dir: [.75, .55, .7], fog: '#ffcf9e', fr: [30, 170] },
  shop: { top: '#3f59c9', mid: '#6f9df0', low: '#a8d4ff', sun: '#ffffff', si: 2.3, hemi: ['#ffffff', '#aebce8', 1.4], dir: [.4, 1, .7], fog: '#8db6f5', fr: [30, 90] },
};
const speck = (base, dots, n, big = 1) => canvasTex(512, 512, x => { x.fillStyle = base; x.fillRect(0, 0, 512, 512); for (let i = 0; i < n; i++) { x.strokeStyle = dots[i % dots.length]; x.lineWidth = 3 * big + rnd(i) * 3; const a = rnd(i + 9) * 512, b = rnd(i + 77) * 512; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + 8, b - 10 * big, a + 16 * big, b - 2); x.stroke(); } });
const rep = (t, u, v) => { const c = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(u, v); c.needsUpdate = true; return c; };
const grass = speck('#7ccb4b', ['#6bbb40', '#92da5c', '#64b03c'], 130), tar = speck('#6d7080', ['#666978', '#757989'], 60, 2), dirt = speck('#dba866', ['#c99350', '#e8bb7e', '#bd8748'], 110, 1.4);
const ground = (g, tex, w, d, x, y, z) => part(g, G.plane(w, d), mat('#ffffff', { map: rep(tex, w / 8, d / 8) }), x, y, z, { r: [-Math.PI / 2, 0, 0], ink: false, cast: false });

const FAC = {};
function facade(wall, door, style) {
  return FAC[wall + style] ||= canvasTex(512, 640, (x, w, h) => {
    x.fillStyle = wall; x.fillRect(0, 0, w, h); x.strokeStyle = '#00000018'; x.lineWidth = 4;
    if (style % 2) for (let y = 20; y < h; y += 34) { x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); }
    else for (let i = 0; i < 46; i++) { const a = rnd(i) * 460, b = Math.floor(rnd(i + 50) * 19) * 34; x.fillStyle = i % 2 ? '#00000014' : '#ffffff30'; x.beginPath(); x.roundRect(a, b, 56, 26, 5); x.fill(); }
    x.fillStyle = '#00000022'; x.fillRect(0, h - 46, w, 46);
    const win = (cx, cy, ww, hh, box) => { x.lineWidth = 9; x.strokeStyle = PLUM; x.fillStyle = '#fff'; x.beginPath(); x.roundRect(cx - ww / 2 - 13, cy - hh / 2 - 13, ww + 26, hh + 26, 8); x.fill(); x.stroke(); x.fillStyle = '#8ad3f0'; x.fillRect(cx - ww / 2, cy - hh / 2, ww, hh); x.fillStyle = '#ffffff90'; x.beginPath(); x.moveTo(cx, cy - hh / 2); x.lineTo(cx + ww * .3, cy - hh / 2); x.lineTo(cx - ww * .2, cy + hh / 2); x.lineTo(cx - ww / 2, cy + hh / 2); x.fill(); x.lineWidth = 6; x.strokeRect(cx - ww / 2, cy - hh / 2, ww, hh); x.beginPath(); x.moveTo(cx, cy - hh / 2); x.lineTo(cx, cy + hh / 2); x.moveTo(cx - ww / 2, cy); x.lineTo(cx + ww / 2, cy); x.stroke();
      if (box) { x.fillStyle = '#4fa13c'; for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(cx - ww / 2 + i * ww / 5, cy + hh / 2 + 6, 17, 0, 7); x.fill(); } x.fillStyle = '#ff6f91'; for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(cx - ww / 2 + 10 + i * ww / 5, cy + hh / 2, 8, 0, 7); x.fill(); } x.fillStyle = '#b8683a'; x.beginPath(); x.roundRect(cx - ww / 2 - 14, cy + hh / 2 + 12, ww + 28, 28, 6); x.fill(); x.lineWidth = 7; x.stroke(); } };
    win(135, 165, 110, 140, 1); win(377, 165, 110, 140, style % 3 === 0); win(style % 2 ? 150 : 362, 440, 130, 130, 0);
    const dx = style % 2 ? 370 : 140; x.lineWidth = 10; x.strokeStyle = PLUM; x.fillStyle = door; x.beginPath(); x.roundRect(dx - 58, 390, 116, 252, [56, 56, 0, 0]); x.fill(); x.stroke(); x.fillStyle = '#ffe9a8'; x.beginPath(); x.arc(dx, 455, 26, 0, 7); x.fill(); x.lineWidth = 7; x.stroke(); x.fillStyle = '#ffd23f'; x.beginPath(); x.arc(dx + 34, 540, 9, 0, 7); x.fill();
  });
}
const PAL = [['#ffd98a', '#d94f45', '#c4553f'], ['#f7a48b', '#3f86c9', '#6b5a86'], ['#a9d8e8', '#ff8a4a', '#d9694a'], ['#fff0d2', '#4fa17a', '#3f7fa8'], ['#c9b2ea', '#ffc83a', '#7a4f86'], ['#b8e0a0', '#c9506f', '#a8573c']];
export function house(g, i, x, z, ry, w = 6.4, h = 7) {
  const [wall, door, roof] = PAL[i % 6], H0 = new Group(); H0.position.set(x, 0, z); H0.rotation.y = ry; g.add(H0); const d = 6;
  part(H0, G.box(w, h, d, .05), wall, 0, h / 2, 0); part(H0, G.plane(w - .1, h - .1), mat('#ffffff', { map: facade(wall, door, i % 6) }), 0, h / 2, d / 2 + .02, { ink: false, cast: false });
  const rg = i % 3 === 1 ? slab([[-d / 2 - .4, 0], [d / 2 + .4, 0], [d / 2 + .1, .9], [-d / 2 - .1, .9]], w + .6, .1, .08) : slab([[-d / 2 - .5, 0], [d / 2 + .5, 0], [0, 3.1, .3]], w + .7, .1, .08);
  part(H0, rg, roof, 0, h, 0, { r: [0, Math.PI / 2 * -1, 0] }); if (i % 3 !== 1) part(H0, G.box(.8, 2, .8, .05), '#b8604a', w * .28, h + 2.2, -.8);
  part(H0, G.box(1.8, .25, 1, .05), '#cfc7c0', i % 2 ? w * .22 : -w * .22, .12, d / 2 + .4); return H0;
}
export function tree(g, x, z, s = 1, i = 0) {
  const T = new Group(); T.position.set(x, 0, z); T.scale.setScalar(s); g.add(T); part(T, G.cyl(.24, 2.2, .16, 12), '#9a6238', 0, 1.1, 0); const c = ['#5fb63e', '#77c948', '#4aa648'][i % 3];
  part(T, G.sph(1.35, 18), c, 0, 3.1, 0); part(T, G.sph(.95, 16), c, .95, 2.65, .25); part(T, G.sph(.95, 16), c, -.9, 2.75, -.1); part(T, G.sph(.85, 16), c, .1, 4.1, .1); return T;
}
const cloudT = i => canvasTex(512, 300, x => { const P = new Path2D(); [[130, 200, 70], [220, 150, 95], [320, 165, 88], [400, 210, 60]].forEach(([a, b, r], k) => { const p = new Path2D(); p.arc(a, b, r * (.85 + rnd(i * 7 + k) * .25), 0, 7); P.addPath(p); }); P.rect(130, 200, 270, 68); x.lineWidth = 14; x.strokeStyle = '#6f9cc8'; x.stroke(P); x.fillStyle = '#fff'; x.fill(P); x.globalCompositeOperation = 'source-atop'; x.fillStyle = '#d5e8fa'; x.fillRect(0, 222, 512, 60); });

export function buildWorld(scene) {
  const U = { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, low: { value: new THREE.Color() } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: U, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 top,mid,low;varying vec3 p;void main(){float h=p.y;vec3 c=mix(low,mid,smoothstep(-.02,.22,h));c=mix(c,top,smoothstep(.18,.75,h));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}' }));
  scene.add(sky); const sun = new THREE.DirectionalLight('#fff', 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = .05; sun.shadow.bias = -.0006; const sc = sun.shadow.camera; sc.near = 1; sc.far = 120; scene.add(sun, sun.target);
  const hemi = new THREE.HemisphereLight('#fff', '#888', 1.5); scene.add(hemi); scene.fog = new THREE.Fog('#fff', 40, 200);
  const clouds = [...Array(16)].map((_, i) => { const c = card(cloudT(i % 4), 62, 36, { fog: false, order: -5 }); c.material.depthWrite = false; scene.add(c); return c; });
  const S = {}; const set = n => { const g = new Group(); S[n] = g; scene.add(g); return g; };
  const hills = (g, cols, n = 16) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283; part(g, G.sph(1, 24), cols[i % cols.length], Math.cos(a) * 150, -8, Math.sin(a) * 150, { s: [46, 26 + rnd(i) * 14, 46], ink: false, cast: false, recv: false }); } };
  // --- town
  { const g = set('town'); ground(g, grass, 360, 360, 0, -.05, 0); part(g, G.plane(260, 7.4), mat('#ffffff', { map: rep(tar, 32, 1) }), 0, 0, 0, { r: [-1.5708, 0, 0], ink: false, cast: false }); hills(g, ['#8fd06a', '#7cc46a', '#9ad87a']);
    for (const s of [-1, 1]) part(g, G.box(260, .2, 2.2, .05), '#e4dcd2', 0, .08, s * 4.8, { cast: false }); for (let i = -64; i < 64; i++) part(g, G.box(1.1, .02, .2, .005), flat('#fff7e0'), i * 2.05, .015, 0, { ink: false, cast: false });
    for (let i = -45; i < 45; i++) for (const s of [-1, 1]) part(g, G.box(.07, .02, 2.1, .005), '#b9ada2', i * 2.8, .185, s * 4.8, { ink: false, cast: false });
    for (let i = -10; i < 11; i++) for (const s of [-1, 1]) { const k = (i + 30) * 2 + (s > 0 ? 3 : 0); if (!(s < 0 && (i === 0 || i === 5 || i === 6))) house(g, i + 30 + (s > 0 ? 2 : 0), i * 9.4 + (s > 0 ? 3 : 0), s * 12.5, s > 0 ? Math.PI : 0, 6.4, 6 + rnd(k) * 2.2); tree(g, i * 9.4 + 4.7 + (s > 0 ? 3 : 0), s * 9.6, .9 + rnd(k + 5) * .35, k);
      if (i % 2) { part(g, G.cyl(.09, 4.6, .07, 10), DARKP, i * 9.4 + 2, 2.4, s * 6.2); part(g, G.sph(.36, 16), mat('#fff3b8', { emissive: '#665c30' }), i * 9.4 + 2, 4.8, s * 6.2); } }
    // school at x = 50..56 (left side of the street)
    const sch = new Group(); sch.position.set(51.5, 0, -14); g.add(sch); part(sch, G.box(17, 7, 7, .05), '#f08f6a', 0, 3.5, 0); part(sch, G.box(17.8, .7, 7.8, .1), '#fff0d2', 0, 7.2, 0); part(sch, G.box(4.4, 9.4, 7.8, .05), '#ffd98a', 0, 4.7, 0); part(sch, slab([[-2.6, 0], [2.6, 0], [0, 2.4, .1]], 8.4, .05, .08), '#c4553f', 0, 9.4, 0);
    const clk = card(canvasTex(256, 256, x => { x.beginPath(); x.arc(128, 128, 112, 0, 7); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 16; x.strokeStyle = PLUM; x.stroke(); x.lineWidth = 12; x.beginPath(); x.moveTo(128, 60); x.lineTo(128, 128); x.lineTo(84, 160); x.stroke(); }), 2, 2); clk.position.set(0, 7.6, 3.95); sch.add(clk);
    const sd = card(canvasTex(1024, 420, x => { const f = (a, b, w, h, c) => { x.fillStyle = c; x.fillRect(a, b, w, h); x.lineWidth = 9; x.strokeStyle = PLUM; x.strokeRect(a, b, w, h); }; for (const a of [40, 200, 720, 880]) for (const b of [30, 230]) { f(a, b, 110, 130, '#8ad3f0'); x.beginPath(); x.moveTo(a + 55, b); x.lineTo(a + 55, b + 130); x.stroke(); } f(440, 170, 72, 245, '#3f86c9'); f(512, 170, 72, 245, '#3f86c9'); }), 16.4, 6.7); sd.position.set(0, 3.5, 3.96); sch.add(sd);
  }
  // --- building site
  { const g = set('site'); ground(g, dirt, 300, 300, 0, -.02, 0); hills(g, ['#e0b070', '#8fd06a', '#d6a262']);
    for (let i = 0; i < 9; i++) part(g, G.sph(1, 20), ['#d49a55', '#e0ab68'][i % 2], -34 + i * 9, -.4, -16 - rnd(i) * 9, { s: [6 + rnd(i + 3) * 3, 3.4 + rnd(i) * 3, 5] });
    const cr = new Group(); cr.position.set(8, 0, -24); g.add(cr); part(cr, G.box(1.2, 22, 1.2, .05), '#ffc83a', 0, 11, 0); part(cr, G.box(18, 1.1, 1.1, .05), '#ffc83a', -4, 21.5, 0); part(cr, G.box(1.8, 2, 1.8, .1), '#ff8a1f', 0, 20, 1); part(cr, G.cyl(.05, 8, .05, 8), PLUM, -10, 17, 0, { ink: false }); part(cr, G.box(2.4, 1.4, 1.4, .1), '#c4553f', -10, 13, 0);
    for (let k = 0; k < 2; k++) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { part(g, G.box(.5, 4, .5, .05), '#c7ccd6', -20 + i * 5, 2 + k * 4.4, -20 + j * 4); if (!i && !j) part(g, G.box(11, .4, 9, .05), '#dfe3ea', -15, 4.2 + k * 4.4, -16); }
    for (let i = 0; i < 6; i++) cone(g, -9 + i * 4.4, -4.6 - (i % 2) * .5); }
  // --- race track
  { const g = set('track'); ground(g, grass, 400, 300, 0, -.05, 0); hills(g, ['#8fd06a', '#7cc46a']); part(g, G.plane(320, 11), mat('#ffffff', { map: rep(tar, 40, 1.4) }), 0, 0, 0, { r: [-1.5708, 0, 0], ink: false, cast: false });
    for (let i = -60; i < 60; i++) for (const s of [-1, 1]) part(g, G.box(2, .2, .9, .04), i % 2 ? '#ff4d4d' : '#ffffff', i * 2, .06, s * 5.9, { ink: false });
    const crowd = canvasTex(1536, 384, x => { x.fillStyle = '#5a6fc0'; x.fillRect(0, 0, 1536, 384); for (let r = 0; r < 3; r++) { x.fillStyle = ['#7f92da', '#7185d0', '#6378c6'][r]; x.fillRect(0, r * 128, 1536, 128); for (let i = 0; i < 13; i++) { const k = r * 13 + i, cx = 60 + i * 118 + (r % 2) * 40, cy = 62 + r * 128; x.lineWidth = 5; x.strokeStyle = PLUM; x.fillStyle = ['#ff6f61', '#ffd23f', '#43c1b4', '#ff9ec4', '#fff'][k % 5]; x.beginPath(); x.ellipse(cx, cy + 68, 38, 34, 0, 0, 7); x.fill(); x.stroke(); kid(x, cx, cy, 34, ['#ffe0c2', '#c98a5b', '#f6c89a', '#8d5a3a'][k % 4], ['#6b3a22', '#241a1f', '#e8a13a', '#c4502e'][(k * 3) % 4], k % 4, k % 3 ? 'open' : 'shut'); } } });
    for (let i = -5; i < 6; i++) { const b = part(g, G.plane(19, 4.75), mat('#ffffff', { map: crowd }), i * 19.6, 3.6, -10, { r: [-.25, 0, 0], ink: false }); part(g, G.box(19.4, 1.5, .4, .05), ['#ff6f61', '#ffd23f', '#43c1b4'][(i + 9) % 3], i * 19.6, .7, -9); part(g, G.box(19.6, .4, 5, .05), '#f2f4f8', i * 19.6, 7.4, -10.4); part(g, G.cyl(.15, 7.4, .15), '#c7ccd6', i * 19.6 - 9.8, 3.7, -8.9); }
    const ck = canvasTex(512, 64, x => { for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? '#fff' : '#2a2430'; x.fillRect(i * 32, j * 32, 32, 32); } });
    for (const X of [12, 72]) { for (const s of [-1, 1]) part(g, G.cyl(.22, 8, .22), '#f2f4f8', X, 4, s * 7); part(g, G.box(.4, 1.9, 14.4, .05), '#fff', X, 7.6, 0); for (const s of [-1, 1]) { const c = part(g, G.plane(14.2, 1.7), mat('#fff', { map: ck }), X + s * .23, 7.6, 0, { r: [0, s * 1.5708, 0], ink: false }); } const l = part(g, G.plane(1.6, 11), mat('#fff', { map: rep(ck, .06, 1) }), X, .01, 0, { r: [-1.5708, 0, 0], ink: false, cast: false }); l.material = mat('#ffffff', { map: canvasTex(64, 512, x => { for (let i = 0; i < 2; i++) for (let j = 0; j < 16; j++) { x.fillStyle = (i + j) % 2 ? '#fff' : '#2a2430'; x.fillRect(i * 32, j * 32, 32, 32); } }) }); } }
  // --- workshop (rolling road)
  { const g = set('shop'); part(g, G.plane(160, 160), '#7fa9f2', 0, -.04, 0, { r: [-1.5708, 0, 0], ink: false, cast: false }); const t = rep(tar, 5, .6); g.userData.t = t; part(g, G.box(40, .1, 5, .04), '#4a4f63', 0, -.04, 0, { cast: false }); part(g, G.plane(40, 4.7), mat('#ffffff', { map: t }), 0, .02, 0, { r: [-1.5708, 0, 0], ink: false, cast: false });
    g.userData.d = [...Array(20)].map((_, i) => [-1, 1].map(s => part(g, G.box(.9, .02, .16, .005), flat('#fff7e0'), 0, .03, s * 1.75, { ink: false, cast: false })));
    for (let i = 0; i < 9; i++) { const a = -2.6 + i * .5; part(g, G.sph(1, 24), ['#6b93ea', '#7ba6f4', '#5f86e0'][i % 3], Math.cos(a) * 26, 1 + (i % 3), Math.sin(a) * 22 - 3, { s: 4.5 + rnd(i) * 3, ink: false, cast: false }); } }
  // --- country road over a hill, home at the end
  { const g = set('country'); const hw = 1.9, N = 200, X0 = -60, X1 = 150; const strip = (z0, z1, dy, m, uv) => { const p = [], u = [], ix = []; for (let i = 0; i <= N; i++) { const x = lerp(X0, X1, i / N); for (const z of [z0, z1]) { p.push(x, roadY(x) + dy - Math.max(0, Math.abs(z) - 9) * .03, z); u.push(x / 8, z / 8); } if (i < N) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); q.setIndex(ix); q.computeVertexNormals(); const me = part(g, q, m, 0, 0, 0, { ink: false, cast: false }); return me; };
    const gt = mat('#ffffff', { map: rep(grass, 1, 1), side: THREE.DoubleSide }), rt = mat('#ffffff', { map: rep(tar, 1, 1), side: THREE.DoubleSide }); for (let z = -90; z < 90; z += 15) strip(z, z + 15, 0, gt); strip(-3, 3, .05, rt); for (const s of [-1, 1]) strip(s * 3 - .09, s * 3 + .09, .07, flat('#fff7e0', { side: THREE.DoubleSide }));
    for (let x = X0; x < X1; x += 3) part(g, G.box(1.3, .03, .16, .01), flat('#fff7e0'), x, roadY(x) + .07, 0, { r: [0, 0, Math.atan(slope(x))], ink: false, cast: false });
    hills(g, ['#8fc05a', '#b8c860', '#7fb55a'], 20); for (let i = 0; i < 64; i++) { const x = -55 + i * 3.1, s = i % 2 ? -1 : 1, z = s * ((s > 0 ? 13 : 6.4) + rnd(i) * 15); if (Math.abs(x - HOMEX) < 11 && z < 0 && z > -18) continue; if (s > 0 && x > HOMEX - 8 && x < HOMEX + 16) continue; const T = tree(g, x, z, .9 + rnd(i + 8) * .6, i); T.position.y = roadY(x) - .1; }
    const h = house(g, 0, HOMEX, -10.5, 0, 8, 6.4); h.position.y = roadY(HOMEX); for (let i = 0; i < 13; i++) if (Math.abs(i - 6) > 1) { part(g, G.box(.32, 1.1, .12, .04), '#ffffff', HOMEX - 5.6 + i * .95, roadY(HOMEX) + .5, -4.6); } }
  return {
    S, scene,
    use(name, light, focus, cam, t, span = 13) {
      for (const k in S) S[k].visible = k === name; const L = LIGHT[light];
      U.top.value.set(L.top); U.mid.value.set(L.mid); U.low.value.set(L.low); scene.fog.color.set(L.fog); scene.fog.near = L.fr[0]; scene.fog.far = L.fr[1]; inkU.fogC.value.set(L.fog); inkU.fogR.value.set(...L.fr);
      sun.color.set(L.sun); sun.intensity = L.si; hemi.color.set(L.hemi[0]); hemi.groundColor.set(L.hemi[1]); hemi.intensity = L.hemi[2]; const d = new THREE.Vector3(...L.dir).normalize(); sun.target.position.copy(focus); sun.position.copy(focus).addScaledVector(d, 50); sc.left = sc.bottom = -span; sc.right = sc.top = span; sc.updateProjectionMatrix();
      sky.position.copy(cam.position); clouds.forEach((c, i) => { const a = i / 16 * 6.283 + t * .004, r = 300; c.position.set(cam.position.x + Math.cos(a) * r, 58 + (i * 5 % 7) * 13, cam.position.z + Math.sin(a) * r); c.lookAt(cam.position); c.visible = light !== 'shop'; c.material.color.set(light === 'gold' ? '#ffdcc0' : '#ffffff'); });
    },
  };
}
const DARKP = '#4a4e63';
export const HOMEX = 62;
export const roadY = x => 5.2 * Math.exp(-((x - 14) ** 2) / 300);
export const slope = x => (roadY(x + .05) - roadY(x - .05)) / .1;
export function cone(g, x, z) { const c = new Group(); c.position.set(x, 0, z); g.add(c); part(c, G.box(.8, .12, .8, .03), '#ff7a2e', 0, .06, 0); part(c, G.cyl(.3, 1, .07, 18), '#ff7a2e', 0, .6, 0); part(c, G.cyl(.225, .26, .16, 18), '#fff', 0, .62, 0, { ink: false }); return c; }
