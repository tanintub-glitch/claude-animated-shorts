// The meadow: sky, hills, trees, bushes, flowers, clouds and the big toy rainbow.
import * as THREE from 'three'
import { INK, toon, mesh, at, leafGeo, canvasTex, rng } from './toon.js'
import { Face } from './face.js'
export const RAINBOW = ['#f0323c', '#ff8f1f', '#ffd92e', '#4fc042', '#3f7bf0', '#9b4fd6']
export const RZ = -1.6, R0 = 5.0, TH = .46, RY = 1.75
export const hillY = (x, z) => 1.25 * Math.sqrt(Math.max(0, 1 - (x / 8) ** 2 - ((z - 1.1) / 2.7) ** 2))
export const stripeR = i => R0 - i * TH * .97
const sph = new THREE.SphereGeometry(1, 56, 40)
const blob = (c, x, y, z, a, b = a, d = a, o) => { const m = at(mesh(sph, c, o), x, y, z); m.scale.set(a, b, d); return m }

function sky(scene) {
  const tex = canvasTex(16, 512, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#3f9be8'); q.addColorStop(.5, '#8fd0f7'); q.addColorStop(.62, '#d8f1fb'); q.addColorStop(1, '#eaf7ee'); g.fillStyle = q; g.fillRect(0, 0, w, h) })
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(150, 24, 32), new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false })))
}
// one inflated half-ring per colour; fill spreads from the top down to both ends
function rainbow() {
  const G = new THREE.Group(), fills = []
  RAINBOW.forEach((c, i) => {
    const u = { fill: { value: 0 }, glow: { value: 0 }, grey: { value: new THREE.Color(i % 2 ? '#dfe3ea' : '#cdd3dd') } }
    const mat = toon(c)
    mat.onBeforeCompile = s => {
      Object.assign(s.uniforms, u)
      s.vertexShader = 'varying vec3 vP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;')
      s.fragmentShader = 'varying vec3 vP; uniform float fill, glow; uniform vec3 grey;\n' + s.fragmentShader.replace('#include <color_fragment>', `
        float ang = abs(atan(vP.x, vP.y)) / 1.5708 + .02 * sin(vP.z * 22.);
        float on = step(ang, fill * 1.08 - .03);
        float edge = on * step(fill * 1.08 - .10, ang) * step(fill, .985) * step(.02, fill);
        diffuseColor.rgb = mix(grey, diffuseColor.rgb, on);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.), max(edge * .85, glow));`)
    }
    const m = mesh(new THREE.TorusGeometry(stripeR(i), TH / 2, 14, 90, Math.PI), mat, { ink: 4 })
    G.add(m); fills.push({ u, m })
  })
  G.position.set(0, RY, RZ); return { G, fills }
}
function cloud(face) {
  const g = new THREE.Group(), o = { ink: 5, inkColor: '#6f7fae', cast: false }
  for (const [x, y, z, a, b] of [[0, .75, .35, 1.12, 1.0], [-1.0, .5, .1, .75, .62], [1.0, .5, .1, .78, .66], [.45, 1.2, -.1, .72, .66], [-.5, 1.1, -.1, .7, .62], [0, .3, .2, 1.4, .42]]) g.add(blob('#ffffff', x, y, z, a, b, .8, o))
  g.traverse(m => { m.receiveShadow = false })
  if (!face) return { g }
  const f = new Face({ cy: .72, size: 1.5, z: (x, y) => .35 + .8 * Math.sqrt(Math.max(.001, 1 - (x / 1.12) ** 2 - (y - .75) ** 2)), gap: .17, eye: .085, cheek: '#ffa9bd' }); g.add(f.mesh); return { g, f }
}
export function groundY(x, z) { const d = Math.max(0, Math.hypot(x, (z - 2) * .8) - 8); return -.018 * d * d * .25 + Math.sin(x * .3) * Math.sin(z * .27) * Math.min(1, d / 6) * .7 }

export function buildWorld(scene) {
  scene.background = new THREE.Color('#bfe6fa'); scene.fog = new THREE.Fog('#cdebf7', 30, 95); sky(scene)
  const R = rng(77)
  const gt = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#7ccb4a'; g.fillRect(0, 0, w, h)
    for (let i = 0; i < 60; i++) { g.fillStyle = i % 2 ? 'rgba(150,220,90,.35)' : 'rgba(80,175,65,.28)'; g.beginPath(); g.ellipse(R() * w, R() * h, 50 + R() * 100, 25 + R() * 45, 0, 0, 7); g.fill() }
    g.strokeStyle = 'rgba(55,140,50,.55)'; g.lineWidth = 4; g.lineCap = 'round'
    for (let i = 0; i < 260; i++) { const x = R() * w, y = R() * h; for (const d of [-7, 0, 7]) { g.beginPath(); g.moveTo(x + d * .4, y); g.quadraticCurveTo(x + d * .6, y - 9, x + d * 1.4, y - 15); g.stroke() } } })
  gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(9, 9)
  const pg = new THREE.PlaneGeometry(80, 80, 80, 80); pg.rotateX(-Math.PI / 2); const p = pg.attributes.position
  for (let i = 0; i < p.count; i++) p.setY(i, groundY(p.getX(i), p.getZ(i))); pg.computeVertexNormals()
  scene.add(mesh(pg, toon('#fff', { map: gt }), { ink: 0, cast: false }))
  for (const [x, z, r, h, c] of [[-13, -24, 13, 6.4, '#6cc052'], [12, -27, 15, 7.6, '#5db554'], [1, -40, 24, 9, '#7fcb7a'], [-26, -36, 16, 10, '#69bd70'], [27, -40, 17, 11, '#6fc07a']]) scene.add(blob(c, x, -2.5, z, r, h, 9, { ink: 4, cast: false }))

  const ht = gt.clone(); ht.repeat.set(5, 1.6)
  const mound = at(mesh(new THREE.SphereGeometry(1, 96, 48), toon('#f2ffe2', { map: ht }), { ink: 3.5 }), 0, 0, 1.1); mound.scale.set(8, 1.25, 2.7); scene.add(mound)

  const tree = (x, z, s, leaf, fruit) => { const g = new THREE.Group(); g.add(at(mesh(new THREE.CylinderGeometry(.2, .32, 2.2, 12), '#9a6a3f'), 0, 1, 0))
    for (const [a, b, c, r] of [[0, 3, 0, 1.25], [-.85, 2.45, .2, .85], [.85, 2.5, .2, .9], [.3, 3.8, 0, .8]]) g.add(blob(leaf, a, b, c, r))
    if (fruit) for (let i = 0; i < 9; i++) { const a = i * 2.4, q = .25 + (i % 3) * .3; g.add(blob(fruit, Math.cos(a) * q * 1.3, 2.9 + Math.sin(a) * q * 1.1, 1.17 - q * .3, .15, .15, .15, { ink: 3 })) }
    g.position.set(x, groundY(x, z) - .1, z); g.scale.setScalar(s); scene.add(g) }
  tree(-7.4, -5, 1.25, '#4fae47', '#ff8d1a'); tree(7.6, -5.6, 1.35, '#58b84a', '#ee2b3b'); tree(-4.2, -12, 1.2, '#46a552'); tree(3.6, -13, 1.35, '#4fae4a', '#ffd62e'); tree(-11, -11, 1.5, '#5cb84f'); tree(11.5, -12, 1.5, '#4aa652'); tree(0, -17, 1.2, '#5cb85a')

  // two hiding bushes
  const bushes = [-1, 1].map(s => { const g = new THREE.Group()
    for (const [x, y, z, r] of [[0, .65, .1, .95], [-.85, .45, .2, .68], [.85, .45, .2, .7], [-.4, 1.05, -.1, .62], [.5, 1.0, -.1, .6]]) g.add(blob(s < 0 ? '#3f9f45' : '#48a93f', x, y, z, r, r * .92, r * .8))
    for (let i = 0; i < 9; i++) { const x = -1.1 + i * .28, y = .3 + (i * .37 % .8); const fl = blob(i % 2 ? '#ffffff' : '#ffc4dc', x, y, .82 - Math.abs(x) * .16 - (y > .8 ? .1 : 0), .09, .09, .05, { ink: 2.5 }); g.add(fl) }
    g.position.set(s * 2.75, 0, 4.3); scene.add(g); return g })

  // grass tufts + daisies
  const tuft = new THREE.InstancedMesh(leafGeo(.42, .06, .03, .1), toon('#4fae3c'), 900), M = new THREE.Object3D(); let n = 0
  for (let i = 0; i < 300; i++) { const x = (R() - .5) * 26, z = -10 + R() * 21; if ((Math.abs(x) < 3.6 && z > 1 && z < 8.5) || (Math.abs(x) < 8.2 && z > -1.8 && z < 4)) continue
    for (let k = 0; k < 3; k++) { M.position.set(x + (k - 1) * .07, groundY(x, z) - .02, z); M.rotation.set(0, R() * 1 - .5, (1 - k) * .4); M.scale.setScalar(.6 + R() * .6); M.updateMatrix(); tuft.setMatrixAt(n++, M.matrix) } }
  tuft.count = n; tuft.receiveShadow = true; scene.add(tuft)
  const flowers = []
  const daisy = (x, z, s, c) => { const g = new THREE.Group(); g.add(at(mesh(new THREE.CylinderGeometry(.025, .03, .55, 6), '#3f9a38', { ink: 2.5 }), 0, .27, 0)); const hd = new THREE.Group(); hd.position.y = .56
    for (let i = 0; i < 7; i++) { const l = mesh(leafGeo(.2, .075, .03), c, { ink: 2.5 }); l.rotation.z = i / 7 * Math.PI * 2; hd.add(l) } hd.add(at(blob('#ffcf33', 0, 0, .03, .085, .085, .05, { ink: 2.5 }), 0, 0, .03)); hd.rotation.x = -.35; g.add(hd)
    g.position.set(x, groundY(x, z), z); g.scale.setScalar(s); scene.add(g); flowers.push(g) }
  for (const [x, z, s, c] of [[-3.9, 6.2, 1.1, '#fff'], [-3.3, 6.8, .9, '#ffb3d1'], [3.8, 5.6, 1, '#ffb3d1'], [-4.9, 4.6, 1.1, '#fff'], [5.1, 4.2, 1.1, '#fff'], [-5.6, 4.3, 1, '#ffb3d1'], [-1.9, 8.2, .8, '#fff'], [4.35, 6.7, 1.1, '#fff'], [2.0, 6.9, .85, '#ffe07a'], [-6, 5, 1.2, '#ffe07a']]) daisy(x, z, s, c)

  // Blueberry's mushroom
  const mush = new THREE.Group(); mush.add(at(mesh(new THREE.CylinderGeometry(.16, .22, .75, 18), '#fff1dc'), 0, .36, 0))
  const cap = mesh(new THREE.SphereGeometry(.62, 32, 16, 0, 7, 0, Math.PI / 2), '#ff6f61'); cap.position.y = .68; cap.scale.y = .75; mush.add(cap)
  for (const [a, b] of [[0, .5], [1.2, .75], [-1.1, .7], [2.6, .6], [-2.6, .8], [.3, 1.15]]) mush.add(at(blob('#fff', 0, 0, 0, .09, .07, .09, { ink: 2 }), Math.sin(a) * Math.sin(b) * .62, .68 + Math.cos(b) * .465, Math.cos(a) * Math.sin(b) * .62))
  mush.position.set(3.45, 0, 6.35); scene.add(mush)

  const rb = rainbow(); scene.add(rb.G)
  const ends = [-1, 1].map(s => { const c = cloud(true); c.g.position.set(s * (R0 - 1.05), 1.35, RZ + .8); c.g.scale.setScalar(1.12); scene.add(c.g); return c })
  const drift = [[-7.5, 12.2, -16, 1.4], [6.0, 14.2, -18, 1.8], [-1, 25, -30, 2.1], [-13, 9.5, -26, 1.8], [14, 16, -26, 2]].map(([x, y, z, s]) => { const c = cloud(false).g; c.position.set(x, y, z); c.scale.setScalar(s); c.userData.x = x; scene.add(c); return c })
  // sun
  const sun = new THREE.Group(); sun.add(new THREE.Mesh(new THREE.SphereGeometry(1.5, 32, 24), new THREE.MeshBasicMaterial({ color: '#ffe066', fog: false })))
  const rays = new THREE.Group(); for (let i = 0; i < 12; i++) { const r = new THREE.Mesh(leafGeo(.95, .2, .05), new THREE.MeshBasicMaterial({ color: '#ffd23d', fog: false })), h = new THREE.Group(); r.position.y = 1.8; h.rotation.z = i / 12 * Math.PI * 2; h.add(r); rays.add(h) } sun.add(rays)
  sun.position.set(-6.2, 21.5, -30); scene.add(sun)

  scene.add(new THREE.HemisphereLight('#e8f2ff', '#c4c8ee', 1.6))
  const L = new THREE.DirectionalLight('#fff2d8', 2.1); L.position.set(-7, 14, 12); L.castShadow = true; L.shadow.mapSize.set(2048, 2048)
  Object.assign(L.shadow.camera, { left: -11, right: 11, top: 13, bottom: -8, near: 1, far: 45 }); L.shadow.bias = -.0008; L.shadow.normalBias = .03; scene.add(L)
  return { rb, ends, drift, rays, bushes, flowers, mush }
}
