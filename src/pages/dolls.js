import { DOLLS as C, NAME } from '../content'
import { W, F, INK, RED, paper, text, canvas, art, artVersion, sfx, buzz, rng } from '../kit'

// placement on the 864x1152 doll frame: id: [slot, x, y, w, h]
const HER = {
  h_coatk: ['outer', 226, 260, 412, 540], h_coatr: ['outer', 226, 260, 412, 545],
  h_sweater: ['top', 238, 268, 388, 330], h_top: ['top', 240, 268, 384, 332],
  h_jeans: ['bottom', 274, 520, 316, 495], h_skirt: ['bottom', 284, 518, 296, 578],
  h_boot1: ['shoes', 316, 770, 232, 332], h_boot2: ['shoes', 314, 868, 236, 234],
  h_scarf: ['neck', 348, 240, 168, 224], h_cap: ['hat', 346, -22, 170, 170],
  h_gold: ['wrist', 562, 542, 58, 40], h_silver: ['wrist', 560, 542, 62, 42],
}
const HIM = {
  m_coat: ['outer', 246, 238, 374, 505], m_jacket: ['outer', 248, 242, 370, 388],
  m_red: ['top', 248, 246, 370, 384], m_blue: ['top', 248, 246, 370, 384],
  m_jeansk: ['bottom', 280, 516, 306, 526], m_jeansb: ['bottom', 280, 516, 306, 526],
  m_boots: ['shoes', 316, 944, 234, 162], m_sneak: ['shoes', 316, 968, 234, 134],
  m_scarf: ['neck', 342, 214, 180, 238], m_cap: ['hat', 344, 0, 180, 152],
}
// garments drawn on w_him2 (raised hand behind head)
const RAISED = {
  m_coat: [202, 182, 424, 558], m_jacket: [198, 192, 430, 428],
  m_red: [206, 178, 414, 444], m_blue: [206, 178, 414, 444],
}
const ORDER_HER = ['bottom', 'shoes', 'top', 'outer', 'neck', 'wrist', 'hat']
const ORDER_HIM = ['shoes', 'bottom', 'top', 'outer', 'neck', 'wrist', 'hat']
const KEY = 'outfits', PAD = 60

export const outfits = { her: {}, him: {} }
try { Object.assign(outfits, JSON.parse(localStorage.getItem(KEY))) } catch {}
export const happy = () => !!(outfits.him.bottom && (outfits.him.top || outfits.him.outer))

// strip only the OUTER baked white die-cut border of a garment so layers sit naturally
const stripped = {}
function cleanGarment(id, img) {
  if (stripped[id]?.src === img.src) return stripped[id].c
  const w = img.width, h = img.height
  const c = canvas(w, h), g = c.getContext('2d', { willReadFrequently: true })
  g.drawImage(img, 0, 0)
  const idata = g.getImageData(0, 0, w, h), d = idata.data
  const bg = (i) => {
    const a = d[i + 3]
    if (a < 180) return true
    const r = d[i], gr = d[i + 1], b = d[i + 2]
    const mx = Math.max(r, gr, b), mn = Math.min(r, gr, b)
    return r >= 206 && gr >= 202 && b >= 194 && (mx - mn) < 28
  }
  const seen = new Uint8Array(w * h)
  const qx = new Int32Array(w * h), qy = new Int32Array(w * h)
  let qh = 0, qt = 0
  const push = (x, y) => {
    const idx = y * w + x
    if (!seen[idx] && bg(idx * 4)) { seen[idx] = 1; qx[qt] = x; qy[qt] = y; qt++ }
  }
  for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1) }
  for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y) }
  while (qh < qt) {
    const x = qx[qh], y = qy[qh]; qh++
    if (x > 0) push(x - 1, y)
    if (x < w - 1) push(x + 1, y)
    if (y > 0) push(x, y - 1)
    if (y < h - 1) push(x, y + 1)
  }
  // 1px soft erode into edge white pixels to remove faint die-cut rim
  for (let i = 0; i < w * h; i++) if (seen[i]) d[i * 4 + 3] = 0
  g.putImageData(idata, 0, 0)
  stripped[id] = { src: img.src, c }
  return c
}

const cache = {}
// composed paper doll with ONE unified die-cut paper outline; reusable on the ride
export function doll(who, smile = who === 'him' && happy()) {
  const o = outfits[who], base = art(who === 'her' ? 'w_her' : smile ? 'w_him2' : 'w_him')
  if (!base) return null
  const id = who + smile, key = JSON.stringify(o) + artVersion
  if (cache[id]?.key === key) return cache[id].c
  const inner = canvas(864, 1152 + PAD), g = inner.getContext('2d')
  const set = who === 'her' ? HER : HIM, order = who === 'her' ? ORDER_HER : ORDER_HIM
  g.save(); g.translate(0, PAD)
  const k = base.width / 864
  const part = (x, y, w, h) => g.drawImage(base, x * k, y * k, w * k, h * k, x, y, w, h)
  const arm = smile && (o.top || o.outer)
  const baseClean = cleanGarment('base_' + who + smile, base)
  const partClean = (x, y, w, h) => g.drawImage(baseClean, x * k, y * k, w * k, h * k, x, y, w, h)

  // base doll body: hide pyjamas cleanly under clothes so shoulders/sleeves never peek out
  const hasTop = !!(o.top || o.outer)
  if (!hasTop && !o.bottom) {
    partClean(0, 0, 864, 1152)
  } else {
    const waist = who === 'her' ? 548 : 540
    if (hasTop) {
      // head + neck only; keep cream pyjama shoulders & sleeves hidden
      partClean(316, 0, 232, who === 'her' ? 286 : 268)
      if (who === 'her') { partClean(190, 505, 130, 195); partClean(544, 505, 130, 195) }
      else {
        if (!arm) partClean(238, 515, 110, 185)
        partClean(528, 515, 110, 185)
      }
    } else {
      partClean(0, 0, 864, waist)
      partClean(0, waist, 318, 150); partClean(548, waist, 316, 150)
    }
    if (!o.bottom) partClean(0, waist, 864, 1152 - waist)
    else if (!o.shoes && o.bottom !== 'h_skirt') partClean(0, 975, 864, 177)
  }

  for (const s of order) {
    const it = o[s]; if (!it) continue
    let [, x, y, w, h] = set[it]
    if (smile && RAISED[it]) [x, y, w, h] = RAISED[it]
    const raw = art('w_' + (smile && RAISED[it] ? it.replace('m_', 'm2_') : it))
    if (!raw) continue
    const img = cleanGarment(it + (smile && RAISED[it] ? '_2' : ''), raw)
    g.save()
    if (it === 'h_jeans' && o.shoes === 'h_boot1') { g.beginPath(); g.rect(0, 0, 864, 795); g.clip() }
    // slight overlap shadow so garments sit layered like hand-cut paper
    g.shadowColor = '#2a150844'; g.shadowBlur = 6; g.shadowOffsetY = 3
    g.drawImage(img, x, y, w, h)
    g.restore()
  }

  // bring his raised hand & fingers cleanly IN FRONT of the sleeve cuff so his arm never looks cut off
  if (arm) {
    g.save()
    g.beginPath()
    g.ellipse(326, 142, 42, 38, -.25, 0, 6.3)
    g.clip()
    partClean(230, 80, 160, 140)
    g.restore()
  }
  g.restore()

  // wrap the whole dressed doll in ONE cohesive cream die-cut paper border
  const out = cache[id]?.c || canvas(864, 1152 + PAD), og = out.getContext('2d')
  og.clearRect(0, 0, out.width, out.height)
  const sil = canvas(864, 1152 + PAD), sg = sil.getContext('2d')
  sg.drawImage(inner, 0, 0)
  sg.globalCompositeOperation = 'source-in'
  sg.fillStyle = '#f5eedc'
  sg.fillRect(0, 0, sil.width, sil.height)
  const R = 11
  for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8
    og.drawImage(sil, Math.cos(a) * R, Math.sin(a) * R)
  }
  og.drawImage(inner, 0, 0)
  cache[id] = { c: out, key }
  return out
}

// (cx, fy) = feet; s = scale of the doll frame
export function stand(g, who, cx, fy, s, rot = 0, sy = 1) {
  const c = doll(who); if (!c) return
  g.save(); g.translate(cx, fy); g.rotate(rot); g.scale(s * (2 - sy), s * sy)
  g.shadowColor = '#0006'; g.shadowBlur = 18; g.shadowOffsetX = 8; g.shadowOffsetY = 10
  g.drawImage(c, -432, -1096 - PAD); g.restore()
}

// realistic birchwood popsicle/craft stick behind each puppet
function drawStick(g, x0, y0, x1, y1, width = 34, dim = false) {
  const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy), ang = Math.atan2(dy, dx)
  g.save(); g.translate(x0, y0); g.rotate(ang)
  g.shadowColor = '#0007'; g.shadowBlur = 14; g.shadowOffsetX = 4; g.shadowOffsetY = 8
  const grad = g.createLinearGradient(0, -width / 2, 0, width / 2)
  grad.addColorStop(0, dim ? '#a6875c' : '#d8b787')
  grad.addColorStop(.35, dim ? '#b8986a' : '#e5c898')
  grad.addColorStop(.8, dim ? '#8c6e44' : '#be9866')
  grad.addColorStop(1, dim ? '#6e5331' : '#967247')
  g.fillStyle = grad
  const r = width / 2
  g.beginPath()
  g.moveTo(0, -r); g.lineTo(len, -r); g.arc(len, 0, r, -Math.PI / 2, Math.PI / 2)
  g.lineTo(0, r); g.arc(0, 0, r, Math.PI / 2, -Math.PI / 2); g.closePath(); g.fill()
  g.shadowColor = '#0000'
  // subtle wood grain lines
  g.strokeStyle = 'rgba(92,56,24,.18)'; g.lineWidth = 1.6
  for (let i = -1; i <= 1; i++) {
    g.beginPath(); g.moveTo(12, i * 7); g.bezierCurveTo(len * .35, i * 7 + 3, len * .7, i * 7 - 3, len - 12, i * 7); g.stroke()
  }
  g.restore()
}

// torn masking tape strip
function drawTape(g, x, y, w, h, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot)
  g.fillStyle = 'rgba(232,216,174,.78)'; g.shadowColor = '#0004'; g.shadowBlur = 6; g.shadowOffsetY = 3
  g.beginPath()
  g.moveTo(-w / 2, -h / 2)
  g.lineTo(w / 2, -h / 2 + 2)
  g.lineTo(w / 2 - 4, 0); g.lineTo(w / 2 + 1, h / 2 - 2)
  g.lineTo(-w / 2, h / 2)
  g.lineTo(-w / 2 + 4, 0)
  g.closePath(); g.fill()
  g.restore()
}

// brass pin / split-pin brad
function drawPin(g, x, y, r = 9) {
  g.save()
  g.shadowColor = '#0007'; g.shadowBlur = 5; g.shadowOffsetY = 3
  const q = g.createRadialGradient(x - r * .3, y - r * .3, 1, x, y, r)
  q.addColorStop(0, '#fff2be'); q.addColorStop(.55, '#c49849'); q.addColorStop(1, '#6b4c1c')
  g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill()
  g.restore()
}

// pre-rendered torn kraft scrapbook sheet for the wardrobe tray
let scrapBg
function getScrap() {
  if (scrapBg) return scrapBg
  scrapBg = canvas(968, 430)
  const g = scrapBg.getContext('2d'), r = rng(19)
  // torn-edge silhouette
  const path = () => {
    g.beginPath()
    const j = () => (r() - .5) * 9
    g.moveTo(14, 18)
    for (let x = 24; x <= 944; x += 28) g.lineTo(x, 16 + j())
    for (let y = 26; y <= 406; y += 26) g.lineTo(952 + j(), y)
    for (let x = 944; x >= 24; x -= 28) g.lineTo(x, 412 + j())
    for (let y = 406; y >= 26; y -= 26) g.lineTo(14 + j(), y)
    g.closePath()
  }
  g.save()
  g.shadowColor = '#0006'; g.shadowBlur = 18; g.shadowOffsetY = 10
  path(); g.fillStyle = '#efe3c6'; g.fill()
  g.restore()
  g.save(); path(); g.clip()
  // faint ruled/vintage linen texture
  g.fillStyle = 'rgba(130,92,48,.06)'
  for (let y = 28; y < 420; y += 24) g.fillRect(0, y, 968, 1)
  for (let x = 0; x < 968; x += 12) if (r() < .25) g.fillRect(x, 0, 2, 430)
  // subtle edge darkening
  const v = g.createRadialGradient(484, 215, 220, 484, 215, 520)
  v.addColorStop(0, '#0000'); v.addColorStop(1, 'rgba(95,60,25,.18)')
  g.fillStyle = v; g.fillRect(0, 0, 968, 430)
  g.restore()
  // red-brown stitched scrapbook border
  g.save(); path(); g.strokeStyle = 'rgba(125,38,34,.35)'; g.lineWidth = 2; g.setLineDash([8, 7]); g.stroke(); g.restore()
  return scrapBg
}

export default function dolls() {
  // dolls angled slightly inward to form a charming V on sticks
  const X = { her: 292, him: 732 }, FY = 958, BASE_S = .73
  let who = 'her', held = null, frame = 0, line = ''
  const popped = { her: -9, him: -9 }
  const now = () => performance.now() / 1000
  const ids = () => Object.keys(who === 'her' ? HER : HIM)
  // 2 rows of up to 6 hanging garments along twine clotheslines inside the scrapbook sheet
  const cell = i => [44 + (i % 6) * 156, 1084 + Math.floor(i / 6) * 190, 148, 178]

  const thumb = (g, id, cx, cy, max, rot) => {
    const i = art('w_' + id); if (!i) return
    const k = Math.min(max / i.width, max * 1.15 / i.height, 1.45)
    g.save(); g.translate(cx, cy); g.rotate(rot)
    g.shadowColor = '#0006'; g.shadowBlur = 10; g.shadowOffsetY = 6
    g.drawImage(i, -i.width * k / 2, -i.height * k / 2, i.width * k, i.height * k)
    g.restore()
  }

  const wear = (id, toggle) => {
    const set = who === 'her' ? HER : HIM, o = outfits[who], slot = set[id][0], was = happy()
    if (toggle && o[slot] === id) delete o[slot]
    else {
      o[slot] = id
      if (slot === 'outer' && id === 'm_jacket') delete o.top
      if (slot === 'top' && o.outer === 'm_jacket') delete o.outer
    }
    popped[who] = now(); sfx.rustle(); buzz(16)
    if (!was && happy()) { line = C.smile; sfx.chime(); popped.him = now() }
    try { localStorage.setItem(KEY, JSON.stringify(outfits)) } catch {}
  }

  // draw one puppet mounted on an angled wooden craft stick
  const drawPuppet = (g, w, t) => {
    const active = w === who, sign = w === 'her' ? -1 : 1
    const age = t - popped[w]
    const pop = age < .5 ? [.94, 1.06, .98, 1.02, .99, 1][Math.floor(age * 12)] : 1
    const s = BASE_S * (active ? 1.04 : .94) * pop
    const lift = active ? -26 : 6
    const cx = X[w], fy = FY + lift
    // angled V sticks converging toward center bottom
    const baseTilt = sign * .065
    const wobble = Math.sin(Math.floor(t * 3) + (w === 'him' ? 2 : 0)) * (active ? .012 : .007)
    const rot = baseTilt + wobble
    const stickBotX = 512 + sign * 78, stickBotY = 1048
    const stickTopX = cx - sign * 8, stickTopY = fy - 420 * s

    g.save()
    if (!active) g.globalAlpha = .78
    drawStick(g, stickBotX, stickBotY, stickTopX, stickTopY, active ? 32 : 28, !active)
    // masking tape X holding the paper cutout onto the stick back
    drawTape(g, cx + sign * 18, fy - 120 * s, 54, 18, .35)
    if (active) {
      const q = g.createRadialGradient(cx, fy - 330 * s, 35, cx, fy - 330 * s, 300)
      q.addColorStop(0, '#fff4cfbb'); q.addColorStop(1, '#fff4cf00')
      g.fillStyle = q; g.fillRect(cx - 300, fy - 330 * s - 300, 600, 600)
    }
    stand(g, w, cx, fy, s, rot, 1)
    g.restore()

    // pinned name tag near bottom of each stick so selection is crystal clear
    const tagX = cx + sign * 24, tagY = 1002 + (active ? -6 : 4)
    const label = w === 'her' ? NAME : 'Him'
    g.save(); g.translate(tagX, tagY); g.rotate(sign * -.04)
    g.shadowColor = '#0005'; g.shadowBlur = 7; g.shadowOffsetY = 4
    g.fillStyle = active ? '#faf2dc' : '#ddd0b2'
    g.fillRect(-66, -24, 132, 46)
    g.shadowColor = '#0000'
    g.strokeStyle = active ? RED : 'rgba(60,40,20,.35)'; g.lineWidth = active ? 3 : 1.5
    g.strokeRect(-62, -20, 124, 38)
    text(g, label, 0, 11, `${active ? 38 : 33}px ${F.hand}`, active ? RED : '#5a4a3a')
    if (active) { // vermilion red-pencil circle underline cue
      g.strokeStyle = RED; g.lineWidth = 3; g.beginPath()
      g.moveTo(-48, 28); g.quadraticCurveTo(0, 34, 48, 26); g.stroke()
    }
    drawPin(g, -54, -14, 5.5)
    g.restore()
  }

  return {
    dirty: true,
    get done() { return happy() && !!outfits.her.bottom },
    tick() { const f = Math.floor(now() * 12); if (f !== frame) { frame = f; this.dirty = f % 2 === 0 || !!held } },
    draw(g) {
      const t = Math.floor(now() * 12) / 12
      paper(g, '#e3cfa6')
      text(g, C.title, W / 2, 108, `92px ${F.mast}`)
      text(g, line || C.prompt[who], W / 2, 168, `italic 40px ${F.body}`, INK)

      // draw inactive doll first so active doll overlaps cleanly in front
      const order = who === 'her' ? ['him', 'her'] : ['her', 'him']
      for (const w of order) drawPuppet(g, w, t)

      // wooden puppet-stage rail across bottom where the V sticks tuck behind
      g.save()
      g.shadowColor = '#0006'; g.shadowBlur = 10; g.shadowOffsetY = 4
      g.fillStyle = '#4e2d1a'; g.fillRect(46, 1018, W - 92, 16)
      g.fillStyle = '#73482b'; g.fillRect(46, 1018, W - 92, 5)
      g.restore()

      // scrapbook wardrobe sheet pinned with masking tape & sagging twine clotheslines
      g.drawImage(getScrap(), 28, 1044)
      drawTape(g, 82, 1054, 86, 26, -.42)
      drawTape(g, 942, 1056, 86, 26, .38)

      // small torn tab naming the open trunk
      g.save(); g.translate(184, 1052); g.rotate(-.025)
      g.fillStyle = '#8b2424'; g.fillRect(-78, -18, 156, 36)
      text(g, who === 'her' ? 'her trunk' : 'his trunk', 0, 9, `italic 26px ${F.body}`, '#f5e8c8')
      g.restore()

      // two sagging twine strings holding the clothes swatches
      for (const sy of [1096, 1286]) {
        g.save()
        g.strokeStyle = '#7c5d37'; g.lineWidth = 3.2
        g.beginPath(); g.moveTo(46, sy); g.quadraticCurveTo(W / 2, sy + 20, W - 46, sy); g.stroke()
        drawPin(g, 46, sy, 8); drawPin(g, W - 46, sy, 8)
        g.restore()
      }

      ids().forEach((id, i) => {
        const [x, y, w, h] = cell(i), on = Object.values(outfits[who]).includes(id)
        const cx = x + w / 2, cy = y + h / 2 + 8, tilt = Math.sin(i * 5.7) * .06
        const pinY = (i < 6 ? 1096 : 1286) + Math.sin((cx - 46) / (W - 92) * Math.PI) * 16

        if (on) {
          g.save(); g.translate(cx, cy); g.rotate(tilt)
          g.fillStyle = 'rgba(184,146,74,.28)'; g.fillRect(-60, -68, 120, 140)
          g.strokeStyle = RED; g.lineWidth = 3.5; g.beginPath()
          g.ellipse(0, 2, 66, 74, -.06, 0, 6.3); g.stroke()
          g.restore()
        }
        if (held?.id !== id) thumb(g, id, cx, cy, 126, tilt)
        // tiny wooden clothespin clipping item onto the twine
        g.save(); g.translate(cx, pinY - 6); g.rotate(tilt * .6)
        g.fillStyle = '#c8a16b'; g.fillRect(-5, -10, 10, 28)
        g.strokeStyle = '#6f502a'; g.lineWidth = 1.5; g.strokeRect(-5, -10, 10, 28)
        g.fillStyle = '#5a4326'; g.fillRect(-5, 3, 10, 3)
        g.restore()
      })

      text(g, C.hint, W / 2, 1502, `italic 30px ${F.body}`, '#3a2c22')
      if (held) thumb(g, held.id, held.x, held.y - 40, 224, Math.sin(t * 23) * .09)
    },
    down(x, y) {
      this.dirty = true
      const i = ids().findIndex((_, i) => { const [a, b, w, h] = cell(i); return x > a && x < a + w && y > b && y < b + h })
      if (i >= 0) { held = { id: ids()[i], x, y, sx: x, sy: y }; buzz(8); return true }
      // tap either doll OR its pinned name tag to switch
      if (y > 220 && y < 1036 && x > 70 && x < 954) {
        const w = x < 512 ? 'her' : 'him'
        if (w !== who) { who = w; line = ''; popped[w] = now(); sfx.wipe(); return true }
      }
      return false
    },
    move(x, y) { if (held) { held.x = x; held.y = y; this.dirty = true } },
    up() {
      if (!held) return
      const { id, x, y, sx, sy } = held; held = null; this.dirty = true
      if (Math.hypot(x - sx, y - sy) < 30) wear(id, true)
      else if (y < 1044) wear(id, false)
    },
  }
}
