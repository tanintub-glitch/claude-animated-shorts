// One small 3D set per job. Every update(t) is a pure function of t = seconds since that scene's narration line starts
// (see timing.json), so actions sit on their words. Units are metres; the camera looks down -z.
import * as THREE from "three";
import { box, cyl, ball, group, prism, ground, mat, rows, speckle, canvasTex, Card, panel, text, SetApi, Key, V3, Mood, DAY, ROOM, NIGHT, SPACE, SU, clamp01, ss, lerp, pop, hash, sin } from "./engine";
import { Who, PIP, PAL, BAKER, FIRE, DOCTOR, TEACHER, BUILDER, FARMER, TRASH, PILOT, ASTRO, star5, heart, person, A, Look, HatK } from "./people";
import { Pen, P2, INK, rrect, ellPts, rad, fxPuff } from "./toon";
import { NOINK } from "./ink";

type G = THREE.Object3D;
const set = (mood: Mood, cam: Key[], build: (r: THREE.Group) => (t: number) => void): SetApi => { const root = new THREE.Group(); return { root, mood, cam, update: build(root) }; };
const on = (t: number, a: number, b: number) => t >= a && t < b;
const bounce = (t: number, a: number, h = 0.22, d = 0.45) => (on(t, a, a + d) ? Math.sin(((t - a) / d) * Math.PI) * h : 0);
const GRASS = () => speckle("#7ccb58", "#5cad42", 40), ROAD = "#7f8494", PAVE = () => rows("#e2d6c6", 4, 4, 30, 30, 0.35, 0.05);

// ---------------- shared props ----------------
const tree = (g: G, x: number, z: number, s = 1, c = "#5fb84a") => { const o = group(g, x, 0, z); o.scale.setScalar(s); cyl(o, 0.17, 0.12, 1.5, "#96633d"); ball(o, 0.85, c, 0, 2.1, 0); ball(o, 0.6, c, -0.6, 1.75, 0.15); ball(o, 0.6, c, 0.62, 1.8, 0.1); return o; };
const cloudMat = () => new THREE.MeshBasicMaterial({ color: "#ffffff", fog: false });
const cloud3 = (g: G, x: number, y: number, z: number, s: number, seed = 0) => {
  const o = group(g, x, y, z); o.scale.setScalar(s); const m = cloudMat(), sh = mat("#d3e6fa", { glow: true });
  for (let i = 0; i < 5; i++) { const r = 0.55 + 0.45 * hash(seed, i), px = (i - 2) * 0.75; for (const [k, mm, dy, dz] of [[1, sh, -0.13, -0.05], [0.97, m, 0, 0.03]] as const) { const b = ball(o, r * k, mm, px, r * 0.35 + dy, dz, [1, 0.85, 0.5]); b.castShadow = b.receiveShadow = false; b.layers.set(NOINK); } }
  return o;
};
const win = (g: G, x: number, y: number, z: number, w = 0.7, h = 0.9, glass = "#a9dcf7") => { for (const s of [-1, 1]) { box(g, 0.1, h + 0.2, 0.3, "#fffaf0", x + s * (w / 2 + 0.05), y - 0.1, z); box(g, w, 0.1, 0.3, "#fffaf0", x, y + (s > 0 ? h : -0.1), z); } box(g, w, h, 0.04, glass, x, y, z); box(g, 0.06, h, 0.26, "#fffaf0", x, y, z); box(g, w, 0.06, 0.26, "#fffaf0", x, y + h / 2, z); };
const house = (g: G, x: number, z: number, w: number, h: number, wall: string, roof: string, ry = 0, door = "#3f7fc4") => {
  const o = group(g, x, 0, z); o.rotation.y = ry; const d = 3.4;
  box(o, w, h, d, wall); prism(o, w + 0.5, w * 0.42, d + 0.4, rows(roof, 8, 6, 0.5, 0.5, 0.6, 0.08), 0, h, 0);
  box(o, 0.95, 1.8, 0.1, door, 0, 0, d / 2); ball(o, 0.06, "#ffd24a", 0.32, 0.9, d / 2 + 0.08);
  for (const s of [-1, 1]) { win(o, s * w * 0.31, 0.85, d / 2); if (h > 3) win(o, s * w * 0.31, 2.35, d / 2); }
  if (h > 3) win(o, 0, 2.35, d / 2);
  return o;
};
const shop = (g: G, x: number, z: number, wall: string, awn: string, sign: string, ry: number) => {
  const o = group(g, x, 0, z); o.rotation.y = ry; box(o, 3.6, 3.9, 3, wall); box(o, 3.9, 0.3, 3.3, "#fff4de", 0, 3.9, 0);
  box(o, 1.7, 1.25, 0.1, "#a9dcf7", -0.65, 0.6, 1.5); box(o, 0.85, 1.9, 0.1, awn, 1.05, 0, 1.5);
  for (let i = 0; i < 6; i++) { const b = box(o, 0.6, 0.08, 0.95, i % 2 ? "#ffffff" : awn, -1.5 + i * 0.6, 2.12, 1.9); b.rotation.x = 0.42; }
  box(o, 2.9, 0.66, 0.1, "#ffffff", 0, 2.85, 1.52); panel(o, 2.8, 0.56, 0, 2.9, 1.59, (p) => { p.poly(rrect(0, 0, 1296, 260, 0), awn, 0); text(p, sign, 648, 136, 178, "#ffffff"); }, 0.5);
  win(o, -0.9, 0, 0); return o;
};
const room = (g: G, wall: string, floor: THREE.Material, w = 7, h = 4.6, d = 6) => {
  ground(g, floor, w, d, 0); const b = box(g, w, h, 0.2, wall, 0, 0, -d / 2 - 0.1); for (const s of [-1, 1]) box(g, 0.2, h, d, wall, s * (w / 2 + 0.1), 0, 0); box(g, w, 0.22, 0.1, "#ffffff", 0, 0, -d / 2 + 0.05); return b;
};
const fx = (g: G, w: number, h: number, k = 0.7) => new Card(g, w, h, k, h / 2);
const hearts = (p: Pen, t: number, cols = ["#ff5d7d", "#ff9db0"]) => { for (let i = 0; i < 4; i++) { const u = t * 0.7 - i * 0.22; if (u > 0 && u < 1) p.poly(heart(120 + i * 90 + 24 * Math.sin(u * 7 + i), 560 - 460 * u, 44 * Math.min(1, u * 5) * (1 - 0.6 * u)), cols[i % 2], 9); } };
const steam = (p: Pen, t: number) => { for (let i = 0; i < 3; i++) { const u = (t * 0.55 + i / 3) % 1, x = 90 + i * 85, y = 330 - u * 200, pts: P2[] = []; for (let k = 0; k <= 12; k++) pts.push([x + 17 * Math.sin(k * 0.7 + t * 3 + i), y - k * 8]); p.stroke(pts, 15, `rgba(255,255,255,${(0.95 * Math.sin(u * Math.PI)).toFixed(3)})`); } };
const puff = (c: Card, t: number, x: number, y: number, z: number, s = 1) => { const u = t / 0.55; c.show(u > 0 && u < 1); if (u > 0 && u < 1) c.at(x, y, z, s).draw((p) => { p.g.save(); p.g.scale(1.6, 1.6); for (const ink of [1, 0]) for (let i = 0; i < 8; i++) { const a = i * 0.785, r = 30 + 70 * u, q = 48 * (1 - u * u) + 3; p.ell(150 + r * Math.cos(a), 150 + r * 0.8 * Math.sin(a), q + ink * 5, q + ink * 5, ink ? INK : "#ffffff", 0); } p.g.restore(); }); };
const loaf = (p: Pen, x: number, y: number, s: number) => { p.poly(ellPts(x, y, 62 * s, 36 * s, 180, 360).concat([[x + 60 * s, y + 14 * s], [x - 60 * s, y + 14 * s]]), "#d98d3f", 8); for (const d of [-26, 0, 26]) p.stroke([[x + d * s - 7, y - 8 * s], [x + d * s + 8, y - 25 * s]], 7, "#f7d190"); };
const roundPeople = (p: Pen, L: Look, q: Parameters<typeof person>[2], cx: number, cy: number, s: number, dy: number) => { const g = p.g; g.save(); g.translate(cx, cy); g.scale(s, s); g.translate(-500, -dy); person(p, L, q); g.restore(); };

// ---------------- 0 town ----------------
const street = (r: G) => {
  ground(r, GRASS()); ground(r, PAVE(), 11, 60, -20, 0.01); const rd = ground(r, mat(ROAD), 3.6, 60, -20, 0.03); void rd;
  for (let i = 0; i < 12; i++) { const s = ground(r, mat("#ffffff"), 0.16, 1.3, 4 - i * 3, 0.045); s.receiveShadow = true; }
  shop(r, -4.3, -9.0, "#ffd9a0", "#ee5a52", "BAKERY", 0.85); shop(r, 4.3, -9.0, "#bfe3c4", "#3a8fd6", "SCHOOL", -0.85);
  house(r, -6.6, -15.5, 4.2, 3.6, "#f6b7a6", "#7a6ad0", 1.1, "#3a9d8f"); house(r, 6.6, -15.5, 4.2, 3.6, "#ffe48f", "#e0603f", -1.1);
  house(r, -6.8, -19, 4.4, 3.8, "#b5d8f5", "#d9527a", 1.2); house(r, 6.8, -19, 4.4, 3.8, "#e3c6f0", "#3f9a8a", -1.2, "#e8443a");
  for (const s of [-1, 1]) { tree(r, s * 3.0, -13, 0.8); tree(r, s * 3.4, -17, 0.9, "#7cc552"); tree(r, s * 4.4, -3.4, 0.9); }
  for (const [x, z, a] of [[-22, -62, 16], [6, -70, 22], [30, -60, 15]]) { const h = ball(r, a, "#86cf66", x, -4, z, [1.4, 0.8, 0.6]); h.castShadow = false; }
  cloud3(r, -9, 14, -45, 3, 1); cloud3(r, 9, 18, -50, 3.6, 2); cloud3(r, 1, 11, -60, 2.6, 3);
};
const town = () => set(DAY, [
  { t: -0.6, pos: [0, 9.5, 13], look: [0, 3.2, -8], fov: 46 }, { t: -0.4, d: 1.5, pos: [0, 1.5, 5.4], look: [0, 1.25, -2], fov: 42 },
  { t: 1.75, d: 0.6, pos: [0.25, 1.15, 3.9], look: [0, 1.0, 0], fov: 40 },
], (r) => {
  street(r); const pip = new Who(r, PIP, 1.2), W = [new Who(r, BUILDER, 0.5), new Who(r, FIRE, 0.5), new Who(r, BAKER, 0.5), new Who(r, TEACHER, 0.5)], q = fx(r, 500, 500);
  return (t) => {
    W.forEach((w, i) => { const d = i % 2 ? -1 : 1; const x0 = 3.3 + 0.2 * i, x1 = 1.15 + 0.24 * i, x = Math.max(x1, x0 - (t + 0.6) * 1.0), mv = x > x1; w.pose(t, -d * x, 0, -3.4 - i * 1.3, { walk: mv ? t * 1.5 + i * 0.3 : undefined, expr: mv ? "smile" : "grin", facing: mv ? (d as 1) : 0, rh: mv ? undefined : [62, -30 + 10 * sin(t, 2, i * 0.2)] }); });
    const go = t > 1.8, k = on(t, 0.95, 1.75) ? pop(0.95, 0.3, t) : 0;
    pip.pose(t, 0, bounce(t, 1.85, 0.3) + bounce(t, 2.45, 0.2), 0, go ? { expr: "grin", lh: [-50, 60], rh: [66 + 6 * sin(t, 2.5), -34 + 10 * sin(t, 2.5, 0.25)], tilt: 3 * sin(t, 1.2) }
      : { expr: t < 0.3 ? "neutral" : "smile", look: 1.6 * Math.sin(t * 4), facing: Math.sin(t * 4) > 0 ? 1 : -1, lh: [lerp(-40, -66, k), lerp(75, 34, k)], rh: [lerp(40, 66, k), lerp(75, 34, k)], head: 6 * Math.sin(t * 4) });
    const u = pop(0.35, 0.3, t) * (1 - ss(1.6, 1.8, t)); q.show(u > 0.02).at(0.55, 1.75 + 0.03 * sin(t, 1), 0.1, 0.5 * u + 0.001).draw((p) => { p.g.save(); p.g.translate(250, 250); p.g.rotate(0.16); text(p, "?", 0, 0, 380, "#ffd23a", 60); p.g.restore(); }, "q");
  };
});

// ---------------- 1 baker ----------------
const baker = () => set(NIGHT, [
  { t: -0.6, pos: [-0.5, 2.0, 5.6], look: [-0.35, 1.55, -1], fov: 42 }, { t: 1.95, d: 0.7, pos: [0.0, 1.75, 4.3], look: [-0.1, 1.6, -0.6], fov: 40 }, { t: 3.05, d: 0.6, pos: [0.25, 1.55, 4.9], look: [0.12, 1.28, 0], fov: 40 },
], (r) => {
  room(r, "#f0b980", rows("#c98a56", 6, 3, 2, 2)); // warm walls, plank floor
  // window with the night sky
  box(r, 1.75, 1.75, 0.1, "#fff4de", -1.55, 1.55, -2.95); panel(r, 1.5, 1.5, -1.55, 1.68, -2.88, (p) => { p.poly(rrect(0, 0, 695, 695, 0), "#1a2560", 0); p.ell(480, 210, 95, 95, "#ffeaa0", 0); p.ell(440, 185, 82, 82, "#1a2560", 0); for (let i = 0; i < 16; i++) p.poly(star5(40 + hash(i) * 600, 40 + hash(i, 2) * 560, 12 + 12 * hash(i, 3)), "#ffffff", 0); });
  box(r, 0.08, 1.5, 0.08, "#fff4de", -1.55, 1.68, -2.84); box(r, 1.5, 0.08, 0.08, "#fff4de", -1.55, 2.4, -2.84);
  // brick oven
  const o = group(r, 1.3, 0, -2.2); box(o, 2.1, 2.7, 1.5, rows("#d3694a", 7, 3, 1, 1.2)); box(o, 0.9, 2.2, 0.9, rows("#d3694a", 7, 2, 1, 1), 0, 2.7, -0.2); box(o, 1.45, 0.14, 0.2, "#7d6a72", 0, 0.9, 0.8);
  panel(o, 1.3, 1.0, 0, 1.04, 0.77, (p) => { p.poly(rrect(0, 0, 602, 463, 0), "#d3694a", 0); p.poly([...ellPts(301, 270, 280, 250, 180, 360), [581, 463], [21, 463]], "#3a1420", 18); });
  const fire = fx(o, 520, 400, 0.6);
  // shelves with loaves
  const clock = panel(r, 0.7, 0.7, 0.0, 2.75, -2.9, () => 0); clock.draw((p) => { p.ell(162, 162, 145, 145, "#ffffff", 20); p.stroke([[162, 162], [162, 62]], 14); p.stroke([[162, 162], [225, 198]], 18, "#e8443a"); for (let i = 0; i < 12; i++) p.dot(162 + 118 * Math.sin(i * 0.5236), 162 - 118 * Math.cos(i * 0.5236), 7); });
  box(r, 4.6, 0.9, 0.8, rows("#a9683c", 1, 5, 1, 1, 0.8), 0, 0, 0.35); box(r, 4.8, 0.1, 1.0, "#f6e3c4", 0, 0.9, 0.35);
  const bk = new Who(r, BAKER, 1.2), pip = new Who(r, PIP, 1), st = fx(r, 340, 360), dough = ball(r, 0.24, "#fbe7c2", -0.35, 1.1, 0.5, [1.2, 0.7, 0.9]), hs = fx(r, 500, 620), flour = fx(r, 500, 500);
  const bread = [0, 1, 2, 3].map((i) => { const c = fx(r, 160, 100, 1); c.draw((p) => loaf(p, 80, 66, 1.05)); return c.at(-1.95 + i * 0.36, 1.2, 0.42, 0.95); });
  return (t) => {
    fire.at(0, 1.35, 0.82, 0.95).draw((p) => { for (const [c, s] of [["#ff8a2b", 1], ["#ffd23a", 0.6]] as const) for (let i = 0; i < 5; i++) { const x = 100 + i * 80, h = (150 + 70 * Math.sin(t * 9 + i * 2)) * s; p.poly([[x - 52 * s, 370], [x - 30 * s, 370 - h * 0.5], [x + 10 * Math.sin(t * 7 + i), 370 - h], [x + 34 * s, 370 - h * 0.45], [x + 52 * s, 370]], c, 0); } });
    const up = ss(1.95, 2.5, t), yawn = on(t, 0.45, 1.75), kn = Math.sin(t * 9) * (1 - up);
    dough.visible = t < 2.05; dough.scale.set(1.2 + 0.12 * kn, 0.7 - 0.1 * kn, 0.9);
    const ty = lerp(74, 36, up);
    bk.pose(t, -0.3, 0.42, -0.3, { expr: yawn ? "shock" : up > 0.6 ? "laugh" : "smile_closed", blink: 0, head: yawn ? -8 : 0, tilt: (1 - up) * 2 * kn, lh: up > 0 ? [-46, ty] : yawn ? [-16, 64 + 5 * kn] : [-18, 70 + 7 * kn], rh: up > 0 ? [46, ty] : yawn ? [20, -6] : [14, 70 - 7 * kn],
      front: (p, a: A) => { if (up <= 0) return; const y = a.lh[1]; for (const x of [-68, 0, 68]) loaf(p, 500 + x, y - 24, 0.62); p.poly(rrect(500 - 122, y - 14, 500 + 122, y + 10, 8), "#8d97a8", 8); p.dot(a.lh[0], a.lh[1], 15, BAKER.skin); p.dot(a.rh[0], a.rh[1], 15, BAKER.skin); } });
    if (yawn) { /* sleepy z's */ } hs.show(yawn || t > 2.6); if (yawn) hs.at(0.3, 2.4, -0.2, 0.8).draw((p) => [0, 1, 2].forEach((i) => { const u = clamp01((t - 0.45) * 1.5 - i * 0.35); if (u > 0) text(p, "z", 130 + i * 95, 430 - i * 120 - 14 * sin(t, 1, i), (80 + 34 * i) * u, "#ffffff", 22); }));
    else if (t > 2.6) hs.at(-0.3, 2.65, -0.6, 0.9).draw((p) => hearts(p, t - 2.6));
    st.show(up > 0.3).at(-0.3, 1.95, -0.6, 1.5).draw((p) => steam(p, t));
    flour.show(t < 1.9 && Math.abs(kn) > 0.6); if (flour.mesh.visible) flour.at(-0.35, 1.12, 0.55, 0.5).draw((p) => fxPuff(p, 0.4 + 0.3 * Math.abs(kn)));
    bread.forEach((b, i) => b.at(-1.95 + i * 0.36, 1.05 + bounce(t, 2.7 + i * 0.1, 0.12, 0.3), 0.42, 0.95));
    const pu = pop(3.1, 0.45, t), bite = t > 3.7; pip.show(pu > 0).pose(t, 0.55, lerp(-1.3, 0.02, pu), 0.98, { expr: bite ? "lick" : "grin", facing: -1, lh: [-26, 32], rh: [30, 34], front: (p, a) => loaf(p, 500, a.lh[1] - 12, 1.05) });
  };
});

// ---------------- 2 firefighter ----------------
const cat = (p: Pen, x: number, y: number, s: number, t: number, grump = true) => {
  const g = p.g, C = "#f39a3d"; g.save(); g.translate(x, y); g.scale(s, s); const w = 10 * Math.sin(t * 5);
  p.stroke([[50, 70], [96, 60], [104 + w, 10]], 32); p.stroke([[50, 70], [96, 60], [104 + w, 10]], 18, C);
  p.ell(0, 60, 58, 52, C, 9); p.ell(0, 72, 30, 34, "#ffe3bd", 0);
  for (const q of [-1, 1]) p.poly([[q * 52, -34], [q * 50, -84], [q * 14, -58]], C, 9);
  p.ell(0, -20, 64, 50, C, 9); p.ell(0, -2, 30, 20, "#ffe3bd", 0);
  for (const d of [-14, 0, 14]) p.stroke([[d, -64], [d * 0.8, -48]], 7, "#c96f1e");
  for (const q of [-1, 1]) { p.ell(q * 26, -24, 14, 13, "#fffbe0", 4); p.dot(q * 24, -21, 6); if (grump) p.poly([[q * 44, -42], [q * 8, -28], [q * 8, -38], [q * 44, -54]], C, 0); if (grump) p.stroke([[q * 44, -42], [q * 9, -28]], 8); p.stroke([[q * 40, -2], [q * 78, -8]], 4); p.stroke([[q * 40, 6], [q * 76, 10]], 4); p.ell(q * 20, 104, 18, 12, "#ffe3bd", 6); }
  p.poly([[-7, -10], [7, -10], [0, -3]], "#e2607a", 3); p.arc(0, 12, 14, 9, 200, 340, 6); g.restore();
};
const FL: V3 = [-1.6, 2.75, -3.12];
const fire = () => set(DAY, [
  { t: -0.6, pos: [1.2, 1.5, 6.9], look: [-0.3, 1.75, -1.5], fov: 44 }, { t: 1.7, d: 0.8, pos: [0.9, 1.45, 4.6], look: [0.15, 1.35, 0], fov: 42 },
  { t: 3.12, pos: [8.8, 1.6, 6.3], look: [9.1, 1.95, 0], fov: 44 }, { t: 4.1, d: 0.8, pos: [9.1, 2.5, 4.3], look: [9.2, 2.45, 0], fov: 38 }, { t: 5.05, d: 0.35, pos: [9.02, 2.35, 2.75], look: [9.0, 2.3, 0], fov: 34, roll: 0.05 },
], (r) => {
  ground(r, GRASS()); ground(r, mat(ROAD), 60, 4.2, 0.6, 0.02); ground(r, PAVE(), 60, 1.6, -2.2, 0.03);
  house(r, -1.6, -5, 4.6, 3.7, "#ffe0a3", "#5f7fd0"); house(r, 3.8, -5.6, 4.4, 3.6, "#f3b2a4", "#49a08d", 0, "#e2a02c"); house(r, 15, -6.4, 4.6, 3.6, "#bcdff5", "#d9527a"); house(r, 8.8, -9.6, 4.4, 3.6, "#d9c9f2", "#e08a3a");
  for (const [x, z] of [[-6, -5], [6.9, -6.5], [12, -5], [18, -4]]) tree(r, x, z, 1); cloud3(r, -6, 13, -40, 3, 4); cloud3(r, 8, 15, -42, 3.4, 5); cloud3(r, 18, 12, -40, 3, 6);
  // truck
  const T = group(r, 2.55, 0, -1.0); T.rotation.y = -0.18; box(T, 3.6, 1.25, 1.5, "#e23434", 0.5, 0.45, 0); box(T, 1.25, 1.75, 1.5, "#e23434", -1.9, 0.45, 0); box(T, 0.75, 0.7, 1.54, "#a9dcf7", -1.95, 1.35, 0); box(T, 5.0, 0.16, 1.56, "#ffffff", -0.15, 0.8, 0); box(T, 0.1, 0.6, 1.2, "#a9dcf7", -2.51, 1.4, 0);
  const lamp = box(T, 0.4, 0.2, 0.6, mat("#58b4ff", { glow: true }), -1.9, 2.2, 0); for (const x of [-1.7, 1.4]) for (const z of [-0.68, 0.68]) { const w = cyl(T, 0.42, 0.42, 0.24, "#34343f", x, 0, z); w.rotation.x = Math.PI / 2; w.position.y = 0.42; const h = cyl(T, 0.19, 0.19, 0.28, "#dfe5ee", x, 0, z); h.rotation.x = Math.PI / 2; h.position.y = 0.42; }
  for (const z of [-0.3, 0.3]) box(T, 3.9, 0.09, 0.09, "#dfe5ee", 0.4, 1.95, z); for (let i = 0; i < 9; i++) box(T, 0.07, 0.07, 0.6, "#dfe5ee", -1.4 + i * 0.45, 1.95, 0); for (const x of [-0.9, 1.9]) box(T, 0.1, 0.28, 0.6, "#8d97a8", x, 1.7, 0);
  // the cat's tree + ladder
  const tr = group(r, 10.35, 0, -0.5); cyl(tr, 0.34, 0.26, 4.0, "#96633d"); const br = cyl(tr, 0.15, 0.09, 1.5, "#96633d", 0, 0, 0.1); br.rotation.z = 1.42; br.position.set(-0.62, 2.42, 0.25);
  ball(tr, 1.35, "#5fb84a", 0, 4.6, 0.1); ball(tr, 1.0, "#5fb84a", -1.2, 4.45, 0.1); ball(tr, 1.0, "#6ec455", 1.1, 4.2, 0.1);
  const lad = group(r, 8.95, 0, 0.12); for (const x of [-0.24, 0.24]) box(lad, 0.07, 3.0, 0.07, "#c98a3c", x, 0, 0); for (let i = 0; i < 8; i++) box(lad, 0.48, 0.06, 0.06, "#e0a657", 0, 0.25 + i * 0.36, 0);
  const ff = new Who(r, FIRE, 1.1), ff2 = new Who(r, FIRE, 1.3), pip = new Who(r, PIP, 0.9), flame = fx(r, 520, 640), water = fx(r, 700, 700, 0.8), beads = Array.from({ length: 46 }, (_, i) => { const b = ball(r, 0.085, mat(i % 4 ? "#7fd4ff" : "#d8f3ff", { glow: true })); b.castShadow = false; return b; }), kc = fx(r, 260, 260, 1.4), smoke = fx(r, 500, 700, 0.5), h2 = fx(r, 500, 620);
  return (t) => {
    lamp.material = mat(Math.sin(t * 16) > 0 ? "#58b4ff" : "#ff5a5a", { glow: true });
    const a = t < 3.12, f = 1 - 0.98 * ss(0.95, 2.1, t), spray = on(t, 0.35, 2.25);
    flame.show(a && f > 0.05).at(FL[0] + 0.03, FL[1] + 0.35 * f - 0.15, FL[2] + 0.05, 1.15 * f + 0.05).draw((p) => { for (const [c, s] of [["#f5532b", 1], ["#ff9a2b", 0.72], ["#ffdf4a", 0.42]] as const) { const pts: P2[] = [[260 - 170 * s, 600]]; for (let i = 0; i <= 8; i++) pts.push([260 + (i - 4) * 44 * s, 600 - s * (i % 2 ? 430 + 90 * Math.sin(t * 11 + i) : 250 + 50 * Math.sin(t * 13 + i * 2)) * (1 - 0.09 * Math.abs(i - 4))]); pts.push([260 + 170 * s, 600]); p.poly(pts, c, s === 1 ? 10 : 0); } });
    smoke.show(a && t > 1.1 && t < 3.1).at(FL[0], FL[1] + 1.0, FL[2] + 0.75, 0.9).draw((p) => { for (let i = 0; i < 5; i++) { const u = (t * 0.5 + i / 5) % 1; p.ell(250 + 60 * Math.sin(i * 2 + t), 640 - 520 * u, 80 * Math.sin(u * 3), 70 * Math.sin(u * 3), "#e8ecf2", 7); } });
    if (a) {
      const cheer = t > 2.35, X = 0.3, wob = 2 * Math.sin(t * 18);
      ff.show(true).pose(t, X, 0.02 + bounce(t, 2.4), 0.6, cheer ? { expr: "grin", rh: [60, -30], lh: [-52, 60] } : { expr: "stern", facing: -1, tilt: -6, lh: [-58 + wob, 26], rh: [-18 + wob, 44], front: (p, q: A) => { p.stroke([[q.rh[0] + 6, q.rh[1] + 4], [600, 900], [760, 1190], [990, 1200]], 40); p.stroke([[q.rh[0] + 6, q.rh[1] + 4], [600, 900], [760, 1190], [990, 1200]], 26, "#ffd23a"); p.stroke([[q.rh[0], q.rh[1]], [q.lh[0] - 40, q.lh[1] - 16]], 46); p.stroke([[q.rh[0], q.rh[1]], [q.lh[0] - 40, q.lh[1] - 16]], 30, "#aab4c4"); p.dot(q.lh[0], q.lh[1], 20); p.dot(q.lh[0], q.lh[1], 14, FIRE.skin); } });
      beads.forEach((b, i) => { const v = (i + ((t * 14) % 1)) / beads.length, reach = (t - 0.35) / 0.35; b.visible = spray && v < reach; b.position.set(lerp(-0.12, FL[0], v), lerp(1.06, FL[1], v) + 0.4 * Math.sin(v * Math.PI), lerp(0.62, FL[2] + 0.1, v)); b.scale.setScalar(0.6 + 0.9 * v); });
      water.show(spray && t > 0.7).at(FL[0], FL[1], FL[2] + 0.25, 1).draw((p) => { for (let i = 0; i < 14; i++) { const k = (t * 2.6 + hash(i)) % 1, b = rad(i * 25.7), q = 34 * (1 - k) + 5; p.ell(350 + 260 * k * Math.cos(b), 350 + 220 * k * Math.sin(b) + 120 * k * k, q, q, i % 3 ? "#8fdcff" : "#ffffff", 7); } });
    } else { ff.show(false); water.show(false); beads.forEach((b) => (b.visible = false)); }
    // cat rescue
    ff2.show(!a); pip.show(!a); kc.show(!a); h2.show(false);
    if (!a) {
      const up = ss(3.1, 4.4, t), got = ss(4.45, 4.95, t), fy = lerp(0.35, 1.25, up);
      pip.pose(t, 8.3, 0, 0.9, { expr: got > 0.5 ? "grin" : "nervous", facing: 1, lh: got > 0.5 ? [-58, -28] : [-22, 18], rh: got > 0.5 ? [58, -28 + 6 * sin(t, 2)] : [22, 18] });
      ff2.pose(t, 8.95, fy, 0.3, { walk: up < 1 ? t * 2 : undefined, expr: got > 0.6 ? "laugh" : "smile", facing: 1, rh: [lerp(up < 1 ? 44 : 84, 30, got), lerp(up < 1 ? -20 + 24 * sin(t, 2) : 20, 62, got)], lh: [lerp(up < 1 ? -44 : -50, -28, got), lerp(up < 1 ? -20 - 24 * sin(t, 2) : 60, 66, got)] });
      kc.at(lerp(9.5, 8.97, got), lerp(2.69, 2.0, got) + 0.25 * Math.sin(got * Math.PI) + 0.012 * sin(t, 1.4), 0.62, 1.0).draw((p) => cat(p, 125, 130, 0.92, t));
    }
  };
});

// ---------------- 3 doctor ----------------
const doctor = () => set({ ...ROOM, sky: ["#bfe9f0", "#e9fbff"] }, [
  { t: -0.6, pos: [0.2, 1.8, 6.0], look: [0, 1.5, -1], fov: 42 }, { t: 0.6, d: 0.7, pos: [0.2, 1.6, 4.9], look: [0.14, 1.4, 0], fov: 40 }, { t: 2.2, d: 0.6, pos: [0.1, 1.5, 4.5], look: [0.14, 1.3, 0], fov: 40 },
], (r) => {
  room(r, "#a8e0d6", rows("#e9f4f2", 4, 4, 3, 3, 0.35, 0.04, 0));
  panel(r, 0.95, 1.35, -1.75, 1.6, -2.93, (p) => { p.poly(rrect(8, 8, 432, 617, 20), "#ffffff", 14); [["E", 150], ["F P", 100], ["T O Z", 70], ["L P E D", 48]].reduce((y, [s, h]) => { text(p, s as string, 220, y + (h as number) / 2, h as number); return y + (h as number) * 1.12 + 20; }, 50); });
  panel(r, 0.8, 0.8, 0.0, 2.55, -2.93, (p) => { p.poly(rrect(10, 10, 360, 360, 40), "#ffffff", 14); p.poly([[145, 60], [225, 60], [225, 145], [310, 145], [310, 225], [225, 225], [225, 310], [145, 310], [145, 225], [60, 225], [60, 145], [145, 145]], "#f0525f", 10); });
  win(r, 1.85, 1.6, -2.93, 1.0, 1.3); const cab = group(r, -2.6, 0, -2.4); box(cab, 1.3, 1.0, 0.9, "#ffffff"); box(cab, 1.4, 0.08, 1, "#64b9c9", 0, 1.0, 0); for (const [x, c] of [[-0.35, "#ff8f8f"], [0, "#ffd86b"], [0.35, "#8fc6ff"]] as const) { cyl(cab, 0.13, 0.13, 0.32, c, x, 1.08, 0.1); cyl(cab, 0.1, 0.1, 0.08, "#ffffff", x, 1.4, 0.1); }
  const b = group(r, 0.8, 0, -0.2); box(b, 1.75, 0.55, 1.0, "#5fb6c9", 0, 0.1, 0); box(b, 1.85, 0.2, 1.1, "#ffffff", 0, 0.65, 0); box(b, 0.75, 0.07, 1.05, "#d7eef4", 0.1, 0.85, 0);
  const dr = new Who(r, DOCTOR, 1.2), pip = new Who(r, PIP, 1.2), hs = fx(r, 500, 620), beat = fx(r, 460, 300, 1), q = fx(r, 500, 500), sp = fx(r, 500, 500);
  return (t) => {
    const lis = ss(0.45, 0.85, t) * (1 - ss(1.95, 2.25, t)), well = t > 2.55, give = ss(2.2, 2.55, t), py = 0.78;
    const LP = (p: Pen, x: number, y: number) => { p.stroke([[x, y + 14], [x, y - 70]], 14); p.stroke([[x, y + 14], [x, y - 70]], 6, "#ffffff"); p.ell(x, y - 100, 42, 42, "#ff6fa3", 9); p.arc(x, y - 100, 22, 22, 0, 290, 8, "#ffd3e2"); };
    pip.pose(t, 0.56, py + bounce(t, 2.65, 0.12, 0.35), 0.44, { sit: true, expr: well ? "laugh" : t > 0.9 && t < 1.9 ? "dazed" : "pained", blink: 0, facing: -1, head: well ? 0 : 7, lh: well ? [-52, -10] : [-26, 66], rh: well ? [56, -14 + 8 * sin(t, 2.5)] : [24, 64],
      front: (p, a) => { if (!well) { p.stroke([[500 - 10, a.hc + 60], [500 - 92, a.hc + 84]], 18); p.stroke([[500 - 10, a.hc + 60], [500 - 92, a.hc + 84]], 9, "#ffffff"); p.dot(500 - 94, a.hc + 85, 12, "#ef4a4a"); } else LP(p, a.lh[0], a.lh[1]); } });
    dr.pose(t, -0.3, 0, 0.5, { expr: well ? "grin" : "smile", facing: 1, tilt: 4 * lis, rh: [lerp(lerp(48, 116, lis), 108, give * (well ? 0.1 : 1)), lerp(lerp(98, 40, lis), 24, give)], lh: [-34, 56],
      back: () => 0, front: (p, a) => { const u = a.u; p.poly(rrect(a.lh[0] - 34 * u * 0.9, a.lh[1] - 24 * u, a.lh[0] + 12 * u, a.lh[1] + 26 * u, 6), "#c98a3c", 8); p.poly(rrect(a.lh[0] - 27 * u, a.lh[1] - 18 * u, a.lh[0] + 8 * u, a.lh[1] + 21 * u, 4), "#ffffff", 4); for (let i = 0; i < 3; i++) p.stroke([[a.lh[0] - 21 * u, a.lh[1] + (-9 + i * 10) * u], [a.lh[0] + 2 * u, a.lh[1] + (-9 + i * 10) * u]], 6, "#8fa0ba"); p.dot(a.lh[0], a.lh[1] + 10, 18); p.dot(a.lh[0], a.lh[1] + 10, 12, DOCTOR.skin);
        if (lis > 0.02 && !well) { p.stroke([[500, a.chin + 42 * u], [540, a.chin + 84 * u], [a.rh[0], a.rh[1]]], 9, "#38404f"); p.ell(a.rh[0] + 12, a.rh[1], 20, 20, "#cfd8e6", 8); } if (t > 2.15 && !well) LP(p, a.rh[0], a.rh[1]); } });
    beat.show(lis > 0.5).at(0.56, 2.35, 0.2, 0.8).draw((p) => { const k = 1 + 0.18 * Math.max(0, Math.sin(t * 13)); p.poly(heart(230, 150, 88 * k), "#ff5d7d", 12); p.stroke([[158, 150], [200, 150], [218, 108], [242, 190], [260, 150], [302, 150]], 11, "#ffffff"); });
    q.show(on(t, -0.2, 0.55)).at(0.56, 2.35, 0.2, 0.6).draw((p) => { for (let i = 0; i < 3; i++) { const a = t * 4 + i * 2.1; p.poly(star5(250 + 150 * Math.cos(a), 250 + 50 * Math.sin(a), 44, -90 + 40 * a), "#c7a6f5", 9); } });
    hs.show(well).at(0.4, 2.35, 0.2, 0.9).draw((p) => hearts(p, t - 2.5)); sp.show(false);
  };
});

// ---------------- 4 teacher ----------------
const teacher = () => set({ ...ROOM, sky: ["#ffe6b3", "#fff5dd"] }, [
  { t: -0.6, pos: [0.25, 2.0, 6.5], look: [0.15, 1.6, -1.5], fov: 42 }, { t: 1.75, d: 0.5, pos: [0.4, 2.0, 5.0], look: [0.4, 1.8, -2], fov: 42 }, { t: 3.4, d: 0.5, pos: [0.55, 1.1, 4.7], look: [0.55, 0.95, 0.6], fov: 40 },
], (r) => {
  room(r, "#ffdf94", rows("#d79a5c", 6, 3, 2, 2)); box(r, 3.3, 2.05, 0.1, "#b0713f", 0.45, 1.25, -2.9); const bd = panel(r, 3.05, 1.8, 0.45, 1.37, -2.82, () => 0, 0.7);
  box(r, 0.9, 0.06, 0.16, "#b0713f", 0.45, 1.2, -2.8); const rug = cyl(r, 1.9, 1.9, 0.03, "#5fb0e8", 0.55, 0, 0.75, 48), rug2 = cyl(r, 1.45, 1.45, 0.035, "#ffe48f", 0.55, 0, 0.75, 48); void rug; void rug2;
  const sh = group(r, -1.85, 0, -2.6); box(sh, 1.2, 2.3, 0.6, "#c98a56"); ["#ee5a52", "#3a8fd6", "#ffc531", "#3fae6c", "#a56bd6", "#ff8a2b"].forEach((c, i) => { for (const y of [0.35, 1.1, 1.8]) box(sh, 0.13, 0.36 + 0.08 * hash(i, y), 0.3, c, -0.42 + i * 0.16, y, 0.25); });
  for (let i = 0; i < 8; i++) { const f = new Card(r, 120, 130, 1, 0, false, false); f.draw((p) => p.poly([[6, 6], [114, 6], [60, 122]], ["#ee5a52", "#3a8fd6", "#ffc531", "#3fae6c"][i % 4], 8)); f.at(-2.6 + i * 0.75, 4.05 - 0.28 * Math.sin((i / 7) * 3.14), -2.8, 1.8); }
  const te = new Who(r, TEACHER, 1.1), pip = new Who(r, PIP, 1.2), pal = new Who(r, PAL, 1.2), B = ball(r, 0.17, "#4a9bee", 0, 0.7, 1.0), B2 = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.028, 10, 40), mat("#ffffff")); B.add(B2); const hs = fx(r, 500, 620);
  const ap = (p: Pen, x: number, y: number, s: number) => { p.g.save(); p.g.translate(x, y); p.g.scale(s, s); p.ell(-20, 0, 38, 46, "#ff6b5f", 9); p.ell(20, 0, 38, 46, "#ff6b5f", 0); p.arc(20, 0, 38, 46, -100, 100, 9); p.stroke([[0, -40], [6, -72]], 10, "#8a5a34"); p.ell(28, -66, 22, 10, "#6fcf5a", 5, 0, 360, -20); p.g.restore(); };
  return (t) => {
    const mode = t < 2.05 ? 0 : t < 2.85 ? 1 : 2, u = mode === 0 ? t : mode === 1 ? t - 2.1 : t - 2.9;
    bd.draw((p) => { p.poly(rrect(0, 0, 1412, 833, 0), "#2f7d5b", 0); p.ell(300, 640, 380, 90, "rgba(255,255,255,0.05)", 0);
      if (mode === 0) { p.ell(706, 330, 150, 150, "rgba(0,0,0,0)", 0); p.arc(706, 380, 170, 170, 0, 360, 14, "#ffe48f"); for (let i = 0; i < 10; i++) { const a = i * 0.628 + t * 0.6; p.stroke([[706 + 205 * Math.cos(a), 380 + 205 * Math.sin(a)], [706 + 265 * Math.cos(a), 380 + 265 * Math.sin(a)]], 14, "#ffe48f"); } p.dot(650, 345, 15, "#ffe48f"); p.dot(762, 345, 15, "#ffe48f"); p.arc(706, 395, 80, 60, 15, 165, 13, "#ffe48f"); }
      if (mode === 1) ["A", "B", "C"].forEach((s, i) => { const k = pop(i * 0.16, 0.22, u); if (k > 0.02) text(p, s, 300 + i * 400, 420, 430 * k, ["#ff9d94", "#ffe48f", "#a9dcf7"][i]); });
      if (mode === 2) [1, 2, 3].forEach((n, i) => { const k = pop(i * 0.16, 0.22, u); if (k > 0.02) { text(p, String(n), 260 + i * 440, 250, 330 * k, "#ffffff"); for (let j = 0; j < n; j++) ap(p, 260 + i * 440 + (j - (n - 1) / 2) * 118, 590, 1.05 * k); } }); });
    te.pose(t, -0.72, 0, -1.7, { expr: t > 3.4 ? "smile_closed" : "grin", facing: 1, lh: [-46, 92], rh: [70, -4 + 6 * sin(t, 1.8)], tilt: 1.5 * sin(t, 0.9), back: (p, a) => { p.stroke([[a.rh[0], a.rh[1]], [a.rh[0] + 150, a.rh[1] - 130]], 18); p.stroke([[a.rh[0], a.rh[1]], [a.rh[0] + 150, a.rh[1] - 130]], 9, "#f2d27c"); } });
    const raise = t < 3.4, pass = ss(3.65, 4.05, t), back = ss(4.45, 4.85, t), x = lerp(-0.14, 0.14, pass - back), held = (s: number) => clamp01(1 - Math.abs(x - s * 0.14) / 0.16);
    pip.pose(t, raise ? 0.15 : 0.13, 0.03 + (raise ? bounce((t + 5) % 1, 0.1, 0.05, 0.4) : 0), 0.75, raise ? { expr: "grin", facing: 1, look: 1, rh: [40, -52 + 5 * sin(t, 3)] } : { expr: held(-1) > 0.5 ? "smile" : "laugh", facing: 1, rh: [56, lerp(54, 38, held(-1))], lh: [18, lerp(66, 58, held(-1))] });
    pal.pose(t, 0.97, 0.03, 0.75, raise ? { expr: "smile", facing: -1, look: -1 } : { expr: held(1) > 0.5 ? "laugh" : "grin", facing: -1, lh: [-56, lerp(54, 38, held(1))], rh: [-18, lerp(66, 58, held(1))] });
    B.visible = t > 3.2; B.position.set(0.55 + x, 0.66 + 0.24 * Math.sin(Math.PI * clamp01(pass - back)) * (pass < 1 || back > 0 ? 1 : 0), 1.0); B.scale.setScalar(Math.max(0.001, pop(3.2, 0.3, t))); B.rotation.z = -x * 5;
    hs.show(t > 3.95).at(0.55, 1.75, 0.8, 0.75).draw((p) => hearts(p, t - 3.95));
  };
});

// ---------------- 5 builder ----------------
const builder = () => set(DAY, [
  { t: -0.6, pos: [-0.9, 1.6, 5.2], look: [-0.75, 1.45, 0], fov: 42 }, { t: 1.55, d: 0.7, pos: [0.4, 2.1, 7.4], look: [0.2, 1.55, -1], fov: 44 }, { t: 3.35, d: 0.5, pos: [0.1, 1.7, 6.7], look: [0.1, 1.6, -1], fov: 43 },
], (r) => {
  ground(r, GRASS()); ground(r, speckle("#e5b87c", "#cb9a5e", 6), 9, 7, 0, 0.02);
  for (const [x, z] of [[-6, -7], [6.4, -8], [-9, -12], [10, -13]]) tree(r, x, z, 1.2); cloud3(r, -7, 14, -45, 3.2, 7); cloud3(r, 8, 11, -45, 2.8, 8);
  for (const [x, a] of [[-18, 12], [14, 15]]) ball(r, a, "#86cf66", x, -4, -45, [1.6, 0.75, 0.6]).castShadow = false;
  const cr = group(r, 3.6, 0, -7); for (let i = 0; i < 9; i++) { box(cr, 0.6, 0.12, 0.6, "#ffb91f", 0, i * 0.95, 0); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(cr, 0.1, 0.95, 0.1, "#ffc93a", a * 0.25, i * 0.95, b * 0.25); }
  box(cr, 7.5, 0.35, 0.4, "#ffc93a", -2.2, 8.6, 0); box(cr, 1.1, 0.8, 0.8, "#8d97a8", 1.6, 8.0, 0); const cable = box(cr, 0.05, 2.6, 0.05, "#4a4452", -4.4, 6, 0); void cable; const hook = box(cr, 0.9, 0.5, 0.5, rows("#d3694a", 3, 3, 1, 1), -4.4, 5.6, 0);
  const cone = (x: number, z: number) => { box(r, 0.42, 0.06, 0.42, "#ff7f2a", x, 0, z); cyl(r, 0.16, 0.04, 0.5, "#ff7f2a", x, 0.06, z); cyl(r, 0.115, 0.085, 0.13, "#ffffff", x, 0.24, z); }; cone(-2.4, 1.5); cone(2.3, 1.7);
  // the house: 9 courses of chunky bricks, flying in from the pile
  type Br = { m: THREE.Mesh; to: V3; from: V3; at: number; ry: number }; const B: Br[] = [], H = group(r, 0.45, 0, -1.6), bw = 0.44, bh = 0.23, cols = ["#dd6b4b", "#e67d58", "#d05f45"];
  const N = 9; for (let y = 0; y < N; y++) for (const side of ["f", "l"] as const) { const n = side === "f" ? 6 : 4; for (let i = 0; i < n; i++) {
    const off = y % 2 ? 0.22 : 0; let x = -1.1 + i * bw + off; const z = side === "f" ? 0.9 : 0.9 - 0.44 - i * bw + off; if (side === "l") x = -1.1;
    if (side === "f" && y < 6 && Math.abs(x - 0.0) < 0.36) continue; // doorway
    const m = box(r, side === "f" ? bw - 0.02 : 0.24, bh - 0.02, side === "f" ? 0.24 : bw - 0.02, cols[(i + y * 2) % 3]); const k = B.length; r.remove(m); H.add(m);
    B.push({ m, to: [x, bh / 2 + y * bh, z], from: [-2.75 + hash(k) * 0.95, 0.12 + 0.2 * Math.floor(hash(k, 1) * 3.5), 0.75 + hash(k, 2) * 0.7], at: 1.65 + (y + hash(k, 3) * 0.9) * 0.165, ry: hash(k, 4) * 3 }); } }
  const roof = prism(H, 3.3, 1.25, 2.6, rows("#4f86c9", 7, 6, 0.6, 0.6, 0.6, 0.08), 0.1, N * bh, -0.1), door = box(H, 0.72, 1.36, 0.1, "#ffc531", 0.0, 0, 0.92), knob = ball(H, 0.05, "#ffffff", 0.24, 0.7, 1.0), chim = box(H, 0.36, 0.9, 0.36, rows("#d3694a", 4, 2, 1, 1), 0.85, N * bh + 0.3, -0.3); const back = box(H, 2.5, N * bh - 0.05, 1.7, "#b9553c", 0.1, 0, 0.0), fr = box(H, 0.98, 1.5, 0.12, "#fff4de", 0, 0, 0.88);
  const bd = new Who(r, BUILDER, 1.2), pip = new Who(r, PIP, 1), pf = [fx(r, 500, 500), fx(r, 500, 500)], hs = fx(r, 500, 620);
  return (t) => {
    hook.position.x = -4.4 + 0.2 * sin(t, 0.35);
    for (const b of B) { const u = ss(b.at, b.at + 0.42, t), h = Math.sin(u * Math.PI) * 1.5; b.m.position.set(lerp(b.from[0], b.to[0], u), lerp(b.from[1], b.to[1], u) + h, lerp(b.from[2], b.to[2], u)); b.m.rotation.set(0, lerp(b.ry, 0, u), u > 0 && u < 1 ? u * Math.PI * 2 : 0); }
    const rf = ss(3.2, 3.5, t); roof.visible = chim.visible = t > 3.1; roof.position.y = N * bh + 3.4 * (1 - rf); chim.position.y = roof.position.y + 0.75; const dk = pop(3.45, 0.3, t); door.visible = knob.visible = fr.visible = dk > 0; back.visible = t > 3.42; door.scale.set(1, Math.max(0.01, dk), 1);
    puff(pf[0], t - 3.45, -0.9, 2.25, 0, 1.3); puff(pf[1], t - 3.45, 1.5, 2.25, 0, 1.3);
    const plan = t < 1.65, cheer = t > 3.5; const BP = (p: Pen, a: A) => { const x0 = a.lh[0] - 6, x1 = a.rh[0] + 6, y = a.lh[1]; p.poly(rrect(x0, y - 74, x1, y + 96, 6), "#3f7fd0", 9); p.stroke([[x0 + 55, y + 62], [x0 + 55, y + 4], [(x0 + x1) / 2, y - 46], [x1 - 55, y + 4], [x1 - 55, y + 62], [x0 + 55, y + 62]], 7, "#ffffff"); p.poly(rrect((x0 + x1) / 2 - 17, y + 18, (x0 + x1) / 2 + 17, y + 62, 2), null, 0); p.stroke([[(x0 + x1) / 2 - 17, y + 60], [(x0 + x1) / 2 - 17, y + 20], [(x0 + x1) / 2 + 17, y + 20], [(x0 + x1) / 2 + 17, y + 60]], 6, "#ffffff"); for (const h of [a.lh, a.rh]) { p.dot(h[0], h[1], 20); p.dot(h[0], h[1], 14, BUILDER.skin); } };
    const sw = clamp01(0.5 + 0.5 * Math.sin(t * 17));
    bd.pose(t, -0.85, 0.02 + bounce(t, 3.55, 0.25), 0.55, plan ? { expr: "smile", look: 0.4 * sin(t, 0.7), head: 3, lh: [-52, 56], rh: [52, 56], front: BP } : cheer ? { expr: "laugh", facing: 1, lh: [-60, -34], rh: [60, -34] }
      : { expr: "grin", facing: 1, tilt: 4 * sw, lh: [-50, 72], rh: [lerp(58, 78, sw), lerp(-24, 40, sw)], back: (p, a) => { const g = p.g; g.save(); g.translate(a.rh[0], a.rh[1]); g.rotate(rad(lerp(-20, 60, sw))); p.poly(rrect(-9, -130, 9, 24, 6), "#b0713f", 8); p.poly(rrect(-34, -165, 48, -112, 8), "#8d97a8", 9); g.restore(); } });
    const pp = pop(3.6, 0.4, t); pip.show(pp > 0).pose(t, 0.95, lerp(-1.4, 0.02, pp) + bounce(t, 4.0, 0.12, 0.3), 0.9, { expr: "laugh", lh: [-58, -30], rh: [58, -30 + 8 * sin(t, 2.5)] }); hs.show(false);
  };
});

// ---------------- 6 farmer ----------------
const farmer = () => set(DAY, [
  { t: -0.6, pos: [0.5, 2.3, 7.0], look: [-0.1, 1.35, -1], fov: 43 }, { t: 1.75, d: 0.55, pos: [0.75, 1.25, 4.0], look: [0.62, 1.05, 0], fov: 38 }, { t: 2.75, d: 0.3, pos: [0.75, 1.15, 3.1], look: [0.7, 1.04, 0], fov: 36 },
], (r) => {
  ground(r, GRASS()); ground(r, speckle("#a8703f", "#8a5830", 10), 12, 11, -3.6, 0.02);
  for (let i = -5; i < 6; i++) { const b = box(r, 0.62, 0.16, 11, "#b97e4a", i * 1.1, 0, -6.2); b.receiveShadow = true; }
  const bn = group(r, -3.3, 0, -12); box(bn, 4.6, 3.4, 4, rows("#dc4a42", 1, 8, 1, 1, 0.7)); prism(bn, 5.2, 1.9, 4.4, "#7d6a72", 0, 3.4, 0); box(bn, 1.7, 2.2, 0.1, "#ffffff", 0, 0, 2.02); box(bn, 1.45, 2.05, 0.12, "#b9332d", 0, 0, 2.04); for (const s of [-1, 1]) { const d = box(bn, 0.14, 2.4, 0.13, "#ffffff", 0, -0.18, 2.06); d.rotation.z = s * 0.62; }
  cyl(bn, 0.95, 0.95, 4.6, "#dfe5ee", 3.6, 0, 0); ball(bn, 0.95, "#8fa0ba", 3.6, 4.6, 0); tree(r, 5.5, -11, 1.3); tree(r, 8, -14, 1.5, "#7cc552"); tree(r, -9, -13, 1.4);
  for (const [x, a] of [[-14, 14], [16, 17]]) ball(r, a, "#94d66d", x, -4, -48, [1.6, 0.7, 0.6]).castShadow = false; const sunB = ball(r, 3.2, mat("#ffe27a", { glow: true }), 9, 16, -60); sunB.layers.set(NOINK); sunB.castShadow = false; cloud3(r, -8, 14, -48, 3.2, 9);
  const plants: { g: THREE.Group; d: number }[] = []; for (let c = -3; c <= 3; c++) for (let k = 0; k < 6; k++) { const o = group(r, c * 1.1, 0.12, -1.2 - k * 1.35), type = (c + 9) % 3; for (let l = 0; l < 5; l++) { const a = l * 1.257, L = ball(o, 0.2, type === 1 ? "#4fa83e" : "#66c04c", 0.15 * Math.cos(a), 0.24, 0.15 * Math.sin(a), [0.5, 1.5, 0.5]); L.rotation.set(0.5 * Math.sin(a), 0, -0.5 * Math.cos(a)); }
    if (type === 0) ball(o, 0.22, "#ff8a2b", 0, 0.12, 0.12, [1.15, 0.9, 1]); if (type === 1) { ball(o, 0.11, "#ee4a42", 0.14, 0.34, 0.16); ball(o, 0.11, "#ee4a42", -0.13, 0.24, 0.18); } if (type === 2) ball(o, 0.25, "#8fd66a", 0, 0.2, 0, [1, 0.85, 1]); plants.push({ g: o, d: 0.35 + k * 0.1 + hash(c, k) * 0.3 }); }
  const fm = new Who(r, FARMER, 1.1), pip = new Who(r, PIP, 1.4), pf = fx(r, 500, 500), sl = fx(r, 500, 500), hen = fx(r, 260, 260, 1), sun0 = 0; void sun0;
  const fries = (p: Pen, x: number, y: number, full: boolean) => { if (full) for (let i = 0; i < 7; i++) { const dx = (i - 3) * 14, h = 78 + 26 * hash(i, 9); p.poly([[x + dx - 9, y], [x + dx * 1.35 - 9, y - h], [x + dx * 1.35 + 9, y - h], [x + dx + 9, y]], "#ffd65a", 6); } else p.poly(ellPts(x, y - 28, 50, 13), "#8f1f28", 7); p.poly([[x - 54, y - 32], [x - 26, y - 17], [x + 26, y - 17], [x + 54, y - 32], [x + 42, y + 62], [x - 42, y + 62]], "#ee4a42", 9); p.poly(star5(x, y + 24, 20), "#ffd65a", 0); };
  return (t) => {
    for (const q of plants) { const s = 0.18 + 0.82 * pop(q.d, 0.45, t); q.g.scale.set(s, s * (1 + 0.04 * sin(t, 0.8, q.d)), s); }
    const pourOn = on(t, 0.1, 1.6), gone = t > 2.12;
    fm.pose(t, -0.95, 0.02, 0.1, { expr: gone ? "shock" : "grin", facing: gone ? 1 : 1, tilt: pourOn ? 4 : 0, rh: pourOn ? [66, 34 + 3 * sin(t, 2)] : gone ? [30, 8] : [56, 60], lh: gone ? [-30, 8] : [-46, 84],
      front: (p, a) => { if (gone) return; const g = p.g; g.save(); g.translate(a.rh[0] + 14, a.rh[1] + 20); g.rotate(pourOn ? 0.45 : 0); p.stroke([[40, 24], [118, -26]], 34); p.stroke([[40, 24], [118, -26]], 18, "#58b4d9"); p.poly(rrect(-48, -26, 52, 66, 12), "#58b4d9", 9); p.arc(0, -26, 36, 34, 180, 360, 12); p.ell(124, -30, 14, 24, "#3f94ba", 7, 0, 360, 25); g.restore(); if (pourOn) for (let i = 0; i < 9; i++) { const u = (t * 2.2 + hash(i)) % 1; p.ell(a.rh[0] + 150 + 70 * u + 24 * hash(i, 2), a.rh[1] + 40 + 330 * u * u + 40 * hash(i, 3), 9, 14, "#8fdcff", 4); } } });
    const cu = ss(2.8, 3.0, t); pip.pose(t, 0.7, 0.02 + (t < 1.7 ? bounce((t + 9) % 0.9, 0, 0.05, 0.4) : 0), 0.45, { expr: !gone ? (t > 1.6 ? "lick" : "grin") : cu > 0.5 ? "nervous" : "shock", blink: gone && t < 3 ? 0 : undefined, head: gone ? -4 + 5 * sin(t, 1.2) * cu : 0, lh: [-22, 62], rh: gone ? [40, lerp(20, 58, cu)] : [t > 1.6 ? 26 : 22, 40 + 10 * sin(t, 1.5)], front: (p, a) => { fries(p, 500 - 20 * a.u + 18, a.lh[1] - 4, !gone); p.dot(a.lh[0], a.lh[1] + 14, 18); p.dot(a.lh[0], a.lh[1] + 14, 12, PIP.skin); if (!gone) { p.poly(rrect(a.rh[0] - 8, a.rh[1] - 60, a.rh[0] + 9, a.rh[1] - 4, 3), "#ffd65a", 6); } } });
    puff(pf, t - 2.1, 0.6, 0.72, 0.6, 0.5);
    hen.at(-0.12, 0.3 + bounce((t + 9) % 0.8, 0, 0.05, 0.3), 0.7, 1.1).draw((p) => { const n = Math.sin(t * 7) > 0.5 ? 10 : 0; p.stroke([[110, 190], [110, 238]], 9, "#ff9a2b"); p.stroke([[150, 190], [150, 238]], 9, "#ff9a2b"); p.ell(125, 150, 72, 54, "#ffffff", 9); p.poly([[62, 140], [24, 92], [82, 108]], "#ffffff", 9); p.ell(180, 86 + n, 34, 36, "#ffffff", 9); p.ell(172, 132, 30, 32, "#ffffff", 0); p.poly([[210, 80 + n], [244, 92 + n], [208, 100 + n]], "#ff9a2b", 6); p.ell(178, 48 + n, 12, 14, "#ee4a42", 5); p.ell(196, 52 + n, 10, 12, "#ee4a42", 5); p.dot(188, 80 + n, 6); p.arc(112, 146, 34, 24, 10, 170, 7); });
    sl.show(cu > 0.5).at(0.7, 1.05, 0.5, 0.6).draw((p) => { for (let i = 0; i < 3; i++) { const u = (t * 1.4 + i / 3) % 1; if (i < 2) p.ell(i ? 312 : 196, 265 + 170 * ((u + i * 0.4) % 1), 13, 19, "#8fdcff", 6); } });
  };
});

// ---------------- 7 garbage collector ----------------
const bagDraw = (p: Pen, x: number, y: number, s: number, c = "#4a4a63") => { p.poly([...ellPts(x, y, 74 * s, 66 * s, -60, 240)], c, 9); p.poly([[x - 20 * s, y - 60 * s], [x - 38 * s, y - 96 * s], [x, y - 82 * s], [x + 38 * s, y - 96 * s], [x + 20 * s, y - 60 * s]], c, 9); p.arc(x - 18 * s, y, 34 * s, 38 * s, 150, 240, 8, "rgba(255,255,255,0.45)"); };
const trash = () => set(DAY, [
  { t: -0.6, pos: [-0.3, 1.7, 7.4], look: [0.4, 1.4, -0.6], fov: 43 }, { t: 1.2, d: 0.6, pos: [-0.1, 1.55, 6.4], look: [0.25, 1.35, -0.4], fov: 42 }, { t: 2.2, pos: [20.2, 1.3, 5.6], look: [20, 1.3, 0], fov: 42 }, { t: 3.12, d: 0.3, pos: [20.05, 1.0, 3.0], look: [20, 0.98, 0], fov: 38, roll: -0.05 },
], (r) => {
  ground(r, GRASS()); ground(r, mat(ROAD), 80, 4.4, 0, 0.02); ground(r, PAVE(), 80, 1.8, -3, 0.03);
  const hs: [number, string, string][] = [[-4.6, "#bcdff5", "#d9527a"], [0.6, "#ffe0a3", "#49a08d"], [5.8, "#f3b2a4", "#5f7fd0"], [15, "#d9c9f2", "#e08a3a"], [20, "#bfe3c4", "#e0603f"], [25, "#ffd9a0", "#7a6ad0"]]; hs.forEach(([x, a, b]) => house(r, x, -6, 4.4, 3.7, a, b)); for (const x of [-2, 3.2, 17.5, 22.5]) tree(r, x, -4.6, 0.85); cloud3(r, -5, 13, -40, 3, 2); cloud3(r, 20, 14, -42, 3.4, 3); cloud3(r, 8, 15, -44, 3.2, 1);
  const T = group(r, 1.75, 0, -1.0), C = "#3fae6c"; box(T, 2.6, 1.75, 1.7, C, 0.5, 0.55, 0); box(T, 0.35, 1.5, 1.5, "#2c2a38", -0.92, 0.65, 0); const lid = box(T, 0.5, 0.16, 1.7, "#2f8c55", -1.0, 2.2, 0); lid.rotation.z = 0.35; box(T, 0.5, 0.35, 1.7, "#2f8c55", -1.0, 0.4, 0); box(T, 1.2, 1.35, 1.6, "#ffffff", 2.5, 0.55, 0); box(T, 0.7, 0.6, 1.64, "#a9dcf7", 2.65, 1.15, 0);
  for (const x of [-0.2, 2.4]) for (const z of [-0.78, 0.78]) { const w = cyl(T, 0.44, 0.44, 0.24, "#34343f", x, 0, z); w.rotation.x = Math.PI / 2; w.position.y = 0.44; const h = cyl(T, 0.2, 0.2, 0.28, "#dfe5ee", x, 0, z); h.rotation.x = Math.PI / 2; h.position.y = 0.44; }
  panel(T, 1.5, 0.95, 0.6, 1.0, 0.87, (p) => { const g = p.g; for (let i = 0; i < 3; i++) { g.save(); g.translate(347, 235); g.rotate(i * 2.094); p.stroke([[-80, -110], [40, -140]], 40, "#ffffff"); p.poly([[30, -196], [108, -128], [20, -88]], "#ffffff", 0); g.restore(); } });
  const can = (x: number, z: number) => { cyl(r, 0.26, 0.31, 0.8, "#8fa0ba", x, 0, z); cyl(r, 0.35, 0.33, 0.08, "#6d7f9c", x, 0.8, z); }; can(-1.5, -2.2); can(-0.8, -2.3);
  const gc = new Who(r, TRASH, 1.1), pip = new Who(r, PIP, 1.4), bag = fx(r, 200, 220, 1.2), sp = fx(r, 500, 500), stink = fx(r, 1100, 900, 0.7), fly = fx(r, 1100, 900, 0.7);
  const pile = [[-1.35, 0, 0.15, 2.3], [1.35, 0, 0.2, 2.4], [-0.72, 0, 0.0, 2.4], [0.72, 0, 0.05, 2.3], [0, 0.0, -0.1, 2.4], [-1.0, 0.5, -0.4, 2.4], [1.0, 0.5, -0.4, 2.3], [-0.36, 0.55, -0.35, 2.4], [0.4, 0.55, -0.45, 2.4], [-0.62, 1.05, -0.7, 2.3], [0.62, 1.05, -0.7, 2.3], [0, 1.1, -0.65, 2.4], [0.02, 1.62, -0.9, 2.3]].map(([x, y, z, s], i) => { const c = fx(r, 200, 220, 1.4); c.draw((p) => bagDraw(p, 100, 130, 1, ["#4a4a63", "#5d5a7c", "#3f5a52"][i % 3])); return { c, x, y, z, s }; });
  return (t) => {
    const cyc = [0.3, 1.25]; const n = t < 1.15 ? 0 : 1, u = clamp01((t - cyc[n]) / 0.55), wind = ss(cyc[n] - 0.5, cyc[n], t) * (1 - ss(cyc[n], cyc[n] + 0.2, t)), fl = u > 0 && u < 1;
    const done = t > 1.85, hx = lerp(40, -52, wind);
    gc.pose(t, -0.6, 0.02, 0.35, { expr: done ? "grin" : "smile", facing: 1, tilt: -7 * wind + (fl ? 8 * (1 - u) : 0), lh: [hx - 18, 62], rh: done ? [62, -30] : [fl ? 82 : hx + 14, fl ? 6 : 56], front: (p, a) => { if (!fl && !done && t < cyc[1] + 0.1 && (t < cyc[0] || t > cyc[0] + 0.55)) bagDraw(p, (a.lh[0] + a.rh[0]) / 2, a.lh[1] + 96, 0.95); } });
    bag.show(fl).at(lerp(-0.2, 0.9, u), 1.05 + 1.05 * Math.sin(u * 2.6), lerp(0.4, -0.6, u), 1.0).draw((p) => { p.g.save(); p.g.translate(100, 110); p.g.rotate(u * 5); bagDraw(p, 0, 10, 0.95); p.g.restore(); });
    sp.show(done && t < 2.35).at(-1.1, 0.8, -1.9, 1.3).draw((p) => { for (let i = 0; i < 5; i++) { const k = clamp01(Math.sin((t - 1.8) * 6 - i * 0.6)); p.poly(star5(70 + hash(i, 5) * 360, 70 + hash(i, 6) * 360, 52 * k), "#ffe27a", 8); } });
    pile.forEach((b, i) => { const k = pop(2.12 + i * 0.045, 0.3, t); b.c.show(k > 0.01).at(20 + b.x, b.y + 0.35 + 0.8 * (1 - clamp01(k)), b.z, b.s * k); });
    const pe = t > 3.1; pip.show(t > 2.1).pose(t, 20, 0.02, 0.75, { expr: pe ? "pained" : t > 2.6 ? "nervous" : "neutral", blink: 0, look: Math.sin(t * 5), head: pe ? 7 * sin(t, 2.2) : 0, tilt: pe ? -5 : 0, rh: pe ? [5, -33] : [40, 78], lh: pe ? [-58, 6 + 16 * sin(t, 4)] : [-40, 78] });
    stink.show(t > 2.5).at(20, 2.1, 0.3, 1.0).draw((p) => { for (let i = 0; i < 5; i++) { const pts: P2[] = [], x = 130 + i * 210; for (let k = 0; k <= 16; k++) pts.push([x + 26 * Math.sin(k * 0.75 + t * 5 + i), 620 - k * 20 - 40 * ((t * 0.8 + i * 0.3) % 1)]); const a = 0.55 + 0.35 * Math.sin(t * 3 + i); p.stroke(pts, 22, `rgba(150,196,60,${a.toFixed(2)})`); } });
    fly.show(t > 2.5).at(20, 1.5, 1.0, 0.95).draw((p) => { for (let i = 0; i < 6; i++) { const a = t * (3 + i * 0.5) + i * 2, x = 550 + (250 + 40 * i) * Math.cos(a) , y = 340 + (90 + 25 * i) * Math.sin(a * 1.7); for (const s of [-1, 1]) p.ell(x + s * 10, y - 11, 10, 7, "#e6f4ff", 3, 0, 360, s * 40 * Math.sin(t * 60)); p.dot(x, y, 10); } });
  };
});

// ---------------- 8 pilot ----------------
const pilot = () => set({ ...DAY, sky: ["#2f86e6", "#bfe9ff"], fog: null }, [
  { t: -0.6, pos: [1.3, 0.75, 7.0], look: [0.65, 0.35, 0], fov: 40 }, { t: 0.0, d: 1.0, pos: [1.7, 0.7, 5.0], look: [1.72, 0.55, 0], fov: 38 }, { t: 0.95, d: 0.9, pos: [0.1, 0.75, 6.4], look: [0.1, 0.42, 0], fov: 38 }, { t: 2.35, d: 1.0, pos: [-3.2, 3.6, 13.5], look: [0.4, 0.5, -3], fov: 44 },
], (r) => {
  const P = group(r), W = "#ffffff", R = "#ee5a52"; const body = add(P, new THREE.CapsuleGeometry(1.0, 3.6, 16, 36), W); body.rotation.z = Math.PI / 2; body.scale.set(1, 1, 0.95);
  const belly = add(P, new THREE.CapsuleGeometry(0.985, 3.62, 12, 36), R); belly.rotation.z = Math.PI / 2; belly.position.set(0, -0.12, 0); belly.scale.set(0.93, 1.0, 0.93);
  const nose = ball(P, 0.24, "#ffc531", 2.86, -0.02, 0); void nose;
  const wing = (z: number) => { const s = new THREE.Shape([new THREE.Vector2(-0.75, 0), new THREE.Vector2(0.75, 0), new THREE.Vector2(-0.15, 3.3), new THREE.Vector2(-0.8, 3.3)]), g = new THREE.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: false }); const m = add(P, g, "#dfe9f5"); m.rotation.x = z > 0 ? Math.PI / 2 : -Math.PI / 2; m.position.set(-0.4, -0.62, z); return m; }; wing(-0.6); const w1 = wing(0.6); w1.scale.y = 0.62;
  for (const z of [1.75, -2.4]) { const e = cyl(P, 0.27, 0.27, 0.95, R, 0, 0, z); e.rotation.z = Math.PI / 2; e.position.set(-0.05, -0.95, z); const q = cyl(P, 0.2, 0.2, 0.97, "#3a3f55", 0, 0, z); q.rotation.z = Math.PI / 2; q.position.set(-0.03, -0.95, z); }
  { const s = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(1.3, 0), new THREE.Vector2(0.1, 1.75), new THREE.Vector2(-0.45, 1.75)]), g = new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: false }); add(P, g, R).position.set(-2.75, 0.55, -0.08); } for (const s of [-1, 1]) { const t = box(P, 0.75, 0.1, 1.2, R, -2.45, 0.3, s * 1.0); void t; }
  const winC = (w: number, h: number, x: number, y: number) => { const c = new Card(P, w, h, 1.5, h / 2, false, false); return c.at(x, y, 1.03, 1); }; const cock = winC(560, 430, 1.72, 0.36), wp = winC(350, 350, 0.55, 0.3), wa = winC(350, 350, -0.35, 0.3), wb = winC(350, 350, -1.25, 0.3);
  const cl = [[-6, -2.6, -4, 2.2], [3.5, -3.2, -3, 2.4], [9, -2.6, -7, 2.8], [-1, -4.2, 1, 2.0], [-12, -3, -9, 3], [15, -3.6, -10, 3.2], [2, 3.6, -14, 2.4], [-9, 5, -18, 2.6], [6, -5.5, 2, 2.6], [-7, -5.8, 1, 2.6]].map(([x, y, z, s], i) => ({ o: cloud3(r, x, y, z, s, i), x, v: 1.6 + 0.6 * hash(i) }));
  const floor = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => cloud3(r, -26 + i * 5, -9 - 2 * hash(i), -16 - 8 * hash(i, 1), 4.2, i + 20)); void floor; const sun = ball(r, 4, mat("#ffe27a", { glow: true }), 16, 20, -90); sun.layers.set(NOINK); sun.castShadow = false;
  const windowed = (c: Card, w: number, h: number, L: Look, q: Parameters<typeof person>[2], s: number, dy: number) => c.draw((p) => { const f = rrect(14, 14, w - 14, h - 14, 90); p.poly(f, "#9fdcff", 0); p.clip(f, () => { p.poly([[0, h], [w * 0.4, 0], [w * 0.6, 0], [w * 0.2, h]], "#c4ecff", 0); roundPeople(p, L, q, w / 2, h / 2, s, dy); }); p.poly(f, null, 26); p.poly(f, null, 12); p.g.lineWidth = 12; p.path(f, true); p.g.strokeStyle = "#dfe9f5"; p.g.stroke(); });
  return (t) => {
    const off = ss(2.5, 4.6, t); P.position.set(off * 5.5, 0.1 * sin(t, 0.45) + off * 1.6, -off * 13); P.rotation.set(0.03 * sin(t, 0.4), off * 0.25, 0.03 * sin(t, 0.3) + off * 0.16);
    cl.forEach((c) => { const L = 34; c.o.position.x = ((((c.x - t * c.v * 2.4 + 17) % L) + L) % L) - 17; });
    windowed(cock, 560, 430, PILOT, { expr: t < 1.2 ? "grin" : "smile", look: t < 1.2 ? 0 : 1, facing: 1, lh: [18, 58], rh: t < 1.3 ? [66, -14 + 12 * sin(t, 2.4)] : [44, 58] }, 0.92, 640);
    windowed(wp, 350, 350, PIP, { expr: t > 1.4 ? "laugh" : "grin", lh: [-46, 20], rh: [52, -20 + 12 * sin(t, 2.6)] }, 0.95, 770); windowed(wa, 350, 350, PAL, { expr: "grin", look: Math.sin(t * 3), lh: [-46, 40], rh: [46, 40] }, 0.95, 770); windowed(wb, 350, 350, FARMER, { expr: "smile_closed", head: 4 * sin(t, 0.5) }, 0.85, 640);
  };
});
function add(g: G, geo: THREE.BufferGeometry, c: string) { const m = new THREE.Mesh(geo, mat(c)); m.castShadow = m.receiveShadow = true; g.add(m); return m; }

// ---------------- 9 astronaut ----------------
const IX = 40;
const astro = () => set(SPACE, [
  { t: -0.6, pos: [0.6, 0.2, 7.2], look: [0.2, 0.6, 0], fov: 44 }, { t: 0.1, d: 1.6, pos: [-0.5, 1.0, 5.2], look: [0.1, 1.0, 0], fov: 42, roll: 0.09 },
  { t: 1.95, pos: [IX + 0.1, 1.5, 4.7], look: [IX, 1.45, -1], fov: 42 }, { t: 3.5, d: 0.6, pos: [IX + 0.15, 1.6, 3.9], look: [IX + 0.1, 1.55, -0.6], fov: 42, roll: -0.04 },
], (r) => {
  // outside: Earth, the station, the spacewalker
  const eT = canvasTex(1024, 512, (g) => { g.fillStyle = "#3a9be8"; g.fillRect(0, 0, 1024, 512); for (let i = 0; i < 26; i++) { g.fillStyle = i % 3 ? "#67c457" : "#8bd66a"; g.beginPath(); const x = hash(i) * 1024, y = 90 + hash(i, 1) * 330; for (let k = 0; k < 14; k++) { const a = (k / 14) * 6.283, q = (45 + 55 * hash(i, 2)) * (0.7 + 0.5 * hash(i * 20 + k, 3)); g.lineTo(x + 1.3 * q * Math.cos(a), y + q * Math.sin(a)); } g.fill(); } g.strokeStyle = "rgba(255,255,255,0.9)"; g.lineCap = "round"; for (let i = 0; i < 22; i++) { g.lineWidth = 12 + 14 * hash(i, 7); const x = hash(i, 5) * 980, y = 40 + hash(i, 6) * 430; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 50 + 70 * hash(i, 8), y + 6); g.stroke(); } g.fillStyle = "#f4fbff"; g.fillRect(0, 0, 1024, 36); g.fillRect(0, 476, 1024, 36); });
  const E = ball(r, 7, mat("#ffffff", { map: eT, key: "earth" }), -3.5, -7.2, -12); E.castShadow = false; const S = group(r, 1.7, 2.5, -2.2); S.rotation.set(0.15, -0.45, 0.12);
  const c1 = cyl(S, 0.62, 0.62, 2.6, "#e6ecf5"); c1.rotation.z = Math.PI / 2; c1.position.y = 0; for (const x of [-0.8, 0.1, 0.9]) { const q = cyl(S, 0.65, 0.65, 0.14, "#ff8a2b"); q.rotation.z = Math.PI / 2; q.position.set(x, 0, 0); } const c2 = cyl(S, 0.45, 0.45, 1.5, "#cfd8e6", 0.1, -1.9, 0); void c2;
  for (const s of [-1, 1]) { box(S, 0.9, 0.08, 0.08, "#8fa0ba", s * 1.7, 0, 0); box(S, 1.5, 1.05, 0.05, rows("#4a78e0", 4, 5, 1, 1, 0.9, 0.05, 0), s * 2.75, -0.5, 0); } box(S, 0.08, 0.7, 0.08, "#8fa0ba", 0.4, 0.6, 0); ball(S, 0.15, "#ee5a52", 0.4, 1.35, 0);
  const moon = ball(r, 1.6, "#d9d6e8", 6.5, 9.5, -22); moon.castShadow = false;
  // inside: the lab
  const I = group(r, IX, 0, 0); box(I, 5, 0.2, 6, "#b9c6dc", 0, -0.2, 0); box(I, 5, 4, 0.2, "#dfe7f3", 0, 0, -2.2); for (const s of [-1, 1]) box(I, 0.2, 4, 6, "#cdd8ea", s * 2.35, 0, 0); I.children.forEach((o) => (o.castShadow = false)); for (const x of [-1.55, 1.55]) for (const y of [0.15, 1.25]) { box(I, 0.95, 0.95, 0.12, "#f3f6fb", x, y, -2.06); box(I, 0.35, 0.08, 0.1, "#ff8a2b", x, y + 0.45, -1.98); }
  panel(I, 1.9, 1.9, 0, 1.55, -2.05, (p) => { const g = p.g, c = 440; p.ell(c, c, 420, 420, "#aab8d0", 16); const w = ellPts(c, c, 350, 350); p.poly(w, "#12143f", 0); p.clip(w, () => { for (let i = 0; i < 46; i++) p.dot(90 + hash(i) * 700, 90 + hash(i, 2) * 700, 3 + 4 * hash(i, 3), "#ffffff"); p.ell(330, 900, 440, 440, "#3a9be8", 0); p.poly(ellPts(260, 660, 130, 70, 0, 360, -20), "#67c457", 0); p.poly(ellPts(480, 720, 90, 50, 0, 360, 25), "#67c457", 0); p.stroke([[190, 580], [330, 560]], 24, "#ffffff"); }); p.poly(w, null, 16); for (let i = 0; i < 10; i++) p.dot(c + 385 * Math.cos(i * 0.628), c + 385 * Math.sin(i * 0.628), 11, "#6d7f9c"); g.globalAlpha = 1; }, 0.8);
  const scr = panel(I, 0.8, 0.55, -1.55, 2.55, -2.0, () => 0); const as = new Who(r, ASTRO, 1.1), as2 = new Who(r, ASTRO, 1.2), teth = fx(r, 1300, 900, 0.7), fl = fx(r, 260, 420, 1.2), lunch = [0, 1, 2, 3].map(() => fx(r, 260, 220, 1.2));
  return (t) => {
    E.rotation.y = 2 + t * 0.12; const y1 = lerp(-1.0, 0.05, ss(-0.6, 1.5, t)) + 0.05 * sin(t, 0.4);
    as.show(t < 2.0).pose(t, -0.15, y1, 0.4, { float: t * 0.5, expr: "grin", tilt: -8 + 5 * sin(t, 0.3), lh: [-66, 30 + 6 * sin(t, 0.5)], rh: [64, -26 + 14 * sin(t, 1.6)], back: (p, a) => p.poly(rrect(500 - 58 * a.u, a.chin - 6 * a.u, 500 + 58 * a.u, a.chin + 84 * a.u, 24), "#c6d0e2", 10) });
    teth.show(t < 2.0).at(0.85, y1 + 1.55, -0.2, 1).draw((p) => { const pts: P2[] = []; for (let i = 0; i <= 30; i++) { const u = i / 30; pts.push([170 + 760 * u, 640 - 360 * u + 70 * Math.sin(u * 7 + t * 1.6) * Math.sin(u * 3.14)]); } p.stroke(pts, 24); p.stroke(pts, 12, "#ffd23a"); });
    scr.draw((p) => { p.poly(rrect(6, 6, 364, 248, 20), "#1d3557", 12); const pts: P2[] = []; for (let i = 0; i <= 30; i++) pts.push([30 + i * 10.4, 130 + 60 * Math.sin(i * 0.5 + t * 6) * Math.exp(-((((i / 30 - t * 0.6) % 1) + 1) % 1) * 2)]); p.stroke(pts, 9, "#7dffb0"); });
    // science: a flask that fizzes and a plant that grows; then lunch leaves
    const sci = t < 3.6, reach = ss(3.95, 4.5, t); as2.show(t >= 1.95).pose(t, IX - 0.22 + 0.06 * reach, 0.42 + 0.05 * sin(t, 0.45) + 0.2 * reach, 0.0, { float: t * 0.5, expr: sci ? "smile" : t < 4.1 ? "shock" : "nervous", facing: 1, look: 1, tilt: lerp(2 * sin(t, 0.4), 13, reach), rh: sci ? [58, 14] : [lerp(56, 82, reach), lerp(20, -46, reach) + 6 * sin(t, 3) * reach], lh: sci ? [-54, 34] : [-60, lerp(40, 14, reach)],
      front: (p, a) => { if (!sci) return; const [x, y] = a.lh; p.poly([[x - 16, y - 78], [x + 16, y - 78], [x + 16, y - 40], [x + 48, y + 22], [x - 48, y + 22], [x - 16, y - 40]], "#e6f6ff", 9); p.poly([[x - 28, y - 14], [x + 28, y - 14], [x + 46, y + 18], [x - 46, y + 18]], "#b26bff", 0); for (let i = 0; i < 5; i++) { const u = (t * 1.3 + i / 5) % 1; p.ell(x + 26 * Math.sin(i * 3 + t * 2), y - 10 - 190 * u, 9 + 9 * u, 9 + 9 * u, "#d6b0ff", 5); } } });
    fl.show(t >= 1.95 && sci).at(IX + 0.36, 1.95 + 0.03 * sin(t, 0.7), 0.15, 1.0).draw((p) => { const k = 0.35 + 0.65 * pop(2.3, 0.7, t); p.stroke([[130, 300], [130 + 8 * Math.sin(t * 2), 300 - 170 * k]], 20); p.stroke([[130, 300], [130 + 8 * Math.sin(t * 2), 300 - 170 * k]], 10, "#4fa83e"); for (const s of [-1, 1]) p.ell(130 + s * 46 * k, 300 - 80 * k, 42 * k, 18 * k, "#66c04c", 8, 0, 360, -s * 25); for (let i = 0; i < 6; i++) p.ell(130 + 36 * k * Math.cos(i * 1.047), 300 - 185 * k + 36 * k * Math.sin(i * 1.047), 24 * k, 24 * k, "#ff8fb4", 7); p.ell(130, 300 - 185 * k, 22 * k, 22 * k, "#ffd23a", 6); p.poly([[84, 296], [176, 296], [162, 376], [98, 376]], "#ff8a2b", 9); });
    const go = ss(3.6, 6.2, t); lunch.forEach((c, i) => { const k = pop(3.55 + i * 0.07, 0.3, t); c.show(k > 0.01).at(IX + 0.4 + [0.0, 0.16, -0.12, 0.1][i] + go * [0.02, 0.12, -0.55, 0.0][i], 1.45 + [0.0, -0.32, 0.4, 0.62][i] + go * [0.62, 0.3, 0.75, 0.6][i] + 0.03 * sin(t, 0.6, i / 4), 0.5, [1.0, 0.75, 0.7, 0.55][i] * k).draw((p) => { p.g.save(); p.g.translate(130, 110); p.g.rotate(Math.sin(t * 0.9 + i) * 0.5 + go * (i - 1.4) * 0.8);
      if (i === 0) { p.poly([[-90, 44], [0, -66], [90, 44]], "#fff1cf", 10); p.poly(rrect(-92, 40, 92, 62, 8), "#6fcf5a", 8); p.poly(rrect(-86, 58, 86, 74, 6), "#ff8fa0", 7); p.poly(rrect(-92, 72, 92, 94, 8), "#e0a657", 9); }
      if (i === 1) { p.ell(-20, 6, 40, 48, "#ff6b5f", 9); p.ell(22, 6, 40, 48, "#ff6b5f", 0); p.arc(22, 6, 40, 48, -100, 100, 9); p.stroke([[0, -36], [8, -66]], 10, "#8a5a34"); } if (i === 2) { p.poly([[-70, -30], [70, -30], [54, 40], [-54, 40]], "#58b4ff", 9); p.stroke([[20, -30], [40, -84]], 12, "#ffffff"); text(p, "JUICE", 0, 6, 36, "#ffffff"); }
      if (i === 3) { p.ell(0, 0, 58, 58, "#d99a4e", 9); for (const [x, y] of [[-20, -16], [16, -24], [22, 14], [-14, 22], [0, 0]]) p.dot(x, y, 9, "#5b3524"); } p.g.restore(); }); });
  };
});

// ---------------- 10 everyone ----------------
const HATS: [HatK, string][] = [["cap", "#e8443a"], ["chef", ""], ["fire", ""], ["hard", ""], ["straw", ""], ["pilot", ""], ["space", ""]];
const end = () => set(DAY, [
  { t: -0.6, pos: [0, 3.0, 9.6], look: [0, 1.7, -1.5], fov: 44 }, { t: 1.7, d: 0.7, pos: [0.0, 1.2, 4.0], look: [0, 1.12, 0], fov: 40 }, { t: 4.6, d: 0.8, pos: [0, 2.6, 8.6], look: [0, 1.75, -1], fov: 44 },
], (r) => {
  street(r); const cast: [Look, number, number, number][] = [[BUILDER, -1.55, -2.6, 0.5], [TEACHER, -0.78, -2.8, 0.5], [ASTRO, 0, -2.9, 0.5], [PILOT, 0.78, -2.8, 0.5], [TRASH, 1.55, -2.6, 0.5], [BAKER, -1.28, -1.25, 0], [DOCTOR, -0.45, -1.35, 0], [FIRE, 0.43, -1.35, 0], [FARMER, 1.25, -1.25, 0]]; box(r, 4.4, 0.5, 1.2, rows("#e9b45f", 2, 6, 1, 1), 0, 0, -2.75);
  const W = cast.map(([L]) => new Who(r, L, 0.8)), pips = HATS.map(([hat, hatCol]) => new Who(r, { ...PIP, hat, hatCol }, 1.2)), conf = fx(r, 1300, 2300, 0.6), q = fx(r, 500, 500), sp = fx(r, 500, 500);
  return (t) => {
    const party = t > 3.45; W.forEach((w, i) => { const [, x, z, y] = cast[i], j = Math.max(0, Math.sin((t * 1.5 + i * 0.29) * Math.PI * 2)) * (party ? 0.2 : on(t, 0, 1.5) ? 0.05 : 0.015); w.pose(t, x, y + j, z, party ? { expr: i % 2 ? "laugh" : "grin", lh: [-60, -34 + 8 * sin(t, 2, i * 0.2)], rh: [60, -34 + 8 * sin(t, 2, 0.5 + i * 0.2)] } : { expr: i % 3 ? "smile" : "grin", rh: on(t, 0.1 + i * 0.09, 1.7) ? [62, -30 + 10 * sin(t, 2, i * 0.2)] : undefined, look: t > 1.7 ? (x > 0 ? -1 : 1) : 0 }); });
    // Pip tries on a hat for every word after "So,"
    const k = t < 1.95 ? 0 : t < 3.7 ? 1 + (Math.floor((t - 1.95) / 0.29) % 6) : t < 4.55 ? 6 : 0, since = t < 1.95 ? 9 : t < 3.7 ? (t - 1.95) % 0.29 : 1;
    pips.forEach((p, i) => { p.show(i === k); if (i === k) p.pose(t, 0, 0.01 + (since < 0.2 ? Math.sin((since / 0.2) * Math.PI) * 0.07 : 0) + (party ? bounce((t - 3.45) % 0.6, 0, 0.22, 0.5) : 0), 0.35, { expr: party ? "laugh" : k ? ["grin", "smile", "smile_closed", "grin", "smile", "laugh"][k - 1] as "grin" : "smile", lh: party ? [-60, -30] : [-40, 72], rh: party ? [60, -30 + 9 * sin(t, 2.4)] : k ? [40, 72] : [24, -6], look: k ? 0 : 1, head: k ? 5 * (k % 2 ? 1 : -1) : 4 }); });

    q.show(false); conf.show(party); if (party) conf.at(0, 2.3, 1.2, 1).draw((p) => { const u = t - 3.45; for (let i = 0; i < 90; i++) { const x = hash(i) * 1300 + 40 * Math.sin(u * 3 + i), y = -200 - hash(i, 1) * 1500 + u * (620 + 260 * hash(i, 2)); if (y < 0 || y > 2300) continue; p.g.save(); p.g.translate(x, y); p.g.rotate(u * 5 * (hash(i, 3) - 0.5) + i); const w = 26 * Math.abs(Math.cos(u * 5 + i)) + 5; p.poly([[-w, -13], [w, -13], [w, 13], [-w, 13]], ["#ee5a52", "#ffc531", "#3a8fd6", "#3fae6c", "#ff8fb4"][i % 5], 5); p.g.restore(); } });
  };
});

export const SETS: Record<string, () => SetApi> = { town, baker, fire, doctor, teacher, builder, farmer, trash, pilot, astro, end };
