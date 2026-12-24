import { TICKET as C, NAME } from '../content'
import { W, F, INK, RED, paper, text } from '../kit'
import { stand } from './dolls'
export default function ticket() {
  const stub = g => { // drawn around (0,0) so the robin can carry it
    g.shadowColor = '#0007'; g.shadowBlur = 30; g.shadowOffsetY = 14; g.fillStyle = '#c9a878'; g.fillRect(-400, -270, 800, 540); g.shadowColor = '#0000'; g.shadowOffsetY = 0
    g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(-372, -242, 744, 484); g.lineWidth = 2; g.strokeRect(-358, -228, 716, 456)
    text(g, C.line, 0, -130, `80px ${F.head}`); text(g, C.admit, 0, -60, `44px ${F.head}`, RED); text(g, NAME, 0, 100, `170px ${F.hand}`); text(g, C.date, 0, 190, `italic 40px ${F.body}`)
  }
  return {
    dirty: true, ticket: stub,
    draw(g, stolen) {
      paper(g)
      if (!stolen) { g.save(); g.translate(W / 2, 640); g.rotate(-.05); g.scale(.92, .92); stub(g); g.restore() }
      stand(g, 'her', 400, 1400, .43); stand(g, 'him', 630, 1400, .43)
      text(g, C.note, W / 2, 1480, `italic 44px ${F.body}`)
    },
    down: () => false,
  }
}
