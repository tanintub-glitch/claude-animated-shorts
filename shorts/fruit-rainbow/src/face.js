// 2D ink faces drawn on a canvas and wrapped onto the front of each fruit.
import * as THREE from 'three'
import { INK } from './toon.js'
export const FACE = { lx: 0, ly: 0, blink: 0, smile: .7, open: 0, brow: 0, sad: 0, wide: 0, dizzy: 0, happy: 0, rot: 0 }
export class Face {
  // z(x,y): surface depth in body space. The face is centred on (cx,cy), size = patch width.
  constructor({ cx = 0, cy = 0, size = 1, z, res = 512, gap = .19, eye = .1, cheek = '#ff6f7d', gloss = null }) {
    Object.assign(this, { res, gap, eye, cheek, gloss })
    const c = this.c = document.createElement('canvas'); c.width = c.height = res
    this.tex = new THREE.CanvasTexture(c); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8
    const g = new THREE.PlaneGeometry(size, size, 28, 28), p = g.attributes.position
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) + cx, y = p.getY(i) + cy; p.setXYZ(i, x, y, z(x, y) + .015) }
    this.mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))
    this.mesh.renderOrder = 2
  }
  draw(f) {
    const key = JSON.stringify(f); if (key === this.key) return; this.key = key
    const g = this.c.getContext('2d'), R = this.res
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, R, R)
    g.setTransform(R, 0, 0, R, R / 2, R / 2)
    if (this.gloss) { const [x, y, a, b, r] = this.gloss; g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fill() }
    g.rotate(f.rot); g.lineCap = g.lineJoin = 'round'
    const E = this.eye * (1 + f.wide * .22), G = this.gap
    for (const s of [-1, 1]) {
      g.fillStyle = this.cheek; g.globalAlpha = .55
      g.beginPath(); g.ellipse(s * (G + E * 1.15), .115, .062, .042, 0, 0, 7); g.fill(); g.globalAlpha = 1
      const x = s * G * .82, y = -.07
      g.strokeStyle = INK; g.lineWidth = .017
      if (f.happy > .5) { g.lineWidth = .026; g.beginPath(); g.arc(x, y + .03, E * .72, Math.PI * 1.08, Math.PI * 1.92); g.stroke() }
      else if (f.dizzy > .5) {
        g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, E, 0, 7); g.fill(); g.stroke(); g.beginPath()
        for (let a = 0; a < 15; a += .2) g.lineTo(x + Math.cos(a + f.lx) * a * E * .056, y + Math.sin(a + f.lx) * a * E * .056)
        g.stroke()
      } else if (f.blink > .8) { g.lineWidth = .022; g.beginPath(); g.arc(x, y - E * .3, E * .8, .25 * Math.PI, .75 * Math.PI); g.stroke() }
      else {
        const h = E * 1.18 * (1 - f.blink)
        g.save(); g.beginPath(); g.ellipse(x, y, E, h, 0, 0, 7); g.fillStyle = '#fff'; g.fill(); g.save(); g.clip()
        const px = x + f.lx * E * .42 - s * E * .1, py = y - f.ly * E * .45, pr = E * (.6 + f.sad * .1)
        g.fillStyle = INK; g.beginPath(); g.ellipse(px, py, pr, pr * 1.1, 0, 0, 7); g.fill()
        g.fillStyle = '#fff'; g.beginPath(); g.arc(px - pr * .3, py - pr * .4, pr * .34, 0, 7); g.fill()
        g.beginPath(); g.arc(px + pr * .35, py + pr * .4, pr * .16, 0, 7); g.fill()
        g.restore(); g.beginPath(); g.ellipse(x, y, E, h, 0, 0, 7); g.stroke(); g.restore()
      }
      const by = y - E * 1.55 - f.brow * .035
      g.lineWidth = .022; g.beginPath(); g.moveTo(x - s * E * .55, by - f.sad * .035); g.quadraticCurveTo(x, by - .025, x + s * E * .6, by + f.sad * .03); g.stroke()
    }
    // mouth: the corners go up with smile, the jaw goes down with open
    const w = .075 + .05 * Math.max(0, f.smile) - f.wide * .015, my = .115, c = -.05 * f.smile, o = f.open * .15
    g.lineWidth = .019; g.strokeStyle = INK
    const path = () => { g.beginPath(); g.moveTo(-w, my + c * .6); g.quadraticCurveTo(0, my - c * 1.1, w, my + c * .6) }
    if (o > .012) {
      const jaw = () => { path(); g.bezierCurveTo(w * .95, my + o * 1.35 - c, -w * .95, my + o * 1.35 - c, -w, my + c * .6); g.closePath() }
      jaw()
      g.fillStyle = '#7a1f3d'; g.fill(); g.save(); g.clip()
      g.fillStyle = '#ff7f8f'; g.beginPath(); g.ellipse(0, my + o * 1.05 - c, w * .62, o * .5, 0, 0, 7); g.fill(); g.restore(); jaw(); g.stroke()
    } else { path(); g.stroke() }
    this.tex.needsUpdate = true
  }
}
