// finale polish: glow, vignette, the camera's path round the tree, and the pink heart
import * as THREE from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { canvas } from '../kit'

export function finaleFx(renderer, scene, camera) {
  const target = new THREE.WebGLRenderTarget(1, 1, { samples: 4, type: THREE.HalfFloatType })
  const comp = new EffectComposer(renderer, target), bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0, .5, .8)
  ;[new RenderPass(scene, camera), bloom, new OutputPass()].forEach(p => comp.addPass(p))
  const size = () => { comp.setPixelRatio(renderer.getPixelRatio()); comp.setSize(innerWidth, innerHeight) }
  size(); addEventListener('fxsize', size)
  const v = document.createElement('div')
  v.style.cssText = 'position:fixed;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 46%,transparent 52%,#05060fb0 100%);opacity:0'
  renderer.domElement.after(v)
  return { render(k, t, dim = 1) { bloom.strength = dim * k * (.55 + .08 * Math.sin(t * 2.55)); v.style.opacity = k; comp.render() } }
}

// [time, angle, radius, height, look height]; a Hermite curve through them, so speed never jumps
const KEYS = [[0, 0, 30, 9, 3], [8, 0, 17, 6.5, 4], [40, 1.1, 19, 8, 5], [62, 2.5, 19, 8.5, 5], [88, 4.2, 19, 9, 5], [106, 5.5, 17, 10.5, 5.5], [118, 6.283, 13, 14, 8]]
export function camPath(T) {
  let i = 0; while (i < KEYS.length - 2 && T > KEYS[i + 1][0]) i++
  const a = KEYS[i], b = KEYS[i + 1], h = b[0] - a[0], s = Math.max(0, Math.min(1, (T - a[0]) / h)), s2 = s * s, s3 = s2 * s
  const slope = (j, n) => j === 0 || j === KEYS.length - 1 ? 0 : (KEYS[j + 1][n] - KEYS[j - 1][n]) / (KEYS[j + 1][0] - KEYS[j - 1][0])
  return [1, 2, 3, 4].map(n => (2 * s3 - 3 * s2 + 1) * a[n] + (s3 - 2 * s2 + s) * h * slope(i, n) + (3 * s2 - 2 * s3) * b[n] + (s3 - s2) * h * slope(i + 1, n))
}

// hundreds of little pink paper hearts that stream into one big heart round the tree
export function pinkHeart(scene) {
  const c = canvas(64, 64), g = c.getContext('2d')
  g.shadowColor = '#ff2f86'; g.shadowBlur = 10; g.fillStyle = '#ff4f9a'
  g.beginPath(); g.moveTo(32, 52); g.bezierCurveTo(-4, 28, 14, 0, 32, 20); g.bezierCurveTo(50, 0, 68, 28, 32, 52); g.fill()
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace
  const N = 520, pos = new Float32Array(N * 3), seed = Array.from({ length: N }, (_, i) => {
    const a = i / N * 6.283, j = () => (Math.random() - .5) * .8
    return { x: .48 * 16 * Math.sin(a) ** 3 + j(), y: .48 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) + j(), z: j(), from: [Math.random() * 40 - 20, Math.random() * 30 - 8, Math.random() * 20 - 10], d: i / N * .5, p: Math.random() * 6.283 }
  })
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  const mat = new THREE.PointsMaterial({ map, size: .75, transparent: true, depthWrite: false, depthTest: false, fog: false })
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.visible = false; scene.add(pts)
  return {
    update(v, at, cam, t, scale, fade) {
      pts.visible = v > 0 && fade > 0; if (!pts.visible) return
      pts.position.set(at.x, 9, at.z); pts.rotation.y = Math.atan2(cam.position.x - at.x, cam.position.z - at.z)
      pts.scale.setScalar(scale * (1 + .025 * Math.max(0, Math.sin(t * 5)) ** 3)); mat.opacity = fade; mat.size = .75 * scale
      seed.forEach((s, i) => { const k = Math.max(0, Math.min(1, (v - s.d) / .5)), e = k * k * (3 - 2 * k), w = 1 - e
        pos.set([s.from[0] * w + s.x * e + Math.sin(t * 1.5 + s.p) * .12, s.from[1] * w + s.y * e + Math.sin(e * Math.PI) * 3, s.from[2] * w + s.z * e], i * 3) })
      geo.attributes.position.needsUpdate = true
    },
  }
}

// four-point sparks with short streaks rising round the tree, and candle light lying on the snow
export function starfall(scene, at) {
  const N = 900, c = canvas(64, 64), g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 14)
  q.addColorStop(0, '#fff'); q.addColorStop(1, '#fff0'); g.fillStyle = q; g.fillRect(0, 0, 64, 64)
  g.fillStyle = '#fff'; for (const [x, y] of [[30, 2], [2, 30]]) { g.beginPath(); g.moveTo(32, y); g.lineTo(64 - x, 32); g.lineTo(32, 64 - y); g.lineTo(x, 32); g.fill() }
  const add = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }
  const p = new Float32Array(N * 3), l = new Float32Array(N * 6), geo = a => new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(a, 3))
  const pts = new THREE.Points(geo(p), new THREE.PointsMaterial({ map: new THREE.CanvasTexture(c), color: '#ffd878', size: .55, ...add }))
  const lines = new THREE.LineSegments(geo(l), new THREE.LineBasicMaterial({ color: '#8a6a30', ...add }))
  const seed = Array.from({ length: N }, () => ({ a: Math.random() * 6.283, r: 2 + Math.random() * 11, life: 3 + Math.random() * 3, o: Math.random() }))
  const glintMat = new THREE.MeshBasicMaterial({ color: '#ffb455', map: pts.material.map, opacity: 0, ...add }), glints = new THREE.Group()
  for (let i = 0; i < 46; i++) { const a = i * 2.4, r = 3.5 + (i % 9) * .8, m = new THREE.Mesh(new THREE.PlaneGeometry(.5, 3.2), glintMat); m.rotation.set(-Math.PI / 2, 0, a); m.position.set(Math.sin(a) * r, .12, Math.cos(a) * r); glints.add(m) }
  glints.position.set(at.x, 0, at.z); pts.frustumCulled = lines.frustumCulled = false; scene.add(pts, lines, glints)
  let amt = 0
  return { update(t, want, lit) {
    amt += (want - amt) * .04
    const n = Math.round(N * amt); pts.visible = lines.visible = n > 0
    pts.geometry.setDrawRange(0, n); lines.geometry.setDrawRange(0, n * 2)
    for (let i = 0; i < n; i++) {
      const s = seed[i], age = (t / s.life + s.o) % 1, pos = k => { const a = s.a + k * 1.8, r = s.r * (.5 + .5 * k); return [at.x + Math.sin(a) * r, .3 + k * k * 8 + k * 7, at.z + Math.cos(a) * r] }
      const now = pos(age); p.set(now, i * 3); l.set(now, i * 6); l.set(pos(Math.max(0, age - .03)), i * 6 + 3)
    }
    pts.geometry.attributes.position.needsUpdate = lines.geometry.attributes.position.needsUpdate = true
    glints.visible = lit > .01; glintMat.opacity = lit * (.2 + .05 * Math.sin(t * 6))
  } }
}
