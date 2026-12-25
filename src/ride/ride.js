import { museum } from './museum'
// chapters: leap -> station (needle) -> ride legs and stops -> end -> finale. The song is the clock for all of it.
import * as THREE from 'three'
import { RIDE, FINALE, NAME, SONG, CUES } from '../content'
import { song as player } from './song'
import { F, sfx, buzz, wake, canvas, foil } from '../kit'
import { world, tex, radial } from './world'
import { SHOPS } from './shops'
import { LIGHTS, W2, K, START } from './path'

const S = K / .34
// seconds after the peak -> cue sheet time
const cue = f => { for (let i = 1; i < CUES.length; i++) { const [a, x] = CUES[i - 1], [b, y] = CUES[i]; if (f <= b) return x + (y - x) * (f - a) / (b - a) } const [a, x] = CUES.at(-1); return x + f - a }
const ease = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v) }
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)

function words() {
  const css = document.createElement('style')
  css.textContent = `.w{-webkit-text-stroke:3px #0b0f1ecc;paint-order:stroke fill;position:fixed;left:6vw;right:6vw;text-align:center;pointer-events:none;color:#f8e8c2;text-shadow:0 2px 10px #000,0 0 26px #000;opacity:0;transform:translateY(12px);transition:opacity .7s,transform .7s}.w.on{opacity:1;transform:none}
  .t{top:calc(env(safe-area-inset-top) + 5vh);font:clamp(26px,7vw,46px) ${F.mast}}.l{top:calc(env(safe-area-inset-top) + 13vh);font:italic clamp(18px,4.8vw,26px) ${F.body}}.h{bottom:calc(env(safe-area-inset-bottom) + 5vh);font:italic clamp(16px,4.2vw,22px) ${F.body}}
  .g{left:50%;right:auto;bottom:calc(env(safe-area-inset-bottom) + 4vh);width:min(84vw,400px);box-sizing:border-box;padding:18px;background:#e8dcbc;color:#231a1b;text-shadow:none;border:3px double #231a1b;box-shadow:0 14px 34px #000b;-webkit-text-stroke:0;transform:translate(-50%,40px) rotate(-1.5deg);font:italic clamp(18px,4.8vw,24px)/1.45 ${F.body}}.g.on{transform:translate(-50%,0) rotate(-1.5deg)}.g b{display:block;font:400 30px ${F.mast};border-bottom:1px solid;margin-bottom:8px}`
  document.head.append(css)
  const el = c => { const d = document.body.appendChild(document.createElement('div')); d.className = 'w ' + c; return d }
  const nodes = { t: el('t'), l: el('l'), h: el('h'), g: el('g') }
  return (k, s = '') => { const n = nodes[k]; if (n.dataset.s === s) return; n.dataset.s = s; n.classList.remove('on'); if (s) setTimeout(() => { if (n.dataset.s !== s) return; if (k === 'g') n.innerHTML = s; else n.textContent = s; n.classList.add('on') }, n.textContent ? 350 : 30) }
}

export async function startRide(renderer) {
  const Q = new URLSearchParams(location.search)
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#0b1020'); scene.fog = new THREE.Fog('#141d33', 14, 55)
  const camera = new THREE.PerspectiveCamera(62, 1, .1, 1500)
  const w = await world(scene, SHOPS), say = words()
  const el = renderer.domElement
  const resize = () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.fov = camera.aspect < 1 ? 62 : 50; camera.updateProjectionMatrix() }
  addEventListener('resize', resize); resize()

  const song = player('war-is-over.mp3')
  sfx.hush()

  // paper dolls on the platforms. Him, with his lantern, is already waiting at the next one (he never has to
  // out-walk a train); she steps down at each stop. Both move on a 12 fps clock.
  const lantern = new THREE.Group(), brass = new THREE.MeshBasicMaterial({ color: 0xb8924a }), dark = new THREE.MeshBasicMaterial({ color: 0x6b5026 })
  const part = (geo, m, y) => { const o = new THREE.Mesh(geo, m); o.position.y = y; lantern.add(o); return o }
  const turned = pts => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 8)
  part(new THREE.TorusGeometry(.06, .009, 6, 20), brass, -.06)
  part(turned([[0, .09], [.035, .08], [.05, .05], [.14, 0], [.125, -.015]]), brass, -.21)
  part(new THREE.CylinderGeometry(.095, .08, .22, 8, 1, true), new THREE.MeshBasicMaterial({ color: 0xffc56a, transparent: true, opacity: .55, side: THREE.DoubleSide, depthWrite: false }), -.33)
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .4; part(new THREE.CylinderGeometry(.008, .008, .23, 5), dark, -.33).position.set(Math.sin(a) * .097, -.33, Math.cos(a) * .097) }
  part(turned([[0, -.05], [.09, -.045], [.12, -.02], [.085, .012], [0, .012]]), dark, -.45)
  part(new THREE.SphereGeometry(.022, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfff1c4 }), -.35).scale.y = 2
  const lampGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('255,190,90'), blending: THREE.AdditiveBlending, depthWrite: false })); lampGlow.scale.setScalar(1.5)
  scene.add(lantern, lampGlow)
  const people = {}
  function person(who, spot, t, born = 9) {
    let m = people[who]
    if (!m) {
      const d = w.doll(who); if (!d) return null
      const h = who === 'him' ? 2.15 : 2
      const geo = new THREE.PlaneGeometry(h * d.width / d.height, h); geo.translate(0, h / 2, 0)
      m = people[who] = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex(d), alphaTest: .4, side: THREE.DoubleSide })); scene.add(m)
    }
    m.visible = !!spot; if (!spot) return m
    const k = Math.min(1, Math.floor(born * 12) / 12 / .5)
    m.position.copy(spot); m.position.y += Math.sin(k * Math.PI) * .45
    m.rotation.set(0, w.facing(spot.x, spot.z, camera.position.x, camera.position.z), Math.sin(Math.floor(t * 12) / 12 * 2.2 + (who === 'him' ? 0 : 2)) * .035)
    return m
  }
  const hisSpot = V(), herSpot = V()
  if (import.meta.env.DEV) window.__dolls = () => ({ dist, ...Object.fromEntries(Object.entries(people).map(([k, m]) => [k, [m.visible, m.position.toArray().map(v => +v.toFixed(1))]])), cam: camera.position.toArray().map(v => +v.toFixed(1)) })
  function platformLife(t) {
    // him: turns up here and there beside the line, never by a shop. He moves on only once well behind her.
    const s = w.stops[next], stopped = phase === 'stop'
    const d = haunts.find(h => h.d > dist - 4)
    if (d) w.at(d.d, d.side * 1.7, hisSpot)
    // at a stop the two of them stand either side of her view of the door
    const by = (turn, reach, out) => { const e = w.at(stop.d, 0, mid), a = Math.atan2(stop.pos.x - e.x, stop.pos.z - e.z), t = w.at(stop.d + 4, 0, out), sign = Math.sin(a - Math.atan2(t.x - e.x, t.z - e.z)) < 0 ? -1 : 1; return out.set(e.x + Math.sin(a + sign * turn) * reach, 0, e.z + Math.cos(a + sign * turn) * reach) }
    if (stopped) { by(.12, 6.8, herSpot) }
    const him = person('him', phase === 'leap' || phase === 'finale' || stopped || !d ? null : hisSpot, t)
    lantern.visible = lampGlow.visible = !!him?.visible
    if (lantern.visible) {
      const a = him.rotation.y
      lantern.position.copy(hisSpot); lantern.position.x += Math.cos(a) * .5 + Math.sin(a) * .06; lantern.position.z += -Math.sin(a) * .5 + Math.cos(a) * .06; lantern.position.y += 1.12
      lantern.rotation.set(0, a, Math.sin(Math.floor(t * 12) / 12 * 3) * .09)
      lampGlow.position.copy(lantern.position); lampGlow.position.y -= .33; lampGlow.material.opacity = .65 + .2 * Math.sin(t * 7)
    }
    // her: on the station platform before leaving, then down at each stop
    if (!stopped) w.at(START + 11, 1.9, herSpot)
    person('her', inside > .45 ? null : stopped || (dist < START + 7 && next === 0 && phase !== 'finale') ? herSpot : null, t, stopped ? stopT : 9)
  }

  const steam = Array.from({ length: 10 }, (_, i) => ({ s: w.sprite('steam_' + (1 + i % 5), 1, 0), age: 9 }))
  let puffs = 0
  const puff = (p, size = 1) => { const s = steam[puffs++ % steam.length]; s.age = 0; s.size = size; s.s.position.copy(p) }

  let bell = 0, bells = 0, phase = 'leap', clock = 0, dist = START, speed = 0, hold = false, stop = null, stopT = 0, taken = 0, lean = 0, inside = 0, next = 0, chuff = 0, hinted = 0
  const mid = V(), head = V(), look = V(), eye = V(), aim = V(), mouse = V()
  w.at(START, 0, eye); w.at(START + 9, 0, head); head.sub(eye).normalize()
  if (+Q.get('ride')) { dist = +Q.get('ride') * w.length; phase = 'ride'; clock = 9; next = w.stops.filter(s => s.d < dist).length; w.at(dist + 7, 0, head).sub(w.at(dist)).normalize() }

  const hall = museum(scene, (d, off) => w.at(d, off, V()), START + (w.length - START) * .36, () => { song.start(0); sfx.crack(); buzz(30); say('h', '') })
  for (const c of w.cards) for (let d = hall.d0; d <= hall.end; d += 2) if (Math.hypot(c.x - w.at(d, 0, mid).x, c.z - mid.z) < 4.5) { c.gone = true; c.group.visible = false; break }
  const haunts = []
  for (let d = START + 24; d < w.length - 20; d += 80 + Math.random() * 50) if (w.stops.every(s => Math.abs(s.d - d) > 30) && (d < hall.d0 - 8 || d > hall.end + 8)) haunts.push({ d, side: Math.random() < .5 ? -1 : 1 })
  // finale state
  let tree, couple = [], lights = [], heart = [], tapped = 0, lastT = 0, begin = SONG.peak, from, pops = [], closed = false
  function prepare() {
    tree = w.tree()
    for (const [who, x] of [['her', -1.5], ['him', 1.5]]) {
      const d = w.doll(who); if (!d) continue
      const m = new THREE.Mesh(new THREE.PlaneGeometry(3.8 * d.width / d.height, 3.8), new THREE.MeshBasicMaterial({ map: tex(d), alphaTest: .4, side: THREE.DoubleSide })); m.position.set(w.dot.x + x, 2.1, w.dot.z + 11); m.visible = false; scene.add(m); couple.push(m)
    }
    // the name in lights, stroke by stroke, and the heart that is her tree
    const spot = radial('255,226,160')
    const strokes = LIGHTS.map(s => new THREE.CatmullRomCurve3(s.map(p => { const [x, z] = W2(p); return V(x, 1, z) }), false, 'centripetal'))
    const add = (p, f, size, color) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: spot, color, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.position.copy(p); s.scale.setScalar(size); s.visible = false; scene.add(s); return { s, f, size } }
    // his handwriting writes itself over the line she rode (the line alone has the loops opened, and reads badly at the c)
    const span = [[0, .5], [.5, .93], [.93, 1]]
    strokes.forEach((c, k) => { const n = [480, 360, 110][k], [a, b] = span[k]; for (let i = 0; i < n; i++) lights.push(add(c.getPointAt(i / (n - 1)), a + i / n * (b - a), 2.7 * S, '#ffdc8c')) })
    for (let i = 0; i < 70; i++) { const a = i / 70 * 6.283, x = 16 * Math.sin(a) ** 3, y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a); heart.push(add(V(w.dot.x + x * .62 * S, 1, w.dot.z - y * .62 * S), 0, 4.4 * S, '#ff5a4a')) }
  }

  // memory pop-ups beside the tree
  function popup(img, caption, x, y, h) {
    const c = canvas(512, 620), g = c.getContext('2d'); g.fillStyle = '#efe3c6'; g.fillRect(0, 0, 512, 620)
    if (img) { const k = Math.max(464 / img.width, 500 / img.height); g.save(); g.beginPath(); g.rect(24, 24, 464, 500); g.clip(); g.drawImage(img, 256 - img.width * k / 2, 274 - img.height * k / 2, img.width * k, img.height * k); g.restore() }
    g.fillStyle = '#231a1b'; g.textAlign = 'center'; g.font = `${img ? 66 : 92}px ${F.hand}`; if (img) g.fillText(caption, 256, 584, 470); else { const w = caption.split(' '), m = Math.ceil(w.length / 2); g.fillText(w.slice(0, m).join(' '), 256, 290, 460); g.fillText(w.slice(m).join(' '), 256, 400, 460) }
    g.fillStyle = '#d8b86acc'; g.save(); g.translate(256, 16); g.rotate(-.06); g.fillRect(-80, -18, 160, 40); g.restore()
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(c), rotation: x < 0 ? .08 : -.08 })); s.position.set(w.dot.x + x, y, w.dot.z + 3); s.scale.set(h * .826, h, 1); s.visible = false; scene.add(s); return { s, h }
  }

  // no tap here: the line ends, and the tree starts on the peak of the song
  function arrive() { phase = 'end'; say('t', RIDE.arrive); say('l', ''); say('h', '') }
  function finale(start) {
    phase = 'finale'; begin = start; say('t', ''); say('h', ''); say('l', '')
    // where the camera is now, so the finale can ease out of the ride with no cut
    from = { pos: camera.position.clone(), look: look.clone(), at: null }
    prepare()
    pops = [popup(w.art.palm, FINALE.palm, -3.1, 5.2, 3.6), popup(null, `${FINALE.wish} ${localStorage.getItem('wish') || 'a kinder year'}`, 3.1, 6, 2.8), ...FINALE.memories.map(m => popup(null, m, -3, 8, 2.6))]
  }

  function postcard() {
    renderer.render(scene, camera)
    const c = canvas(1080, 1500), g = c.getContext('2d'); g.fillStyle = '#15121a'; g.fillRect(0, 0, 1080, 1500)
    const src = renderer.domElement, k = Math.max(960 / src.width, 1180 / src.height); g.save(); g.beginPath(); g.rect(60, 60, 960, 1180); g.clip(); g.drawImage(src, 540 - src.width * k / 2, 650 - src.height * k / 2, src.width * k, src.height * k); g.restore()
    g.strokeStyle = foil(g, 0, 0, 1080, 1500); g.lineWidth = 8; g.strokeRect(40, 40, 1000, 1420); g.lineWidth = 2; g.strokeRect(56, 56, 968, 1188)
    g.textAlign = 'center'; g.fillStyle = foil(g, 200, 1250, 880, 1450); g.font = `150px ${F.hand}`; g.fillText(NAME, 540, 1372); g.font = `italic 40px ${F.body}`; g.fillText('Christmas 2026', 540, 1434)
    c.toBlob(async b => { const file = new File([b], 'for-alice.png', { type: 'image/png' }); try { if (navigator.canShare?.({ files: [file] })) return await navigator.share({ files: [file] }) } catch (e) { if (e.name === 'AbortError') return } const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = file.name; a.click() })
  }

  el.onpointerdown = e => {
    wake(); hold = true
    if (phase === 'museum') return hall.tap()
    if (phase === 'stop') {
      if (!taken && stopT > 1) return take()
      if (taken && stopT - taken > .8) return leave()
    }
    if (phase === 'ride' && e.clientY < innerHeight * .2) { sfx.whistle(); buzz(40); puff(w.at(dist + 5, 1.2).setY(2.4), 2) }
    if (phase === 'finale') { if (!tapped && lastT > 134 && lastT < 160) blaze(); else if (closed) postcard() }
  }
  el.onpointermove = e => { mouse.set(e.clientX / innerWidth - .5, e.clientY / innerHeight - .5, 0) }
  el.onpointerup = el.onpointercancel = () => { hold = false }
  const blaze = () => { tapped = lastT || 1; sfx.crack(); sfx.chime(); buzz([30, 60, 30, 60, 120]) }
  async function take() {
    taken = stopT; sfx.chime(); buzz([20, 40, 40])
    if (stop.interior) { const box = document.body.appendChild(document.createElement('div')); box.style.cssText = 'position:fixed;inset:0'; await stop.interior(box); box.remove() }
    say('l', stop.after); say('h', RIDE.on)
  }
  function leave() { phase = 'ride'; next++; say('t', ''); say('l', ''); say('h', ''); sfx.whistle() }

  // dev: ?ride=0..1, ?finale=seconds after the peak
  if (Q.has('finale') || dist > hall.d0) hall.skip()
  if (+Q.get('ride') && hall.done) song.start(SONG.depart + +Q.get('ride') * (SONG.peak - SONG.depart))
  if (Q.has('finale')) { dist = w.length; w.at(dist, 0, camera.position).y = 1.65; w.at(dist, 0, look).add(V(0, 2, 8)); const f = +Q.get('finale') || 0; song.start(SONG.peak + f); finale(SONG.peak); if (cue(f) > 150) tapped = 140 }
  if (import.meta.env.DEV) window.__state = () => ({ phase, at: +song.at.toFixed(1), audible: song.audible, dist: Math.round(dist), speed: +speed.toFixed(1), next })
  let last = performance.now()
  return function frame(ms) {
    const real = (ms - last) / 1000, dt = Math.min(real, Q.has('fast') ? 1 : .05); last = ms
    song.tick(Q.has('fast') ? dt : real)
      if (!song.on && (bell -= dt) <= 0) { bell = .32; sfx.jingle(bells++) }
    const t = ms / 1000, q = Math.floor(t * 12) / 12; clock += dt
    if (phase !== 'finale') {
      // where the engine is
      const s = w.stops[next]
      if (phase === 'leap' && clock > 4.2) { phase = 'ride'; clock = 0; say('t', ''); sfx.whistle(); say('h', RIDE.stoke) }
      if (phase === 'end' && song.at >= SONG.peak - .05) finale(Math.max(SONG.peak, song.at))
      if (phase === 'leap' && clock > .3 && clock < 1) say('t', RIDE.go)
      if (phase === 'ride') {
        if (clock > 6 && !hinted) { hinted = 1; say('h', '') }
        const toHall = !hall.done && (!s || hall.d0 < s.d), goal = toHall ? hall.d0 : s ? s.d : w.length - 4, left = goal - dist
        // pace the whole journey so the line ends just before the peak (stops loop the song, so they cost little)
        const stopsLeft = w.stops.length - next, cruise = Math.max(3.5, Math.min(14, (w.length - 4 - dist) / Math.max(6, SONG.peak - song.at - 16 * stopsLeft - 6)))
        const want = Math.min(song.on ? cruise : 10 * (hold ? 1.3 : 1 + .1 * Math.sin(dist * .045)), Math.max(.6, left * .65))
        speed += (want - speed) * Math.min(1, dt * 1.4); dist = Math.min(goal, dist + speed * dt)
        if (left < .15) {
          speed = 0
          if (toHall) { phase = 'museum'; hall.enter(); say('h', RIDE.needle) } else if (s) { phase = 'stop'; stop = s; stopT = 0; taken = 0; say('t', s.title); say('l', s.line); say('h', RIDE.door); sfx.chime() } else arrive()
        }
        if ((chuff += speed * dt) > 2.4) { chuff = 0; sfx.chuff(.05 + speed * .004); if (r2() < .4) puff(w.at(dist + 6, r2() < .5 ? -1 : 1).setY(.4), .8) }
      }
      if (phase === 'stop') { stopT += dt; if (!taken && stopT > 14) take(); if (taken && stopT - taken > 9) leave() }

      dist = hall.update(dt, dist)
      if (phase === 'museum' && hall.done) { phase = 'ride'; clock = 0; speed = .75 }
      w.city.update(dist > START + .5 ? dist + 5 : 0, 0, 0, 1, .4)
      // camera: on the rail, looking down the line, leaning into bends
      w.at(dist, 0, eye); w.at(dist + 9, 0, aim).sub(w.at(dist - 1, 0, mid)).setY(0); if (aim.lengthSq() < .5) aim.copy(head); aim.normalize()
      const turn = head.x * aim.z - head.z * aim.x
      head.lerp(aim, 1 - Math.exp(-dt * 2.4)).normalize()
      look.copy(eye).addScaledVector(head, 10).setY(2.2 + w.at(dist + 7, 0, mid).y)
      lean += ((phase === 'stop' ? 1 : 0) - lean) * (1 - Math.exp(-dt * 2.6))
      if (stop && lean > .001) look.lerp(aim.copy(stop.pos).setY(camera.aspect < 1 ? 2.3 : 2), lean)
      eye.y += 1.65 + Math.sin(dist * 2.6) * .012 * Math.min(1, speed / 4)
      // the leap: from straight above the page down to eye level
      const dive = 1 - ease((clock - 1.2) / 3)
      if (phase === 'leap') { eye.addScaledVector(head, -dive * 3); eye.y += dive * 26; look.lerp(w.at(START + 9, 0, aim), dive) }
      camera.up.set(0, 1, 0); if (dive > .5 && phase === 'leap') camera.up.lerp(head, (dive - .5) * 2).normalize()
      // up to the door and back again, one glide each way (the rooms themselves come with their art)
      inside += ((phase === 'stop' && taken ? 1 : 0) - inside) * (1 - Math.exp(-dt * 1.7))
      if (stop && inside > .001) { const door = aim.copy(eye).sub(stop.pos).setY(0).normalize().multiplyScalar(4.2).add(stop.pos).setY(eye.y); eye.lerp(door, inside); look.lerp(door.copy(stop.pos).setY(1.9), inside) }
      camera.position.copy(eye); camera.position.x += mouse.x * .5 * (1 - inside)
      camera.position.lerp(hall.pos, hall.k); look.lerp(hall.aim, hall.k)
      camera.lookAt(look); if (phase === 'ride') camera.rotateZ(Math.max(-.07, Math.min(.07, -turn * .35)) * Math.min(1, speed / 6) - mouse.x * .02)

      // pop-up: the town stands up, nearest first; only what can be seen is drawn
      for (const c of w.cards) {
        const d = Math.hypot(c.x - camera.position.x, c.z - camera.position.z)
        c.group.visible = !c.gone && d < 58; if (!c.group.visible) continue
        if (c.turn) c.group.rotation.y = w.facing(c.x, c.z, camera.position.x, camera.position.z)
        const up = phase === 'leap' ? Math.max(0, Math.min(1, (clock - .5 - d * .06) / .7)) : 1
        c.flap.rotation.x = -(1 - (up + Math.sin(up * Math.PI) * .14)) * Math.PI / 2; c.shadow.visible = up > .9
      }
    } else runFinale(t, q, dt)

    platformLife(t)
    // the far ring sinks away as the camera rises, so it never blinks out
    const sunk = ease((camera.position.y - 14) / 14)
    w.horizon.position.set(camera.position.x, -sunk * 24, camera.position.z); w.horizon.visible = sunk < 1
    for (const f of w.flakes) { const p = camera.position; f.s.position.set(p.x + ((f.x - p.x) % 14 + 14) % 14 - 7, ((f.y - q * .35) % 7 + 7) % 7, p.z + ((f.z - p.z) % 16 + 16) % 16 - 8); f.s.material.rotation = f.x + q * .4 }
    for (const s of steam) { s.age += dt; const a = Math.floor(s.age * 12) / 12; s.s.material.opacity = Math.max(0, .75 * (1 - a / 2.2)) * Math.min(1, a * 5); s.s.visible = a < 2.2; s.s.position.y += dt * .7; s.s.scale.setScalar(s.size * (.5 + a * .9)) }
    // the sky hangs behind whatever the camera faces
    const d = 90, hh = 2 * d * Math.tan(camera.fov * Math.PI / 360), k = Math.max(hh * camera.aspect / w.art.sky.width, hh / w.art.sky.height) * 1.25
    camera.getWorldDirection(aim); w.sky.quaternion.copy(camera.quaternion); w.sky.scale.set(w.art.sky.width * k, w.art.sky.height * k, 1)
    w.sky.position.copy(camera.position).addScaledVector(aim, d); w.sky.position.y += 4; w.sky.visible = aim.y > -.45
    renderer.render(scene, camera)
  }

  function runFinale(t, q) {
    const F = Math.max(0, song.at - begin), T = lastT = cue(F)
    const D = w.dot, portrait = camera.aspect < 1, back = portrait ? 1 : .8
    const orbit = (a, radius, y, ty) => { camera.position.set(D.x + Math.sin(a) * radius * 1.75 * back, y * 1.3, D.z + Math.cos(a) * radius * back); look.set(D.x, ty * 2.1, D.z) }
    camera.up.set(0, 1, 0)
    let high = 0
    const seen = h => V(cx[0], h * .82, cx[1] + h * .57)
    // lamps go out one by one, then each sector of windows wakes on the beat
    for (const g of w.glows) {
      const ang = (Math.atan2(g.x - D.x, g.z - D.z) + Math.PI) / 6.283, dd = Math.hypot(g.x - D.x, g.z - D.z)
      const off = ease((T - 1 - ang * 6) * 2), on = ease((T - 40 - Math.floor(ang * 16) * 1.2) * 3)
      g.m.material.opacity = g.o * (1 - off + on); g.m.visible = dd < 90
    }
    for (const g of w.glows) if (high > .3) { g.m.visible = true; g.m.material.opacity = tapped ? 1 : .45 }
    const windows = c => 1 - ease((T - 1 - (c.z + 75) / 25) * 2) + ease((T - 40 - Math.floor((Math.atan2(c.x - D.x, c.z - D.z) + Math.PI) / 6.283 * 16) * 1.2) * 3)

    // the rise: how high above the town the whole name fits
    const tall = 2 * Math.tan(camera.fov * Math.PI / 360), H = Math.max(215 * S / (tall * camera.aspect), 120 * S / tall), cx = W2([545, 320])
    if (T < 8) { const k = ease(T / 8); orbit(0, 30 - k * 13, 9 - k * 2.5, 3 + k) }
    else if (T < 40) orbit((T - 8) * .035, 17 + ease((T - 36) / 4) * 2, 6.5 + (T - 8) * .047, 4 + (T - 8) * .031)
    else if (T < 80) orbit(1.12 + (T - 40) * .129, 19, 8, 5)
    else if (T < 118) { const k = (T - 80) / 38; orbit(k * Math.PI * 2, 19 - k * 6, 8 + k * 6, 5 + k * 3) }
    else if (T < 160) { // rise until the line reads as her name
      high = ease((T - 118) / 14)
      const a = V(D.x, 18.2, D.z + 13 * 1.75 * back), al = V(D.x, 16.8, D.z)
      camera.position.lerpVectors(a, seen(H), high); look.lerpVectors(al, V(cx[0], 0, cx[1]), high)
    }
    else { // and all the way back down to the two of them
      const k = ease((T - 160) / 9), drift = ease((T - 194) / 6)
      high = 1 - k
      orbit(Math.sin(t * .15) * .25 * drift, (portrait ? 27 : 19) + drift * 2, 4 + drift * 1.5, 2.7 + drift * .3)
      if (k < 1) { camera.position.lerpVectors(seen(H), camera.position.clone(), k); look.lerpVectors(V(cx[0], 0, cx[1]), look.clone(), k) }
    }
    if (F < 6 && from) { const k = ease(F / 6); camera.position.lerpVectors(from.pos, camera.position.clone(), k); look.lerpVectors(from.look, look.clone(), k); camera.position.y += Math.sin(k * Math.PI) * 4 } // over the rooftops
    camera.lookAt(look)

    const deep = ease(T / 12) // the fog draws back over a town that goes on
    scene.fog.near = 14 + deep * 8 + high * 600; scene.fog.far = 55 + deep * 50 + high * 900
    // the whole town lights, slowly, outward from her tree: first the near streets, then all of it as the camera rises
    w.city.update(w.length, .3 * ease((T - 40) / 24) + .7 * Math.max(0, Math.min(1, (T - 120) / 32)), ease(high / .4), 1 - ease((T - 188) / 5), .4 + high * 1.6, 1 - .75 * ease((T - 134) / 10))
    w.night.visible = high > 0; w.night.material.opacity = high * .5
    let i = 0
    for (const c of w.cards) {
      const d = Math.hypot(c.x - camera.position.x, c.z - camera.position.z)
      c.group.visible = !c.gone && high < .28 && (d < 70 || (T > 160 && d < 100))
      if (!c.group.visible) continue
      if (c.turn) c.group.rotation.y = w.facing(c.x, c.z, camera.position.x, camera.position.z)
      c.shadow.visible = false; if (c.glow) c.glow.visible = windows(c) > .5
      const under = Math.hypot(c.x - D.x, c.z - D.z) < 11 || (T > 158 && Math.abs(c.x - D.x) < 20 && c.z > D.z && c.z - D.z < 55) ? ease((T - (T > 158 ? 158 : 5) - (i++ % 5) * .4) / 2) : 0
      c.flap.rotation.x = -Math.max(ease(high / .28), under, T > 188 ? ease((T - 188 - d * .05) / 2) : 0) * Math.PI / 2
      if (under > .98) c.group.visible = false
    }

    if (T > 140 && !tapped) blaze()
    const lit = tapped ? ease((T - tapped) / 1.5) : 0
    tree.grow(Math.max(0, Math.min(1, (T - 12) / 26)), t); tree.light(lit, t)
    tree.group.visible = T > 2.5
    tree.robins(Math.max(0, Math.min(1, (T - 163) / 16)), t, camera)
    const write = ease((T - 124) / 14)
    for (const l of lights) { l.s.visible = high > .2 && T < 162 && l.f <= write; if (l.s.visible) l.s.scale.setScalar(l.size * (1 + .25 * Math.sin(q * 5 + l.f * 90) + lit * .4)) }
    for (const l of heart) { l.s.visible = !!tapped && T < 162 && high > .2; if (l.s.visible) { l.s.scale.setScalar(l.size * (1 + .2 * Math.sin(t * 5))); l.s.material.opacity = lit } }
    couple.forEach((m, i) => { m.visible = T > 160 && T < 189; m.rotation.z = Math.sin(q * 1.6 + i * 2) * .025 })
    pops.forEach((p, i) => { const k = T < 118 ? ease((T - (84 + i * 10)) / .6) : 0; p.s.visible = k > 0 && (T - (84 + i * 10)) < 9; if (p.s.visible) { const hh = p.h * (k + Math.sin(k * Math.PI) * .12); p.s.scale.set(hh * .826, hh, 1); const a = Math.atan2(camera.position.x - D.x, camera.position.z - D.z), side = (i % 2 ? -1 : 1) * .35; p.s.position.set(D.x + Math.sin(a) * 12 + Math.cos(a) * side, camera.position.y - 1.2, D.z + Math.cos(a) * 12 - Math.sin(a) * side) } })

    say('l', T < 8 ? '' : T < 20 ? FINALE.build : T > 42 && T < 52 ? FINALE.windows : T > 80 && T < 84 ? FINALE.climb : T > 134 && !tapped ? FINALE.dot : tapped && T < tapped + 7 ? FINALE.bright : '')
    const n = Math.min(FINALE.last.length, Math.floor((T - 167) / 3) + 1)
    say('g', T > 167 && T < 190 ? `<b>The Alice Gazette</b>${FINALE.last.slice(0, n).join('<br>')}` : '')
    closed = T > 194; say('h', closed ? FINALE.save : '')
  }
}
function r2() { return Math.random() }
