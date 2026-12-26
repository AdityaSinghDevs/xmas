// The last thing: a sealed envelope. The seal opens five frames of the two of them, stop motion, resting on the fifth.
import { ENVELOPE } from '../content'
import { F, sfx, buzz } from '../kit'

export function envelope() {
  let shown = false
  const make = (css, to) => { const d = document.createElement('div'); d.style.cssText = css; to.appendChild(d); return d }
  const paper = 'background:#e8dcbc;color:#231a1b;box-shadow:0 10px 30px #000c,inset 0 0 40px #8a6a3a55;'
  function open() {
    const veil = make('position:fixed;inset:0;z-index:30;background:#0b0f1ee8;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px', document.body)
    const frame = make(`${paper}padding:10px;width:min(92vw,520px);box-sizing:border-box`, veil)
    const img = new Image(); img.style.cssText = 'display:block;width:100%;aspect-ratio:3/2;object-fit:cover'; frame.appendChild(img)
    const note = make(`color:#f8e8c2;font:italic 20px ${F.body};opacity:0;transition:opacity 1s`, veil)
    note.textContent = ENVELOPE.close
    const src = [1, 2, 3, 4, 5].map(i => `art/us_${i}.webp`); src.forEach(s => { new Image().src = s })
    let i = 0, done = false
    const step = () => {
      img.src = src[i]; sfx.wipe(); if (i === 1 || i === 2) buzz(25)
      frame.style.transform = `rotate(${[-1.2, .8, -.6, 1, 0][i]}deg)`
      if (++i < 5) setTimeout(step, 850); else setTimeout(() => { done = true; note.style.opacity = 1 }, 1800)
    }
    step()
    veil.onpointerdown = e => { e.stopPropagation(); if (done && e.target !== img) veil.remove() }
  }
  return {
    show() {
      if (shown) return; shown = true
      const env = make(`${paper}position:fixed;z-index:20;left:50%;bottom:calc(env(safe-area-inset-bottom) + 11vh);width:min(70vw,300px);height:150px;transform:translate(-50%,40vh) rotate(-2deg);transition:transform 1.1s steps(13,end);cursor:pointer;text-align:center`, document.body)
      make('position:absolute;inset:0;background:linear-gradient(#d9c9a0,#cdbb90);clip-path:polygon(0 0,100% 0,50% 62%)', env)
      make(`position:absolute;left:50%;top:62px;width:58px;height:58px;margin-left:-29px;border-radius:46% 54% 50% 50%;background:radial-gradient(circle at 35% 30%,#d0463c,#7a1616);box-shadow:0 3px 6px #0008,inset 0 0 0 6px #8d1d1d;color:#f2d58a;font:30px/58px ${F.hand}`, env).textContent = 'A'
      make(`position:absolute;left:8px;right:8px;bottom:8px;font:italic 15px ${F.body}`, env).textContent = `${ENVELOPE.label} · ${ENVELOPE.hint}`
      requestAnimationFrame(() => requestAnimationFrame(() => env.style.transform = 'translate(-50%,0) rotate(-2deg)'))
      env.onpointerdown = e => { e.stopPropagation(); sfx.chime(); buzz([20, 40, 30]); open() }
    },
  }
}
