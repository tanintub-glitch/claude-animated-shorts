// Toon materials, ink hulls, painted canvases, small maths. Everything is a pure function of time.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
export { THREE };
export const W = 1080, H = 1920;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const ease = x => { x = clamp(x); return x * x * x * (x * (6 * x - 15) + 10); };
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const es = (t, a, b) => ease(seg(t, a, b));
export const back = x => { x = clamp(x); return 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2; };
export const boing = (t, t0, amp = 1, f = 3.2, d = 5) => t < t0 ? 0 : amp * Math.exp(-d * (t - t0)) * Math.sin((t - t0) * f * 6.283);
export const rnd = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

const grad = new THREE.DataTexture(new Uint8Array([120, 120, 200, 255, 255, 255]), 6, 1, THREE.RedFormat);
grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
const mats = {};
export function mat(color, o = {}) {
  const key = color + JSON.stringify({ ...o, map: o.map?.uuid });
  return mats[key] ||= new THREE.MeshToonMaterial({ color, gradientMap: grad, ...o });
}
export const flat = (color, o = {}) => mats['f' + color + JSON.stringify({ ...o, map: o.map?.uuid })] ||= new THREE.MeshBasicMaterial({ color, ...o });

export const inkU = { px: { value: 5 }, res: { value: new THREE.Vector2(W, H) }, fogC: { value: new THREE.Color() }, fogR: { value: new THREE.Vector2(40, 200) } };
const inkMat = (o = {}) => new THREE.ShaderMaterial({
  uniforms: { ...inkU, k: { value: o.k ?? 1 } }, side: THREE.BackSide, ...(o.m || {}),
  vertexShader: `uniform float px,k; uniform vec2 res; varying float d;
  #include <common>
  void main(){ vec4 c=projectionMatrix*modelViewMatrix*vec4(position,1.); vec3 n=normalize(normalMatrix*normal);
   vec2 q=n.xy; q=length(q)>1e-4?normalize(q):q; float w=px*k*clamp(16./c.w,.3,1.); c.xy+=q*w*2./res*c.w; d=c.w; gl_Position=c; }`,
  fragmentShader: `uniform vec3 fogC; uniform vec2 fogR; varying float d;
  void main(){ gl_FragColor=vec4(mix(vec3(.075,.045,.095),fogC,.85*smoothstep(fogR.x,fogR.y,d)),1.);
  #include <colorspace_fragment>
  }`,
});
const INK = inkMat(), THIN = inkMat({ k: .55 });
export const INKX = inkMat({ m: { transparent: true, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc } });
const hulls = new WeakMap();
export function ink(mesh, thin) {
  let g = hulls.get(mesh.geometry);
  if (!g) {
    g = mesh.geometry.clone(); for (const n of ['uv', 'normal', 'color']) g.deleteAttribute(n);
    g = mergeVertices(g, 1e-3); g.computeVertexNormals(); hulls.set(mesh.geometry, g);
  }
  const h = new THREE.Mesh(g, thin ? THIN : INK); h.userData.hull = true; mesh.add(h); return mesh;
}
/** add a shaded + inked mesh to a parent */
export function part(parent, geo, m, x = 0, y = 0, z = 0, o = {}) {
  const me = new THREE.Mesh(geo, typeof m === 'string' ? mat(m) : m);
  me.position.set(x, y, z); if (o.r) me.rotation.set(...o.r); if (o.s) Array.isArray(o.s) ? me.scale.set(...o.s) : me.scale.setScalar(o.s);
  me.castShadow = o.cast ?? true; me.receiveShadow = o.recv ?? true;
  if (o.ink !== false) ink(me, o.thin); parent.add(me); return me;
}
const GC = {}; const memo = (k, f) => GC[k] ||= f();
export const G = {
  sph: (r, a = 24) => memo(`s${r},${a}`, () => new THREE.SphereGeometry(r, a, Math.round(a * .7))),
  cyl: (r, h, r2 = r, a = 24) => memo(`c${r},${h},${r2},${a}`, () => new THREE.CylinderGeometry(r2, r, h, a)),
  box: (x, y, z, b = .06) => memo(`b${x},${y},${z},${b}`, () => slab([[-x / 2 + b, -y / 2 + b], [x / 2 - b, -y / 2 + b], [x / 2 - b, y / 2 - b], [-x / 2 + b, y / 2 - b]], z, 0, b)),
  plane: (w, h) => memo(`p${w},${h}`, () => new THREE.PlaneGeometry(w, h)),
};
export function roundPoly(p, r) {
  const s = new THREE.Shape(), n = p.length;
  for (let i = 0; i < n; i++) {
    const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], rr = b[2] ?? r;
    const la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), q = Math.min(rr, la / 2.02, lc / 2.02);
    const s0 = [b[0] + (a[0] - b[0]) / la * q, b[1] + (a[1] - b[1]) / la * q], s1 = [b[0] + (c[0] - b[0]) / lc * q, b[1] + (c[1] - b[1]) / lc * q];
    i ? s.lineTo(...s0) : s.moveTo(...s0); if (q > 0) s.quadraticCurveTo(b[0], b[1], ...s1);
  }
  s.closePath(); return s;
}
/** side profile (x forward, y up) -> bevelled slab, total width w, centred on z */
export function slab(pts, w, r = .2, b = .1) {
  const g = new THREE.ExtrudeGeometry(roundPoly(pts, r), { depth: Math.max(.001, w - 2 * b), bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 6 });
  g.translate(0, 0, -(w - 2 * b) / 2); return g;
}
export function canvasTex(w, h, draw, o = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  x.lineCap = x.lineJoin = 'round'; draw(x, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (o.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...o.repeat); } return t;
}
/** cut-out card (MSAA alpha-to-coverage would dither: plain blending, drawn after opaque) */
export function card(tex, w, h, o = {}) {
  const m = new THREE.Mesh(G.plane(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: o.side ?? THREE.DoubleSide, fog: o.fog ?? true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  m.renderOrder = o.order ?? 3; return m;
}
export const PLUM = '#241726';
