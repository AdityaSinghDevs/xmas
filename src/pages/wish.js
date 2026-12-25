import { WISH as C } from '../content'
import { W, F, INK, RED, paper, text, wrap, art, sfx, buzz } from '../kit'
// a sprig of her tree; she picks a wish, the tag swings over and ties itself on
export default function wish() {
  let picked = '', at = 0, from = [512, 900]
  try { picked = localStorage.getItem('wish') || '' } catch {}
  const box = i => [90 + (i % 2) * 432, 900 + Math.floor(i / 2) * 190, 412, 160]
  const tag = (g, s, x, y, w, h, rot) => {
    g.save(); g.translate(x, y); g.rotate(rot); g.shadowColor = '#0008'; g.shadowBlur = 14; g.shadowOffsetY = 8; g.fillStyle = '#efe3c6'
    g.beginPath(); g.moveTo(-w / 2 + 34, -h / 2); g.lineTo(w / 2, -h / 2); g.lineTo(w / 2, h / 2); g.lineTo(-w / 2 + 34, h / 2); g.lineTo(-w / 2, 0); g.closePath(); g.fill(); g.shadowColor = '#0000'
    g.fillStyle = '#b8924a'; g.beginPath(); g.arc(-w / 2 + 30, 0, 9, 0, 6.3); g.fill()
    wrap(g, s, 16, s.length > 18 ? -8 : 16, w - 90, 52, `54px ${F.hand}`, INK); g.restore()
  }
  const choose = (s, p) => { picked = s; from = p; at = performance.now(); try { localStorage.setItem('wish', s) } catch {} sfx.rustle(); setTimeout(sfx.chime, 700); buzz(18); api.dirty = true }
  const own = () => { // a slip to write on
    const f = document.body.appendChild(document.createElement('input'))
    f.maxLength = 32; f.placeholder = C.own; f.style.cssText = `position:fixed;left:8vw;right:8vw;top:18vh;width:84vw;box-sizing:border-box;padding:16px;font:italic 22px ${F.body};background:#efe3c6;border:3px double #231a1b;text-align:center;box-shadow:0 14px 40px #000b;z-index:9`
    const end = () => { const v = f.value.trim(); if (!f.isConnected) return; f.remove(); if (v) choose(v, [512, 1330]) }
    f.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') end() }; f.onblur = end; f.focus()
  }
  const api = {
    dirty: true,
    get done() { return !!picked },
    get cue() { return picked ? '' : C.prompt },
    tick() { if (performance.now() - at < 2600) this.dirty = true },
    draw(g) {
      paper(g)
      text(g, C.title, W / 2, 170, `104px ${F.mast}`)
      const b = art('fir_branch')
      if (b) { g.save(); g.shadowColor = '#0006'; g.shadowBlur = 20; g.shadowOffsetY = 16; g.drawImage(b, 120, 300, 800, 800 * b.height / b.width); g.restore() }
      if (picked) {
        const p = at ? Math.min(1, (performance.now() - at) / 800) : 1, e = 1 - (1 - p) ** 3, t = (performance.now() - at) / 1000
        const x = from[0] + (512 - from[0]) * e, y = from[1] + (720 - from[1]) * e - Math.sin(p * 3.14) * 120, swing = at && p === 1 ? Math.sin(t * 7) * .16 * Math.max(0, 1 - (t - .8) / 1.8) : 0
        g.strokeStyle = '#c4232c'; g.lineWidth = 6; g.beginPath(); g.moveTo(530, 520); g.quadraticCurveTo(x - 200, (520 + y) / 2, x - 175, y); g.stroke()
        tag(g, picked, x, y, 420, 180, -.05 + swing)
        text(g, C.done, W / 2, 960, `italic 42px ${F.body}`, RED)
      }
      C.options.forEach((s, i) => { const [x, y, w, h] = box(i); if (s !== picked) tag(g, s, x + w / 2, y + h / 2 + 90, w, h, (i % 2 ? 1 : -1) * .025) })
      text(g, '✒ ' + C.own, W / 2, 1390, `italic 40px ${F.body}`, RED)
    },
    down(x, y) {
      const i = C.options.findIndex((_, i) => { const [a, b, w, h] = box(i); return x > a && x < a + w && y > b + 90 && y < b + 90 + h })
      if (i >= 0) { choose(C.options[i], [x, y]); return true }
      if (y > 1340 && y < 1430 && x > 250 && x < 774) { setTimeout(own, 30); return true }
      return false
    },
  }
  return api
}
