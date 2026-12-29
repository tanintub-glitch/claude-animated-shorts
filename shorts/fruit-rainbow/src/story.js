// Everything that happens, as pure functions of time. Cues come from timeline.json (the voice).
import * as THREE from 'three'
import { RZ, RY, stripeR, TH, hillY } from './world.js'
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * x * (x * (x * 6 - 15) + 10) }
export const lerp = (a, b, k) => a + (b - a) * k
const V = (x, y, z) => new THREE.Vector3(x, y, z)

export function makeStory(TL) {
  const L = Object.fromEntries(TL.lines.map(l => [l.id, l])), S = id => L[id].t, E = id => L[id].t + L[id].d
  const ORDER = ['strawberry', 'orange', 'banana', 'pear', 'blueberry', 'grapes']
  const SLOT = { strawberry: V(-3.35, 0, 2.2), orange: V(-1.95, 0, 2.5), banana: V(-.6, 0, 2.3), pear: V(.75, 0, 2.5), blueberry: V(2.0, 0, 2.75), grapes: V(3.25, 0, 2.1) }
  for (const n in SLOT) SLOT[n].y = hillY(SLOT[n].x, SLOT[n].z) - .02
  const PEEK = { strawberry: .85, orange: 1.05, banana: .8, pear: .95, grapes: .55 }
  const CENTER = V(0, 0, 4.9), HOME = V(2.65, 0, 6.75)
  const intro = [['strawberry', 'red', 'straw', 'straw2', -1, 0], ['orange', 'orange', 'orng', 'orng2', 1, 1], ['banana', 'yellow', 'ban', 'ban2', -1, 2], ['pear', 'green', 'pear', 'pear2', 1, 3], ['grapes', 'purple', 'grape', 'grape2', -1, 5]]
    .map(([name, w, a, b, side, stripe]) => ({ name, side, stripe, word: S(w), enter: S(a) - .05, fact: S(b), factEnd: E(b), leap: E(b) + .2, hit: E(b) + .72, land: E(b) + 1.3 }))
  const J = { leap: S('jump') + .02, hit: S('jump') + .95, land: S('jump') + 1.85 }
  intro.push({ name: 'blueberry', stripe: 4, blue: true, ...J })
  const I = Object.fromEntries(intro.map(i => [i.name, i]))
  const hitPos = s => V(0, RY + stripeR(s) - .9, RZ + TH + .75)

  // hops: {t0,t1,a,b,h}; mode up/down are the two halves of a leap to the rainbow
  const moves = {}
  for (const i of intro) {
    const m = moves[i.name] = []
    if (!i.blue) {
      const hide = V(i.side * 2.75, PEEK[i.name], 3.35); i.hide = hide
      if (i.name !== 'orange') m.push({ t0: i.enter, t1: i.enter + .62, a: hide, b: CENTER, h: 2.1 })
      if (i.name === 'grapes') for (const k of [0, 1, 2]) m.push({ t0: i.fact + .1 + k * .45, t1: i.fact + .45 + k * .45, a: CENTER, b: CENTER, h: .45 })
    }
    const from = i.blue ? HOME : CENTER, hp = hitPos(i.stripe); if (i.blue) hp.y += .35
    m.push({ t0: i.leap, t1: i.hit, a: from, b: hp, mode: 'up' }, { t0: i.hit + .06, t1: i.land, a: hp, b: SLOT[i.name], mode: 'down' })
  }
  // crowd hops: cheering counts, then the party
  const words = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6']
  const crowd = ORDER.filter(n => n !== 'blueberry')
  const hop = (n, t, d = .36, h = .5) => moves[n].push({ t0: t, t1: t + d, a: SLOT[n], b: SLOT[n], h })
  crowd.forEach((n, k) => { hop(n, S('no') + .02 * k, .4, .4); for (const w of ['one', 'two', 'three']) hop(n, S(w) + .03 * k, .34, .35) })
  crowd.forEach((n, k) => hop(n, J.hit + .12 + .05 * k, .5, .9))
  ORDER.forEach((n, k) => { hop(n, S('yay') + .04 * k, .5, 1); hop(n, S(words[k]), .42, .95); for (let q = 0; q < 2; q++) hop(n, S('fav') + 1.45 + q * .5 + .05 * k, .4, .5) })
  for (const n in moves) moves[n].sort((a, b) => a.t0 - b.t0)

  function motion(name, t) {
    const m = moves[name], i = I[name]; let pos = (i.blue ? HOME : i.hide).clone(), sq = 1, air = 0
    for (const k of m) {
      if (t < k.t0) { const d = k.t0 - t; if (d < .16 && k.mode !== 'down') sq *= 1 - .2 * Math.sin((1 - d / .16) * Math.PI * .5); break }
      if (t < k.t1) { const u = (t - k.t0) / (k.t1 - k.t0); air = 1
        if (k.mode === 'up') { const e = 1 - (1 - u) ** 2; pos = V(lerp(k.a.x, k.b.x, u), lerp(k.a.y, k.b.y, e), lerp(k.a.z, k.b.z, u)); sq = 1 + .2 * (1 - u) }
        else if (k.mode === 'down') { pos = V(lerp(k.a.x, k.b.x, u), lerp(k.a.y, k.b.y, u * u), lerp(k.a.z, k.b.z, u)); sq = 1 + .14 * u }
        else { pos = k.a.clone().lerp(k.b, u); pos.y += k.h * 4 * u * (1 - u); sq = 1 + .12 * Math.abs(1 - 2 * u) }
        return { pos, sq, air } }
      pos = k.b.clone()
      if (k.mode === 'up') { air = 1; sq = .8 } else { const d = t - k.t1; sq = 1 - .24 * Math.exp(-d * 9) * Math.cos(d * 22) }
    }
    return { pos, sq, air }
  }
  const blinkAt = (t, s) => { const c = (t + s * 1.37) % (2.3 + s * .23); return c < .14 ? Math.sin(c / .14 * Math.PI) > .35 ? 1 : .4 : 0 }

  const T = { wait: S('wait'), where: S('where'), down: S('down'), blueb: S('blueb'), small: S('small'), no: S('no'), one: S('one'), yay: S('yay'), moral: S('moral'), fav: S('fav') }
  function fruit(name, t) {
    const i = I[name], idx = ORDER.indexOf(name), { pos, sq, air } = motion(name, t)
    const s = { pos, squash: sq, air, yaw: 0, tilt: 0, armL: 0, armR: 0, face: { blink: blinkAt(t, idx + 1), smile: .7 } }, f = s.face
    const landed = t > i.land
    s.tilt = Math.sin(t * 2.6 + idx) * .035
    if (i.blue) {
      const out = ss(T.where + .55, T.down + .1, t); if (t < J.leap) pos.x = lerp(3.45, HOME.x, out), pos.z = lerp(5.9, HOME.z, out); s.hidden = t < T.where
      s.scale = lerp(.5, .72, ss(J.leap, J.hit, t))
      if (t < T.small - .1) { s.armR = t > T.down ? 1 : 0; s.wave = 1; f.open = 0; f.smile = .5; f.ly = .3 }
      else if (t < T.no) { f.sad = 1; f.smile = -.7; f.ly = -.8 * ss(T.small + .3, T.small + .6, t); f.lx = -.3; s.tilt = .06 * Math.sin(t * 5) }
      else if (t < J.leap) { const k = ss(T.no, T.no + .4, t); f.sad = 1 - k; f.smile = lerp(-.7, .8, k); f.wide = k; f.ly = .6; f.lx = -.35
        for (const w of ['one', 'two', 'three']) { const d = t - S(w); if (d > 0 && d < .5) s.squash *= 1 - (w === 'three' ? .2 : w === 'two' ? .16 : .12) * Math.sin(d / .5 * Math.PI) }
        if (t > T.one) { f.brow = -1; f.smile = .5; s.armL = s.armR = .35 } }
      for (const id of ['down', 'small']) { const l = L[id], n = Math.floor((t - l.t) * 30); if (n >= 0 && l.env[n] != null) f.open = clamp(l.env[n]) * (id === 'small' ? .7 : 1) }
      if (t >= J.leap && t < J.land) { s.armL = s.armR = 1; f.wide = 1; f.open = 1; f.blink = 0; f.ly = .6 }
    } else if (t < i.enter - .3) {                                         // hiding, peeking over the bush
      const pk = ss(S('who') + .75 + idx * .06, S('who') + 1.15 + idx * .06, t) - ss(i.word - .0, i.word + .01, t) * 0
      const dn = ss(E('who') + .15, E('who') + .5, t)
      const w = ss(i.word - .1, i.word + .15, t)
      const order = { strawberry: -.75, banana: .0, grapes: .4, orange: -.55, pear: .6 }[name]
      const up = Math.max(pk * (1 - dn), w)
      pos.x += order * (1 - w); pos.y = lerp(-2.4, PEEK[name], up); f.wide = .6; f.blink = 0; f.ly = -.1; f.lx = -i.side * .5
      s.tuck = 1; s.air = 0
      s.hidden = up < .02
    } else if (t < i.enter) { s.tuck = 1; f.lx = -i.side * .6; f.wide = .6 }
    else if (t < i.leap) {
      f.open = .45 * ss(i.enter, i.enter + .2, t) * (1 - ss(i.fact - .1, i.fact + .2, t)); s.armR = 1 - ss(i.fact - .2, i.fact + .1, t); s.armL = s.armR * .6; s.wave = 1
      const u = t - i.fact, D = i.factEnd - i.fact
      if (name === 'strawberry') { s.yaw = u > 0 ? ss(.25, 1.7, u) * Math.PI * 2 : 0; if (u > 0) { s.armL = s.armR = .15; f.happy = u > 1.75 ? 1 : 0; f.open = u > 1.75 ? .5 : 0 } }
      if (name === 'orange') {
        const r = .74; s.tuck = 1
        if (u < 0) { const q = clamp((t - i.enter) / (i.fact - .3 - i.enter)), k = 1 - (1 - q) ** 2.2, x = lerp(i.hide.x, 0, k), j = clamp(q / .3)   // over the bush, then roll
          pos.set(x, j < 1 ? i.hide.y * (1 - j) + 4 * 1.3 * j * (1 - j) : 0, lerp(i.hide.z, 4.9, clamp(q / .3))); s.spin = Math.PI * 2 * (1 - k); f.wide = 1; f.open = .5; if (k > .995) { s.tuck = 0; s.spin = 0 } }
        else { const k = ss(0, D * .86, u), a = k * Math.PI * 4; pos.set(Math.sin(a) * .85, 0, 4.9 - (1 - Math.cos(a)) * .55); s.spin = -k * Math.PI * 6; f.wide = 1; f.open = .7
          if (k > .985) { s.tuck = 0; s.spin = 0; f.dizzy = 1; f.lx = -t * 9; f.open = .3; s.tilt = Math.sin(t * 9) * .12; s.armL = s.armR = .4 } }
      }
      if (name === 'banana' && u > .1) { const k = ss(.35, .95, u) - ss(D + .02, D + .2, u); s.spin = k * Math.PI / 2 + k * Math.sin((u - .9) * 6) * .13; f.rot = k * Math.PI / 2; s.tuck = k > .04 ? 1 : 0; pos.y = -.46 * k + Math.sin(k * Math.PI) * .7; s.squash = 1; f.smile = 1; f.open = .6 * k; f.happy = k > .9 ? 1 : 0 }
      if (name === 'pear' && u > 0) { const a = ss(.05, .3, u) - ss(.8, 1.0, u), b = ss(.9, 1.15, u) - ss(1.7, 1.9, u), w = ss(1.75, 1.95, u) - ss(D, D + .12, u)
        s.squash *= 1 + .16 * a - .13 * b; s.wide = 1 - .1 * a + .13 * b; s.armL = s.armR = a + .45 * b + .55 * w; s.tilt = w * Math.sin(u * 15) * .2; pos.x = w * Math.sin(u * 15) * .12; f.happy = w > .5 ? 1 : 0; f.open = .5 * w; f.lx = 0; f.ly = a * .8 - b * .8 }
      if (name === 'grapes' && u > 0) { const q = Math.floor(clamp((u - .1) / .45, 0, 3)); f.lx = [-1, 1, 0, 0][q]; f.open = q === 2 ? .8 : .15; f.blink = 0; f.happy = q === 3 ? 1 : 0; s.armL = s.armR = q === 2 ? 1 : .3 }
    } else if (t < i.land) { s.armL = s.armR = 1; f.open = .9; f.wide = .8; f.ly = .6; f.blink = 0 }
    if (landed) {
      const next = intro.find(k => t >= k.leap && t < k.land)
      if (next && next.name !== name) { f.ly = 1; f.open = .5; s.armL = s.armR = t > next.hit ? .9 : .2 }
      if (t > T.wait && t < J.land && !i.blue) {
        if (t < T.down) { f.ly = .8; f.lx = (1.6 - pos.x) * .2; f.sad = .5; f.smile = -.2; f.open = t < T.where ? .25 : 0; if (t > T.where) { f.ly = 0; f.lx = Math.sin((t - T.where) * 6 + idx * .4); f.sad = .3; s.armR = .5 } }
        else if (t < J.leap) { f.ly = -.4; f.lx = .7; f.wide = .4; if (t > T.no) { f.open = air ? .9 : .35; f.smile = 1; s.armL = s.armR = air ? 1 : .6 } }
        else { f.ly = 1; f.lx = .2; f.open = .9; f.smile = 1; s.armL = s.armR = 1; f.wide = .6 }
      }
      if (t > J.land) { f.smile = 1; f.open = .45; if (air) { s.armL = s.armR = 1; f.happy = 1; f.open = .9 }
        if (t > T.yay && t < S('c1')) { s.armL = s.armR = 1; f.happy = 1 }
        const w = words.findIndex(k => t < E(k) && t >= S(k)); if (w >= 0 && w !== idx) f.lx = clamp((w - idx) * .4, -1, 1)
        if (t > T.moral && t < T.fav) { if (i.blue) { s.armL = s.armR = .8 * ss(T.moral + .3, T.moral + .7, t); f.open = .6; f.happy = t > T.moral + 1.4 ? 1 : 0 } else { f.lx = clamp((SLOT.blueberry.x - pos.x) * .8, -1, 1); f.ly = -.3; s.armR = idx < 4 ? .55 : 0; s.armL = idx > 4 ? .55 : 0 } }
        if (t > T.fav) { s.armR = 1; s.wave = 1; f.lx = 0 }
      }
    }
    s.squash = clamp(s.squash, .8, 1.25)
    return s
  }

  function stripes(t) {
    const ts = [0, 1, 2, 3, 4, 5].map(s => { const i = intro.find(k => k.stripe === s), out = .45 + s * .13
      const fill = t < i.hit ? 1 - ss(out, out + .75, t) : ss(i.hit - .1, i.hit + .75, t)
      const w = S(words[s]), pulse = Math.max(0, 1 - Math.abs(t - w - .15) / .25)
      const ask = s === 4 && t > T.wait + .9 && t < T.down ? .5 + .5 * Math.sin(t * 12) : 0
      const call = !i.blue && t > i.word && t < i.enter + .2 ? .5 + .5 * Math.sin((t - i.word) * 14) : 0
      const d = t - i.hit, hit = d > 0 && d < .8 ? Math.exp(-d * 5) * Math.cos(d * 26) : 0
      return { fill, glow: pulse * .25, pop: pulse * .06 + ask * .035 + call * .03, dy: hit * .16 } })
    return ts
  }
  // camera: glides between framings, always creeping forward a little
  const CAM = [{ t: 0, cut: 1, p: [0, 3.6, 32], l: [0, 5.0, 0] }, { t: S('who') - .1, d: .8, p: [0, 2.6, 31], l: [0, 3.4, 2] }]
  for (const i of intro) if (!i.blue) {
    CAM.push({ t: i.word - .35, d: .6, p: [i.side * 1.7, 2.2, 17.5], l: [i.side * 1.7, 2.1, 3] })
    CAM.push({ t: i.enter + .05, d: .65, p: [0, 1.5, 12.4], l: [0, 1.32, 4.9], dof: 1 })
    CAM.push({ t: i.leap - .02, d: .62, p: [0, 3.2, 31], l: [0, 4.7, 0] })
  }
  CAM.push({ t: T.wait + .1, d: .9, p: [0, 3.4, 27], l: [0, 4.6, 0] }, { t: T.where, d: .7, p: [0, 2.6, 24.5], l: [0, 2.9, 2] },
    { t: T.down - .25, d: .7, p: [2.85, .95, 12], l: [2.95, .68, 6.7], dof: 1 }, { t: T.small, d: 1, p: [2.85, .8, 11.0], l: [2.95, .62, 6.75], dof: 1 },
    { t: T.no - .1, d: .55, p: [.3, 2.0, 25], l: [.2, 2.5, 3] }, { t: T.one - .2, d: .6, p: [2.3, .7, 11.6], l: [2.5, .8, 6.7], dof: .5 },
    { t: J.leap, d: .7, p: [0, 3.2, 31.5], l: [0, 5.0, 0] }, { t: S('c1') - .5, d: .9, p: [0, 3.2, 28.5], l: [0, 4.6, 0] },
    { t: T.moral - .1, d: .9, p: [1.95, 2.3, 11.6], l: [2.0, 1.95, 2.6], dof: .5 }, { t: T.fav - .25, d: 1, p: [0, 3.2, 29], l: [0, 4.5, 0] })
  function camera(t) {
    let p = V(...CAM[0].p), l = V(...CAM[0].l), dof = 0
    for (const c of CAM.slice(1)) { if (t < c.t) break; const k = ss(c.t, c.t + c.d, t); p.lerp(V(...c.p), k); l.lerp(V(...c.l), k); dof = lerp(dof, c.dof || 0, k) }
    // creep without a jump: a slow breathing dolly
    p.lerp(l, .012 + .012 * Math.sin(t * .8)); p.x += Math.sin(t * .5) * .12
    for (const i of intro) { const d = t - i.hit; if (d > 0 && d < .3) l.y += (Math.floor(d * 30) % 2 ? -1 : 1) * .09 * (1 - d / .3) * (i.blue ? 1.6 : 1) }
    return { p, l, dof }
  }
  return { ORDER, SLOT, intro, I, J, T, S, E, fruit, motion, stripes, camera, hitPos }
}
