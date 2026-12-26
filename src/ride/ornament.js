// real 3D decorations. Each bauble is turned on a lathe from the outline of the art she picked and painted with that art.
import * as THREE from 'three'
import { canvas } from '../kit'
const V2 = (x, y) => new THREE.Vector2(x, y), V = (x, y, z) => new THREE.Vector3(x, y, z)
const tx = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t }

// gloss without scene lights
function matcap(stops) {
  const c = canvas(128, 128), g = c.getContext('2d'), q = g.createRadialGradient(46, 40, 2, 64, 64, 66)
  stops.forEach(([at, col]) => q.addColorStop(at, col)); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return tx(c)
}

export function kit3d(art, glint) {
  const gloss = matcap([[0, '#fff'], [.3, '#fff'], [.65, '#b9ac9c'], [1, '#43362f']])
  const metal = matcap([[0, '#fff6d0'], [.2, '#e6c271'], [.6, '#8a6a2c'], [.85, '#4a3413'], [1, '#b8924a']])
  const mat = (o, m = gloss) => new THREE.MeshMatcapMaterial({ matcap: m, side: THREE.DoubleSide, ...o })
  const brass = mat({}, metal), wax = mat({ color: '#f2e6c6' }), velvet = mat({ color: '#8e1818' })
  const mesh = (g, m, parent, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); parent.add(o); return o }

  // outline of the art -> lathe profile, and the art projected on to it from the front
  const cache = {}
  function turned(name, h) {
    if (cache[name]) return cache[name]
    const img = art[name], H = 64, W = Math.max(2, Math.round(H * img.width / img.height))
    const c = canvas(W, H), g = c.getContext('2d'); g.drawImage(img, 0, 0, W, H)
    const a = g.getImageData(0, 0, W, H).data, pts = [V2(.001, -h / 2)]
    for (let y = H - 1; y >= 0; y -= 2) {
      let lo = W, hi = -1; for (let x = 0; x < W; x++) if (a[(y * W + x) * 4 + 3] > 128) { lo = Math.min(lo, x); hi = x }
      if (hi >= 0) pts.push(V2(Math.max(.012, (hi - lo + 1) / 2 / H * h), h / 2 - (y + .5) / H * h))
    }
    pts.push(V2(.001, h / 2))
    const geo = new THREE.LatheGeometry(pts, 24), p = geo.attributes.position, uv = geo.attributes.uv, wide = h * img.width / img.height
    for (let i = 0; i < p.count; i++) uv.setXY(i, .5 + p.getX(i) / wide * .94, .5 + p.getY(i) / h)
    geo.computeVertexNormals()
    const s = canvas(img.width, img.height), sg = s.getContext('2d')
    for (const k of [1.3, 1.15, 1]) sg.drawImage(img, img.width * (1 - k) / 2, img.height * (1 - k) / 2, img.width * k, img.height * k) // no dark rim at the edge
    return cache[name] = [geo, mat({ map: tx(s) })]
  }

  const stripes = () => { const c = canvas(256, 32), g = c.getContext('2d'); g.fillStyle = '#e8dcbc'; g.fillRect(0, 0, 256, 32); for (let x = 0; x < 256; x += 24) { g.fillStyle = '#a82424'; g.fillRect(x, 0, 11, 32); g.fillStyle = '#b8924a'; g.fillRect(x + 15, 0, 3, 32) } const t = tx(c); t.wrapS = THREE.RepeatWrapping; return t }
  let caneGeo, caneMat
  function cane(g, h) {
    caneGeo ||= new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-.3, -.5, 0), V(-.05, -.1, 0), V(.14, .25, 0), V(.2, .46, 0), V(.34, .48, 0), V(.38, .3, 0)].map(v => v.multiplyScalar(h))), 40, .065 * h, 10)
    caneMat ||= mat({ map: stripes() }); mesh(caneGeo, caneMat, g)
  }
  function bow(g, h) {
    for (const s of [-1, 1]) {
      const loop = new THREE.CatmullRomCurve3([V(0, 0, 0), V(.3 * s, .2, .1), V(.5 * s, .08, 0), V(.34 * s, -.1, .06), V(0, 0, 0)].map(v => v.multiplyScalar(h)))
      const tail = new THREE.CatmullRomCurve3([V(0, 0, 0), V(.14 * s, -.22, .08), V(.3 * s, -.5, 0)].map(v => v.multiplyScalar(h)))
      for (const c of [loop, tail]) mesh(new THREE.TubeGeometry(c, 24, .07 * h, 8), velvet, g).scale.z = .6
    }
    mesh(new THREE.SphereGeometry(.09 * h, 10, 8), velvet, g)
  }

  return {
    ornament(k, h = .95) { // k: 0..11, as saved by the tree page
      const g = new THREE.Group()
      if (k === 9) cane(g, h); else if (k === 10) bow(g, h); else mesh(...turned('ornaments_' + (k + 1), h), g)
      if (k < 9 || k === 11) { const s = new THREE.Sprite(glint); s.scale.setScalar(.16 * h); s.position.set(-.13 * h, .06 * h, .42 * h); g.add(s) }
      return g
    },
    star(size = 1.5) {
      const s = new THREE.Shape()
      for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, r = size / 2 * (i % 2 ? .42 : i % 4 ? .76 : 1); s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r) }
      const g = new THREE.Group()
      mesh(new THREE.ExtrudeGeometry(s, { depth: .06, bevelThickness: .07, bevelSize: .04, bevelSegments: 2 }), brass, g)
      mesh(new THREE.SphereGeometry(size * .07, 12, 8), mat({ color: '#e8dcbc' }), g, 0, 0, .16)
      return g
    },
    candle(n) { // origin mid-candle: wick top is near +.35
      const g = new THREE.Group(), turn = (pts, m, y) => mesh(new THREE.LatheGeometry(pts.map(p => V2(...p)), 18), m, g, 0, y)
      const tall = .36 + (n % 3) * .04
      turn([[.001, 0], [.2, .02], [.24, .09], [.21, .09], [.18, .05], [.07, .06], [.09, .17], [.11, .19], [.08, .2]], brass, -.34)
      turn([[.075, 0], [.072, tall * .8], [.092, tall * .93], [.075, tall], [.03, tall - .02], [.001, tall - .02]], wax, -.15)
      mesh(new THREE.CylinderGeometry(.008, .008, .06, 4), velvet.clone(), g, 0, -.14 + tall).material.color.set('#15121a')
      mesh(new THREE.BoxGeometry(.1, .05, .34), brass, g, 0, -.36, -.14) // the spring clip under the dish
      return g
    },
    // her fairy lights: one wire per string she added, in her colour
    lights(n, cols, R, halo) {
      const g = new THREE.Group(), PER = 34, wire = new THREE.MeshBasicMaterial({ color: '#1d2a20' }), halos = []
      const shape = new THREE.LatheGeometry([[.001, -.11], [.05, -.07], [.07, 0], [.045, .06], [.025, .08], [.001, .09]].map(p => V2(...p)), 8)
      const bm = new THREE.MeshBasicMaterial(), bulbs = new THREE.InstancedMesh(shape, bm, Math.max(1, n * PER)), m = new THREE.Matrix4()
      bulbs.count = n * PER; bulbs.frustumCulled = false
      for (let k = 0; k < n; k++) {
        const at = f => { const y = 1.4 + f * 9.2 - Math.abs(Math.sin(f * 70)) * .12, a = f * 31 + k / n * 6.283; return V(Math.sin(a) * (R(y) * 1.32 + .15), y - .2, Math.cos(a) * (R(y) * 1.32 + .15)) }
        const curve = new THREE.CatmullRomCurve3(Array.from({ length: 160 }, (_, i) => at(i / 159)))
        g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 420, .016, 4), wire))
        for (let i = 0; i < PER; i++) {
          const j = k * PER + i, p = at((i + .5) / PER), col = cols[(i + k) % cols.length]; p.y -= .08
          bulbs.setMatrixAt(j, m.makeTranslation(p.x, p.y, p.z)); bulbs.setColorAt(j, new THREE.Color(col))
          const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, color: col, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 })); s.position.copy(p); s.scale.setScalar(.9); g.add(s); halos.push(s)
        }
      }
      g.add(bulbs)
      return { group: g, light(v, t) { bm.color.setScalar(.4 + .9 * v); halos.forEach((s, i) => s.material.opacity = v * (.6 + .4 * Math.sin(t * 3 + i * 1.7))) } }
    },
  }
}
