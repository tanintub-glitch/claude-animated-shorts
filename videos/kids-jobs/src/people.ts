// The cast: bean-head workers built on the template's Pen, faces and outline, with job hats, uniforms and held props.
// Design canvas 1000 x 1240, soles at y = 1200, centre x = 500. Hand targets are in head-units u (1 % of head width)
// relative to the chin: hanging hands are about (+-46, 98).
import * as THREE from "three";
import { Pen, INK, SKINS, Expr, Blob, blobPts, headBlob, faceFront, ellPts, rrect, curve, rad, taper, mul, mix, shade, thickAngle, DEF_LIGHT, SH_SKIN, SH_CLOTH, SH_FELT, P2 } from "./toon";
import { Card, hash } from "./engine";

export type HatK = "chef" | "fire" | "hard" | "straw" | "pilot" | "space" | "cap" | "trashcap" | null;
export type HairK = "short" | "bun" | "curly" | "long" | "pig" | null;
export type A = { u: number; HH: number; chin: number; hc: number; bot: number; lh: P2; rh: P2; W: number };
export type Look = {
  skin: string; top: string; pants: string; shoes?: string; hat?: HatK; hatCol?: string; hair?: HairK; hairCol?: string; kid?: boolean; seed: number; stout?: boolean;
  glasses?: boolean; moustache?: string; torso?: (p: Pen, a: A, w: number) => void; over?: (p: Pen, a: A, w: number) => void; coat?: string;
};
export type Pose = {
  expr?: Expr; look?: number; facing?: -1 | 0 | 1; lh?: P2; rh?: P2; walk?: number; tilt?: number; head?: number; sit?: boolean; float?: number; blink?: number; mouthOpen?: boolean;
  back?: (p: Pen, a: A) => void; front?: (p: Pen, a: A) => void;
};
const BLK = "#2a2028", BRN = "#5b3524", GING = "#c8622c";
const stripes = (c: string) => (p: Pen, a: A) => { for (const y of [48, 78]) p.stroke([[380, a.chin + y * a.u], [620, a.chin + y * a.u]], 8 * a.u, c); };
const buttons = (c: string, x = 0) => (p: Pen, a: A) => { for (let i = 0; i < 3; i++) { p.dot(500 + x * a.u, a.chin + (28 + i * 20) * a.u, 3.6 * a.u, INK); p.dot(500 + x * a.u, a.chin + (28 + i * 20) * a.u, 2.4 * a.u, c); } };
const bib = (c: string, y0: number) => (p: Pen, a: A) => {
  const u = a.u; p.poly(rrect(500 - 25 * u, a.chin + y0 * u, 500 + 25 * u, a.bot + 40, 7 * u), c, 2.4 * u);
  for (const s of [-1, 1]) p.stroke([[500 + s * 22 * u, a.chin + (y0 + 2) * u], [500 + s * 30 * u, a.chin]], 4.5 * u, c);
};
export const PIP: Look = { skin: SKINS[1], top: "#ffc531", pants: "#3f6fd0", shoes: "#e8443a", hat: "cap", hatCol: "#e8443a", hair: null, kid: true, seed: 4, torso: stripes("#ff8a2b") };
export const PAL: Look = { skin: SKINS[3], top: "#36b58c", pants: "#7a4fc0", shoes: "#ffffff", hair: "pig", hairCol: BLK, kid: true, seed: 9, torso: (p, a) => { p.poly(star5(500, a.chin + 58 * a.u, 17 * a.u), "#fff2a8", 2 * a.u); } };
export const BAKER: Look = { skin: SKINS[0], top: "#fdfaf2", pants: "#5a6a8c", hat: "chef", hair: null, seed: 2, stout: true, moustache: BRN, torso: (p, a) => { bib("#f7a8b8", 42)(p, a); } };
export const FIRE: Look = { skin: SKINS[3], top: "#e9a92c", pants: "#d99a22", shoes: "#2b2b33", hat: "fire", hair: "bun", hairCol: BLK, seed: 5, torso: (p, a) => { for (const y of [44, 80]) { p.stroke([[370, a.chin + y * a.u], [630, a.chin + y * a.u]], 12 * a.u, "#3a3f4c"); p.stroke([[370, a.chin + y * a.u], [630, a.chin + y * a.u]], 7 * a.u, "#eef6b8"); } } };
export const DOCTOR: Look = { skin: SKINS[2], top: "#ffffff", pants: "#4d8fb8", hair: "long", hairCol: BRN, seed: 6, glasses: true, coat: "#ffffff",
  torso: (p, a) => { const u = a.u; p.poly([[500 - 14 * u, a.chin - 20], [500 + 14 * u, a.chin - 20], [500, a.chin + 50 * u]], "#5fc3d8", 2 * u); p.stroke([[500, a.chin + 50 * u], [500, a.bot + 20]], 2 * u); p.poly(rrect(500 + 13 * u, a.chin + 62 * u, 500 + 28 * u, a.chin + 78 * u, 3 * u), "#ffffff", 2 * u); },
  over: (p, a) => { const u = a.u; p.stroke([[500 - 19 * u, a.chin + 2 * u], [500 - 17 * u, a.chin + 30 * u], [500, a.chin + 42 * u], [500 + 17 * u, a.chin + 30 * u], [500 + 19 * u, a.chin + 2 * u]], 4 * u, "#38404f"); } };
export const TEACHER: Look = { skin: SKINS[3], top: "#7a59c9", pants: "#3d3350", hair: "curly", hairCol: BLK, seed: 8, glasses: true, torso: (p, a) => { const u = a.u; p.poly([[500 - 13 * u, a.chin - 20], [500 + 13 * u, a.chin - 20], [500, a.chin + 26 * u]], "#ffffff", 2 * u); buttons("#ffd24a")(p, { ...a, chin: a.chin + 12 * u }); } };
export const BUILDER: Look = { skin: SKINS[1], top: "#4f86c9", pants: "#6b5138", shoes: "#c98a3c", hat: "hard", hair: null, seed: 3, torso: (p, a) => { const u = a.u; for (const s of [-1, 1]) p.poly([[500 + s * 8 * u, a.chin - 20], [500 + s * 60 * u, a.chin - 20], [500 + s * 60 * u, a.bot + 20], [500 + s * 12 * u, a.bot + 20]], "#ff7f2a", 2 * u); for (const s of [-1, 1]) p.stroke([[500 + s * 26 * u, a.chin - 20], [500 + s * 28 * u, a.bot + 20]], 6 * u, "#f4ff9c"); } };
export const FARMER: Look = { skin: SKINS[0], top: "#d9473f", pants: "#3f68b0", shoes: "#6b4428", hat: "straw", hair: "long", hairCol: GING, seed: 7, torso: (p, a) => { const u = a.u; for (let i = -3; i < 4; i++) { p.stroke([[500 + i * 13 * u, a.chin - 20], [500 + i * 13 * u, a.bot + 20]], 1.8 * u, "#ffd9c9"); p.stroke([[360, a.chin + (40 + i * 13) * u], [640, a.chin + (40 + i * 13) * u]], 1.8 * u, "#ffd9c9"); } bib("#3f68b0", 40)(p, a); } };
export const TRASH: Look = { skin: SKINS[2], top: "#3a9d5d", pants: "#2f5f46", shoes: "#3b3b3b", hat: "trashcap", hatCol: "#3a9d5d", hair: null, moustache: BLK, seed: 11, torso: (p, a) => { for (const y of [40, 76]) p.stroke([[370, a.chin + y * a.u], [630, a.chin + y * a.u]], 9 * a.u, "#e8ff7a"); } };
export const PILOT: Look = { skin: SKINS[1], top: "#26345f", pants: "#26345f", hat: "pilot", hair: "bun", hairCol: BRN, seed: 12, torso: (p, a) => { const u = a.u; p.poly([[500 - 13 * u, a.chin - 20], [500 + 13 * u, a.chin - 20], [500, a.chin + 38 * u]], "#ffffff", 2 * u); p.poly([[500 - 3 * u, a.chin], [500 + 3 * u, a.chin], [500 + 4 * u, a.chin + 28 * u], [500, a.chin + 34 * u], [500 - 4 * u, a.chin + 28 * u]], "#d63b3b", 1.5 * u); buttons("#ffd24a")(p, { ...a, chin: a.chin + 22 * u }); } };
export const ASTRO: Look = { skin: SKINS[3], top: "#f4f6fb", pants: "#f4f6fb", shoes: "#8fa0ba", hat: "space", hair: "short", hairCol: BLK, seed: 13, torso: (p, a) => { const u = a.u; p.poly(rrect(500 - 20 * u, a.chin + 44 * u, 500 + 20 * u, a.chin + 72 * u, 4 * u), "#c6d0e2", 2.2 * u); p.dot(500 - 10 * u, a.chin + 58 * u, 4 * u, "#ef4a4a"); p.dot(500 + 2 * u, a.chin + 58 * u, 4 * u, "#ffc531"); p.dot(500 + 13 * u, a.chin + 58 * u, 4 * u, "#3fae6c"); } };

export const star5 = (x: number, y: number, r: number, a0 = -90): P2[] => Array.from({ length: 10 }, (_, k) => { const q = k % 2 ? r * 0.48 : r, b = rad(k * 36 + a0); return [x + q * Math.cos(b), y + q * Math.sin(b)] as P2; });
export const heart = (x: number, y: number, r: number): P2[] => Array.from({ length: 40 }, (_, i) => { const t = (i / 40) * Math.PI * 2; return [x + r * 1.0 * Math.sin(t) ** 3, y - r * (0.81 * Math.cos(t) - 0.31 * Math.cos(2 * t) - 0.12 * Math.cos(3 * t) - 0.06 * Math.cos(4 * t))] as P2; });

const hairBack = (p: Pen, L: Look, u: number, hc: number) => {
  const c = L.hairCol ?? BRN, ow = 4 * u;
  if (L.hair === "bun") p.ell(500, hc - (L.hat ? 20 : 58) * u, L.hat ? 1 : 19 * u, L.hat ? 1 : 18 * u, c, ow);
  if (L.hair === "long") p.poly(rrect(500 - 56 * u, hc - 46 * u, 500 + 56 * u, hc + 56 * u, 34 * u), c, ow);
  if (L.hair === "curly") for (let i = 0; i < 11; i++) { const a = rad(150 + i * 24); p.ell(500 + 50 * u * Math.cos(a), hc - 6 * u + 46 * u * Math.sin(a), 19 * u, 19 * u, c, ow); }
  if (L.hair === "pig") for (const s of [-1, 1]) p.ell(500 + s * 60 * u, hc - 12 * u, 17 * u, 21 * u, c, ow);
  if (L.hair === "bun" && L.hat) for (const s of [-1, 1]) p.ell(500 + s * 44 * u, hc + 6 * u, 10 * u, 22 * u, c, ow);
};
const hairTop = (p: Pen, L: Look, hp: P2[], u: number, hc: number) => {
  if (!L.hair) return;
  const c = L.hairCol ?? BRN, y = hc - 22 * u;
  p.clip(hp, () => {
    p.poly([[380, 0], [620, 0], [500 + 70 * u, hc - 4 * u], [500 + 34 * u, y - 4 * u], [500 + 6 * u, y - 13 * u], [500 - 26 * u, y + 1 * u], [500 - 70 * u, hc - 2 * u]], c, 3 * u);
  });
};
const hatOn = (p: Pen, L: Look, u: number, hc: number, b: number) => {
  const top = hc - b, ow = 4.4 * u, x = 500;
  const dome = (y: number, w: number, h: number, c: string) => { const q = ellPts(x, y, w * u, h * u, 180, 360); p.shadedFill(q, c, mul(c, SH_FELT), DEF_LIGHT, w * u, 0.4); p.poly(q, null, ow); };
  const y = top + 24 * u;
  switch (L.hat) {
    case "chef":
      for (const [dx, dy, r] of [[-30, -34, 24], [30, -34, 24], [0, -44, 29]]) p.ell(x + dx * u, y + dy * u, r * u, r * u, "#ffffff", ow);
      p.ell(x, y - 26 * u, 36 * u, 16 * u, "#ffffff", 0);
      p.poly([[x - 41 * u, y - 24 * u], [x + 41 * u, y - 24 * u], [x + 44 * u, y + 2 * u], [x - 44 * u, y + 2 * u]], "#f3f1ee", ow); break;
    case "fire":
      p.poly(ellPts(x, y + 2 * u, 66 * u, 11 * u), "#b92626", ow); dome(y, 47, 44, "#e23434");
      p.poly([[x - 13 * u, y - 34 * u], [x + 13 * u, y - 34 * u], [x + 13 * u, y - 14 * u], [x, y - 3 * u], [x - 13 * u, y - 14 * u]], "#ffd24a", 3 * u); break;
    case "hard":
      dome(y, 50, 42, "#ffc927"); p.poly(rrect(x - 7 * u, y - 46 * u, x + 7 * u, y - 2 * u, 6 * u), "#ffdc6b", 3 * u); p.poly(ellPts(x, y, 58 * u, 8 * u), "#f0b414", ow); break;
    case "straw":
      p.poly(ellPts(x, y + 1 * u, 80 * u, 14 * u), "#eac464", ow); dome(y - 3 * u, 40, 38, "#f2d27c"); p.stroke([[x - 38 * u, y - 7 * u], [x + 38 * u, y - 7 * u]], 8 * u, "#d9473f"); break;
    case "pilot":
      p.poly([[x - 45 * u, y - 8 * u], [x - 62 * u, y - 34 * u], [x, y - 50 * u], [x + 62 * u, y - 34 * u], [x + 45 * u, y - 8 * u]], "#2d3d72", ow);
      p.poly(rrect(x - 46 * u, y - 14 * u, x + 46 * u, y + 1 * u, 4 * u), "#1b2444", ow); p.poly(ellPts(x, y + 1 * u, 38 * u, 10 * u, 0, 180), "#14161f", ow);
      p.poly([[x - 24 * u, y - 30 * u], [x, y - 22 * u], [x + 24 * u, y - 30 * u], [x + 4 * u, y - 14 * u], [x - 4 * u, y - 14 * u]], "#ffd24a", 2 * u); break;
    case "cap": case "trashcap":
      dome(y + 1 * u, 50, 36, L.hatCol!); p.dot(x, y - 35 * u, 5 * u, INK); p.poly(ellPts(x + 10 * u, y + 1 * u, 47 * u, 10 * u, 0, 180), shade(L.hatCol!, 0.82), ow); break;
    case "space": {
      const g = p.g, [px, py] = p.P(x, hc + 1 * u); g.save(); g.beginPath(); g.arc(px, py, 68 * u, 0, 7); g.fillStyle = "rgba(190,225,255,0.10)"; g.fill(); g.restore();
      p.ell(x, hc + u, 68 * u, 68 * u, null, 6 * u); p.ell(x, hc + u, 63 * u, 63 * u, null, 0); p.arc(x, hc + u, 55 * u, 55 * u, 200, 245, 6 * u, "rgba(255,255,255,0.85)"); p.arc(x, hc + u, 55 * u, 55 * u, 254, 260, 6 * u, "rgba(255,255,255,0.85)"); break;
    }
  }
};

export const person = (p: Pen, L: Look, q: Pose = {}) => {
  const a0 = L.kid ? 112 : 118, W = 2 * a0, u = W / 100, H = headBlob(L.seed, a0, q.facing ?? 0), HH = 2 * H.b;
  const legs = (L.kid ? 0.78 : 1.12) * HH, torso = (L.kid ? 0.86 : 1.08) * HH, sole = 1200, ow = 5 * u, thick = thickAngle(DEF_LIGHT);
  const walk = q.walk, bob = walk === undefined ? 0 : Math.abs(Math.sin(walk * Math.PI * 2)) * 6 * u;
  const bot = (q.sit ? sole - 0.25 * HH : sole - legs) - bob, chin = bot - torso, hc = chin - H.b, hip = bot - 0.12 * HH;
  const tw = (L.kid ? 0.72 : L.stout ? 0.98 : 0.8) * W * 0.47;
  const dh = L.kid ? 0.8 : 1;
  const wide = (h: P2) => (h[1] < 0 && Math.abs(h[0]) > 48 ? 1.32 : 1); // raised hands go out past the head
  const hand = (h: P2 | undefined, s: number): P2 => h ? [500 + h[0] * wide(h) * u, chin + h[1] * u] : [500 + s * 48 * u, chin + 98 * dh * u + (walk === undefined ? 0 : s * 6 * u * Math.sin(walk * Math.PI * 2))];
  const a: A = { u, HH, chin, hc, bot, lh: hand(q.lh, -1), rh: hand(q.rh, 1), W };
  const legCol = mix(L.pants, INK, 0.25), foot = L.shoes ?? "#3b2c30";
  // legs
  for (const s of [-1, 1]) {
    const lift = walk === undefined ? 0 : Math.max(0, Math.sin((walk + (s > 0 ? 0.5 : 0)) * Math.PI * 2)) * 24 * u;
    const f = q.float; const hx = 500 + s * 15 * u;
    const F: P2 = q.sit ? [500 + s * 18 * u, sole - 2 * u + 26 * u] : f !== undefined ? [500 + s * 24 * u + 8 * u * Math.sin(f * 6.28 + s), sole - 14 * u + 6 * u * Math.cos(f * 6.28 + s)] : [500 + s * 20 * u, sole - 6 * u - lift];
    const k: P2 = [(hx + F[0]) / 2 + s * (2 * u + lift * 0.2), (hip + F[1]) / 2];
    p.stroke(curve([hx, hip], k, F), 14 * u); p.stroke(curve([hx, hip], k, F), 8.5 * u, legCol);
    const t: P2[] = [[F[0] - s * 2 * u, F[1]], [F[0] + s * 13 * u, F[1] + u]]; p.stroke(t, 15 * u); p.stroke(t, 9 * u, foot);
  }
  if (q.tilt) p.rot = [rad(q.tilt), 500, hip];
  // map hand anchors through the body tilt so props stay in the hands
  q.back?.(p, a);
  const Tb: Blob = { a: tw, b: 0.5 * (bot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: 0.12, asym: 0, rot: 0, noise: 0.004, seed: L.seed + 7 }, tp = blobPts(500, bot - Tb.b, Tb);
  const arm = (s: number, h: P2) => {
    const S: P2 = [500 + s * 0.8 * tw, chin + 16 * u], len = 46 * u * dh, dx = h[0] - S[0], dy = h[1] - S[1], d = Math.hypot(dx, dy) || 1, b = Math.sqrt(Math.max(0, len * len - (d / 2) ** 2)) * 0.8;
    let nx = -dy / d, ny = dx / d; if (nx * s < 0 || (Math.abs(nx) < 0.15 && ny < 0)) { nx = -nx; ny = -ny; }
    const pts = curve(S, [(S[0] + h[0]) / 2 + nx * b, (S[1] + h[1]) / 2 + ny * b], h);
    p.stroke(pts, 15.5 * u); p.stroke(pts, 9.5 * u, mul(L.coat ?? L.top, SH_CLOTH.map((v) => v + 0.22) as [number, number, number])); p.dot(h[0], h[1], 9 * u); p.dot(h[0], h[1], 6 * u, L.hat === "space" ? "#8fa0ba" : L.skin);
  };
  const frontArm = (h: P2) => Math.abs(h[0] - 500) < tw * 1.12 && h[1] < bot;
  for (const [s, h] of [[-1, a.lh], [1, a.rh]] as [number, P2][]) if (!frontArm(h)) arm(s, h);
  p.gradFill(tp, L.top, mul(L.top, SH_CLOTH), DEF_LIGHT, 0.35); p.clip(tp, () => L.torso?.(p, a, tw)); p.inkRing(tp, ow, thick); L.over?.(p, a, tw);
  // head
  const body = p.rot, hr = (q.tilt ?? 0) + (q.head ?? 0);
  if (hr) { const c = body ? p.P(500, chin) : [500, chin]; p.rot = [rad(hr), 500, chin, c[0] - 500, c[1] - chin]; }
  hairBack(p, L, u, hc);
  const hp = blobPts(500, hc, H); p.shadedFill(hp, L.skin, mul(L.skin, SH_SKIN), DEF_LIGHT, H.a); p.inkRing(hp, ow, thick); hairTop(p, L, hp, u, hc);
  if (L.hat && L.hat !== "space") hatOn(p, L, u, hc, H.b);
  const fc = q.facing ?? 0;
  for (const s of [-1, 1]) p.ell(500 + (7 * fc + s * 27) * u, hc + 14 * u, 7 * u, 4.6 * u, "rgba(240,110,100,0.35)", 0); // warm cheeks: a kids' short
  faceFront(p, 500, hc + 4 * u, W, q.expr ?? "smile", fc, q.look ?? 0, q.blink ?? 0, !!L.hat && L.hat !== "space", L.skin, L.moustache, L.stout);
  if (L.glasses) { for (const s of [-1, 1]) p.ell(500 + (7 * fc + s * 14) * u, hc + 4 * u, 13 * u, 12.5 * u, null, 3.2 * u); }
  if (L.hat === "space") hatOn(p, L, u, hc, H.b);
  p.rot = body;
  for (const [s, h] of [[-1, a.lh], [1, a.rh]] as [number, P2][]) if (frontArm(h)) arm(s, h);
  q.front?.(p, a);
  p.rot = null;
};

const blinkAt = (t: number, seed: number) => { const per = 2.1 + hash(seed) * 1.6, x = (t + 20 + hash(seed, 1) * per) % per; return x < 0.13 ? 1 : x < 0.2 ? 0.5 : 0; };
/** a character in the world: redrawn every frame from its pose */
export class Who {
  card: Card;
  constructor(parent: THREE.Object3D, public L: Look, k = 1) { this.card = new Card(parent, 1000, 1240, k, 1200, true); }
  pose(t: number, x: number, y: number, z: number, q: Pose, s = 1) {
    this.card.at(x, y, z, s).draw((p) => person(p, this.L, { blink: blinkAt(t, this.L.seed), ...q })); return this;
  }
  show(v: boolean) { this.card.show(v); return this; }
}
void taper;
