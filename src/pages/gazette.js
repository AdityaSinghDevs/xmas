import { GAZETTE as C } from '../content'
import { W, F, INK, RED, paper, text, wrap, rng, art, cover, canvas, sfx, buzz } from '../kit'
// drawn like a wood engraving: everything is ink strokes
function engraving(w, h) {
  const c = canvas(w, h), g = c.getContext('2d'), r = rng(21); g.strokeStyle = INK; g.fillStyle = INK
  const line = (a, b, x, y, lw = 1.6) => { g.lineWidth = lw; g.beginPath(); g.moveTo(a, b); g.lineTo(x, y); g.stroke() }
  for (let y = 4; y < h * .8; y += 6) for (let x = 0; x < w; x += 14) if (r() < 1.15 - y / h) line(x, y + r(), x + 9 + r() * 6, y + r(), 1.5 + (1 - y / h))
  g.fillStyle = '#e8ddc0'; g.beginPath(); g.arc(w * .8, h * .18, 30, 0, 6.3); g.fill()
  for (let i = 0; i < 4; i++) {
    const x = i * w / 4 - 8 + r() * 14, bw = w / 4.4, top = h * (i % 2 ? .22 + r() * .08 : .44 + r() * .1), base = h * .82
    const house = () => { g.beginPath(); g.moveTo(x, base); g.lineTo(x, top); g.lineTo(x + bw / 2, top - 62); g.lineTo(x + bw, top); g.lineTo(x + bw, base); g.closePath() }
    g.fillStyle = '#e8ddc0'; house(); g.fill(); g.lineWidth = 3; g.stroke(); g.save(); house(); g.clip()
    for (let u = x; u < x + bw; u += 5) line(u, top - 70, u, base, u > x + bw * .55 ? 2.6 : 1.1); g.restore()
    g.strokeStyle = '#f3ead0'; line(x - 6, top + 2, x + bw / 2, top - 62, 11); line(x + bw / 2, top - 62, x + bw + 6, top + 2, 11); g.strokeStyle = INK
    for (let row = 0; row < 3; row++) for (let col = 0; col < 2; col++) { const wx = x + 18 + col * (bw - 58), wy = top + 14 + row * 44; if (wy < base - 36) { g.fillStyle = '#f6eed6'; g.fillRect(wx, wy, 22, 30); g.lineWidth = 2; g.strokeRect(wx, wy, 22, 30); line(wx + 11, wy, wx + 11, wy + 30); line(wx, wy + 15, wx + 22, wy + 15) } }
  }
  g.fillStyle = '#ede3c8'; g.fillRect(0, h * .82, w, h * .18); for (let i = 0; i < 130; i++) { const x = r() * w, y = h * .83 + r() * h * .17; line(x, y, x + 8 + r() * 30, y - 2, 1) }
  for (const [fx, s] of [[w * .12, 1], [w * .9, .78]]) for (let i = 0; i < 700; i++) { const t = r(), y = h * .95 - t * h * .62 * s, half = (1 - t) * 82 * s + 4, x = fx + (r() * 2 - 1) * half; line(x, y, x + (x - fx) * .22 + (r() - .5) * 8, y + 9 + r() * 9, 2.2) }
  return c
}
export default function gazette() {
  const lit = [0, 0, 0, 0], box = i => [66 + (i % 2) * 456, 946 + Math.floor(i / 2) * 256, 436, 244]
  let eng
  const edition = () => { const h = new Date().getHours(); return h < 5 || h >= 21 ? 'Midnight' : h < 12 ? 'Morning' : h < 17 ? 'Afternoon' : 'Evening' }
  return {
    dirty: true,
    tick() { if (lit.some(t => t && performance.now() - t < 1500)) this.dirty = true },
    get done() { return lit.some(Boolean) },
    draw(g) {
      paper(g)
      const rule = (y, h = 2) => { g.fillStyle = INK; g.fillRect(60, y, W - 120, h) }
      rule(52, 6); rule(64)
      text(g, C.masthead, W / 2, 178, `112px ${F.mast}`, INK, 'center', W - 130)
      rule(212); text(g, `Christmas Eve, 2026   ·   ${edition()} Edition   ·   Price: one smile`, W / 2, 256, `italic 33px ${F.body}`); rule(278); rule(286, 6)
      text(g, C.headline[0], W / 2, 390, `86px ${F.head}`, RED, 'center', W - 130); text(g, C.headline[1], W / 2, 488, `92px ${F.head}`, INK, 'center', W - 130)
      text(g, C.sub, W / 2, 542, `italic 39px ${F.body}`)
      const img = art('gazette_pic'); g.lineWidth = 3; g.strokeStyle = INK
      if (img) cover(g, img, 66, 574, 606, 346); else g.drawImage(eng ||= engraving(606, 346), 66, 574)
      g.strokeRect(66, 574, 606, 346); g.strokeRect(692, 574, 266, 346)
      C.weather.forEach((s, i) => text(g, s, 825, [624, 682, 722, 786, 826, 894][i], i === 0 ? `36px ${F.head}` : i === 5 ? `74px ${F.head}` : `italic 33px ${F.body}`, i === 5 ? RED : INK, 'center', 244))
      C.ads.forEach(([head, body, note], i) => {
        const [x, y, w, h] = box(i), cx = x + w / 2
        g.lineWidth = 2; g.strokeStyle = INK; g.strokeRect(x, y, w, h); g.strokeRect(x + 6, y + 6, w - 12, h - 12)
        text(g, head, cx, y + 54, `38px ${F.head}`); wrap(g, body, cx, y + 98, w - 50, 37, `33px ${F.body}`)
        if (!lit[i]) return
        const p = Math.min(1, (performance.now() - lit[i]) / 800)
        g.strokeStyle = 'rgba(160,28,28,.85)'; g.lineWidth = 5; g.beginPath()
        for (let a = 0; a <= p * 8.2; a += .12) g.lineTo(cx + Math.cos(a - 2.4) * (w * .34 + a * 2.5), y + 40 + Math.sin(a - 2.4) * (34 + a * 1.6) + Math.sin(a * 5) * 2)
        g.stroke()
        g.save(); g.globalAlpha = Math.max(0, Math.min(1, (performance.now() - lit[i] - 600) / 700)); g.translate(cx, y + h - 24); g.rotate(-.035); text(g, note, 0, 0, `58px ${F.hand}`, RED, 'center', w - 20); g.restore()
      })
      text(g, C.prompt, W / 2, 1494, `italic 34px ${F.body}`, '#231a1bb0')
    },
    down(x, y) {
      const i = [0, 1, 2, 3].find(i => { const [a, b, w, h] = box(i); return x > a && x < a + w && y > b && y < b + h })
      if (i === undefined || lit[i]) return false
      lit[i] = performance.now(); this.dirty = true; sfx.wipe(); sfx.chime(); buzz(14); return true
    },
  }
}
