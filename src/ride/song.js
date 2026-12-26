// the tour's clock is the song. Web Audio so a stop can loop whole bars seamlessly; if audio fails, the clock still runs.
import { actx } from '../kit'
export function song(url, bar = 2.461) {
  const bytes = fetch(url).then(r => r.arrayBuffer())
  let buf, busy = false, src, filter, at = 0, t0 = 0, base = 0, on = false, gain, rep = null, fadeIn = 0
  const decode = async () => { // audio may only be unlocked later, so this is retried until there is a context
    const ac = actx(); if (!ac || busy) return
    busy = true
    const data = await bytes
    const dec = c => new Promise((ok, no) => c.decodeAudioData(data.slice(0), ok, no))
    buf = await dec(new OfflineAudioContext(2, 1, 32000)).catch(() => dec(ac)) // 32 kHz keeps the phone's memory down
  }
  const sound = () => { // (re)attach the sound at the clock's position
    const ac = actx(); if (!on || src || !buf || at >= buf.duration * 5) return
    src = ac.createBufferSource(); src.buffer = buf
    filter = ac.createBiquadFilter(); filter.type = 'lowpass'; filter.Q.value = .5
    // thin, as from a horn, opening wide over the first seconds
    filter.frequency.setValueAtTime(at < 1 ? 700 : 18000, ac.currentTime); filter.frequency.exponentialRampToValueAtTime(18000, ac.currentTime + 7)
    gain = ac.createGain(); if (fadeIn) { gain.gain.setValueAtTime(0, ac.currentTime); gain.gain.linearRampToValueAtTime(1, ac.currentTime + fadeIn); fadeIn = 0 }
    src.connect(filter).connect(gain).connect(ac.destination)
    src.loop = true
    src.start(0, at % buf.duration); src.stop(ac.currentTime + buf.duration * 5 - at); base = at; t0 = ac.currentTime
  }
  const load = () => decode().catch(e => console.warn('song', e))
  load()
  return {
    // cross-fade to another moment, so the tree always begins on the same bar of the song
    jump(to) {
      if (src) { const t = actx().currentTime; gain.gain.setValueAtTime(1, t); gain.gain.linearRampToValueAtTime(0, t + .7); src.stop(t + .75); src = null }
      rep = null; on = true; at = to; fadeIn = .7; sound()
    },
    // two bars round and round while she lingers, then straight on from wherever it is
    loop(yes) {
      if (!!yes === !!rep) return
      if (yes) {
        const len = bar * 2, a = Math.floor(at / bar) * bar, p = buf ? a % buf.duration : a
        if (buf && p + len > buf.duration) return
        rep = [a, len]; if (src) { src.loopStart = p; src.loopEnd = p + len }
      } else { rep = null; if (src) { src.loopStart = src.loopEnd = 0; base = at; t0 = actx().currentTime } }
    },
    start(from = 0) { rep = null; on = true; at = from; src?.stop(); src = null; sound() },
    tick(dt) { if (!busy) load(); if (!on) return; if (src && actx().state === 'running') at = base + actx().currentTime - t0; else { at += dt; if (!src) sound() }
      if (rep && at >= rep[0] + rep[1]) at = rep[0] + (at - rep[0]) % rep[1] },
    get at() { return at }, get on() { return on }, get audible() { return !!src },
  }
}
