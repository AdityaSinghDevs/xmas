// the tour's clock is the song. Web Audio so a stop can loop whole bars seamlessly; if audio fails, the clock still runs.
import { actx } from '../kit'
export function song(url) {
  const bytes = fetch(url).then(r => r.arrayBuffer())
  let buf, busy = false, src, filter, at = 0, t0 = 0, base = 0, on = false
  const decode = async () => { // audio may only be unlocked later, so this is retried until there is a context
    const ac = actx(); if (!ac || busy) return
    busy = true
    const data = await bytes
    const dec = c => new Promise((ok, no) => c.decodeAudioData(data.slice(0), ok, no))
    buf = await dec(new OfflineAudioContext(2, 1, 32000)).catch(() => dec(ac)) // 32 kHz keeps the phone's memory down
  }
  const sound = () => { // (re)attach the sound at the clock's position
    const ac = actx(); if (!on || src || !buf || at >= buf.duration * 2) return
    src = ac.createBufferSource(); src.buffer = buf
    filter = ac.createBiquadFilter(); filter.type = 'lowpass'; filter.Q.value = .5
    // thin, as from a horn, opening wide over the first seconds
    filter.frequency.setValueAtTime(at < 1 ? 700 : 18000, ac.currentTime); filter.frequency.exponentialRampToValueAtTime(18000, ac.currentTime + 7)
    src.connect(filter).connect(ac.destination)
    src.loop = true
    src.start(0, at % buf.duration); src.stop(ac.currentTime + buf.duration * 2 - at); base = at; t0 = ac.currentTime
  }
  const load = () => decode().catch(e => console.warn('song', e))
  load()
  return {
    start(from = 0) { on = true; at = from; src?.stop(); src = null; sound() },
    tick(dt) { if (!busy) load(); if (!on) return; if (src && actx().state === 'running') at = base + actx().currentTime - t0; else { at += dt; if (!src) sound() } },
    get at() { return at }, get on() { return on }, get audible() { return !!src },
  }
}
