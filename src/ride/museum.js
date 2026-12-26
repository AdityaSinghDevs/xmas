// the Museum of Small Days: a wine-red hall that follows the line. Gramophone corner, needle, then a slow gliding tour.
import * as THREE from 'three'
import { PHOTOS, CAPTIONS } from '../content'

const load = new THREE.TextureLoader()
const img = u => { const t = load.load(u); t.colorSpace = THREE.SRGBColorSpace; return t }
const paint = (w, h, f) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t }
const matcap = stops => new THREE.MeshMatcapMaterial({ fog: false, side: THREE.DoubleSide, matcap: paint(256, 256, g => { const r = g.createRadialGradient(88, 76, 4, 128, 128, 150); stops.forEach((c, i) => r.addColorStop(i / (stops.length - 1), c)); g.fillStyle = r; g.fillRect(0, 0, 256, 256) }) })

export function museum(scene, at, d0, needle) {
  const root = new THREE.Group(); scene.add(root)
  const brass = matcap(['#fff3c4', '#d9a94a', '#7a5320', '#2a1a0a']), wood = matcap(['#b0703f', '#6a3519', '#2c1409', '#120804']), black = matcap(['#8a8a92', '#1c1a1f', '#050407'])
  const add = (geo, mat, x, y, z, to = root) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); to.add(m); return m }
  const lathe = (pts, n = 48) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), n)
  const lit = [], flat = o => { const m = new THREE.MeshBasicMaterial({ fog: false, side: THREE.DoubleSide, ...o }); lit.push([m, m.color.clone()]); return m }
  const W = 3.2, H = 4.6, GAP = 3.4, half = Math.ceil(PHOTOS.length / 2)
  const spot = i => ({ d: d0 + 9 + i * GAP + (i < half ? 0 : GAP), side: i < half ? 1 : -1 })
  const end = spot(PHOTOS.length - 1).d + 5, turnAt = spot(half).d - GAP

  // walls, floor and ceiling as ribbons along the line, so she walks in one end and out the other
  const ribbon = (a, ya, b, yb, map) => {
    const p = [], uv = [], idx = []
    for (let d = d0, n = 0; d <= end; d++, n++) {
      const u = at(d, a), v = at(d, b); p.push(u.x, u.y + ya, u.z, v.x, v.y + yb, v.z); uv.push(d / 3, 0, d / 3, 1)
      if (n) { const k = n * 2; idx.push(k - 2, k - 1, k, k, k - 1, k + 1) }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx)
    map.wrapS = THREE.RepeatWrapping; add(g, flat({ map }), 0, 0, 0)
  }
  const wall = paint(512, 768, c => {
    c.fillStyle = '#4a0f1c'; c.fillRect(0, 0, 512, 768)
    c.fillStyle = '#62172a'; for (let y = 0; y < 560; y += 96) for (let x = (y / 96 % 2) * 64; x < 576; x += 128) { c.beginPath(); c.ellipse(x, y + 40, 17, 34, 0, 0, 7); c.ellipse(x - 24, y + 62, 20, 8, .7, 0, 7); c.ellipse(x + 24, y + 62, 20, 8, -.7, 0, 7); c.fill() }
    const g = c.createLinearGradient(0, 0, 0, 260); g.addColorStop(0, '#000d'); g.addColorStop(1, '#0000'); c.fillStyle = g; c.fillRect(0, 0, 512, 260)
    c.fillStyle = '#1d0c08'; c.fillRect(0, 570, 512, 198); c.fillStyle = '#b8924a'; c.fillRect(0, 562, 512, 10)
    c.strokeStyle = '#4a2416'; c.lineWidth = 8; for (let x = 24; x < 512; x += 170) c.strokeRect(x, 600, 124, 130)
  })
  for (const side of [-W, W]) ribbon(side, 0, side, H, wall)
  ribbon(-W, .04, W, .04, paint(64, 256, c => { c.fillStyle = '#2a150d'; c.fillRect(0, 0, 64, 256); c.fillStyle = '#160a06'; for (let y = 0; y < 256; y += 32) c.fillRect(0, y, 64, 3) }))
  ribbon(-W, H, W, H, paint(8, 8, c => { c.fillStyle = '#14060a'; c.fillRect(0, 0, 8, 8) }))

  // each gilt frame is moulded to its own photo, so nothing is cropped or floating
  const gilt = matcap(['#fff0bd', '#c99a3e', '#6e4a1c', '#241608'])
  const rect = (p, w, h) => p.moveTo(-w / 2, -h / 2).lineTo(w / 2, -h / 2).lineTo(w / 2, h / 2).lineTo(-w / 2, h / 2).lineTo(-w / 2, -h / 2)
  PHOTOS.forEach((url, i) => {
    const { d, side } = spot(i), p = at(d, side * (W - .08)), c = at(d, 0)
    const hung = new THREE.Group(); hung.position.set(p.x, p.y + 2.25, p.z); hung.rotation.y = Math.atan2(c.x - p.x, c.z - p.z); root.add(hung)
    const mat = flat({})
    mat.map = load.load(url, t => {
      const r = t.image.width / t.image.height, w = Math.min(1.7, 2 * r), h = w / r
      add(new THREE.PlaneGeometry(w, h), mat, 0, 0, .02, hung)
      const shape = rect(new THREE.Shape(), w + .3, h + .3); shape.holes.push(rect(new THREE.Path(), w - .02, h - .02))
      add(new THREE.ExtrudeGeometry(shape, { depth: .06, bevelThickness: .05, bevelSize: .05, bevelSegments: 3 }), gilt, 0, 0, 0, hung)
      add(new THREE.PlaneGeometry(1.5, .3), flat({ map: paint(600, 120, k => { k.fillStyle = '#e8dcbc'; k.fillRect(0, 0, 600, 120); k.strokeStyle = '#b8924a'; k.lineWidth = 10; k.strokeRect(5, 5, 590, 110); k.fillStyle = '#15121a'; k.font = 'italic 46px serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(CAPTIONS[i] || '', 300, 62, 560) }) }), 0, -h / 2 - .45, .08, hung)
    })
    mat.map.colorSpace = THREE.SRGBColorSpace
  })

  // the gramophone, turned on a lathe
  const g = new THREE.Group(); g.position.copy(at(d0 + 5, 2.1)); root.add(g); g.rotation.y = -.5
  
  add(lathe([[0, 0], [.34, 0], [.34, .05], [.12, .12], [.07, .4], [.11, .62], [.06, .72], [.55, .76], [.55, .82], [0, .82]]), wood, 0, 0, 0, g) // table
  const box = add(lathe([[0, 0], [.6, 0], [.62, .05], [.56, .09], [.54, .3], [.6, .34], [.58, .38], [0, .38]], 8), wood, 0, .82, 0, g); box.rotation.y = Math.PI / 8
  const disc = new THREE.Group(); disc.position.set(0, 1.23, 0); g.add(disc)
  const label = paint(256, 256, c => { c.fillStyle = '#0c0a0d'; c.fillRect(0, 0, 256, 256); for (let r = 50; r < 124; r += 5) { c.strokeStyle = r % 10 ? '#2b262e' : '#17141a'; c.beginPath(); c.arc(128, 128, r, 0, 7); c.stroke() } c.fillStyle = '#a82424'; c.beginPath(); c.arc(128, 128, 42, 0, 7); c.fill(); c.fillStyle = '#e8dcbc'; c.font = 'italic 26px serif'; c.textAlign = 'center'; c.fillText('for Alice', 128, 118) })
  add(new THREE.CylinderGeometry(.46, .46, .025, 48), [black, flat({ map: label }), black], 0, 0, 0, disc)
  const horn = add(lathe([[.035, 0], [.05, .2], [.09, .42], [.17, .6], [.3, .74], [.46, .82], [.52, .83]], 10), brass, -.3, 1.62, -.25, g); horn.rotation.set(.95, 0, .42); horn.scale.setScalar(.82)
  const tube = pts => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 32, .028, 10)
  add(tube([[-.3, 1.62, -.25], [-.4, 1.35, -.3], [-.5, 1.18, -.15]]), brass, 0, 0, 0, g)
  const arm = new THREE.Group(); arm.position.set(.46, 1.3, -.2); g.add(arm)
  add(tube([[0, 0, 0], [.04, .09, .15], [-.08, .06, .36], [-.2, -.03, .4]]), brass, 0, 0, 0, arm); add(new THREE.SphereGeometry(.055, 16, 12), brass, -.2, -.04, .4, arm)
  const crank = new THREE.Group(); crank.position.set(.62, 1, 0); g.add(crank)
  add(tube([[0, 0, 0], [.14, 0, 0], [.16, -.16, 0], [.27, -.16, 0]]), brass, 0, 0, 0, crank)

  arm.rotation.y = -.7
  const pos = new THREE.Vector3(), aim = new THREE.Vector3()
  let state = 'far', t = 0, playing = -1, k = 0, held = -1, hold = 0, light = .04
  const drop = () => { if (state !== 'corner') return; state = 'play'; playing = 0; needle() }
  const views = PHOTOS.map((_, i) => spot(i).d - 2.4)
  return {
    d0, end, pos, aim, get k() { return k }, get active() { return state === 'corner' || state === 'play' }, get done() { return state === 'done' },
    get held() { return state === 'play' && held >= 0 }, get ready() { return state === 'play' && playing > 4 && views.some(v => v > this.dist - .8) },
    enter() { state = 'corner'; t = 0 }, skip() { state = 'done'; scene.remove(root) },
    tap() {
      if (state === 'corner') return drop()
      if (held >= 0) { held = -1; return }
      const i = views.findIndex(v => v > this.dist - .8)
      if (playing > 4 && i >= 0) { held = i; hold = 0 }
    },
    update(dt, dist) {
      this.dist = dist; t += dt
      k += ((this.active ? 1 : 0) - k) * (1 - Math.exp(-dt * 1.4))
      light += ((playing > .8 ? 1 : .04) - light) * (1 - Math.exp(-dt * .9))
      for (const [m, c] of lit) m.color.copy(c).multiplyScalar(light)
      if (state === 'corner' && t > 9) drop() // if she waits, it happens by itself
      if (playing >= 0) {
        playing += dt
        const p = Math.floor(playing * 12) / 12
        crank.rotation.x = Math.min(p, 1.6) * 8; arm.rotation.y = -.7 + Math.min(1, p / 1.4) * .5; disc.rotation.y = -p * 4
      }
      if (state === 'play') {
        if (held >= 0) { dist += (Math.max(dist, views[held]) - dist) * Math.min(1, dt * 1.5); if ((hold += dt) > 20) held = -1 }
        else if (playing > 5) dist += dt * .75 * Math.min(1, (playing - 5) / 2)
        if (dist >= end - 2) state = 'done'
      }
      if (state === 'done' && dist > end + 60) root.visible = false
      // where the camera wants to be: the corner, then across the hall from the wall she is looking at
      const u = Math.max(0, Math.min(1, (dist - turnAt + 3) / 6)), side = 1 - 2 * u * u * (3 - 2 * u)
      const f = Math.max(0, Math.min(1, (playing - 3) / 4)), turn = f * f * (3 - 2 * f)
      const near = held >= 0 ? .5 : -1.2
      pos.copy(at(dist, near * side)).y += 1.9
      aim.copy(at(dist + 2.4, side * W)).y += 2
      aim.lerpVectors(g.position.clone().setY(g.position.y + 1.3), aim.clone(), turn)
      return dist
    },
  }
}
