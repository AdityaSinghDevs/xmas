// the paper town: die-cut cards with a cut edge and a baked shadow, a rail written as her name, and her tree
import * as THREE from 'three'
import { canvas, blur, rng } from '../kit'
import { doll } from '../pages/dolls'
import { DOT, W2, K, START, rail } from './path'
import { town } from './town'

const load = n => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = `art/${n}.webp` })
export const tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t }
export const flat = (map, o) => new THREE.MeshBasicMaterial({ map: map.isTexture ? map : tex(map), transparent: true, depthWrite: false, ...o })
const copy = (img, w = img.width, h = img.height) => { const c = canvas(w, h); c.getContext('2d').drawImage(img, 0, 0, w, h); return c }
export const radial = (rgb, a = 1) => { const c = canvas(128, 128), g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, `rgba(${rgb},${a})`); q.addColorStop(.45, `rgba(${rgb},${a * .4})`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return tex(c) }
function extras(img) {
  const w = Math.round(img.width / 4), h = Math.round(img.height / 4), pad = 14
  const sh = canvas(w + pad * 2, h + pad * 2), s = sh.getContext('2d'); s.drawImage(img, pad, pad, w, h); s.globalCompositeOperation = 'source-in'; s.fillStyle = '#02040c'; s.fillRect(0, 0, sh.width, sh.height); blur(sh, 4)
  const gl = canvas(sh.width, sh.height), g = gl.getContext('2d'); g.drawImage(img, pad, pad, w, h)
  const d = g.getImageData(0, 0, gl.width, gl.height), p = d.data; let lit = 0
  for (let i = 0; i < p.length; i += 4) { if (p[i] > 205 && p[i + 1] > 135 && p[i + 2] < 140 && p[i] - p[i + 2] > 95) lit++; else p[i + 3] = 0 }
  g.putImageData(d, 0, 0); if (lit) blur(gl, 5)
  return { sh, gl: lit > 6 ? gl : null, fw: sh.width / w, fh: sh.height / h }
}
const seq = (p, n) => Array.from({ length: n }, (_, i) => `${p}_${i + 1}`)

export async function world(scene, shops) {
  const names = [...seq('houses', 4), ...seq('houses2', 4), ...seq('trees', 4), ...seq('street', 6), ...seq('skyline', 2), ...seq('landmarks', 4), ...seq('lantern', 3), ...seq('snowflakes', 8), ...seq('steam', 5), ...seq('ornaments', 12),
    'sky', 'snow', 'wood', 'bark', 'gold', 'station', 'engine', 'shop_post', 'shop_choc', 'shop_globe', 'fir_branch', 'fir_branch_snow', 'tex_bark', 'lily', ...seq('candles', 3), ...seq('flames', 4), ...seq('robin', 4), 'goldleaf_1', 'topper', 'palm']
  const art = Object.fromEntries(await Promise.all(names.map(async n => [n, await load(n)])))
  const r = rng(19), mats = {}, cards = [], glows = [], sway = []

  const { curve, length, pts: samples, bridges } = rail(THREE)
  const [dx, dz] = W2(DOT), dot = new THREE.Vector3(dx, 0, dz)
  const near = (x, z) => { let m = 1e9; for (const p of samples) { const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < m) m = d } return Math.sqrt(m) }
  const at = (d, side = 0, out = new THREE.Vector3()) => { const u = Math.max(0, Math.min(1, d / length)); curve.getPointAt(u, out); const t = curve.getTangentAt(u); out.x -= t.z * side; out.z += t.x * side; return out }

  const pool = radial('255,160,70', .85), dark = radial('2,4,14', .8), halo = radial('255,176,86'), unit = new THREE.PlaneGeometry(1, 1)
  const lay = (map, x, z, w, d, o) => { const m = new THREE.Mesh(unit, flat(map, o)); m.rotation.x = -Math.PI / 2; m.scale.set(w, d, 1); m.position.set(x, .02, z); m.renderOrder = -1; scene.add(m); return m }
  function parts(name) {
    if (mats[name]) return mats[name]
    const img = art[name], e = extras(img), map = tex(copy(img))
    const face = (c) => new THREE.MeshBasicMaterial({ map, alphaTest: .5, color: c, side: THREE.DoubleSide })
    return mats[name] = { aspect: img.width / img.height, e, face: face('#fff'), edge: face('#6c5e4c'), shadow: flat(e.sh, { opacity: .6 }), glow: e.gl && flat(e.gl, { blending: THREE.AdditiveBlending }) }
  }
  // a standing card: feet at (x, y, z), h tall, turned to face `ry`
  function card(name, x, z, h, ry = 0, y = 0) {
    if (!art[name]) return null
    const m = parts(name), w = h * m.aspect, group = new THREE.Group(), flap = new THREE.Group()
    const add = (mat, sx, sy, px, py, pz) => { const o = new THREE.Mesh(unit, mat); o.scale.set(sx, sy, 1); o.position.set(px, py, pz); flap.add(o); return o }
    const shadow = add(m.shadow, w * m.e.fw, h * m.e.fh, h * .07, h / 2, -.18)
    add(m.edge, w, h, 0, h / 2, -.025); add(m.face, w, h, 0, h / 2, 0)
    const glow = m.glow && add(m.glow, w * m.e.fw, h * m.e.fh, 0, h / 2, .015)
    group.add(flap); group.position.set(x, y, z); group.rotation.y = ry; scene.add(group)
    const c = { group, flap, shadow, glow, x, z, h }; cards.push(c); return c
  }
  const wide = (name, h) => art[name] ? h * art[name].width / art[name].height : h
  // turn a card so its face looks at (x, z)
  const facing = (x, z, tx, tz) => Math.atan2(tx - x, tz - z)

  // ground and sky
  const sm = tex(copy(art.snow)); sm.wrapS = sm.wrapT = THREE.RepeatWrapping; sm.repeat.set(110, 110)
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), new THREE.MeshBasicMaterial({ map: sm, color: '#56688f' })); ground.rotation.x = -Math.PI / 2; ground.renderOrder = -3; scene.add(ground)
  const sky = new THREE.Mesh(unit, new THREE.MeshBasicMaterial({ map: tex(copy(art.sky)), fog: false, depthWrite: false, depthTest: false })); sky.renderOrder = -4; scene.add(sky)

  const night = new THREE.Mesh(ground.geometry, new THREE.MeshBasicMaterial({ color: '#1c2744', transparent: true, depthWrite: false, fog: false })); night.rotation.x = -Math.PI / 2; night.position.y = .015; night.renderOrder = -2; night.visible = false; scene.add(night)

  // rail: instanced sleepers and two brass rails
  const plank = canvas(512, 96), pc = plank.getContext('2d')
  pc.drawImage(art.wood, 60, 60, 620, 130, 0, 0, 512, 96); pc.fillStyle = '#12081066'; pc.fillRect(0, 0, 512, 96); pc.fillStyle = '#d9c9a4aa'; pc.fillRect(0, 0, 512, 5)
  for (let i = 0; i < 260; i++) { const x = r() < .5 ? r() * r() * 120 : 512 - r() * r() * 120; pc.fillStyle = `rgba(205,217,240,${.25 + r() * .5})`; pc.beginPath(); pc.arc(x, r() * 96, 2 + r() * 7, 0, 6.3); pc.fill() }
  const n = Math.floor(length / .55), wood = new THREE.MeshBasicMaterial({ color: '#24150f' })
  const sleepers = new THREE.InstancedMesh(new THREE.BoxGeometry(1.45, .06, .22), [wood, wood, new THREE.MeshBasicMaterial({ map: tex(plank), color: '#c9bcc4' }), wood, wood, wood], n), o = new THREE.Object3D()
  for (let i = 0; i < n; i++) { const d = i * .55; at(d, 0, o.position); o.position.y += .04; const t = curve.getTangentAt(d / length); o.rotation.order = 'YXZ'; o.rotation.set(-Math.asin(t.y), Math.atan2(t.x, t.z) + (r() - .5) * .07, 0); o.updateMatrix(); sleepers.setMatrixAt(i, o.matrix) }
  sleepers.frustumCulled = false; scene.add(sleepers); o.rotation.set(0, 0, 0)
  // little bridges where the line crosses itself: a plank fascia with a paper edge, on trestle legs
  const beam = new THREE.MeshBasicMaterial({ map: tex(copy(plank)), color: '#a8917c', side: THREE.DoubleSide }), rim = new THREE.MeshBasicMaterial({ color: '#d8c8a2', side: THREE.DoubleSide })
  const post = new THREE.BoxGeometry(.16, 1, .16), legs = []
  const clearOfOther = (p, d, gap) => samples.every((q, i) => Math.abs(i * length / (samples.length - 1) - d) < 8 || Math.hypot(q.x - p.x, q.z - p.z) > gap)
  for (const b of bridges) for (const side of [-.82, .82]) {
    const pos = [[], []], uv = [], idx = []
    let n = 0
    for (let d = b.over - 17; d <= b.over + 17; d += .7, n++) {
      const p = at(d, side), y = p.y
      pos[0].push(p.x, y + .02, p.z, p.x, y - Math.min(.45, y + .02), p.z); pos[1].push(p.x, y + .08, p.z, p.x, y + .01, p.z); uv.push(d / 4, 1, d / 4, 0)
      if (n) { const k = n * 2; idx.push(k - 2, k - 1, k, k, k - 1, k + 1) }
      if (n % 4 === 2 && y > .8 && clearOfOther(p, d, 1.5)) legs.push(p)
    }
    pos.forEach((list, i) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(list, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); scene.add(new THREE.Mesh(g, i ? rim : beam)) })
  }
  beam.map.wrapS = THREE.RepeatWrapping
  const trestle = new THREE.InstancedMesh(post, new THREE.MeshBasicMaterial({ color: '#3a2618' }), legs.length)
  legs.forEach((p, i) => { o.position.set(p.x, (p.y - .4) / 2, p.z); o.scale.set(1, Math.max(.05, p.y - .4), 1); o.updateMatrix(); trestle.setMatrixAt(i, o.matrix) })
  o.scale.set(1, 1, 1); trestle.frustumCulled = false; scene.add(trestle)
  for (const side of [-.5, .5]) {
    const c = new THREE.CatmullRomCurve3(Array.from({ length: Math.ceil(length / .7) + 1 }, (_, i) => at(i * .7, side).add(new THREE.Vector3(0, .11, 0))))
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(c, Math.ceil(length * 2), .036, 6), new THREE.MeshBasicMaterial({ color: '#c59a4c' })))
  }

  // shops, then the town around the line
  const taken = [[dot.x, dot.z, 13]]
  const stops = shops.map(s => {
    const half = wide(s.art, 4.6) / 2, heading = d => Math.atan2(curve.getTangentAt(d / length).x, curve.getTangentAt(d / length).z)
    let found
    search: for (let j = 0; j < 60; j++) {
      const d = s.at * length + (j % 2 ? 1 : -1) * Math.ceil(j / 2) * 3, turned = Math.abs(Math.atan2(Math.sin(heading(d + 9) - heading(d - 3)), Math.cos(heading(d + 9) - heading(d - 3))))
      if (turned > .45 || at(d).y > .05 || at(d + 9).y > .3) continue
      for (const side of [s.side, -s.side]) for (const off of [4.6, 5.5, 6.5]) for (const ahead of [9, 11]) {
        const p = at(d + ahead, side * off)
        if (near(p.x, p.z) > half + .6) { found = { d, p, side }; break search }
      }
    }
    const { d, p, side } = found || { d: s.at * length, p: at(s.at * length + 9, s.side * 6), side: s.side }, eye = at(d), c = card(s.art, p.x, p.z, 4.6, facing(p.x, p.z, eye.x, eye.z))
    taken.push([p.x, p.z, Math.max(5.5, half + 2)]); return { ...s, d, side, card: c, pos: p, half, found: !!found }
  })
  const free = (x, z, clear) => near(x, z) > clear && taken.every(([a, b, d]) => Math.hypot(x - a, z - b) > d)
  // the station spans the line (it passes between the middle columns, under the lamps); the engine waits beside it
  { const p = at(START + 12), from = at(START), c = card('station', p.x, p.z, 5.6, facing(p.x, p.z, from.x, from.z)); c.arch = true; taken.push([p.x, p.z, 8])
    const off = wide('engine', 2.2) / 2 + 1.3, e = at(START + 22, -off); card('engine', e.x, e.z, 2.2, facing(e.x, e.z, from.x, from.z)); taken.push([e.x, e.z, 3]) }
  const houses = ['houses_1', 'houses2_2', 'houses_3', 'houses2_4', 'houses_2', 'houses2_1', 'houses_4', 'houses2_3']
  let h = 0
  for (let d = 6; d < length; d += 3.3) for (const side of [-1, 1]) {
    const p = at(d + side, side * (3.5 + r() * .5))
    const name = houses[h % 8], eye = at(d - 3), tall = !name.startsWith('houses2')
    if (!free(p.x, p.z, wide(name, tall ? 5.6 : 4.1) / 2 + .8)) continue
    h++
    card(name, p.x, p.z, tall ? 5.6 : 4.1, facing(p.x, p.z, eye.x, eye.z) * 1); taken.push([p.x, p.z, 2.6]); 
    const q = at(d, side * 1.9); glows.push({ m: lay(pool, q.x, q.z, 3.4, 3.4, { blending: THREE.AdditiveBlending, opacity: .5 }), x: p.x, z: p.z, o: .5 })
  }
  const inView = d => stops.some(s => d > s.d - 1 && d < s.d + 9)
  const byShop = p => stops.some(s => s.pos.distanceTo(p) < 8)
  for (let d = 4, i = 0; d < length; d += 9, i++) {
    const side = i % 2 ? 1 : -1, p = at(d, side * 1.8)
    if (near(p.x, p.z) < wide('street_1', 2.7) / 2 + .8 || inView(d) || byShop(p)) continue
    card('street_1', p.x, p.z, 2.7, facing(p.x, p.z, at(d - 6).x, at(d - 6).z))
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, blending: THREE.AdditiveBlending, depthWrite: false })); s.position.set(p.x, 2.36, p.z); s.scale.setScalar(1.6); scene.add(s)
    glows.push({ m: s, x: p.x, z: p.z, o: .85, lamp: true })
  }
  for (let d = 10, i = 0; d < length; d += 5, i++) {
    const side = i % 3 ? -1 : 1, p = at(d, side * (1.75 + r() * .4)), k = [2, 3, 5, 6, 4][i % 5]
    const tall = [0, 0, 1.05, .8, .34, .65, 1.35][k]
    if (near(p.x, p.z) > wide('street_' + k, tall) / 2 + .9 && !inView(d) && !byShop(p)) card('street_' + k, p.x, p.z, tall, facing(p.x, p.z, at(d - 4).x, at(d - 4).z))
  }
  for (const [f, name, hh, off] of [[.16, 'landmarks_3', 11, -9], [.4, 'landmarks_4', 8, 9], [.66, 'landmarks_3', 11, 10], [.9, 'landmarks_4', 8, -9]]) {
    const p = at(f * length, off); if (free(p.x, p.z, wide(name, hh) / 2 + 1)) (card(name, p.x, p.z, hh, facing(p.x, p.z, at(f * length - 12).x, at(f * length - 12).z)), taken.push([p.x, p.z, wide(name, hh) / 2 + 1]))
  }
  const city = town(scene, { curve, length, samples, art, taken, dot })

  // clearance: nothing may come within CLEAR of the line (cards are measured along their own width)
  const CLEAR = .9, violations = []
  for (const c of cards) {
    if (c.arch) continue
    const half = c.flap.children[1].scale.x / 2, turn = c.turn, ax = Math.cos(c.group.rotation.y), az = -Math.sin(c.group.rotation.y)
    for (const p of samples) {
      const rx = p.x - c.x, rz = p.z - c.z, t = turn ? 0 : Math.max(-half, Math.min(half, rx * ax + rz * az)), gap = Math.hypot(rx - ax * t, rz - az * t) - (turn ? half : 0)
      if (gap < CLEAR) { violations.push({ c, gap }); break }
    }
  }
  for (const { c } of violations) { scene.remove(c.group); cards.splice(cards.indexOf(c), 1) }
  if (import.meta.env.DEV) window.__clear = { removed: violations.map(v => [Math.round(v.c.x), Math.round(v.c.z), +v.gap.toFixed(1), v.c.h]), cards: cards.length, shops: stops.map(s => [Math.round(s.d), s.found]) }

  // a far town all round the horizon, travelling with the camera
  const horizon = new THREE.Group(); scene.add(horizon)
  for (let i = 0; i < 10; i++) {
    const img = art['skyline_' + (1 + i % 2)], a = i / 10 * 6.283, width = 36
    const m = new THREE.Mesh(unit, new THREE.MeshBasicMaterial({ map: tex(copy(img)), alphaTest: .5, color: '#56648c', fog: false }))
    m.scale.set(width, width * img.height / img.width, 1); m.position.set(Math.sin(a) * 56, width * img.height / img.width / 2 - .6 + (i % 2) * .8, Math.cos(a) * 56); m.rotation.y = a + Math.PI; horizon.add(m)
  }

  // her tree: trunk, instanced needle cards, her ornaments where she put them. Grown by `grow(0..1)`, lit by `light(0..1)`
  let cfg = {}
  try { cfg = JSON.parse(localStorage.getItem('tree')) || {} } catch {}
  if (!cfg.items?.length) cfg.items = Array.from({ length: 14 }, (_, i) => ({ k: i % 12, u: Math.sin(i * 2.4) * .8, v: i / 15 })).concat({ k: 12, u: 0, v: 1 })
  function tree(extra = []) {
    const g = new THREE.Group(); g.position.copy(dot); g.scale.setScalar(1.75); scene.add(g)
    const bm = tex(copy(art.tex_bark)); bm.wrapS = bm.wrapT = THREE.RepeatWrapping; bm.repeat.set(2, 5)
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.08, .55, 11, 12, 1, true), new THREE.MeshBasicMaterial({ map: bm, color: '#8a7464' })); trunk.position.y = 5.5; g.add(trunk)
    const fir = tex(copy(art.fir_branch, 512, Math.round(512 * art.fir_branch.height / art.fir_branch.width))), geo = new THREE.PlaneGeometry(1, art.fir_branch.height / art.fir_branch.width)
    geo.translate(-.5, .25, 0) // hinge at the thick end of the branch (bottom right of the picture)
    const snow = tex(copy(art.fir_branch_snow, 512, Math.round(512 * art.fir_branch_snow.height / art.fir_branch_snow.width)))
    const N = 1200, needles = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ map: fir, alphaTest: .35, side: THREE.DoubleSide }), N), items = []
    const R = y => .35 + 3.9 * Math.max(0, 1 - (y - 1) / 10.2)
    const tips = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ map: snow, alphaTest: .35, side: THREE.DoubleSide, color: '#8fa6b4' }), N / 4); tips.frustumCulled = false; g.add(tips)
    for (let i = 0; i < N; i++) {
      // every 4th is a snowy outer bough; a third are short dark inner ones that hide the trunk
      const top = i % 4 === 0, core = !top && i % 3 === 0, f = i / N, tier = Math.floor(f * 16) / 16
      const y = .9 + Math.pow(f * .5 + tier * .5, 1.1) * 10.2 + (r() - .5) * .35, a = i * 2.39996, len = R(y) * (core ? .55 : .8 + r() * .35)
      items.push({ y: top ? y + .12 : y, a, len: top ? len * .96 : len, tier, top, droop: .22 + r() * .3, roll: (r() - .5) * 1.7 })
      needles.setColorAt(i, new THREE.Color().setRGB(.22, .5, .46).multiplyScalar(core ? .3 + r() * .2 : .6 + r() * .8))
    }
    needles.frustumCulled = false; g.add(needles)
    const q = new THREE.Object3D(); q.rotation.order = 'YZX'
    const piece = (name, size) => { const img = art[name]; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(copy(img)), transparent: true, alphaTest: .3 })); s.scale.set(size * img.width / img.height, size, 1); g.add(s); return s }
    const deco = cfg.items.concat(extra).map((it, i) => {
      const star = it.k === 12, y = star ? 11.5 : 2.4 + it.v * 7.6, a = it.u * 1.35 + (i % 3 === 2 ? Math.PI : 0), rr = star ? 0 : R(y) * 1.12
      const s = piece(star ? (art.topper ? 'topper' : 'ornaments_1') : 'ornaments_' + (it.k + 1), star ? 1.3 : .75); s.position.set(Math.sin(a) * rr, y - (star ? 0 : .4), Math.cos(a) * rr); return { s, base: s.scale.clone(), f: i / (cfg.items.length + extra.length) }
    })
    const cols = [['#ffc450', '#ff5a46', '#fff0c8'], ['#ffcd5a'], ['#78beff', '#e1f0ff'], ['#ff78aa', '#ffc8dc'], ['#ff463c', '#50dc78', '#5a96ff', '#ffd246']][cfg.hue || 0]
    const spot = radial('255,255,255'), bulbs = []
    for (let i = 0; i < 90; i++) { const f = i / 90, y = 1.3 + f * 9.6, a = f * Math.PI * 14, s = new THREE.Sprite(new THREE.SpriteMaterial({ map: spot, color: cols[i % cols.length], blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 })); s.position.set(Math.sin(a) * R(y) * 1.15, y - .25, Math.cos(a) * R(y) * 1.15); s.scale.setScalar(.8); g.add(s); bulbs.push(s) }
    const gold = new Float32Array(900 * 3), seed = Array.from({ length: 900 }, () => [r() * 6.3, r(), r()])
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(gold, 3))
    const leaf = copy(art.goldleaf_1, 64, 64)
    const dust = new THREE.Points(gg, new THREE.PointsMaterial({ map: tex(leaf), alphaTest: .3, size: .2, color: '#ffe3a0', transparent: true, depthWrite: false })); dust.frustumCulled = false; g.add(dust)
    const ease = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v) }
    const aura = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('255,180,80'), blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 })); aura.position.y = 5.5; aura.scale.set(15, 17, 1); aura.renderOrder = -1; g.add(aura)
    // clip-on candles with stop-motion flames, one paper lily, and the robins that become the candlelight
    const lone = piece('candles_1', 2.4), loneF = piece('flames_1', 1.1); lone.position.set(0, 3.4, 2.5); loneF.position.set(0, 5, 2.5)
    const candles = Array.from({ length: 22 }, (_, i) => { const y = 2 + (i / 22) * 7.6, a = i * 2.39996, rr = R(y) * 1.14, c = piece('candles_' + (1 + i % 3), .7), fl = piece('flames_' + (1 + i % 4), .38); c.position.set(Math.sin(a) * rr, y - .3, Math.cos(a) * rr); fl.position.copy(c.position).y += .46; return { c, fl } })
    const lily = piece('lily', 1.1); lily.position.set(-R(3.2) * .7, 3, R(3.2) * .85)
    const maps = [false, true].map(flip => [1, 2, 4, 2].map(n => { const m = tex(copy(art['robin_' + n])); if (flip) { m.repeat.x = -1; m.offset.x = 1 } return m }))
    const birds = Array.from({ length: 36 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: maps[0][0], alphaTest: .3 })); s.visible = false; g.add(s); return { s, a: i * 2.39996, to: candles[i % 22].fl.position, d: (i % 9) / 40 } })
    const flames = candles.slice(0, 4).map(c => c.fl.material.map)
    let grown = -1
    return {
      group: g,
      grow(p, t) {
        lone.visible = loneF.visible = p < .15
        loneF.material.map = flames[Math.floor(t * 10) % 4]
        lily.visible = p > .5
        candles.forEach((c, i) => c.c.visible = p > .75 + i / 100)
        dust.visible = p > 0 && p < 1
        if (dust.visible) { seed.forEach(([a, b, c], i) => { const k = (c + t * .12) % 1, y = k * 11 * Math.min(1, p * 1.5), rr = R(Math.max(1, y)) * (.6 + b) + (1 - k) * 2 * b; gold.set([Math.sin(a + t * (1 + b)) * rr, y, Math.cos(a + t * (1 + b)) * rr], i * 3) }); gg.attributes.position.needsUpdate = true }
        if (p === grown) return
        grown = p; const front = Math.max(0, Math.min(1, (p - .12) / .68)); trunk.visible = front > 0; trunk.scale.y = Math.max(.001, .9 * front); trunk.position.y = 5.5 * trunk.scale.y // never ahead of the boughs
        let m = 0, n = 0
        items.forEach(it => { const x = Math.max(0, Math.min(1, (p - it.tier * .68) * 5)), k = x && 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2 // unfurl with overshoot
          q.position.set(Math.sin(it.a) * .1, it.y, Math.cos(it.a) * .1); q.rotation.set(it.roll, it.a + Math.PI / 2, -it.droop - (1 - Math.min(1, k)) * 1.2); q.scale.setScalar(Math.max(.001, it.len * 1.15 * k)); q.updateMatrix(); it.top ? tips.setMatrixAt(m++, q.matrix) : needles.setMatrixAt(n++, q.matrix) })
        needles.count = n; tips.instanceMatrix.needsUpdate = true
        needles.instanceMatrix.needsUpdate = true
        deco.forEach(d => { const k = ease((p - .7 - d.f * .25) * 14); d.s.visible = k > 0; d.s.scale.copy(d.base).multiplyScalar(k * (1 + .25 * Math.sin(k * Math.PI))) })
      },
      // b: 0..1, the robins burst out, sweep past the viewer, circle, and settle where the flames then catch
      robins(b, t, cam) {
        const c = g.worldToLocal(cam.position.clone()), f = Math.floor(t * 12)
        birds.forEach((r, i) => { const k = Math.max(0, Math.min(1, (b - r.d) / .75)); r.s.visible = k > 0 && k < 1; if (!r.s.visible) return
          const out = Math.sin(k * Math.PI), a = r.a + k * 7, rad = out * (7 + i % 5 * 2)
          r.s.position.set(Math.sin(a) * rad, r.to.y + out * (i % 7 - 2), Math.cos(a) * rad).addScaledVector(r.to, 1 - out); r.s.position.y -= r.to.y * (1 - out)
          if (i % 6 === 0) r.s.position.lerp(c, out * .75)
          r.s.material.map = maps[Math.cos(a - Math.atan2(c.x, c.z)) < 0 ? 1 : 0][(f + i) % 4]; r.s.scale.set(1.2, .95, 1) })
        candles.forEach((cd, i) => { cd.fl.visible = cd.c.visible && b > .72 + i / 80; cd.fl.material.map = flames[(f + i) % 4] })
      },
      light(v, t) { aura.material.opacity = v * .5; bulbs.forEach((s, i) => s.material.opacity = v * (.65 + .35 * Math.sin(t * 3 + i * 1.7))); needles.material.color.setScalar(.9 + .7 * v) },
    }
  }

  // flakes and steam
  const sprite = (name, s, op) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: mats[name] ||= tex(copy(art[name], 128, Math.round(128 * art[name].height / art[name].width))), depthWrite: false, opacity: op })); m.scale.setScalar(s); scene.add(m); return m }
  const flakes = Array.from({ length: 110 }, (_, i) => ({ s: sprite('snowflakes_' + (1 + i % 8), .05 + r() * .08, .35 + r() * .45), x: r() * 14, y: r() * 7, z: r() * 16 }))

  return { art, K, curve, length, at, dot, cards, glows, city, horizon, sky, night, flakes, stops, card, tree, sprite, facing, doll, copy }
}
