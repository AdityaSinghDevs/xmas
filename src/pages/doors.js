import { DOORS as C } from '../content'
import { W, H, F, INK, paper, text, wrap, rng, grain, foil, blob, art, canvas, sfx, buzz } from '../kit'
export default function doors() {
  const open = [0, 0, 0, 0, 0, 0], at = i => [128 + (i % 2) * 410, 440 + Math.floor(i / 2) * 340, 358, 300]
  const wall = canvas(), w = wall.getContext('2d'), r = rng(41)
  paper(w, '#1d2a44')
  for (let i = 0; i < 420; i++) blob(w, r() * W, r() * H, 1.5 + r() * r() * 7, 'rgba(235,240,255,.8)')
  const house = () => { w.beginPath(); w.moveTo(84, 1470); w.lineTo(84, 400); w.lineTo(W / 2, 236); w.lineTo(940, 400); w.lineTo(940, 1470); w.closePath() }
  w.shadowColor = '#000a'; w.shadowBlur = 40; house(); w.fillStyle = '#4b1a20'; w.fill(); w.shadowColor = '#0000'
  w.save(); house(); w.clip(); for (let y = 250, row = 0; y < 1470; y += 34, row++) for (let x = 60 - (row % 2) * 40; x < 960; x += 80) { w.fillStyle = `rgba(${r() < .5 ? '0,0,0' : '255,170,140'},${r() * .14})`; w.fillRect(x, y, 76, 30) } w.restore()
  w.lineCap = 'round'; w.strokeStyle = '#eee9dc'; w.lineWidth = 46; w.beginPath(); w.moveTo(70, 404); w.lineTo(W / 2, 232); w.lineTo(954, 404); w.stroke()
  for (let x = 90; x < 940; x += 26) { const y = 420 - (1 - Math.abs(x - 512) / 442) * 170, l = 8 + r() * 36; w.strokeStyle = '#dfe8f5cc'; w.lineWidth = 7 * r() + 3; w.beginPath(); w.moveTo(x, y); w.lineTo(x, y + l); w.stroke() }
  grain(w, W, H, 6, .5)
  return {
    dirty: true,
    tick() { if (open.some(t => t && performance.now() - t < 1100)) this.dirty = true },
    get done() { return open.filter(Boolean).length > 2 },
    draw(g) {
      g.drawImage(wall, 0, 0)
      text(g, C.title, W / 2, 128, `96px ${F.mast}`, '#f1e3bd'); text(g, C.prompt, W / 2, 190, `italic 40px ${F.body}`, '#d9cba6')
      C.items.forEach((s, i) => {
        const [x, y, dw, dh] = at(i), p = open[i] ? Math.min(1, (performance.now() - open[i]) / 900) : 0, e = 1 - (1 - p) ** 3
        g.fillStyle = '#1c0a0c'; g.fillRect(x - 12, y - 12, dw + 24, dh + 24)
        const q = g.createRadialGradient(x + dw / 2, y + dh * .75, 10, x + dw / 2, y + dh / 2, dw * .8); q.addColorStop(0, '#fff0c4'); q.addColorStop(.5, '#e8b46a'); q.addColorStop(1, '#6b3218'); g.fillStyle = q; g.fillRect(x, y, dw, dh)
        if (open[i]) {
          const img = art('door_' + (i + 1))
          if (img) { const k = Math.min(200 / img.width, 140 / img.height); g.drawImage(img, x + dw / 2 - img.width * k / 2, y + 8, img.width * k, img.height * k) }
          wrap(g, s, x + dw / 2, y + (img ? 192 : 138), dw - 50, 45, `italic 39px ${F.body}`, INK)
        }
        const cw = dw * (1 - e * .93); if (e > 0) { g.fillStyle = `rgba(0,0,0,${.4 * e})`; g.fillRect(x + cw, y, 26 * e, dh) }
        g.fillStyle = i % 3 === 0 ? '#1f4535' : i % 3 === 1 ? '#7d1c22' : '#243457'; g.fillRect(x, y, cw, dh)
        g.fillStyle = `rgba(0,0,0,${.55 * e})`; g.fillRect(x, y, cw, dh)
        g.save(); g.translate(x, y); g.scale(cw / dw, 1); g.strokeStyle = foil(g, 0, 0, dw, dh); g.lineWidth = 5; g.strokeRect(18, 18, dw - 36, dh - 36); g.lineWidth = 2; g.strokeRect(34, 34, dw - 68, dh - 68)
        text(g, String(i + 1), dw / 2, dh / 2 + 42, `128px ${F.mast}`, foil(g, 100, 80, 260, 220)); g.fillStyle = foil(g, dw - 70, 130, dw - 30, 170); g.beginPath(); g.arc(dw - 52, dh / 2, 15, 0, 6.3); g.fill(); g.restore()
      })
    },
    down(x, y) {
      const i = [0, 1, 2, 3, 4, 5].find(i => { const [a, b, w, h] = at(i); return x > a && x < a + w && y > b && y < b + h })
      if (i === undefined || open[i]) return false
      open[i] = performance.now(); this.dirty = true; sfx.rustle(); setTimeout(sfx.chime, 300); buzz(18); return true
    },
  }
}
