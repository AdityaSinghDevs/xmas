import { DOLLS as C } from '../content'
import { W, F, INK, paper, text, canvas, art, artVersion, sfx, buzz } from '../kit'
// placement on the 864x1152 doll frame: id: [slot, x, y, w, h]
const HER = { h_coatk: ['outer', 244, 283, 374, 500], h_coatr: ['outer', 244, 283, 374, 505], h_sweater: ['top', 251, 290, 360, 302], h_top: ['top', 256, 290, 350, 305],
  h_jeans: ['bottom', 281, 530, 300, 478], h_skirt: ['bottom', 292, 528, 280, 566], h_boot1: ['shoes', 322, 772, 218, 326], h_boot2: ['shoes', 318, 868, 226, 232],
  h_scarf: ['neck', 354, 258, 154, 205], h_cap: ['hat', 353, -25, 156, 158], h_gold: ['wrist', 566, 548, 52, 36], h_silver: ['wrist', 564, 548, 56, 38] }
const HIM = { m_coat: ['outer', 262, 255, 342, 470], m_jacket: ['outer', 262, 255, 342, 356], m_red: ['top', 262, 258, 342, 356], m_blue: ['top', 262, 258, 342, 356],
  m_jeansk: ['bottom', 288, 525, 292, 495], m_jeansb: ['bottom', 288, 525, 292, 495], m_boots: ['shoes', 316, 930, 236, 172], m_sneak: ['shoes', 316, 955, 236, 142],
  m_scarf: ['neck', 350, 228, 166, 225], m_cap: ['hat', 352, 3, 164, 140] }
// same tops for the hand-behind-head pose
const RAISED = { m_coat: [231, 222, 373, 503], m_jacket: [223, 230, 382, 381], m_red: [236, 211, 368, 403], m_blue: [236, 211, 368, 403] }
const ORDER = ['bottom', 'shoes', 'top', 'outer', 'neck', 'wrist', 'hat'], KEY = 'outfits', PAD = 60
export const outfits = { her: {}, him: {} }
try { Object.assign(outfits, JSON.parse(localStorage.getItem(KEY))) } catch {}
export const happy = () => !!(outfits.him.bottom && (outfits.him.top || outfits.him.outer))
const cache = {}
// composed paper doll; reusable on the ride and anywhere else
export function doll(who, smile = who === 'him' && happy()) {
  const o = outfits[who], base = art(who === 'her' ? 'w_her' : smile ? 'w_him2' : 'w_him')
  if (!base) return null
  const id = who + smile, key = JSON.stringify(o) + artVersion
  if (cache[id]?.key === key) return cache[id].c
  const c = cache[id]?.c || canvas(864, 1152 + PAD), g = c.getContext('2d'), set = who === 'her' ? HER : HIM
  g.clearRect(0, 0, c.width, c.height); g.save(); g.translate(0, PAD)
  const k = base.width / 864, part = (x, y, w, h) => g.drawImage(base, x * k, y * k, w * k, h * k, x, y, w, h)
  const arm = smile && (o.top || o.outer) // the garment brings its own raised arm
  if (!o.bottom) { if (arm) { part(0, 0, 864, 150); part(318, 150, 546, 410); part(0, 560, 864, 592) } else part(0, 0, 864, 1152) }
  else { // hide pyjama legs under real clothes; keep hands and feet
    const waist = 560
    if (arm) { part(0, 0, 864, 150); part(318, 150, 546, waist - 150) } else part(0, 0, 864, waist)
    part(0, waist, 318, 130); part(548, waist, 316, 130)
    if (!o.shoes && o.bottom !== 'h_skirt') part(0, 975, 864, 177)
  }
  for (const s of ORDER) {
    const it = o[s]; if (!it) continue
    let [, x, y, w, h] = set[it]; if (smile && RAISED[it]) [x, y, w, h] = RAISED[it]
    const img = art('w_' + (smile && RAISED[it] ? it.replace('m_', 'm2_') : it))
    if (img) { g.save(); if (it === 'h_jeans' && o.shoes === 'h_boot1') { g.beginPath(); g.rect(0, 0, 864, 800); g.clip() } g.shadowColor = '#3a1d0a55'; g.shadowBlur = 9; g.shadowOffsetY = 6; g.drawImage(img, x, y, w, h); g.restore() }
  }
  g.restore(); cache[id] = { c, key }; return c
}
// (cx, fy) = feet; s = scale of the doll frame
export function stand(g, who, cx, fy, s, rot = 0, sy = 1) {
  const c = doll(who); if (!c) return
  g.save(); g.translate(cx, fy); g.rotate(rot); g.scale(s * (2 - sy), s * sy)
  g.shadowColor = '#0006'; g.shadowBlur = 18; g.shadowOffsetX = 8; g.shadowOffsetY = 10
  g.drawImage(c, -432, -1096 - PAD); g.restore()
}
export default function dolls() {
  const X = { her: 278, him: 746 }, FY = 988, S = .76
  let who = 'her', held = null, frame = 0, line = ''
  const popped = { her: -9, him: -9 }
  const now = () => performance.now() / 1000, ids = () => Object.keys(who === 'her' ? HER : HIM)
  const cell = i => [32 + (i % 6) * 160, 1070 + Math.floor(i / 6) * 204, 152, 194]
  const thumb = (g, id, cx, cy, max, rot) => {
    const i = art('w_' + id); if (!i) return
    const k = Math.min(max / i.width, max * 1.15 / i.height, 1.6)
    g.save(); g.translate(cx, cy); g.rotate(rot); g.shadowColor = '#0007'; g.shadowBlur = 10; g.shadowOffsetY = 7; g.drawImage(i, -i.width * k / 2, -i.height * k / 2, i.width * k, i.height * k); g.restore()
  }
  const wear = (id, toggle) => {
    const set = who === 'her' ? HER : HIM, o = outfits[who], slot = set[id][0], was = happy()
    if (toggle && o[slot] === id) delete o[slot]
    else {
      o[slot] = id
      if (slot === 'outer' && id === 'm_jacket') delete o.top // it has its own shirt
      if (slot === 'top' && o.outer === 'm_jacket') delete o.outer
    }
    popped[who] = now(); sfx.rustle(); buzz(16)
    if (!was && happy()) { line = C.smile; sfx.chime(); popped.him = now() }
    try { localStorage.setItem(KEY, JSON.stringify(outfits)) } catch {}
  }
  return {
    dirty: true,
    get done() { return happy() && !!outfits.her.bottom },
    tick() { const f = Math.floor(now() * 12); if (f !== frame) { frame = f; this.dirty = f % 2 === 0 || !!held } }, // stop-motion cadence
    draw(g) {
      const t = Math.floor(now() * 12) / 12
      paper(g, '#e3cfa6')
      text(g, C.title, W / 2, 112, `92px ${F.mast}`); text(g, line || C.prompt[who], W / 2, 174, `italic 40px ${F.body}`)
      g.fillStyle = '#5b3520'; g.fillRect(40, FY - 4, W - 80, 18); g.fillStyle = '#0003'; g.fillRect(40, FY + 14, W - 80, 10)
      for (const w of ['her', 'him']) {
        const age = t - popped[w], pop = age < .5 ? [.94, 1.05, .98, 1.02, .99, 1][Math.floor(age * 12)] : 1
        if (w === who) { const q = g.createRadialGradient(X[w], 620, 40, X[w], 620, 330); q.addColorStop(0, '#fff4cc99'); q.addColorStop(1, '#fff4cc00'); g.fillStyle = q; g.fillRect(X[w] - 330, 290, 660, 660) }
        stand(g, w, X[w], FY, S, Math.sin(Math.floor(t * 3) + (w === 'him' ? 2 : 0)) * .006, pop)
      }
      g.fillStyle = '#6d2b2b'; g.fillRect(20, 1052, W - 40, 430)
      ids().forEach((id, i) => {
        const [x, y, w, h] = cell(i), on = Object.values(outfits[who]).includes(id)
        g.fillStyle = on ? '#b8924a' : '#eadcb8'; g.fillRect(x, y, w, h)
        if (held?.id !== id) thumb(g, id, x + w / 2, y + h / 2, 132, Math.sin(i * 7) * .04)
      })
      text(g, C.hint, W / 2, 1520, `italic 30px ${F.body}`)
      if (held) thumb(g, held.id, held.x, held.y - 40, 230, Math.sin(t * 23) * .09)
    },
    down(x, y) {
      this.dirty = true
      const i = ids().findIndex((_, i) => { const [a, b, w, h] = cell(i); return x > a && x < a + w && y > b && y < b + h })
      if (i >= 0) { held = { id: ids()[i], x, y, sx: x, sy: y }; buzz(8); return true }
      if (y > 230 && y < FY && x > 90 && x < 934) { const w = x < 512 ? 'her' : 'him'; if (w !== who) { who = w; line = ''; popped[w] = now(); sfx.wipe(); return true } }
      return false
    },
    move(x, y) { if (held) { held.x = x; held.y = y; this.dirty = true } },
    up() {
      if (!held) return
      const { id, x, y, sx, sy } = held; held = null; this.dirty = true
      if (Math.hypot(x - sx, y - sy) < 30) wear(id, true)
      else if (y < 1050) wear(id, false)
    },
  }
}
