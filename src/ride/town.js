// the whole town in folded paper (real walls, gables, roofs), firs between, and the line that stays lit behind her
import * as THREE from 'three'
import { canvas, rng } from '../kit'

function atlas(wall, roof, seed) {
  const r = rng(seed), a = canvas(512, 512), b = canvas(512, 512), g = a.getContext('2d'), l = b.getContext('2d')
  l.fillStyle = '#000'; l.fillRect(0, 0, 512, 512)
  g.fillStyle = wall; g.fillRect(0, 0, 512, 256); g.fillStyle = roof; g.fillRect(0, 256, 512, 256)
  for (let i = 0; i < 2600; i++) { g.fillStyle = r() < .5 ? '#0002' : '#e8dcbc12'; g.fillRect(r() * 512, r() * 512, 2 + r() * 9, 2) } // fibre
  const pane = (x, y, w, h) => {
    g.fillStyle = '#e8dcbc'; g.fillRect(x - 5, y - 5, w + 10, h + 12); g.fillStyle = '#1a1420'; g.fillRect(x, y, w, h)
    if (r() < .82) { const q = l.createLinearGradient(x, y, x, y + h); q.addColorStop(0, '#ffd27a'); q.addColorStop(1, '#d9701f'); l.fillStyle = q; l.fillRect(x, y, w, h); l.fillStyle = '#000'; l.fillRect(x + w / 2 - 2, y, 4, h); l.fillRect(x, y + h * .45, w, 4) }
    g.fillStyle = '#e8dcbc'; g.fillRect(x + w / 2 - 2, y, 4, h); g.fillRect(x, y + h * .45, w, 4)
  }
  // gable end (wall is the lower 2/3 of this square) and side wall (all of it)
  for (const x of [44, 156]) pane(x, 108, 54, 60)
  pane(108, 40, 40, 44); pane(40, 196, 50, 46); pane(166, 196, 50, 46); g.fillStyle = '#a82424'; g.fillRect(108, 188, 40, 68)
  for (const x of [286, 366, 446]) { pane(x, 50, 40, 62); pane(x, 160, 40, 62) }
  // slates, and snow lying from the ridge down
  g.strokeStyle = '#0006'; g.lineWidth = 3
  for (let y = 300; y < 512; y += 26) for (let x = (y / 26 % 2) * 16; x < 512; x += 32) { g.beginPath(); g.arc(x, y, 16, 0, Math.PI); g.stroke() }
  g.fillStyle = '#cfd8ea'; g.beginPath(); g.moveTo(0, 256); g.lineTo(512, 256); for (let x = 512; x >= 0; x -= 32) g.quadraticCurveTo(x + 16, 330 + r() * 70, x, 300 + r() * 40); g.fill()
  g.fillStyle = '#e8dcbc'; g.fillRect(0, 500, 512, 12); g.fillRect(256, 0, 7, 256); g.fillRect(505, 0, 7, 256) // die-cut edges
  return [a, b].map(c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t })
}

// 1 wide, 1 deep, walls 1 high, ridge at 1.55; front faces +z
function shape() {
  const pos = [], uv = []
  const tri = (...v) => v.forEach(([x, y, z, s, t]) => { pos.push(x, y, z); uv.push(s, t) })
  const quad = (a, b, c, d) => tri(a, b, c, a, c, d)
  for (const z of [.5, -.5]) {
    const p = ([x, y]) => [x * z * 2, y, z, (x + .5) / 2, .5 + y / 3]
    const [a, b, c, d, e] = [[-.5, 0], [.5, 0], [.5, 1], [0, 1.5], [-.5, 1]].map(p)
    tri(a, b, c, a, c, e, e, c, d)
  }
  for (const x of [.5, -.5]) quad([x, 0, x, .5, .5], [x, 0, -x, 1, .5], [x, 1, -x, 1, 1], [x, 1, x, .5, 1])
  for (const x of [.58, -.58]) quad([x, .94, .58, 0, 0], [x, .94, -.58, 1, 0], [0, 1.57, -.58, 1, .5], [0, 1.57, .58, 0, .5])
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return g
}

const vertexShader = `attribute vec2 aWhen; uniform float uPass, uWave, uTall; varying vec2 vUv; varying float vLit;
#include <fog_pars_vertex>
void main(){ vUv = uv; vLit = max(1. - smoothstep(uPass - .01, uPass + .01, aWhen.x), smoothstep(aWhen.y, aWhen.y + .06, uWave * 1.06));
  vec3 p = position; p.y *= uTall; vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`
const fragmentShader = `uniform sampler2D map, glow; varying vec2 vUv; varying float vLit;
#include <fog_pars_fragment>
void main(){ gl_FragColor = vec4(texture2D(map, vUv).rgb * vec3(.5, .55, .75) + texture2D(glow, vUv).rgb * (.1 + vLit * 1.15), 1.);
  #include <fog_fragment>
  #include <colorspace_fragment>
}`

export function town(scene, { curve, length, samples, art, taken, dot }) {
  const r = rng(73), o = new THREE.Object3D(), geo = shape()
  const nearest = (x, z) => { let m = 1e9, at = 0; for (let i = 0; i < samples.length; i++) { const p = samples[i], d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < m) { m = d; at = i } } return [Math.sqrt(m), at] }
  const U = { uPass: { value: -1 }, uWave: { value: 0 }, main: { value: 1 }, fill: { value: .001 } }
  const skins = [['#5d2b30', '#2a2740'], ['#33405e', '#3d2026'], ['#6b5236', '#232c3f']].map(([a, b], i) => atlas(a, b, 5 + i))
  const mats = ['main', 'fill'].map(set => skins.map(([map, glow]) => new THREE.ShaderMaterial({ vertexShader, fragmentShader, fog: true, side: THREE.DoubleSide,
    uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), map: { value: map }, glow: { value: glow }, uPass: U.uPass, uWave: U.uWave, uTall: U[set] } })))

  // instances are gathered in tiles, so only the tiles in view are drawn
  const bins = new Map(), firs = new Map()
  const put = (bag, key, v) => { if (!bag.has(key)) bag.set(key, []); bag.get(key).push(v) }
  const tile = (x, z) => `${Math.floor(x / 90)},${Math.floor(z / 90)}`
  // her tree, the ground the finale camera looks across, and the two of them
  const open = (x, z) => Math.hypot(x - dot.x, z - dot.z) > 17 && !(Math.abs(x - dot.x) < 22 && z > dot.z && z - dot.z < 55)
  const free = (x, z) => taken.every(([a, b, d]) => Math.hypot(x - a, z - b) > d + 2)
  const home = (set, x, z, s, d, i) => {
    const p = samples[i], low = Math.hypot((x - dot.x) / 38, (z - dot.z) / 24) < 1 ? .7 : 1
    put(bins, `${set}|${Math.floor(r() * 3)}|${tile(x, z)}`, { x, z, ry: d < 30 ? Math.atan2(p.x - x, p.z - z) : Math.floor(r() * 4) * Math.PI / 2 + (r() - .5) * .3,
      sx: (2.8 + r() * 1.2) * s, sy: (1.9 + r() * 1.5) * s * low, sz: (2.6 + r()) * s, when: d < 22 && set === 'main' ? i / (samples.length - 1) : 2, far: Math.min(.93, Math.hypot(x - dot.x, z - dot.z) / 270) })
  }
  for (let gz = -200; gz < 190; gz += 6.2) for (let gx = -250; gx < 250; gx += 6) {
    const x = gx + (r() - .5) * 2.2, z = gz + (r() - .5) * 1.6, [d, i] = nearest(x, z)
    if (d < 7 || !open(x, z) || !free(x, z)) continue
    if (r() < .17) put(firs, `${Math.floor(r() * 4)}|${tile(x, z)}`, { x, z, h: 3.4 + r() * 2.8 })
    else home('main', x, z, 1, d, i)
  }
  // the strip beside the line belongs to the card houses; seen from the sky, small folded ones stand up in their place
  for (let i = 0; i < samples.length; i += 5) for (const side of [-4.6, 4.6]) {
    const a = samples[i], b = samples[Math.min(samples.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1
    const x = a.x - (b.z - a.z) / l * side, z = a.z + (b.x - a.x) / l * side, [d, j] = nearest(x, z)
    if (d > 4 && open(x, z)) home('fill', x, z, .62, d, j)
  }

  const fill = []
  for (const [key, list] of bins) {
    const [set, skin] = key.split('|'), g = geo.clone(), m = new THREE.InstancedMesh(g, mats[set === 'fill' ? 1 : 0][+skin], list.length)
    g.setAttribute('aWhen', new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(h => [h.when, h.far])), 2))
    list.forEach((h, i) => { o.position.set(h.x, 0, h.z); o.rotation.set(0, h.ry, 0); o.scale.set(h.sx, h.sy, h.sz); o.updateMatrix(); m.setMatrixAt(i, o.matrix) })
    m.computeBoundingSphere(); if (set === 'fill') { m.visible = false; fill.push(m) } scene.add(m)
  }
  const woods = new THREE.Group(); scene.add(woods)
  const cross = new THREE.BufferGeometry(), xp = [], xu = []
  for (const [ax, az] of [[.5, 0], [0, .5]]) for (const [s, t] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { xp.push(ax * (s * 2 - 1), t, az * (s * 2 - 1)); xu.push(s, t) }
  cross.setAttribute('position', new THREE.Float32BufferAttribute(xp, 3)); cross.setAttribute('uv', new THREE.Float32BufferAttribute(xu, 2))
  const fm = [1, 2, 3, 4].map(n => { const t = new THREE.Texture(art['trees_' + n]); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return new THREE.MeshBasicMaterial({ map: t, alphaTest: .5, side: THREE.DoubleSide, color: '#8a98b8' }) })
  for (const [key, list] of firs) {
    const k = +key.split('|')[0], img = art['trees_' + (k + 1)], m = new THREE.InstancedMesh(cross, fm[k], list.length)
    list.forEach((f, i) => { const w = f.h * img.width / img.height; o.position.set(f.x, 0, f.z); o.rotation.set(0, i * 2.4, 0); o.scale.set(w, f.h, w); o.updateMatrix(); m.setMatrixAt(i, o.matrix) })
    m.computeBoundingSphere(); woods.add(m)
  }

  // the lit line: a soft gold ribbon that is only drawn as far as the engine has been
  const N = Math.ceil(length / .7), pos = [], off = [], edge = [], idx = [], p = new THREE.Vector3()
  for (let i = 0; i <= N; i++) {
    curve.getPointAt(i / N, p); const t = curve.getTangentAt(i / N)
    for (const s of [-1, 1]) { pos.push(p.x, p.y + .16, p.z); off.push(-t.z * s, 0, t.x * s); edge.push(s) }
    if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 2, k + 1, k + 3) }
  }
  const lg = new THREE.BufferGeometry()
  lg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); lg.setAttribute('aOff', new THREE.Float32BufferAttribute(off, 3)); lg.setAttribute('aEdge', new THREE.Float32BufferAttribute(edge, 1)); lg.setIndex(idx); lg.setDrawRange(0, 0)
  const uW = { value: .4 }, uK = { value: 1 }
  const line = new THREE.Mesh(lg, new THREE.ShaderMaterial({ uniforms: { uW, uK }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `attribute vec3 aOff; attribute float aEdge; uniform float uW; varying float vE; void main(){ vE = aEdge; gl_Position = projectionMatrix * modelViewMatrix * vec4(position + aOff * uW, 1.); }`,
    fragmentShader: `uniform float uK; varying float vE; void main(){ float a = 1. - abs(vE); gl_FragColor = vec4(1., .72 + .2 * a, .32 + .4 * a, (a * a * .9 + a * .25) * uK); }` }))
  line.frustumCulled = false; scene.add(line)

  return {
    // lit: metres of line behind her; wave: the whole-town lighting; rise: fill houses; fold: the town lying flat; width: of the lit line
    update(lit, wave, rise, fold, width, bright = 1) {
      uK.value = bright
      U.uPass.value = lit > 0 ? lit / length : -1; U.uWave.value = wave; uW.value = width
      U.main.value = Math.max(.001, fold); U.fill.value = Math.max(.001, rise * fold); woods.scale.y = Math.max(.001, fold)
      for (const m of fill) m.visible = rise > 0
      lg.setDrawRange(0, Math.round(Math.min(1, Math.max(0, lit / length)) * N) * 6)
    },
  }
}
