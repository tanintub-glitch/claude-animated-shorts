import * as THREE from 'three'
import { inkRes, leafGeo, rng, toon } from './toon.js'
import { buildWorld, RAINBOW } from './world.js'
import * as F from './fruits.js'
import { makeStory, ss, clamp } from './story.js'
const TL = await (await fetch('/timeline.json')).json(), Q = new URLSearchParams(location.search)
const H = +(Q.get('h') || 1920), W = H * 9 / 16
const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(W, H, false)
r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; document.body.append(r.domElement)
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(33, 9 / 16, .5, 250), world = buildWorld(scene), story = makeStory(TL)
const cast = Object.fromEntries(story.ORDER.map(n => { const f = F[n](); scene.add(f.root); return [n, f] }))
const M = new THREE.Object3D(), C = new THREE.Color()

// bursts, streaks, confetti: all pure functions of time
const star = (() => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, q = i % 2 ? .45 : 1; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * q, Math.cos(a) * q) } return new THREE.ExtrudeGeometry(s, { depth: .25, bevelEnabled: false }) })()
const pool = (g, n) => { const m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial(), n); m.frustumCulled = false; m.setColorAt(0, C); scene.add(m); return m }
const stars = pool(star, 400), dots = pool(new THREE.SphereGeometry(1, 12, 10), 500), conf = pool(new THREE.BoxGeometry(1, .6, .08), 420)
const put = (m, i, x, y, z, s, rot, c) => { M.position.set(x, y, z); m === conf ? M.rotation.set(rot * .7, rot * 1.3, rot) : M.rotation.set(0, 0, rot); M.scale.setScalar(s); M.updateMatrix(); m.setMatrixAt(i, M.matrix); m.setColorAt(i, C.set(c)) }
function fx(t) {
  let a = 0, b = 0, k = 0
  for (const i of story.intro) {
    const c = RAINBOW[i.stripe], d = t - i.hit, p = story.hitPos(i.stripe), R = rng(31 + i.stripe * 7)
    if (d > 0 && d < 1.1) for (let q = 0; q < (i.blue ? 44 : 22); q++) { const an = R() * 6.283, v = 2.2 + R() * 3.4, e = 1 - Math.exp(-d * 3.2), g = R()
      put(stars, a++, p.x + Math.cos(an) * v * e * .75, p.y + .7 + Math.sin(an) * v * e * .75 - d * d * 1.2, p.z + .7 + g, (.13 + g * .15) * (1 - d / 1.1), an + d * 4, q % 3 ? c : '#fff6c9') }
    if (t > i.leap && t < i.hit + .35) for (let q = 1; q < 26; q++) { const tt = t - q * .016; if (tt < i.leap || tt > i.hit) continue
      const o = story.motion(i.name, tt).pos; put(dots, b++, o.x, o.y + .65, o.z - .5, .42 * (1 - q / 26) * (i.blue ? .8 : 1), 0, c) }
    for (const lt of [i.enter && i.enter + .62, i.land]) { const e = t - lt; if (lt && !(i.name === 'orange' && lt !== i.land) && e > 0 && e < .4) { const o = story.motion(i.name, lt + .01).pos
      for (let q = 0; q < 8; q++) { const an = q / 8 * 6.283; put(dots, b++, o.x + Math.cos(an) * (.4 + e * 2.2), .12 + o.y + e * .5, o.z + Math.sin(an) * (.3 + e * 1.4), .16 * (1 - e / .4), 0, '#f4f7df') } } }
    if (!i.blue) { const e = t - i.word; if (e > 0 && e < .9) for (let q = 0; q < 10; q++) { const u = e - q * .03; if (u < 0 || u > .75) continue; const an = R() * 3.14   // leaves fly out of the bush
      put(dots, b++, i.side * 2.75 + Math.cos(an) * (.6 + u * 1.6), 1.2 + Math.sin(an) * u * 2.6 - u * u * 3.2, 4.9, .085, 0, q % 2 ? '#5fc24d' : '#3f9f45') } }
  }
  const d = t - story.J.hit
  if (d > .05) { const R = rng(5); for (let q = 0; q < 400; q++) { const x = (R() - .5) * 11, z = -.5 + R() * 8, v = 1.5 + R() * 1.2, h = 9.5 + R() * 9, y = h - v * d, an = R() * 6; const yy = y > -.1 ? y : ((y % 11) + 11) % 11
    if (y < 0 && d > 12) continue; put(conf, k++, x + Math.sin(d * 2 + an) * .3, yy, z, .13, d * 4 + an, RAINBOW[q % 6]) } }
  for (const [m, n] of [[stars, a], [dots, b], [conf, k]]) { m.count = n; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true }
}
// lens: blur only what is behind the subject, by depth
const rt = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(W, H) })
const post = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { c: { value: rt.texture }, d: { value: rt.depthTexture }, focus: { value: 8 }, amt: { value: 0 }, near: { value: cam.near }, far: { value: cam.far } },
  vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }',
  fragmentShader: `varying vec2 u; uniform sampler2D c, d; uniform float focus, amt, near, far;
    float coc(vec2 p){ float z = texture2D(d, p).x * 2. - 1.; z = 2. * near * far / (far + near - z * (far - near)); return amt * smoothstep(.3, 6., z - focus); }
    void main(){ vec4 s = texture2D(c, u); float r0 = coc(u), w = 1.;
      if (r0 > .4) for (int i = 1; i < 34; i++) { float f = float(i), a = f * 2.39996, r = sqrt(f / 33.) * r0; vec2 p = u + vec2(cos(a), sin(a)) * r / vec2(1080., 1920.);
        float k = step(r * .6, coc(p)); s += texture2D(c, p) * k; w += k; }
      gl_FragColor = vec4(min(s.rgb / w, 1.), 1.);
      #include <colorspace_fragment>
    }` })
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post); quad.frustumCulled = false
const pScene = new THREE.Scene().add(quad), pCam = new THREE.Camera()
window.draw = t => {
  const c = story.camera(t); cam.position.copy(c.p); cam.lookAt(c.l); cam.updateMatrixWorld()
  for (const n of story.ORDER) { const s = story.fruit(n, t); cast[n].root.visible = !s.hidden; if (!s.hidden) cast[n].pose(s, t) }
  story.stripes(t).forEach((s, i) => { const f = world.rb.fills[i]; f.u.fill.value = s.fill; f.u.glow.value = s.glow; f.m.scale.set(1 + s.pop * .3, 1 + s.pop * .3, 1 + s.pop * 5); f.m.position.y = s.dy })
  const J = story.J, sad = ss(.6, 1.2, t) * (1 - ss(J.hit, J.hit + .3, t)), n = story.intro.filter(i => !i.blue && t > i.hit).length
  const cheer = story.intro.some(i => t > i.hit && t < i.hit + 1.2) || t > J.hit
  world.ends.forEach((e, i) => { const gloom = sad * (1 - n / 6); e.f.draw({ lx: Math.round((i ? -.5 : .5) * 50) / 50, ly: t < 3.4 ? -.1 : .2, blink: (t + i * .7) % 3.1 < .12 ? 1 : 0, smile: cheer ? 1 : Math.round((1 - 1.7 * gloom) * 20) / 20, open: cheer ? .6 : t > .3 && t < 1.2 ? .4 : 0, brow: 0, sad: cheer ? 0 : Math.round(gloom * 20) / 20, wide: t < 1.2 ? .6 : 0, dizzy: 0, happy: cheer ? 1 : 0, rot: 0 })
    e.g.scale.set(1.12 + .02 * Math.sin(t * 2 + i), 1.12 - .025 * Math.sin(t * 2 + i), 1.12) })
  world.drift.forEach((c, i) => c.position.x = c.userData.x + t * (.03 + .01 * i)); world.rays.rotation.z = t * .15
  world.flowers.forEach((f, i) => f.rotation.z = Math.sin(t * 1.8 + i) * .08)
  world.bushes.forEach((b, i) => { let a = 0; for (const q of story.intro) if (!q.blue && (q.side > 0) == !!i) { const d = t - q.word + .15; if (d > 0 && d < .9) a = Math.sin(d * 40) * .045 * (1 - d / .9) } const w = t - story.S('who') - .7; if (w > 0 && w < .6) a += Math.sin(w * 40) * .03; b.rotation.z = a; b.scale.y = 1 + a; b.position.y = -2.2 * ss(J.hit + .05, J.hit + .5, t) })
  fx(t); post.uniforms.amt.value = c.dof * 13; post.uniforms.focus.value = c.p.distanceTo(c.l) + 1.1
  r.setRenderTarget(rt); r.render(scene, cam); r.setRenderTarget(null); r.render(pScene, pCam)
}
window.shot = (t, q = .95) => { draw(t); return r.domElement.toDataURL('image/jpeg', q).slice(23) }
window.cues = { duration: TL.duration, intro: story.intro, J: story.J, T: story.T }
if (Q.has('render')) window.ready = true
else { const t0 = performance.now(); const loop = () => { draw(((performance.now() - t0) / 1000 + +(Q.get('t') || 0)) % TL.duration); requestAnimationFrame(loop) }; loop() }
