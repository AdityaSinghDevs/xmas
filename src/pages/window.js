import { WINDOW as C, PHOTOS } from '../content'
import { W, F, paper, text, wrap, rng, canvas, blob, grain, art, cover, sfx, buzz } from '../kit'
const G = { x: 140, y: 310, w: 744, h: 930 }
export default function windowPage(tree) {
  const small = canvas(186, 233), sm = small.getContext('2d'); let skip = 0
  const tall = () => innerWidth / innerHeight < .95
  const r = rng(31), scene = canvas(G.w, G.h), s = scene.getContext('2d')
  const q = s.createLinearGradient(0, 0, 0, G.h); q.addColorStop(0, '#0a1230'); q.addColorStop(.6, '#2a2142'); q.addColorStop(1, '#4a2420'); s.fillStyle = q; s.fillRect(0, 0, G.w, G.h)
  for (let i = 0; i < 90; i++) { const x = r() * G.w, y = G.h * (.45 + r() * .55), R = 10 + r() * 46, col = ['255,190,90', '255,150,70', '255,226,170', '220,70,60'][i % 4]; s.fillStyle = `rgba(${col},${.1 + r() * .3})`; s.beginPath(); s.arc(x, y, R, 0, 6.3); s.fill(); blob(s, x, y, R * 1.7, `rgba(${col},.22)`) }
  for (let i = 0; i < 260; i++) blob(s, r() * G.w, r() * G.h, 2 + r() * r() * 14, 'rgba(255,255,255,.85)')
  const frost = canvas(G.w, G.h), f = frost.getContext('2d')
  f.fillStyle = 'rgba(206,220,236,.9)'; f.fillRect(0, 0, G.w, G.h)
  for (let i = 0; i < 80; i++) blob(f, r() * G.w, r() * G.h, 40 + r() * 150, 'rgba(255,255,255,.35)')
  f.lineWidth = 1.2
  for (let i = 0; i < 420; i++) { const x = r() * G.w, y = r() * G.h, a = r() * 6.3; f.strokeStyle = `rgba(255,255,255,${.3 + r() * .5})`; for (let k = 0; k < 6; k++) { const b = a + k * 1.047, l = 10 + r() * 30; f.beginPath(); f.moveTo(x, y); f.lineTo(x + Math.cos(b) * l, y + Math.sin(b) * l); const mx = x + Math.cos(b) * l * .55, my = y + Math.sin(b) * l * .55; f.moveTo(mx, my); f.lineTo(mx + Math.cos(b + .8) * l * .35, my + Math.sin(b + .8) * l * .35); f.stroke() } }
  const sill = canvas(912, 140), sg = sill.getContext('2d'), sq = sg.createLinearGradient(0, 30, 0, 110); sq.addColorStop(0, '#f7f8fb'); sq.addColorStop(1, '#a9b6cc')
  sg.shadowColor = '#0008'; sg.shadowBlur = 16; sg.shadowOffsetY = 10; sg.fillStyle = sq; sg.beginPath(); sg.moveTo(12, 96)
  sg.bezierCurveTo(60, 40, 170, 62, 270, 56); sg.bezierCurveTo(390, 30, 470, 76, 590, 58); sg.bezierCurveTo(700, 34, 850, 44, 900, 96); sg.quadraticCurveTo(456, 118, 12, 96); sg.fill(); sg.shadowColor = '#0000'
  for (let i = 0; i < 500; i++) { sg.fillStyle = r() < .5 ? '#ffffffcc' : '#8d9bb855'; sg.fillRect(60 + r() * 790, 66 + r() * 34, 2, 2) }
  const cells = new Set(); let last = null, cleared = 0, n = 0
  const frame = canvas(864, 1060), fg = frame.getContext('2d'), wg = fg.createLinearGradient(0, 0, 864, 1060); wg.addColorStop(0, '#5b3520'); wg.addColorStop(.5, '#3a1f12'); wg.addColorStop(1, '#26130b'); fg.fillStyle = wg; fg.fillRect(0, 0, 864, 1060)
  for (let i = 0; i < 700; i++) { fg.strokeStyle = `rgba(${r() < .5 ? '0,0,0' : '255,200,150'},${r() * .2})`; fg.beginPath(); const x = r() * 864, y = r() * 1060; fg.moveTo(x, y); fg.bezierCurveTo(x + 4, y + 40, x - 5, y + 80, x + 2, y + 130); fg.stroke() }
  grain(fg, 864, 1060, 8, .5)
  const wipe = (x, y) => {
    const px = x - G.x, py = y - G.y, from = last || [px, py], d = Math.hypot(px - from[0], py - from[1])
    f.globalCompositeOperation = 'destination-out'
    for (let t = 0; t <= d; t += 14) { const k = d ? t / d : 0; blob(f, from[0] + (px - from[0]) * k, from[1] + (py - from[1]) * k, 92, 'rgba(0,0,0,.75)') }
    f.globalCompositeOperation = 'source-over'; last = [px, py]; cells.add(Math.floor(px / 93) + ':' + Math.floor(py / 93))
    if (++n % 5 === 0) sfx.wipe()
  }
  const inside = (x, y) => x > G.x && x < G.x + G.w && y > G.y && y < G.y + G.h
  return {
    dirty: true, rubbing: false,
    get done() { return !!cleared },
    tick() { if (!cleared && cells.size > 48) { cleared = performance.now(); sfx.chime(); buzz([15, 40, 25]) } if (cleared && (performance.now() - cleared < 1800 || (tree.sent && ++skip % 2 === 0))) this.dirty = true },
    draw(g) {
      paper(g, '#dccda8')
      text(g, C.title, W / 2, 150, `96px ${F.mast}`); text(g, C.prompt, W / 2, 222, `italic 40px ${F.body}`)
      g.shadowColor = '#000a'; g.shadowBlur = 34; g.shadowOffsetY = 18; g.drawImage(frame, 80, 250); g.shadowColor = '#0000'; g.shadowOffsetY = 0
      g.drawImage(scene, G.x, G.y)
      const photo = PHOTOS[0] && art('./' + PHOTOS[0])
      if (photo) cover(g, photo, G.x + 70, G.y + 120, G.w - 140, 620)
      g.shadowColor = '#000'; g.shadowBlur = 18; wrap(g, C.message, W / 2, photo ? 1110 : 740, 640, 112, `100px ${F.hand}`, '#ffeccb'); g.shadowColor = '#0000'
      const since = cleared ? (performance.now() - cleared) / 1000 - 1.2 : -1
      if (tree.sent && since > 0) { // soft focus: drawn tiny, then scaled up
        const p = (since % 7) / 5, k = .15
        sm.setTransform(1, 0, 0, 1, 0, 0); sm.clearRect(0, 0, 186, 233); sm.setTransform(k, 0, 0, k, -80 + p * 350 - 512 * k, 210 - 1230 * k); tree.passing(sm)
        g.drawImage(small, G.x, G.y, G.w, G.h)
      }
      g.globalAlpha = cleared ? Math.max(0, 1 - (performance.now() - cleared) / 1600) : 1; g.drawImage(frost, G.x, G.y); g.globalAlpha = 1
      g.drawImage(frame, 0, 0, 24, 240, W / 2 - 12, G.y, 24, 240); g.drawImage(frame, 0, 0, 744, 24, G.x, G.y + 240, G.w, 24)
      g.strokeStyle = '#0009'; g.lineWidth = 10; g.strokeRect(G.x, G.y, G.w, G.h)
      g.drawImage(sill, 56, 1214)
      if (cleared) text(g, tree.sent ? C.after : C.plain, W / 2, 1420, `italic 52px ${F.body}`)
      if (tree.sent && tall()) text(g, C.recall, W / 2, 1500, `italic 38px ${F.body}`, '#9c2020')
    },
    down(x, y) {
      if (tree.sent && tall() && y > 1455) { this.recall(); return true } if (cleared || !inside(x, y)) return false; this.rubbing = true; last = null; wipe(x, y); this.dirty = true; return true },
    move(x, y) { if (this.rubbing && !cleared && inside(x, y)) { wipe(x, y); this.dirty = true } },
    up() { this.rubbing = false; last = null },
  }
}
