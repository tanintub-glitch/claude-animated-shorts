// Toon material, ink outlines and small geometry helpers.
import * as THREE from 'three'
export const INK = '#2a1a2e'
const ramp = new THREE.DataTexture(new Uint8Array([95, 95, 185, 255, 255]), 5, 1, THREE.RedFormat)
ramp.minFilter = ramp.magFilter = THREE.NearestFilter; ramp.needsUpdate = true
export const toon = (color, o = {}) => new THREE.MeshToonMaterial({ color, gradientMap: ramp, ...o })

export const inkRes = { value: 1080 }
const inkMats = {}
function inkMat(px, color) {
  return inkMats[px + color] ||= new THREE.ShaderMaterial({
    side: THREE.BackSide, uniforms: { px: { value: px }, col: { value: new THREE.Color(color) } },
    vertexShader: `uniform float px; void main(){
      vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.);
      vec3 n = normalize(normalMatrix * normal);
      vec2 d = normalize((projectionMatrix * vec4(n,0.)).xy * vec2(9./16.,1.) + 1e-5);
      float k = px * clamp(16./p.w, .45, 1.25);          // thinner far away
      p.xy += d * k * 2. / vec2(1080.,1920.) * p.w;
      gl_Position = p; }`,
    fragmentShader: `uniform vec3 col; void main(){ gl_FragColor = vec4(col,1.);
      #include <colorspace_fragment>
    }`,
  })
}
export function mesh(geo, mat, { ink = 5, inkColor = INK, cast = true, receive = true } = {}) {
  if (typeof mat === 'string') mat = toon(mat)
  const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = receive
  if (ink) { const o = new THREE.Mesh(geo, inkMat(ink, inkColor)); m.add(o) }
  return m
}
export const at = (m, x, y, z) => (m.position.set(x, y, z), m)
export function rng(seed) { let s = seed; return () => { s = (s * 16807 + 11) % 2147483647; return (s & 0xfffffff) / 0x10000000 } }

// smooth solid of revolution from [r, y] control points
export function lathe(pts, seg = 48) {
  const c = new THREE.SplineCurve(pts.map(p => new THREE.Vector2(...p)))
  const P = c.getPoints(60).map(p => new THREE.Vector2(Math.max(p.x, 0), p.y))
  const g = new THREE.LatheGeometry(P, seg)
  g.userData.radius = y => {
    for (let i = 1; i < P.length; i++) if ((P[i].y >= y) !== (P[i - 1].y >= y))
      return P[i - 1].x + (P[i].x - P[i - 1].x) * (y - P[i - 1].y) / (P[i].y - P[i - 1].y)
    return 0
  }
  return g
}
// fat pointed leaf, base at the origin, tip along +y
export function leafGeo(len, wid, thick = .05, bend = 0) {
  const g = new THREE.SphereGeometry(1, 16, 14), p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const u = (p.getY(i) + 1) / 2, w = Math.sin(Math.PI * Math.pow(u, .75))
    const s = Math.hypot(p.getX(i), p.getZ(i)) || 1
    p.setXYZ(i, p.getX(i) / s * w * wid * (s > .001 ? 1 : 0), u * len, p.getZ(i) / s * w * thick + bend * u * u)
  }
  g.computeVertexNormals(); return g
}
export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t
}
