// Stall sounds, made with Web Audio so there are no files to download, plus a short buzz on phones that
// support it. Everything is off until the player turns it on; the choice is remembered on this device.
let on = false
try {
  on = localStorage.getItem('mm-sound') === 'on'
} catch {
  // private mode or blocked storage: just start muted
}
let ctx

const audio = () => {
  ctx ||= new (window.AudioContext || window.webkitAudioContext)()
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

// one short shaped tone
function tone(freq, dur, { type = 'sine', gain = 0.15, slide = 0, at = 0 } = {}) {
  const a = audio()
  const t = a.currentTime + at
  const o = a.createOscillator()
  const g = a.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, t)
  if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, t + dur)
  g.gain.setValueAtTime(gain, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(a.destination)
  o.start(t)
  o.stop(t + dur)
}

const buzz = (pattern) => navigator.vibrate?.(pattern)

export const sfx = {
  get on() {
    return on
  },
  set(v) {
    on = v
    try {
      localStorage.setItem('mm-sound', v ? 'on' : 'off')
    } catch {
      // not remembered, still works for this visit
    }
    if (v) tone(880, 0.08, { gain: 0.08 }) // a tick so you know it's on
  },
  // a piece landing in the plastic basket: a soft, dull knock
  drop() {
    if (!on) return
    tone(140, 0.09, { type: 'triangle', gain: 0.22, slide: 0.6 })
    buzz(8)
  },
  // the scale settling on a reading
  beep() {
    if (!on) return
    tone(1760, 0.07, { type: 'square', gain: 0.05 })
    tone(1760, 0.07, { type: 'square', gain: 0.05, at: 0.1 })
  },
  // the score for a bowl: rising for a good bowl, falling for a poor one
  result(good) {
    if (!on) return
    const steps = good ? [523, 659, 784] : [392, 330]
    steps.forEach((f, i) => tone(f, 0.12, { type: 'triangle', gain: 0.12, at: i * 0.08 }))
    buzz(good ? [12, 40, 12] : 30)
  },
  // a thermal printer feeding: a dry chatter of short clicks
  print(seconds = 1.9) {
    if (!on) return
    for (let t = 0; t < seconds; t += 0.06) tone(2400 + Math.random() * 600, 0.02, { type: 'square', gain: 0.025, at: t })
  },
}
