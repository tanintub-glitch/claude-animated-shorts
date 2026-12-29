// The six fruits: body, leaves, face and stick limbs.
import * as THREE from 'three'
import { INK, toon, mesh, at, lathe, leafGeo, canvasTex, rng } from './toon.js'
import { Face, FACE } from './face.js'
const GREEN = '#4cae3c'
const speckle = (base, dot, n, r, seed) => canvasTex(1024, 512, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h); g.fillStyle = dot; const R = rng(seed)
  for (let i = 0; i < n; i++) { g.beginPath(); g.ellipse(R() * w, h * (.12 + .76 * R()), r * (.6 + R()), r * (.5 + R()), 0, 0, 7); g.fill() }
})
const round = g => (x, y) => Math.sqrt(Math.max(.0001, g.userData.radius(y) ** 2 - x * x))
const stem = (h, r = .05, c = '#7a5230') => { const m = mesh(new THREE.CapsuleGeometry(r, h, 4, 10), c, { ink: 4 }); m.position.y = h / 2; m.rotation.z = -.15; return m }

const ink = toon(INK)
class Limb {
  constructor(r) { this.r = r; this.m = new THREE.Mesh(new THREE.BufferGeometry(), ink); this.m.castShadow = true; this.m.frustumCulled = false }
  set(a, b, c) {
    this.m.geometry.dispose()
    this.m.geometry = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, b, c), 10, this.r, 7)
  }
}
const V = (x, y, z) => new THREE.Vector3(x, y, z)

export class Fruit {
  constructor(o) {
    Object.assign(this, { leg: .34, hipX: .24, hipY: .12, armX: .6, armY: .7, armZ: 0, armShift: 0, limb: .038, shoe: '#e8413c', ...o })
    this.root = new THREE.Group(); this.body = new THREE.Group(); this.spin = new THREE.Group()
    this.root.add(this.body); this.body.add(this.spin); this.spin.add(o.model)
    this.faces = o.faces; this.limbs = new THREE.Group(); this.body.add(this.limbs)
    this.arms = [-1, 1].map(() => new Limb(this.limb)); this.legs = [-1, 1].map(() => new Limb(this.limb))
    const k = this.limb / .038
    this.hands = [-1, 1].map(() => mesh(new THREE.SphereGeometry(.085 * k, 16, 12), '#fff6ea', { ink: 3.5 }))
    this.shoes = [-1, 1].map(() => { const m = mesh(new THREE.SphereGeometry(.13 * k, 18, 12), this.shoe, { ink: 3.5 }); m.scale.set(.9, .62, 1.3); return m })
    for (const l of [...this.arms, ...this.legs]) this.limbs.add(l.m)
    this.limbs.add(...this.hands, ...this.shoes)
  }
  // s: {pos, yaw, tilt, spin, squash, air, armL, armR (0 down .. 1 up), wave, tuck, face, scale}
  pose(s, t) {
    const L = this.leg, sq = s.squash ?? 1
    this.root.position.copy(s.pos); this.root.rotation.set(0, s.yaw ?? 0, 0); this.root.scale.setScalar(s.scale ?? 1)
    const tuck = s.tuck ?? 0
    this.body.position.y = L * (1 - tuck) * Math.min(1, sq)
    this.body.rotation.z = s.tilt ?? 0
    const wide = s.wide ?? 1, sx = wide / Math.sqrt(sq)
    this.spin.scale.set(sx, sq, sx)
    this.spin.position.y = s.spin ? this.pivot * sq : 0; this.spin.rotation.z = s.spin ?? 0
    this.spin.children[0].position.y = s.spin ? -this.pivot : 0
    this.limbs.visible = tuck < .5
    if (tuck < .5) for (const i of [0, 1]) {
      const d = i ? 1 : -1, up = (i ? s.armR : s.armL) ?? 0, air = s.air ?? 0
      const wv = s.wave && i ? Math.sin(t * 13) * .16 : 0
      const sh = V(d * this.armX * sx * .92 + this.armShift, this.armY * sq, this.armZ)
      const hx = d * (this.armX + .34 - .06 * up) + wv + this.armShift, hy = this.armY * sq - .36 + 1.0 * up + .03 * Math.sin(t * 5 + i)
      const hd = V(hx, hy, this.armZ + .14)
      this.arms[i].set(sh, V(d * (this.armX + .34) + this.armShift, this.armY * sq - .12 + .3 * up, this.armZ + .08), hd); this.hands[i].position.copy(hd)
      const foot = V(d * (this.hipX + .05 + air * .1), -this.body.position.y + .1 - air * .1 + (air ? .05 * Math.sin(t * 20 + i * 3) : 0), .1 - air * .12)
      this.legs[i].set(V(d * this.hipX, this.hipY * sq, 0), V(d * (this.hipX + .06), -L * .4, .04), foot)
      this.shoes[i].position.copy(foot).add(V(0, 0, .06)); this.shoes[i].rotation.x = air * .5
    }
    const f = { ...FACE, ...s.face }; for (const k in f) f[k] = Math.round(f[k] * 50) / 50
    this.faces.forEach(F => F.draw(f))
  }
}

export function strawberry() {
  const m = new THREE.Group()
  const g = lathe([[0, 0], [.2, .04], [.42, .3], [.64, .72], [.7, 1.05], [.55, 1.32], [.25, 1.42], [0, 1.42]])
  m.add(mesh(g, '#ee2b3b'))
  const sg = new THREE.SphereGeometry(1, 8, 8), seeds = new THREE.InstancedMesh(sg, toon('#ffd964'), 140), M = new THREE.Object3D(); let n = 0
  const zf = round(g)
  for (let r = 0; r < 8; r++) { const y = .16 + r * .155, R = g.userData.radius(y), c = Math.max(5, Math.round(R * 20)); for (let i = 0; i < c; i++) {
    const a = (i + (r % 2) / 2) / c * Math.PI * 2, x = Math.sin(a) * R, z = Math.cos(a) * R
    if (z > 0 && Math.abs(x) < .43 && y > .56 && y < 1.2) continue            // keep the face clear
    const dr = (g.userData.radius(y + .03) - g.userData.radius(y - .03)) / .06
    M.position.set(x, y, z); M.rotation.set(0, a, 0); M.rotateX(Math.atan(dr)); M.scale.set(.026, .045, .02); M.updateMatrix(); seeds.setMatrixAt(n++, M.matrix) } }
  seeds.count = n; m.add(seeds)
  for (let i = 0; i < 8; i++) { const l = mesh(leafGeo(.62, .15, .05, -.12), GREEN, { ink: 4 }), h = new THREE.Group(); l.position.y = 0; l.rotation.x = 1.72 + (i % 2) * .12; h.rotation.y = i * Math.PI / 4 + .3; h.position.y = 1.44; h.add(l); m.add(h) }
  const s = stem(.22, .05, '#5da843'); const sw = new THREE.Group(); sw.position.y = 1.42; sw.add(s); m.add(sw)
  const f = new Face({ cy: .86, size: 1.0, z: zf, gloss: [-.4, -.2, .035, .09, .3], cheek: '#ff9aa0' }); m.add(f.mesh)
  return new Fruit({ model: m, faces: [f], pivot: .7, armX: .6, armY: .7, hipX: .2, hipY: .14, shoe: '#4cae3c' })
}
export function orange() {
  const m = new THREE.Group(), R = .74
  const g = new THREE.SphereGeometry(R, 48, 36), b = mesh(g, toon('#ffffff', { map: speckle('#ff8d1a', '#ee7a0c', 420, 4, 5) })); b.position.y = R; m.add(b)
  const s = new THREE.Group(); s.position.y = R * 2 - .03; s.add(stem(.12, .05)); const l = mesh(leafGeo(.55, .17, .05, .1), GREEN, { ink: 4 }); l.rotation.z = -1.1; l.position.y = .08; s.add(l); m.add(s)
  const f = new Face({ cy: R + .02, size: 1.06, z: (x, y) => Math.sqrt(Math.max(.0001, R * R - x * x - (y - R) ** 2)), gloss: [-.36, -.26, .04, .085, .7], cheek: '#ff5a3c' }); m.add(f.mesh)
  return new Fruit({ model: m, faces: [f], pivot: R, armX: .72, armY: .66, hipX: .25, hipY: .1, shoe: '#3a7bd5' })
}
export function banana() {
  // an arc of a circle: centre on the +x side, belly on -x
  const m = new THREE.Group(), A = 1.18, span = 1.72, r0 = .37, cy = 1.0
  const P = (u) => { const a = Math.PI + (.5 - u) * span; return V(A + Math.cos(a) * A - .12, cy + Math.sin(a) * A * 1.05, 0) }
  class C extends THREE.Curve { getPoint(u, o = V(0, 0, 0)) { return o.copy(P(u)) } }
  const tube = new THREE.TubeGeometry(new C(), 60, 1, 24), p = tube.attributes.position, c = new C()
  const rad = u => r0 * Math.pow(Math.max(0, Math.sin(Math.PI * (.045 + .91 * u))), .48)
  const colr = [], Y = new THREE.Color('#ffd62e'), Br = new THREE.Color('#6b4a22'), G = new THREE.Color('#b9cc3a'), D = new THREE.Color('#f2bb1d')
  for (let i = 0; i < p.count; i++) { const ring = Math.floor(i / 25), u = ring / 60, q = c.getPointAt(u), v = V(p.getX(i), p.getY(i), p.getZ(i)).sub(q); const k = i % 25
    v.multiplyScalar(rad(u) * (1 + .035 * Math.cos(k / 24 * Math.PI * 2 * 5))); p.setXYZ(i, q.x + v.x, q.y + v.y, q.z + v.z)
    const cc = (u < .05 || u > .97) ? Br : u < .12 || u > .92 ? G : (k % 5 === 0 ? D : Y); colr.push(cc.r, cc.g, cc.b) }
  tube.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3)); tube.computeVertexNormals()
  m.add(mesh(tube, toon('#fff', { vertexColors: true })))
  // u=0 / u=1 are the two tips; cap them
  for (const u of [0, 1]) { const q = c.getPointAt(u), top = q.y > cy, k = mesh(top ? new THREE.CapsuleGeometry(.085, .2, 4, 10) : new THREE.SphereGeometry(.13, 14, 10), top ? '#8a7a2c' : '#6b4a22', { ink: 4 }); k.position.copy(q); k.rotation.z = -.75; m.add(k) }
  const cx = A - A - .12, zf = (x, y) => { const d = Math.abs(Math.hypot((x - (A - .12)), (y - cy) / 1.05) - A); return Math.sqrt(Math.max(.0001, (r0 * 1.04) ** 2 - d * d)) }
  const f = new Face({ cx, cy, size: .95, z: zf, gap: .165, eye: .088, cheek: '#ff9d4d' }); m.add(f.mesh)
  return new Fruit({ model: m, faces: [f], pivot: 1, armX: .38, armShift: -.13, armY: .85, hipX: .16, hipY: .3, leg: .32, shoe: '#e8413c' })
}
export function pear() {
  const m = new THREE.Group()
  const g = lathe([[0, 0], [.38, .02], [.7, .3], [.74, .62], [.56, .98], [.4, 1.3], [.34, 1.55], [.2, 1.72], [0, 1.76]])
  m.add(mesh(g, toon('#fff', { map: speckle('#a5d43a', '#8dbd2b', 200, 4, 9) })))
  const s = new THREE.Group(); s.position.y = 1.72; s.add(stem(.24)); const l = mesh(leafGeo(.5, .16, .05, .1), '#3c9a3a', { ink: 4 }); l.rotation.z = 1.05; l.position.y = .1; s.add(l); m.add(s)
  const f = new Face({ cy: .84, size: 1.02, z: round(g), gloss: [-.27, -.3, .03, .08, .2], cheek: '#ff9a62' }); m.add(f.mesh)
  return new Fruit({ model: m, faces: [f], pivot: .8, armX: .66, armY: .66, hipX: .25, hipY: .1, shoe: '#ff8d1a' })
}
export function grapes() {
  const m = new THREE.Group(), r = .29, faces = [], g = new THREE.SphereGeometry(r, 28, 20)
  const rows = [[1.32, 4], [.9, 3], [.5, 2], [.2, 1]]
  const add = (x, y, z, c) => m.add(at(mesh(g, c), x, y, z))
  rows.forEach(([y, n], j) => { for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * .44, z = .18 - Math.abs(x) * .22; add(x, y, z, (i + j) % 2 ? '#9a4fd0' : '#8a3fc4')
    const f = new Face({ size: .5, res: 256, gap: .21, eye: .13, z: (a, b) => Math.sqrt(Math.max(.0001, r * r - a * a - b * b)), cheek: '#ff7fc0' }); f.mesh.position.set(x, y, z); m.add(f.mesh); faces.push(f)
    if (n > 1) add(x * .85, y + .1, -.22, '#7a35b0') } })
  const s = new THREE.Group(); s.position.y = 1.55; s.add(stem(.26)); for (const d of [-1, 1]) { const l = mesh(leafGeo(.6, .24, .05, .12), GREEN, { ink: 4 }); l.rotation.z = d * 1.25; l.position.y = .1; s.add(l) } m.add(s)
  return new Fruit({ model: m, faces, pivot: .8, armX: .8, armY: 1.0, hipX: .2, hipY: .22, shoe: '#ffc928' })
}
export function blueberry() {
  const m = new THREE.Group(), R = .74
  const g = new THREE.SphereGeometry(R, 40, 30); const b = mesh(g, toon('#fff', { map: canvasTex(64, 256, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#7f9bf0'); q.addColorStop(.45, '#4a6fe0'); q.addColorStop(1, '#3553c4'); c.fillStyle = q; c.fillRect(0, 0, w, h) }) })); b.position.y = R; b.scale.y = .95; m.add(b)
  for (let i = 0; i < 5; i++) { const h = new THREE.Group(), l = mesh(leafGeo(.34, .15, .06, .05), '#3553c4', { ink: 4 }); l.rotation.x = .5; l.position.z = .15; h.rotation.y = i * Math.PI * .4 + .3; h.position.y = R * 1.9 - .06; h.add(l); m.add(h) }
  const f = new Face({ cy: R, size: 1.1, z: (x, y) => Math.sqrt(Math.max(.0001, R * R - x * x - (y - R) ** 2)), gap: .2, eye: .125, gloss: [-.37, -.24, .035, .08, .7], cheek: '#ff8fc0' }); m.add(f.mesh)
  return new Fruit({ model: m, faces: [f], pivot: R, armX: .7, armY: .6, hipX: .24, hipY: .1, limb: .052, leg: .36, shoe: '#ffc928' })
}
