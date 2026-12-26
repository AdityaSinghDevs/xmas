import { museum } from './museum'
// chapters: leap -> station (needle) -> ride legs and stops -> end -> finale. The song is the clock for all of it.
import { finaleFx, pinkHeart, camPath, starfall } from './fx'
import * as THREE from 'three'
import { RIDE, FINALE, NAME, SONG, WISH } from '../content'
import { song as player } from './song'
import { F, sfx, buzz, wake, canvas, foil } from '../kit'
import { world, tex, radial } from './world'
import { SHOPS } from './shops'
import { rooms } from './rooms'
import { W2, K, START } from './path'
import { townLife } from './life'
import { santa } from './santa'
import { clouds } from './clouds'
import { envelope } from './envelope'
import { santaPlay } from './santaplay'

const S = K / .34
const ease = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v) }
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)

function words() {
  const css = document.createElement('style')
  css.textContent = `.w{-webkit-text-stroke:3px #0b0f1ecc;paint-order:stroke fill;position:fixed;left:6vw;right:6vw;text-align:center;pointer-events:none;color:#f8e8c2;text-shadow:0 2px 10px #000,0 0 26px #000;opacity:0;transform:translateY(12px);transition:opacity .7s,transform .7s}.w.on{opacity:1;transform:none}.w.l.slip{background:#e8dcbc;color:#231a1b;-webkit-text-stroke:0;text-shadow:none;padding:12px 16px;border:3px double #231a1b;box-shadow:0 12px 28px #000b;max-width:520px;margin:0 auto}
  .t{top:calc(env(safe-area-inset-top) + 5vh);font:clamp(26px,7vw,46px) ${F.mast}}.l{top:calc(env(safe-area-inset-top) + 13vh);font:italic clamp(18px,4.8vw,26px) ${F.body}}.h{bottom:calc(env(safe-area-inset-bottom) + 5vh);font:italic clamp(16px,4.2vw,22px) ${F.body}}
  .g{left:50%;right:auto;bottom:calc(env(safe-area-inset-bottom) + 4vh);width:min(84vw,400px);box-sizing:border-box;padding:12px;background:#e8dcbc;color:#231a1b;text-shadow:none;border:3px double #231a1b;box-shadow:0 14px 34px #000b;-webkit-text-stroke:0;transform:translate(-50%,40px) rotate(-1.5deg);font:italic clamp(15px,4vw,21px)/1.35 ${F.body}}.g.on{transform:translate(-50%,0) rotate(-1.5deg)}@media (min-aspect-ratio:1/1){.g{left:80%;width:min(30vw,380px)}}.g b{display:block;font:400 24px ${F.mast};border-bottom:1px solid;margin-bottom:8px}`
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
  const shops = await rooms(scene, w)
  const el = renderer.domElement
  const resize = () => { renderer.setSize(innerWidth, innerHeight); dispatchEvent(new Event('fxsize')); camera.aspect = innerWidth / innerHeight; camera.fov = camera.aspect < 1 ? 62 : 50; camera.updateProjectionMatrix() }
  addEventListener('resize', resize); resize()

  const song = player('war-is-over.mp3', SONG.bar)
  sfx.hush()

  // paper dolls on the platforms. Him, with his lantern, is already waiting at the next one (he never has to
  // out-walk a train); she steps down at each stop. Both move on a 12 fps clock.
  const lampGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('255,190,90'), blending: THREE.AdditiveBlending, depthWrite: false })); lampGlow.scale.setScalar(1)
  scene.add(lampGlow)
  const walk = [1, 2, 3].map(n => tex(w.art['lantern_' + n]))
  const people = {}
  function person(who, spot, t, born = 9) {
    let m = people[who]
    if (!m) {
      const d = who === 'him' ? w.art.lantern_1 : w.doll(who); if (!d) return null
      const h = who === 'him' ? 1.7 : 2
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
    const stroll = d ? Math.max(0, Math.min(5, (dist - d.d + 18) * .3)) : 0
    if (d) w.at(d.d + stroll, d.side * 2.6, hisSpot)
    // at a stop the two of them stand either side of her view of the door
    const by = (turn, reach, out) => { const e = w.at(stop.d, 0, mid), a = Math.atan2(stop.pos.x - e.x, stop.pos.z - e.z), t = w.at(stop.d + 4, 0, out), sign = Math.sin(a - Math.atan2(t.x - e.x, t.z - e.z)) < 0 ? -1 : 1; return out.set(e.x + Math.sin(a + sign * turn) * reach, 0, e.z + Math.cos(a + sign * turn) * reach) }
    if (stopped) { by(.12, 6.8, herSpot) }
    const him = person('him', phase === 'leap' || phase === 'finale' || stopped || !d ? null : hisSpot, t)
    lampGlow.visible = !!him?.visible
    if (lampGlow.visible) { // 12 fps walk while he strolls ahead: step, pass, step, pass
      const moving = stroll > .05 && stroll < 4.95 && speed > .2, a = him.rotation.y
      him.material.map = walk[moving ? [1, 0, 2, 0][Math.floor(t * 5) % 4] : 0]
      lampGlow.position.copy(hisSpot); lampGlow.position.x += Math.cos(a) * .3; lampGlow.position.z -= Math.sin(a) * .3; lampGlow.position.y += .6
      lampGlow.material.opacity = .45 + .15 * Math.sin(t * 7)
    }
    // her: on the station platform before leaving, then down at each stop
    if (!stopped) w.at(START + 11, 1.9, herSpot)
    if (room && visit > 0) herSpot.lerp(room.door, Math.min(1, visit * 7))
    person('her', visit > .14 ? null : stopped || (dist < START + 7 && next === 0 && phase !== 'finale') ? herSpot : null, t, stopped ? stopT : 9)
  }

  const steam = Array.from({ length: 10 }, (_, i) => ({ s: w.sprite('steam_' + (1 + i % 5), 1, 0), age: 9 }))
  let puffs = 0
  const puff = (p, size = 1) => { const s = steam[puffs++ % steam.length]; s.age = 0; s.size = size; s.s.position.copy(p) }

  let bell = 0, bells = 0, phase = 'leap', clock = 0, dist = START, speed = 0, hold = false, stop = null, stopT = 0, taken = 0, lean = 0, inside = 0, next = 0, chuff = 0, hinted = 0, visit = 0, leaving = false, room = null, waited = 0, tipped = '', downX = 0, rub = 0, lean2 = 0
  const mid = V(), head = V(), look = V(), eye = V(), aim = V(), mouse = V()
  w.at(START, 0, eye); w.at(START + 9, 0, head); head.sub(eye).normalize()
  if (+Q.get('ride')) { dist = +Q.get('ride') * w.length; phase = 'ride'; clock = 9; next = w.stops.filter(s => s.d < dist).length; w.at(dist + 7, 0, head).sub(w.at(dist)).normalize() }

  const hall = museum(scene, (d, off) => w.at(d, off, V()), START + (w.length - START) * .36, () => { song.start(0); sfx.crack(); buzz(30); say('h', '') })
  for (const c of w.cards) for (let d = hall.d0; d <= hall.end; d += 2) if (Math.hypot(c.x - w.at(d, 0, mid).x, c.z - mid.z) < 4.5) { c.gone = true; c.group.visible = false; break }
  // the townsfolk: not at the shops or in the museum
  const folk = await townLife(scene, w, { avoid: [[hall.d0 - 8, hall.end + 6], ...w.stops.map(s => [s.d - 9, s.d + 13])], hint: k => say('h', k === 'wipe' ? RIDE.wipe : k ? RIDE.plug : '') })
  // him: random spots between their scenes
  const haunts = []
  for (let d = START + 24; d < w.length - 20; d += 240 + Math.random() * 90) if (w.stops.every(s => Math.abs(s.d - d) > 30) && (d < hall.d0 - 8 || d > hall.end + 8)) {
    let at = d, near = folk.scenes.find(s => Math.abs(s.d - at) < 9)
    if (near?.kind === 'elves') near = folk.scenes.find(s => Math.abs(s.d - (at = near.d + 13)) < 9)
    haunts.push({ d: at, side: near ? -near.side : Math.random() < .5 ? -1 : 1 })
  }
  const town = folk.crowd(), her = V(), front = V()
  const drift = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('255,225,150'), transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, fog: false })); drift.visible = false; scene.add(drift)
  const letter = envelope()
  const talk = clouds(w, folk.scenes, haunts)
  // Santa crosses the sky now and then. He is placed against the screen, so the narrow phone always catches him.
  const sleigh = santa(scene), sf = V(), sr = V(), su = V(), sp = V(), sd = V()
  let flight = 1, wait = 5, turn = 0, act = 'pass'
  const play = santaPlay(scene, w, sleigh.him)
  // u 0..1: left to right, `far` away, `high` up the screen (tangent of the angle)
  function cross(u, far, high, t) {
    camera.getWorldDirection(sf); sr.setFromMatrixColumn(camera.matrixWorld, 0); su.setFromMatrixColumn(camera.matrixWorld, 1)
    const span = far * (camera.aspect < 1 ? .52 : 1.15), swoop = Math.sin(u * Math.PI), d = far - swoop * far * .16
    sp.copy(camera.position).addScaledVector(sf, d).addScaledVector(sr, (u - .5) * 2 * span).addScaledVector(su, d * (high + Math.sin(u * 6.283) * .035))
    sd.set(0, 0, 0).addScaledVector(sr, 2 * span).addScaledVector(su, d * .22 * Math.cos(u * 6.283)).addScaledVector(sf, -Math.cos(u * Math.PI) * far * .5)
    sleigh.place(sp, sd.normalize(), Math.min(1, far / 46), t)
  }
  function sky(dt, t) {
    const T = phase === 'finale' ? lastT : 0
    if (import.meta.env.DEV && Q.has('santa')) return cross(+Q.get('santa'), 34, .3, t)
    if (import.meta.env.DEV && Q.has('gifts')) { const u = +Q.get('gifts'); cross(u, 30, .31, t); return play.gifts(u, sleigh.group, t) }
    if (phase === 'finale') {
      play.stopChimney()
      if (T > 174 && T < 194) { cross((T - 174) / 20, 62, .3, t); return play.gifts((T - 174) / 20, sleigh.group, t) }
      play.gifts(9); return sleigh.hide()
    }
    if (phase === 'museum') flight = 1
    if (import.meta.env.DEV && Q.has('chimney')) { if (!play.busy()) play.startChimney(dist + 14); return play.chimney(+Q.get('chimney'), t) }
    if (act === 'chimney' && flight < 1) { flight += dt / 6; play.chimney(Math.min(1, flight), t); return sleigh.hide() }
    if (phase === 'leap' || phase === 'museum' || inside > .3 || (phase !== 'ride' && flight >= 1)) return sleigh.hide()
    if (flight >= 1 && (wait -= dt) <= 0 && hall.done && phase === 'ride' && !talk.talking) {
      act = turn === 0 ? 'pass' : turn % 2 ? 'chimney' : 'gifts'
      // a chimney needs open line ahead: no shop for him to stand in front of
      if (act === 'chimney' && !(w.stops.every(s => Math.abs(s.d - dist - 20) > 18) && folk.scenes.every(s => Math.abs(s.d - dist - 17) > 7) && play.startChimney(dist + 20))) act = 'gifts'
      turn++; flight = 0; wait = 30; [0, 1, 2, 3, 4, 5].forEach(i => setTimeout(() => sfx.jingle(i * 2), i * 230))
    }
    if (flight >= 1) { play.gifts(9); return sleigh.hide() }
    flight += dt / 12; cross(Math.min(1, flight), act === 'gifts' ? 30 : 46, .31, t); play.gifts(act === 'gifts' ? Math.min(1, flight) : 9, sleigh.group, t)
  }
  // finale state
  let tree, couple = [], heart, fx, stars, F = 0, T = 0, rate = 0, burstAt = 0, tapped = 0, lastT = 0, begin = SONG.peak, from, pops = [], closed = false, paced = -1, rung = 0, walking = 0, hearts = []
  function prepare() {
    tree = w.tree()
    for (const [who, x] of [['her', -1.5], ['him', 1.5]]) {
      const d = w.doll(who); if (!d) continue
      const m = new THREE.Mesh(new THREE.PlaneGeometry(4.6 * d.width / d.height, 4.6), new THREE.MeshBasicMaterial({ map: tex(d), alphaTest: .4, side: THREE.DoubleSide })); m.visible = false; m.userData.x = x * .83; scene.add(m); couple.push(m)
      const pool = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 3), new THREE.MeshBasicMaterial({ map: radial('255,180,90'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .55 })); pool.rotation.x = -Math.PI / 2; pool.position.y = -2.27; m.add(pool)
    }
    const hc = canvas(128, 128), hg = hc.getContext('2d')
    const shape = (k, col) => { hg.fillStyle = col; hg.beginPath(); hg.moveTo(64, 64 + 50 * k); hg.bezierCurveTo(64 - 80 * k, 64, 64 - 44 * k, 64 - 66 * k, 64, 64 - 22 * k); hg.bezierCurveTo(64 + 44 * k, 64 - 66 * k, 64 + 80 * k, 64, 64, 64 + 50 * k); hg.fill() }
    hg.shadowColor = '#0009'; hg.shadowBlur = 6; hg.shadowOffsetY = 4; shape(1, '#e8dcbc'); hg.shadowColor = 'transparent'; shape(.76, '#a82424')
    const red = tex(hc); for (let i = 0; i < 9; i++) { const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: red, transparent: true, depthWrite: false, fog: false })); h.visible = false; scene.add(h); hearts.push(h) }
    heart = pinkHeart(scene); stars = starfall(scene, w.dot); fx = finaleFx(renderer, scene, camera)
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
    from = { pos: camera.position.clone(), q: camera.quaternion.clone() }
    prepare()
    pops = [popup(w.art.palm, FINALE.palm, -3.4, 4.6, 1.7), popup(null, `${FINALE.wish} ${localStorage.getItem('wish') || WISH.options[1]}`, 3.4, 5, 1.5), ...FINALE.memories.map(m => popup(null, m, -3, 8, 1.3))]
  }

  function postcard() {
    renderer.render(scene, camera)
    const c = canvas(1080, 1500), g = c.getContext('2d'); g.fillStyle = '#15121a'; g.fillRect(0, 0, 1080, 1500)
    const src = renderer.domElement, k = Math.max(960 / src.width, 1180 / src.height); g.save(); g.beginPath(); g.rect(60, 60, 960, 1180); g.clip(); g.drawImage(src, 540 - src.width * k / 2, 650 - src.height * k / 2, src.width * k, src.height * k); g.restore()
    g.strokeStyle = foil(g, 0, 0, 1080, 1500); g.lineWidth = 8; g.strokeRect(40, 40, 1000, 1420); g.lineWidth = 2; g.strokeRect(56, 56, 968, 1188)
    g.textAlign = 'center'; g.fillStyle = foil(g, 200, 1250, 880, 1450); g.font = `150px ${F.hand}`; g.fillText(NAME, 540, 1372); g.font = `italic 40px ${F.body}`; g.fillText(FINALE.postcard, 540, 1434)
    c.toBlob(async b => { const file = new File([b], 'for-alice.png', { type: 'image/png' }); try { if (navigator.canShare?.({ files: [file] })) return await navigator.share({ files: [file] }) } catch (e) { if (e.name === 'AbortError') return } const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = file.name; a.click() })
  }

  el.onpointerdown = e => {
    wake(); hold = true; downX = e.clientX
    if (phase === 'museum') return hall.tap()
    if (phase === 'stop') {
      rub = 0
      if (!taken) { if (stopT > 1) take() } else if (!leaving) { if (room.done && room.age > 1.6) depart(); else if (visit > .85 && room.next()) told() }
      return
    }
    if (phase === 'ride' && !talk.tap() && e.clientY > innerHeight * .2) folk.tap(dist)
    if (phase === 'ride' && e.clientY < innerHeight * .2) { sfx.whistle(); buzz(40); puff(w.at(dist + 5, 1.2).setY(2.4), 2) }
    if (phase === 'finale') { if (!burstAt && T > 44) { burstAt = T; sfx.chime(); buzz(60) } else if (!tapped && lastT > 146 && lastT < 160) blaze(); else if (closed) postcard() }
  }
  el.onpointermove = e => {
    if (hold && phase === 'ride' && Math.abs(e.clientX - downX) > 50) folk.swipe(Math.sign(e.clientX - downX))
    mouse.set(e.clientX / innerWidth - .5, e.clientY / innerHeight - .5, 0)
    if (hold && phase === 'stop' && room && visit > .85 && (rub += Math.abs(e.movementX) + Math.abs(e.movementY)) > 220) { rub = 0; if (room.next()) told() } // shaking works too
  }
  el.onpointerup = el.onpointercancel = () => { hold = false }
  const blaze = () => { tapped = lastT || 1; sfx.crack(); sfx.chime(); buzz([30, 60, 30, 60, 120]) }
  function take() {
    taken = stopT; room = shops[next]; leaving = false; waited = 0; sfx.chime(); buzz([20, 40, 40]); say('t', ''); say('l', ''); say('h', '')
  }
  const told = () => { waited = 0; say('l', room.words.lines[room.step]); say('h', room.done ? RIDE.on : room.words.hint) }
  function depart() { leaving = true; say('l', ''); say('h', '') }
  function leave() { phase = 'ride'; next++; say('t', ''); say('l', ''); say('h', ''); sfx.whistle() }

  // dev: ?ride=0..1, ?finale=seconds after the peak
  if (Q.has('shop')) { next = +Q.get('shop'); dist = w.stops[next].d - 2; phase = 'ride'; clock = 9; hall.skip(); song.start(SONG.depart); w.at(dist + 7, 0, head).sub(w.at(dist)).normalize() }
  if (Q.has('finale') || dist > hall.d0) hall.skip()
  if (+Q.get('ride') && hall.done) song.start(SONG.depart + +Q.get('ride') * (SONG.peak - SONG.depart))
  if (Q.has('finale')) { dist = w.length; w.at(dist, 0, camera.position).y = 1.65; w.at(dist, 0, look).add(V(0, 2, 8)); const f = +Q.get('finale') || 0; song.start(SONG.peak + f); finale(SONG.peak); F = f; T = f * 1.3; if (Q.has('notap')) T = Math.min(T, 59); else if (T > 58) burstAt = 50; if (T > 156) tapped = 150 }
  if (import.meta.env.DEV) window.__song = song
  if (import.meta.env.DEV) window.__folk = folk
  if (import.meta.env.DEV) window.__state = () => ({ phase, at: +song.at.toFixed(1), tip: tipped, audible: song.audible, dist: Math.round(dist), speed: +speed.toFixed(1), next })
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
      if (phase === 'end') { // wherever she lingered, the tree starts exactly at 1:00 (SONG.peak)
        if (song.at > SONG.peak + .3 || song.at < SONG.peak - 12) song.jump(SONG.peak)
        if (song.at >= SONG.peak - .05) finale(Math.max(SONG.peak, song.at))
      }
      if (phase === 'leap' && clock > .3 && clock < 1) say('t', RIDE.go)
      if (phase === 'ride') {
        if (clock > 6 && !hinted) { hinted = 1; say('h', '') }
        const toHall = !hall.done && (!s || hall.d0 < s.d), goal = toHall ? hall.d0 : s ? s.d : w.length - 13, left = goal - dist
        // pace the whole journey so the line ends just before the peak (stops loop the song, so they cost little)
        const stopsLeft = w.stops.length - next, cruise = Math.max(3.5, Math.min(14, (w.length - 13 - dist) / Math.max(6, SONG.peak - song.at - 32 * stopsLeft - talk.owed - 6)))
        const want = Math.min((song.on ? cruise : 10 * (hold ? 1.3 : 1 + .1 * Math.sin(dist * .045))) * (k => song.on ? k + (1 - k) * ease((cruise - 8) / 4) : k)(folk.slow(dist)), Math.max(.6, left * .65), act === 'chimney' && flight < 1 ? 3.2 : 99, talk.talking ? .9 : 99)
        speed += (want - speed) * Math.min(1, dt * 1.4); dist = Math.min(goal, dist + speed * dt * (import.meta.env.DEV && Q.has('hold') ? 0 : 1))
        if (left < .15) {
          speed = 0
          if (toHall) { phase = 'museum'; hall.enter(); say('h', RIDE.needle) } else if (s) { phase = 'stop'; stop = s; stopT = 0; taken = 0; say('t', s.title); say('l', s.line); say('h', RIDE.door); sfx.chime() } else arrive()
        }
        if ((chuff += speed * dt) > 2.4) { chuff = 0; sfx.chuff(.05 + speed * .004); if (r2() < .4) puff(w.at(dist + 6, r2() < .5 ? -.85 : .85).setY(.3), .55) }
      }
      if (phase === 'stop') {
        stopT += dt
        if (!taken && stopT > 6) take()
        if (taken) {
          const was = visit; visit = Math.max(0, Math.min(1, visit + (leaving ? -dt / 3 : dt / 3.8)))
          if (was <= .85 && visit > .85 && !leaving) told()
          if (visit > .85 && !leaving) {
            waited += dt
            if (!room.done && waited > 6 && room.next()) told()
            else if (room.done && waited > 7) depart()
          }
          if (leaving && visit === 0) leave()
        }
      }

      dist = hall.update(dt, dist)
      if (phase === 'museum') { // she can hold at a painting: the music circles until she walks on
        song.loop(hall.held)
        const tip = hall.done ? '' : hall.held ? RIDE.resume : hall.ready ? RIDE.pause : null
        if (tip !== null && tip !== tipped) say('h', tipped = tip)
      }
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
      // through the parted front to the counter, and back the same way
      inside = visit * visit * visit * (visit * (visit * 6 - 15) + 10)
      if (room && inside > 0) {
        const a = aim.copy(eye).lerp(room.door, inside), b = mid.copy(room.door).lerp(room.seat, inside)
        eye.copy(a.lerp(b, inside)); look.lerp(room.aim, Math.min(1, inside * 1.25))
      }
      camera.position.copy(eye); camera.position.x += mouse.x * .5 * (1 - inside)
      camera.position.lerp(hall.pos, hall.k); look.lerp(hall.aim, hall.k)
      lean2 += ((talk.talking ? 1 : 0) - lean2) * Math.min(1, dt * 2.5); if (lean2 > .001 && phase === 'ride') look.lerp(talk.focus, lean2 * .22)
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
    shops.forEach(s => s.update(phase === 'stop' && s === room ? visit : 0, t))

    platformLife(t)
    // the far ring sinks away as the camera rises, so it never blinks out
    const sunk = ease((camera.position.y - 14) / 14)
    w.horizon.position.set(camera.position.x, -sunk * 24, camera.position.z); w.horizon.visible = sunk < 1
    for (const f of w.flakes) { const p = camera.position; f.s.visible = inside < .5; f.s.position.set(p.x + ((f.x - p.x) % 14 + 14) % 14 - 7, ((f.y - q * .35) % 7 + 7) % 7, p.z + ((f.z - p.z) % 16 + 16) % 16 - 8); f.s.material.rotation = f.x + q * .4; if (f.s.position.distanceTo(p) < 3) f.s.visible = false }
    for (const s of steam) { s.age += dt; const a = Math.floor(s.age * 12) / 12; s.s.material.opacity = Math.max(0, .45 * (1 - a / 2.2)) * Math.min(1, a * 5); s.s.visible = a < 2.2; s.s.position.y += dt * .7; s.s.scale.setScalar(s.size * (.5 + a * .9)) }
    // the sky hangs behind whatever the camera faces
    const d = 90, hh = 2 * d * Math.tan(camera.fov * Math.PI / 360), k = Math.max(hh * camera.aspect / w.art.sky.width, hh / w.art.sky.height) * 1.25
    camera.getWorldDirection(aim); w.sky.quaternion.copy(camera.quaternion); w.sky.scale.set(w.art.sky.width * k, w.art.sky.height * k, 1)
    w.sky.position.copy(camera.position).addScaledVector(aim, d); w.sky.position.y += 4; w.sky.visible = aim.y > -.45
    camera.updateMatrixWorld()
    sky(dt, t)
    talk.update(dt, dist, camera, phase === 'ride')
    folk.update(dt, dist, phase === 'ride' ? speed : 0, camera, phase === 'finale' ? ease((song.at - begin) / 2.5) : 0, inside > .02 && room ? room.door : null, talk.talking || talk.list.some(c => !c.done && c.d - dist < 22))
    if (phase === 'finale' && fx) fx.render(Math.min(1, F / 8), t, 1 - .7 * Math.max(0, Math.min(1, (T - 156) / 10))); else renderer.render(scene, camera)
  }

  function runFinale(t, q, dt) {
    // its own clock: eases to a creep while the tree waits for her tap, so nothing ever changes speed at once
    F += dt; rate += (1.3 * (burstAt ? 1 : Math.max(0, Math.min(1, (60 - T) / 6))) - rate) * Math.min(1, dt * 1.5); T += rate * dt; lastT = T
    const D = w.dot, portrait = camera.aspect < 1, back = portrait ? 1 : .8
    const burst = burstAt ? Math.max(0, Math.min(1, (T - burstAt - 2) / 26)) : 0, pull = Math.sin(burst * Math.PI) ** 2 // the camera draws out while the tree is birds
    const orbit = (a, radius, y, ty) => {
      radius *= 1 + .85 * pull; y += 6 * pull
      camera.position.set(D.x + Math.sin(a) * radius * 1.75 * back, y * 1.3, D.z + Math.cos(a) * radius * back * (T < 118 ? 1.75 : 1)); look.set(D.x, ty * 2.1, D.z) }
    camera.up.set(0, 1, 0)
    let high = 0
    // lamps go out one by one, then each sector of windows wakes on the beat
    for (const g of w.glows) {
      const ang = (Math.atan2(g.x - D.x, g.z - D.z) + Math.PI) / 6.283, dd = Math.hypot(g.x - D.x, g.z - D.z)
      const off = ease((T - 1 - ang * 6) * 2), on = ease((T - 40 - Math.floor(ang * 16) * 1.2) * 3)
      g.m.material.opacity = g.o * (1 - off + on); g.m.visible = dd < 90
    }
    for (const g of w.glows) if (high > .3) { g.m.visible = true; g.m.material.opacity = tapped ? 1 : .45 }
    const windows = c => 1 - ease((T - 1 - (c.z + 75) / 25) * 2) + ease((T - 40 - Math.floor((Math.atan2(c.x - D.x, c.z - D.z) + Math.PI) / 6.283 * 16) * 1.2) * 3)

    // the rise: how high above the town the whole name fits
    const tall = 2 * Math.tan(camera.fov * Math.PI / 360), far = Math.max(322 / (tall * camera.aspect), 190 / tall), cx = W2([543, 330])
    const smooth = v => { v = Math.max(0, Math.min(1, v)); return v * v * v * (v * (v * 6 - 15) + 10) }
    const yaw = Math.sin((T - 132) * .085) * .17, seen = V(cx[0] + Math.sin(yaw) * far * .64, far * .77, cx[1] + Math.cos(yaw) * far * .64), middle = V(cx[0], 0, cx[1])
    if (T < 118) { // one smooth path round the tree; while she is deciding it sways
      const [a, rad, y, ty] = camPath(T)
      orbit(a + Math.sin(t * .2) * .08 * (burstAt ? 0 : ease((T - 48) / 8)), rad, y, ty) }
    else if (T < 160) { // rise until the line reads as her name
      high = smooth((T - 118) / 22)
      camera.position.lerpVectors(V(D.x, 18.2, D.z + 13 * 1.75 * back), seen, high); look.lerpVectors(V(D.x, 16.8, D.z), middle, high)
    }
    else { // and all the way back down, far enough to hold the tree, the town and the two of them
      const k = smooth((T - 160) / 14), turn = Math.sin(t * .15) * .05 * ease((T - 180) / 10), dist = portrait ? 46 : 40
      high = 1 - k
      camera.position.set(D.x + Math.sin(turn) * dist, portrait ? 8 : 6.5, D.z + Math.cos(turn) * dist); look.set(D.x, portrait ? 8.6 : 8, D.z)
      couple.forEach(m => { const at = portrait ? 27 : 18; m.position.set(D.x + Math.sin(turn) * at + Math.cos(turn) * m.userData.x, 2.3, D.z + Math.cos(turn) * at - Math.sin(turn) * m.userData.x); m.rotation.y = turn })
      if (k < 1) { camera.position.lerpVectors(seen, camera.position.clone(), k); look.lerpVectors(middle, look.clone(), k) }
    }
    // the lens slides down at the end, lifting everyone clear of the newspaper
    // the turn: a light leaves the tree, finds her, the town gathers, and only then does he step in
    const near = smooth((T - 170) / 6) * (1 - smooth((T - 196) / 5))
    const lift = smooth((T - 162) / 14) * (camera.aspect < 1 ? .25 : .1) * (1 - .8 * near)
    if (lift > 0) camera.setViewOffset(innerWidth, innerHeight, 0, innerHeight * lift, innerWidth, innerHeight)
    if (couple.length && T > 164) {
      const [a, b] = couple, sway = Math.sin(t * .15) * .05 * ease((T - 180) / 10)
      her.copy(a.position).add(b.position).multiplyScalar(.5) // where the two of them will stand
      town.g.position.copy(her); town.g.position.y -= 2.3; town.g.rotation.y = sway
      // she waits in the middle; he walks out of the tree to her, in 12 fps steps
      const u = Math.floor(Math.max(0, Math.min(1, (T - 180) / 10)) * 92) / 92, stride = u < 1 ? Math.sin(u * Math.PI * 14) : 0
      b.position.lerpVectors(front.set(D.x + 3, b.position.y, D.z + 5), b.position, u); b.position.y += Math.abs(stride) * .32
      if (u > 0 && Math.floor(u * 14) !== paced) { paced = Math.floor(u * 14); sfx.step() }
      // there: one bell, then she twirls and hops aside so they stand side by side
      const m = Math.max(0, Math.min(1, (Math.floor(T * 12) / 12 - 190.5) / 3)), hop = Math.sin(m * Math.PI)
      if (T > 190 && !rung) { rung = 1; sfx.bell(); buzz([20, 60, 30]) }
      a.position.lerpVectors(her, a.position, ease(m)); a.position.y += hop * .9; a.rotation.y = sway + ease(m) * Math.PI * 2; b.position.y += hop * .3
      walking = stride
      const away = 9 + 3.5 * smooth((T - 182) / 7) // close on her, then just wide enough for everyone
      camera.position.lerp(front.set(her.x + Math.sin(sway) * away, 5.9, her.z + Math.cos(sway) * away), near)
      look.lerp(front.set(her.x, 3, her.z), near)
    }
    hearts.forEach((h, i) => { // paper hearts rising from between them
      const k = (T - 192 - i * .55) / 5; h.visible = couple.length > 0 && k > 0 && k < 1; if (!h.visible) return
      const q12 = Math.floor(k * 40) / 40, s = .6 * Math.min(1, q12 * 6, (1 - q12) * 3)
      h.position.set(her.x + Math.sin(i * 2.4 + q12 * 4) * (.25 + q12), 3.6 + q12 * 3.6, her.z + .5); h.scale.setScalar(Math.max(.001, s)); h.material.rotation = Math.sin(q12 * 9 + i) * .3
    })
    town.update(t, T - 173)
    const fly = (T - 169) / 4
    drift.visible = couple.length > 0 && fly > 0 && T < 186
    if (drift.visible) { const k = ease(Math.min(1, fly)); drift.position.set(D.x, 11, D.z).lerp(her, k); drift.position.y += Math.sin(k * Math.PI) * 4; drift.scale.setScalar(3 + 2.5 * k); drift.material.opacity = 1 - .65 * ease((T - 173) / 3) }
    camera.lookAt(look)
    if (F < 10 && from) { // out of the ride and over the rooftops: the view turns evenly, so it can never whip round
      const k = ease(F / 10), to = camera.quaternion.clone()
      camera.position.lerpVectors(from.pos, camera.position.clone(), k); camera.position.y += Math.sin(k * Math.PI) * 4
      camera.quaternion.slerpQuaternions(from.q, to, k)
    }

    const deep = ease(T / 12) // the fog draws back over a town that goes on
    scene.fog.near = 14 + deep * 8 + high * far * 1.02; scene.fog.far = 55 + deep * 50 + high * far * 2.1
    // the whole town lights, slowly, outward from her tree: first the near streets, then all of it as the camera rises
    w.city.update(w.length, .3 * ease((T - 40) / 24) + .7 * Math.max(0, Math.min(1, (T - 120) / 32)), ease(high / .4), 1 - ease((T - 220) / 5), .4 + high * 1.6, 1 - .6 * ease((T - 122) / 8))
    w.night.visible = high > 0; w.night.material.opacity = high * .82
    let i = 0
    for (const c of w.cards) {
      const d = Math.hypot(c.x - camera.position.x, c.z - camera.position.z)
      c.group.visible = !c.gone && high < .28 && (d < 70 || (T > 160 && d < 100))
      if (!c.group.visible) continue
      const to = w.facing(c.x, c.z, camera.position.x, camera.position.z), ry = c.ry ??= c.group.rotation.y
      c.group.rotation.y = c.turn ? to : ry + Math.atan2(Math.sin(to - ry), Math.cos(to - ry)) * ease(F / 5)
      c.shadow.visible = false; if (c.glow) c.glow.visible = windows(c) > .5
      const under = Math.hypot(c.x - D.x, c.z - D.z) < 11 || (T > 158 && Math.abs(c.x - D.x) < 20 && c.z > D.z && c.z - D.z < 55) ? ease((T - (T > 158 ? 158 : 5) - (i++ % 5) * .4) / 2) : 0
      c.flap.rotation.x = -Math.max(ease(high / .28), under, T < 100 ? ease((27 - d) / 8) * ease(F / 5) : 0, T > 220 ? ease((T - 220 - d * .05) / 2) : 0) * Math.PI / 2
      if (under > .98) c.group.visible = false
    }

    if (T > 150 && !tapped) blaze()
    const lit = tapped ? ease((T - tapped) / 1.5) : 0
    tree.glitter(ease((T - 6) / 4) * (1 - ease((T - 30) / 10)), (T - 14) / 12, t)
    tree.burst(burst, t, camera)
    tree.grow(Math.max(0, Math.min(1, (T - 24) / 18)), t); tree.light(lit, t, Math.max(lit, .85 * ease((T - 38) / 5)))
    tree.group.visible = T > 2.5
    const stand = 1 - smooth((T - 160) / 6)
    w.city.trace(T < 160 ? Math.max(0, Math.min(1, (T - 126) / 18)) : 1 - smooth((T - 160) / 8))
    stars.update(t, high > .25 || T < 8 ? 0 : burstAt && burst > .65 && T < 130 ? 1 : T > 160 ? .35 : T < 42 ? .4 : .22, Math.max(lit, ease((T - 38) / 5) * .7) * (1 - ease((T - 220) / 5)))
    document.querySelector('.w.l').classList.toggle('slip', T > 170 && T < 196)
    heart.update(ease((T - 90) / 12), D, camera, t, .74 + high * 2.6, 1)
    couple.forEach((m, i) => { const up = smooth((T - (i ? 180 : 171)) / (i ? 1 : 3)); m.visible = up > 0; m.scale.y = Math.max(.001, up + Math.sin(up * Math.PI) * .1); m.rotation.z = Math.sin(q * 1.6 + i * 2) * .025 + (i ? walking * .07 : 0) })
    pops.forEach((p, i) => { const k = T < 118 ? ease((T - (90 + i * 10)) / .6) : 0; p.s.visible = k > 0 && (T - (90 + i * 10)) < 9; if (p.s.visible) { const hh = p.h * (k + Math.sin(k * Math.PI) * .12); p.s.scale.set(hh * .826, hh, 1); const a = Math.atan2(camera.position.x - D.x, camera.position.z - D.z), side = (i % 2 ? -1 : 1) * .35; const near = Math.hypot(camera.position.x - D.x, camera.position.z - D.z) - 7; p.s.position.set(D.x + Math.sin(a) * near + Math.cos(a) * side, camera.position.y - 4.6, D.z + Math.cos(a) * near - Math.sin(a) * side) } })

    say('l', !burstAt && T > 52 ? FINALE.tap : T < 8 ? '' : T < 20 ? FINALE.build : T > 42 && T < 52 ? FINALE.windows : T > 80 && T < 84 ? FINALE.climb : T > 146 && !tapped ? FINALE.dot : tapped && T < Math.min(168, tapped + 7) ? FINALE.bright : T > 174 && T < 188 ? FINALE.turn[T < 180 ? 0 : 1] : T > 190 && T < 196 ? FINALE.turn[2] : '')
    const n = Math.min(FINALE.last.length, Math.floor((T - 198) / 2) + 1)
    say('g', T > 198 && T < 220 ? `<b>${FINALE.paper}</b>${FINALE.last.slice(0, n).join('<br>')}` : '')
    closed = T > 226; say('h', closed ? FINALE.save : ''); if (closed) letter.show()
  }
}
function r2() { return Math.random() }
