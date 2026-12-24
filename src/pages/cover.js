import { COVER, NAME } from '../content'
import { W, H, F, canvas, grain, text, foil, blob, rng, sfx, buzz } from '../kit'
export default function cover(open) {
  const cloth = canvas(), c = cloth.getContext('2d'), r = rng(9)
  c.fillStyle = '#571019'; c.fillRect(0, 0, W, H)
  for (let y = 0; y < H; y += 3) { c.fillStyle = `rgba(0,0,0,${.05 + r() * .12})`; c.fillRect(0, y, W, 1) }
  for (let x = 0; x < W; x += 3) { c.fillStyle = `rgba(255,190,170,${r() * .05})`; c.fillRect(x, 0, 1, H) }
  grain(c, W, H, 5, .8); blob(c, 250, 300, 900, 'rgba(255,170,110,.14)')
  const S = { x: 512, y: 1150 }
  let broke = 0
  const wax = g => {
    const path = () => { g.beginPath(); for (let a = 0; a < 6.3; a += .08) { const R = 126 * (1 + .055 * Math.sin(5 * a) + .04 * Math.sin(9 * a + 1)); g.lineTo(Math.cos(a) * R, Math.sin(a) * R) } g.closePath() }
    g.shadowColor = '#000b'; g.shadowBlur = 26; g.shadowOffsetY = 12; path()
    const q = g.createRadialGradient(-45, -50, 8, 0, 0, 140); q.addColorStop(0, '#d9534a'); q.addColorStop(.35, '#a11d22'); q.addColorStop(1, '#540a10'); g.fillStyle = q; g.fill(); g.shadowColor = '#0000'
    g.lineWidth = 7; g.strokeStyle = '#4d070d99'; g.beginPath(); g.arc(2, 3, 82, 0, 6.3); g.stroke(); g.strokeStyle = '#e8786a66'; g.beginPath(); g.arc(-2, -2, 82, 0, 6.3); g.stroke()
    text(g, NAME[0], 4, 46, `130px ${F.mast}`, '#3f050a'); text(g, NAME[0], -2, 40, `130px ${F.mast}`, '#c9433c')
  }
  const twine = (g, pts) => { g.lineCap = 'round'; for (const [col, w, dash] of [['#0006', 17, []], ['#b59564', 13, []], ['#6f5530', 13, [3, 9]]]) { g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash); g.beginPath(); g.moveTo(...pts[0]); g.quadraticCurveTo(...pts[1], ...pts[2]); g.stroke() } g.setLineDash([]) }
  return {
    stiff: true, locked: true, dirty: true,
    tick() { if (broke && performance.now() - broke < 1000) this.dirty = true },
    draw(g) {
      g.drawImage(cloth, 0, 0); g.strokeStyle = foil(g, 0, 0, W, H); g.lineWidth = 9; g.strokeRect(52, 52, W - 104, H - 104); g.lineWidth = 2.5; g.strokeRect(78, 78, W - 156, H - 156)
      for (const [x, y] of [[78, 78], [W - 78, 78], [78, H - 78], [W - 78, H - 78]]) { g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillStyle = '#571019'; g.fillRect(-30, -30, 60, 60); g.strokeRect(-30, -30, 60, 60); g.strokeRect(-14, -14, 28, 28); g.restore() }
      text(g, 'A Christmas', W / 2, 330, `148px ${F.mast}`, foil(g, 180, 200, 840, 360)); text(g, 'Book', W / 2, 480, `148px ${F.mast}`, foil(g, 300, 380, 720, 500))
      text(g, COVER.for, W / 2, 640, `italic 52px ${F.body}`, '#e2c98f'); text(g, NAME, W / 2, 830, `190px ${F.hand}`, foil(g, 260, 680, 760, 860))
      const p = broke ? Math.min(1, (performance.now() - broke) / 900) : 0, e = 1 - (1 - p) ** 3
      twine(g, [[-20, S.y - 60], [260, S.y + 40 + e * 160], [S.x - e * 260, S.y + e * 110]]); twine(g, [[S.x + e * 260, S.y + e * 110], [770, S.y - 30 + e * 160], [W + 20, S.y + 50]])
      for (const s of [-1, 1]) { g.save(); g.translate(S.x + s * e * 120, S.y + e * e * 90); g.rotate(s * e * .5); g.beginPath(); const z = [[0, -200], [-14, -90], [12, -30], [-10, 40], [14, 100], [0, 200]]; z.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(s * 220, 200); g.lineTo(s * 220, -200); g.clip(); wax(g); g.restore() }
      if (!broke) text(g, COVER.hint, W / 2, 1390, `italic 46px ${F.body}`, '#e8d3a2')
    },
    down(x, y) {
      if (!this.locked) return false
      if (!broke && Math.hypot(x - S.x, y - S.y) < 230) { broke = performance.now(); sfx.crack(); sfx.music(); buzz([30, 40, 60]); setTimeout(() => { this.locked = false; open() }, 950) }
      return true
    },
  }
}
