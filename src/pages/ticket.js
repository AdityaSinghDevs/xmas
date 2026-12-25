import { TICKET as C, NAME, RIDE } from '../content'
import { W, F, INK, RED, paper, text, art, sfx, buzz } from '../kit'
import { stand } from './dolls'
export default function ticket() {
  const stub = g => { // drawn around (0,0) so the robin can carry it
    g.shadowColor = '#0007'; g.shadowBlur = 30; g.shadowOffsetY = 14; g.fillStyle = '#c9a878'; g.fillRect(-400, -270, 800, 540); g.shadowColor = '#0000'; g.shadowOffsetY = 0
    g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(-372, -242, 744, 484); g.lineWidth = 2; g.strokeRect(-358, -228, 716, 456)
    text(g, C.line, 0, -130, `80px ${F.head}`); text(g, C.admit, 0, -60, `44px ${F.head}`, RED); text(g, NAME, 0, 100, `170px ${F.hand}`); text(g, `${C.date}  ·  ${C.dest}`, 0, 188, `italic 33px ${F.body}`, INK, 'center', 600)
  }
  // punch, then pull the cord: the whistle starts the leap
  let punched = 0, pull = 0, from = null, gone = false
  const now = () => performance.now() / 1000
  return {
    dirty: true, ticket: stub, locked: false, depart: null,
    tick() { if (punched && !gone) this.dirty = true },
    get cue() { return gone ? '' : punched ? (now() - punched > .7 ? RIDE.whistle : '') : RIDE.punch },
    draw(g, stolen) {
      paper(g)
      if (!stolen) {
        g.save(); g.translate(W / 2, 640); g.rotate(-.05); g.scale(.92, .92); stub(g)
        if (punched) { g.fillStyle = '#1b100c'; g.beginPath(); g.arc(290, -165, 30, 0, 6.3); g.fill(); g.lineWidth = 4; g.strokeStyle = '#0006'; g.stroke() }
        g.restore()
        const p = art('punch'), a = punched ? now() - punched : 9
        if (p && a < .9) { const k = 420 / p.width, d = a < .25 ? 1 - a / .25 : Math.min(1, (a - .25) / .5); g.drawImage(p, 760 + d * 240, 420 - d * 200, p.width * k, p.height * k) }
      }
      stand(g, 'her', 400, 1400, .43); stand(g, 'him', 630, 1400, .43)
      const w = art('whistle')
      if (w && punched && now() - punched > .7) { const h = 640, ww = h * w.width / w.height, drop = Math.min(1, (now() - punched - .7) * 2); g.drawImage(w, 800, -h * (1 - drop) - 40 + pull, ww, h) }
      text(g, C.note, W / 2, 1480, `italic 44px ${F.body}`)
    },
    down(x, y) {
      if (!punched) { if (this.stolen || Math.abs(x - 512) > 400 || Math.abs(y - 640) > 260) return false; punched = now(); sfx.crack(); buzz([40, 30, 20]); this.dirty = true; return true }
      if (x > 640 && y < 720) { from = y; return true }
      return false
    },
    move(x, y) { if (from !== null) { pull = Math.max(0, Math.min(150, y - from)); this.dirty = true } },
    up() { if (from === null) return; from = null; if (!gone) { gone = true; pull = 0; sfx.whistle(); buzz([60, 40, 120]); this.depart?.() } },
  }
}
