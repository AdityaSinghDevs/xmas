// her name standing up out of the town: each stroke of his handwriting is a gilt paper wall with a rounded top edge
import * as THREE from 'three'
import { canvas } from '../kit'

export function letters(scene, curves, { height, radius, wall = ['#3a0f12', '#e9b45c'], gilt = '#ffe2a0' }) {
  const c = canvas(128, 128), g = c.getContext('2d'), q = g.createRadialGradient(52, 30, 2, 64, 64, 70)
  ;[[0, '#fffdf0'], [.3, gilt], [.75, '#b0802f'], [1, '#5a3a14']].forEach(([a, col]) => q.addColorStop(a, col)); g.fillStyle = q; g.fillRect(0, 0, 128, 128)
  const cap = new THREE.MeshMatcapMaterial({ matcap: new THREE.CanvasTexture(c), fog: false }); cap.matcap.colorSpace = THREE.SRGBColorSpace
  const lo = new THREE.Color(wall[0]), hi = new THREE.Color(wall[1]), side = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false })
  const group = new THREE.Group(); group.visible = false; scene.add(group)
  const parts = curves.map(([curve, from, to]) => {
    const n = Math.ceil(curve.getLength() / 1.5), pos = [], col = [], idx = [], p = new THREE.Vector3()
    for (let i = 0; i <= n; i++) {
      curve.getPointAt(i / n, p); const t = curve.getTangentAt(i / n), shade = .6 + .4 * Math.abs(t.x) // faces turned to us catch the light
      pos.push(p.x, 0, p.z, p.x, height, p.z); col.push(lo.r, lo.g, lo.b, hi.r * shade, hi.g * shade, hi.b * shade)
      if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k, k - 1, k + 1) }
    }
    const w = new THREE.BufferGeometry(); w.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); w.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); w.setIndex(idx)
    const tube = new THREE.TubeGeometry(curve, n, radius, 8); tube.translate(0, height, 0)
    const meshes = [new THREE.Mesh(w, side), new THREE.Mesh(tube, cap)]
    const ends = [0, 1].map(f => { const s = new THREE.Mesh(new THREE.SphereGeometry(radius, 10, 8), cap); s.position.copy(curve.getPointAt(f)).y += height; return s })
    group.add(...meshes, ...ends)
    return { n, meshes, ends, from, to }
  })
  return {
    group,
    // write: 0..1 along all strokes in order; rise: 0..1 how far they have stood up
    update(write, rise) {
      group.visible = write > 0 && rise > .001; if (!group.visible) return
      group.scale.y = rise
      for (const { n, meshes, ends, from, to } of parts) {
        const k = Math.round(Math.max(0, Math.min(1, (write - from) / (to - from))) * n)
        meshes[0].geometry.setDrawRange(0, k * 6); meshes[1].geometry.setDrawRange(0, k * 48)
        ends[0].visible = k > 0; ends[1].visible = k === n
      }
    },
  }
}
