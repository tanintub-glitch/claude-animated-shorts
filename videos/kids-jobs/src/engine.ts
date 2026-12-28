// Rendering + scene helpers. One WebGL renderer draws one frame as a pure function of time:
// scene (MSAA) -> InkPass (world outlines, from the bridge template) -> output pass (grade, vignette, iris transition).
// Unlike the bridge short there is no tone mapper: painted colours land on screen as painted, which suits a kids' palette.
import * as THREE from "three";
import { InkPass, NOINK } from "./ink";
import { TONE, twoTone } from "./shade";
import { Pen, INK } from "./toon";

export type V3 = [number, number, number];
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const ss = (a: number, b: number, x: number) => { const u = clamp01((x - a) / (b - a)); return u * u * u * (u * (6 * u - 15) + 10); };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0 -> 1 with a cartoon overshoot */
export const pop = (a: number, d: number, x: number) => { const u = clamp01((x - a) / d); return u <= 0 ? 0 : u >= 1 ? 1 : 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2; };
export const hash = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
export const sin = (t: number, hz = 1, ph = 0) => Math.sin((t * hz + ph) * Math.PI * 2);

// ---------------- light moods ----------------
export type Mood = { sun: V3; lit: V3; shade: V3; lift: V3; char: string; sky: [string, string]; fog: [string, number, number] | null; stars?: boolean };
export const DAY: Mood = { sun: [-5, 9, 7], lit: [1.1, 1.06, 0.98], shade: [0.55, 0.55, 0.72], lift: [0.01, 0.012, 0.03], char: "#ffffff", sky: ["#3f97ea", "#cdeeff"], fog: ["#cdeeff", 25, 130] };
export const ROOM: Mood = { ...DAY, sun: [-3, 7, 8], lit: [1.06, 1.02, 0.95], shade: [0.68, 0.64, 0.74], fog: null };
export const NIGHT: Mood = { ...DAY, sun: [-3, 6, 7], lit: [1.08, 0.9, 0.7], shade: [0.55, 0.42, 0.55], char: "#fff0dc", sky: ["#0d1440", "#2b3a86"], fog: null };
export const SPACE: Mood = { ...DAY, sun: [-6, 6, 8], lit: [1.1, 1.08, 1.05], shade: [0.42, 0.42, 0.66], sky: ["#0a0b2a", "#1b1a52"], fog: null, stars: true };

// ---------------- materials + geometry ----------------
const cache = new Map<string, THREE.Material>();
export type MatOpt = { map?: THREE.Texture; key?: string; glow?: boolean; alpha?: number };
export const mat = (c: string, o: MatOpt = {}): THREE.Material => {
  const k = c + (o.key ?? "") + (o.glow ? "g" : "") + (o.alpha ?? "");
  let m = cache.get(k);
  if (!m) {
    const base = { color: c, map: o.map ?? null, transparent: o.alpha !== undefined, opacity: o.alpha ?? 1, depthWrite: o.alpha === undefined };
    m = o.glow ? new THREE.MeshBasicMaterial(base) : twoTone(new THREE.MeshLambertMaterial(base));
    cache.set(k, m);
  }
  return m;
};
type M = string | THREE.Material;
const asMat = (m: M) => (typeof m === "string" ? mat(m) : m);
const add = (g: THREE.Object3D, geo: THREE.BufferGeometry, m: M, x: number, y: number, z: number) => {
  const o = new THREE.Mesh(geo, asMat(m));
  o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o);
  return o;
};
/** y is always the BOTTOM of the shape for box / cyl / cone */
export const box = (g: THREE.Object3D, w: number, h: number, d: number, m: M, x = 0, y = 0, z = 0) => add(g, new THREE.BoxGeometry(w, h, d), m, x, y + h / 2, z);
export const cyl = (g: THREE.Object3D, r0: number, r1: number, h: number, m: M, x = 0, y = 0, z = 0, n = 28) => add(g, new THREE.CylinderGeometry(r1, r0, h, n), m, x, y + h / 2, z);
export const ball = (g: THREE.Object3D, r: number, m: M, x = 0, y = 0, z = 0, s: V3 = [1, 1, 1]) => { const o = add(g, new THREE.SphereGeometry(r, 32, 22), m, x, y, z); o.scale.set(...s); return o; };
export const group = (g: THREE.Object3D, x = 0, y = 0, z = 0) => { const o = new THREE.Group(); o.position.set(x, y, z); g.add(o); return o; };
/** prism with a triangular front (roof, gable); y = bottom */
export const prism = (g: THREE.Object3D, w: number, h: number, d: number, m: M, x = 0, y = 0, z = 0) => {
  const s = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, h)]);
  const geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); geo.translate(0, 0, -d / 2);
  return add(g, geo, m, x, y, z);
};
export const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};
/** painted surface: horizontal rows with staggered seams (planks, bricks, tiles) over a base colour */
const surf = new Map<string, THREE.Material>();
export const rows = (base: string, n: number, cols: number, rx: number, ry: number, seam = 0.8, vary = 0.1, stagger = 0.5) => {
  const k = [base, n, cols, rx, ry, seam].join();
  if (!surf.has(k)) {
    const t = canvasTex(512, 512, (g) => {
      const h = 512 / n, w = 512 / cols;
      for (let r = 0; r < n; r++) for (let c = -1; c <= cols; c++) {
        const v = 1 + (hash(r * 31 + ((c + cols) % cols), 3) - 0.5) * 2 * vary, x = (c + (r % 2) * stagger) * w;
        g.fillStyle = `rgb(${[0, 1, 2].map(() => Math.min(255, Math.round(232 * v))).join()})`; g.fillRect(x, r * h, w, h);
        g.strokeStyle = `rgba(60,30,50,${seam * 0.55})`; g.lineWidth = 6; g.strokeRect(x, r * h, w, h);
      }
    });
    t.repeat.set(rx, ry);
    surf.set(k, mat(base, { map: t, key: k }));
  }
  return surf.get(k)!;
};
export const speckle = (base: string, dark: string, rep: number) => {
  const k = base + dark + rep;
  if (!surf.has(k)) {
    const t = canvasTex(512, 512, (g) => {
      g.fillStyle = base; g.fillRect(0, 0, 512, 512); g.strokeStyle = dark; g.lineWidth = 5; g.lineCap = "round";
      for (let i = 0; i < 46; i++) { const x = 20 + hash(i) * 470, y = 30 + hash(i, 1) * 450; g.beginPath(); g.moveTo(x - 7, y - 10); g.lineTo(x, y); g.lineTo(x + 8, y - 13); g.stroke(); }
    });
    t.repeat.set(rep, rep);
    surf.set(k, mat("#ffffff", { map: t, key: k }));
  }
  return surf.get(k)!;
};
export const ground = (g: THREE.Object3D, m: M, w = 160, d = 160, z = 0, y = 0) => {
  const o = add(g, new THREE.PlaneGeometry(w, d), m, 0, y, z); o.rotation.x = -Math.PI / 2; o.castShadow = false; return o;
};

// ---------------- flat cards (characters, effects, signs) ----------------
export const SU = 0.00216; // metres per design unit
export class Card {
  mesh: THREE.Mesh; m: THREE.MeshBasicMaterial; tex: THREE.CanvasTexture; g: CanvasRenderingContext2D;
  private w: number; private h: number; private k: number; private last = "";
  /** design size w x h (units), k = canvas px per unit; ay = design y that sits on the mesh origin */
  constructor(parent: THREE.Object3D, w: number, h: number, k: number, ay = h, public lit = false, public bill = true) {
    this.w = w; this.h = h; this.k = k;
    const c = document.createElement("canvas"); c.width = Math.round(w * k); c.height = Math.round(h * k); this.g = c.getContext("2d")!;
    this.tex = new THREE.CanvasTexture(c); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 4;
    this.m = new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, fog: lit });
    const geo = new THREE.PlaneGeometry(w * SU, h * SU); geo.translate(0, (ay - h / 2) * SU, 0);
    this.mesh = new THREE.Mesh(geo, this.m); this.mesh.layers.set(NOINK); this.mesh.castShadow = lit;
    if (lit) this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.tex, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh.userData.card = this; parent.add(this.mesh);
  }
  at(x: number, y: number, z: number, s = 1) { this.mesh.position.set(x, y, z); this.mesh.scale.setScalar(Math.max(s, 1e-4)); return this; }
  /** key: skip the redraw when nothing changed */
  draw(fn: (p: Pen) => void, key = "") {
    if (key && key === this.last) return this;
    this.last = key;
    this.g.setTransform(1, 0, 0, 1, 0, 0); this.g.clearRect(0, 0, this.g.canvas.width, this.g.canvas.height); this.g.setTransform(this.k, 0, 0, this.k, 0, 0);
    fn(new Pen(this.g)); this.tex.needsUpdate = true; return this;
  }
  show(v: boolean) { this.mesh.visible = v; return this; }
}
export const text = (p: Pen, s: string, x: number, y: number, px: number, col = INK, ol = 0) => {
  const g = p.g; g.font = `bold ${px}px "DejaVu Sans", sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  if (ol) { g.strokeStyle = INK; g.lineWidth = ol; g.strokeText(s, x, y); }
  g.fillStyle = col; g.fillText(s, x, y);
};
/** flat painted panel in the 3D world (shop sign, blackboard, poster): never outlined, never shaded */
export const panel = (g: THREE.Object3D, w: number, h: number, x: number, y: number, z: number, draw: (p: Pen) => void, k = 1) => {
  const c = new Card(g, w / SU, h / SU, k, h / SU, false, false); c.draw(draw); c.at(x, y, z); return c;
};

// ---------------- sets ----------------
export type Key = { t: number; d?: number; pos: V3; look: V3; fov?: number; roll?: number };
export type SetApi = { root: THREE.Group; mood: Mood; cam: Key[]; update: (t: number, moodOut?: unknown) => void };

const smooth = (u: number) => u * u * u * (u * (6 * u - 15) + 10);
const camAt = (keys: Key[], t: number) => {
  let pos = [...keys[0].pos], look = [...keys[0].look], fov = keys[0].fov ?? 40, roll = keys[0].roll ?? 0, since = keys[0].t;
  for (const k of keys.slice(1)) {
    if (t < k.t) break;
    const u = k.d ? smooth(clamp01((t - k.t) / k.d)) : 1, m = (a: number[], b: number[]) => a.map((v, i) => lerp(v, b[i], u));
    pos = m(pos, k.pos); look = m(look, k.look); fov = lerp(fov, k.fov ?? 40, u); roll = lerp(roll, k.roll ?? 0, u);
    since = u < 1 && k.d ? since : k.t;
  }
  return { pos, look, fov, roll, since };
};

const OUT_FRAG = /* glsl */ `
uniform sampler2D tA; uniform sampler2D tB; uniform float iris; uniform vec3 ring; uniform float aspect; varying vec2 vUv;
vec3 grade(vec3 c) {
  c = clamp(c, 0.0, 4.0);
  c = mix(c, 1.0 - 0.18 * exp(-(c - 0.82) / 0.18), step(0.82, c));          // soft shoulder, no hard clipping
  c = pow(c, vec3(1.0 / 2.2));
  float l = dot(c, vec3(0.299, 0.587, 0.114));
  c = mix(vec3(l), c, 1.08);
  vec2 q = vUv - 0.5; return c * (1.0 - 0.13 * smoothstep(0.4, 0.8, length(q)));
}
void main() {
  vec3 a = grade(texture2D(tA, vUv).rgb);
  if (iris >= 0.0) {
    vec2 q = (vUv - vec2(0.5, 0.47)) * vec2(aspect, 1.0);
    float w = 1.0 + 0.045 * cos(atan(q.y, q.x) * 9.0), r = length(q) / w - iris;
    vec3 b = grade(texture2D(tB, vUv).rgb);
    a = mix(b, a, smoothstep(0.038, 0.040, r));
    a = mix(a, ring, smoothstep(0.0, 0.0015, r) * (1.0 - smoothstep(0.038, 0.0395, r)));
  }
  gl_FragColor = vec4(a, 1.0);
}`;

export class Stage {
  renderer: THREE.WebGLRenderer; cam = new THREE.PerspectiveCamera(40, 9 / 16, 0.1, 400);
  scene = new THREE.Scene(); sun = new THREE.DirectionalLight("#fff", 1); ink: InkPass; rts: THREE.WebGLRenderTarget[];
  sky: THREE.Mesh; stars: THREE.Points; quad: THREE.Mesh; fs = new THREE.Scene(); fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); out: THREE.ShaderMaterial;
  constructor(canvas: HTMLCanvasElement, w: number, h: number) {
    const r = (this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true }));
    r.setPixelRatio(1); r.setSize(w, h, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.rts = [0, 1].map(() => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType) }));
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.bias = -0.0006; this.sun.shadow.normalBias = 0.03;
    this.scene.add(this.sun, this.sun.target);
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { a: { value: new THREE.Color() }, b: { value: new THREE.Color() } },
      vertexShader: "varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
      fragmentShader: "varying vec3 p; uniform vec3 a; uniform vec3 b; void main(){ float e = normalize(p).y; gl_FragColor = vec4(mix(b, a, smoothstep(-0.02, 0.5, e)), 1.); }" }));
    this.sky.layers.set(NOINK); this.sky.renderOrder = -10;
    const sp: number[] = []; for (let i = 0; i < 900; i++) { const z = hash(i) * 2 - 1, a = hash(i, 1) * 6.283, q = Math.sqrt(1 - z * z); sp.push(250 * q * Math.cos(a), 250 * z, 250 * q * Math.sin(a)); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3));
    this.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: "#ffffff", size: (4 * h) / 1920, sizeAttenuation: false, depthWrite: false, fog: false })); this.stars.layers.set(NOINK); this.stars.renderOrder = -9;
    this.scene.add(this.sky, this.stars);
    this.ink = new InkPass(this.scene, this.cam, { widthNear: 4.4, widthFar: 2.4 }); this.ink.setSize(w, h);
    this.out = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader: OUT_FRAG,
      uniforms: { tA: { value: null }, tB: { value: null }, iris: { value: -1 }, ring: { value: new THREE.Vector3(1, 0.82, 0.25) }, aspect: { value: w / h } } });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.out); this.quad.frustumCulled = false; this.fs.add(this.quad);
    TONE.uSideK.value = 0.88; TONE.uTerm.value = 0.22; TONE.uLambert.value = 0.25; TONE.uSat.value = 1.05;
  }
  private pass(set: SetApi, t: number, rt: THREE.WebGLRenderTarget) {
    set.update(t);
    const m = set.mood, c = camAt(set.cam, t), cam = this.cam;
    cam.fov = c.fov * (1 - 0.012 * Math.min(6, Math.max(0, t - set.cam[0].t))); // every hold creeps in a little
    cam.position.set(c.pos[0], c.pos[1], c.pos[2]); cam.up.set(Math.sin(c.roll), Math.cos(c.roll), 0); cam.lookAt(c.look[0], c.look[1], c.look[2]); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    TONE.uLitCol.value.set(...m.lit); TONE.uShadeCol.value.set(...m.shade); TONE.uShadeLift.value.set(...m.lift);
    const u = (this.sky.material as THREE.ShaderMaterial).uniforms; u.a.value.set(m.sky[0]); u.b.value.set(m.sky[1]); this.sky.position.copy(cam.position);
    this.stars.visible = !!m.stars || m.sky[0] === NIGHT.sky[0]; this.stars.position.copy(cam.position);
    this.scene.fog = m.fog ? new THREE.Fog(m.fog[0], m.fog[1], m.fog[2]) : null;
    const reach = Math.max(4.5, Math.min(13, cam.position.distanceTo(new THREE.Vector3(...(c.look as V3))) * 1.0));
    this.sun.target.position.set(c.look[0], c.look[1], c.look[2]); this.sun.position.set(...m.sun).normalize().multiplyScalar(30).add(this.sun.target.position);
    const sc = this.sun.shadow.camera; sc.left = sc.bottom = -reach; sc.right = sc.top = reach; sc.near = 1; sc.far = 70; sc.updateProjectionMatrix(); sc.layers.enable(NOINK);
    this.scene.add(set.root);
    const tint = new THREE.Color(m.char);
    set.root.traverse((o) => { const k = o.userData.card as Card | undefined; if (k) { if (k.bill) o.rotation.y = Math.atan2(cam.position.x - o.getWorldPosition(new THREE.Vector3()).x, cam.position.z - o.getWorldPosition(new THREE.Vector3()).z) * 0.85; if (k.lit) k.m.color.copy(tint); } });
    this.renderer.setRenderTarget(rt); this.renderer.render(this.scene, cam);
    this.ink.setDepthTexture(rt.depthTexture!); this.ink.render(this.renderer, rt);
    this.scene.remove(set.root);
  }
  /** a = current set; b = the next one being revealed through the iris (0..1) */
  frame(a: SetApi, ta: number, b?: SetApi, tb = 0, open = -1) {
    this.pass(a, ta, this.rts[0]); if (b) this.pass(b, tb, this.rts[1]);
    const u = this.out.uniforms; u.tA.value = this.rts[0].texture; u.tB.value = this.rts[1].texture; u.iris.value = b ? open * open * 0.75 - 0.03 : -1;
    this.renderer.setRenderTarget(null); this.renderer.render(this.fs, this.fsCam);
  }
}
