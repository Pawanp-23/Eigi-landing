/*
 * The doorway's sound, made in the browser (Web Audio, no files): a key for each letter the console types,
 * a carriage thunk for each new line, a rising hum while MEET OUR FDE. types, then the old monitor switching
 * off into a deep whoosh and a soft shimmer as the FDE page opens. Browsers only allow sound after a click,
 * so `unlock` runs inside the click on the engineers link; `stop` silences it when the doorway goes.
 */

let ctx: AudioContext | null = null
let out: GainNode | null = null
let noise: AudioBuffer | null = null

/** Start the audio inside the visitor's click (the only moment the browser allows it). */
export function unlock() {
  try {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AC) return
    ctx ??= new AC()
    out = ctx.createGain(); out.gain.value = 0.5; out.connect(ctx.destination)
    void ctx.resume()
  } catch { /* no audio: the doorway still plays, silently */ }
}

/** Fade out and let go (the doorway is ending or was skipped). */
export function stop() {
  if (!ctx || !out) return
  out.gain.setTargetAtTime(0, ctx.currentTime, 0.08)
  out = null
}

const live = () => (ctx && out && ctx.state === 'running' ? { ac: ctx, to: out } : null)

function tone(type: OscillatorType, from: number, to: number, dur: number, vol: number, at = 0) {
  const a = live(); if (!a) return
  const t = a.ac.currentTime + at, o = a.ac.createOscillator(), g = a.ac.createGain()
  o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur)
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(a.to); o.start(t); o.stop(t + dur + 0.02)
}
function hiss(dur: number, vol: number, type: BiquadFilterType, from: number, to = from, at = 0, attack = 0) {
  const a = live(); if (!a) return
  if (!noise) {
    noise = a.ac.createBuffer(1, a.ac.sampleRate * 2, a.ac.sampleRate)
    const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  }
  const t = a.ac.currentTime + at, s = a.ac.createBufferSource(), f = a.ac.createBiquadFilter(), g = a.ac.createGain()
  s.buffer = noise; f.type = type; f.Q.value = 0.9
  f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur)
  if (attack) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack) } else g.gain.setValueAtTime(vol, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  s.connect(f).connect(g).connect(a.to); s.start(t); s.stop(t + dur + 0.02)
}

/** One key of the console, a little different every time; `big` is the heavier key of the title. */
export function key(big = false) {
  hiss(big ? 0.04 : 0.022, big ? 0.22 : 0.12, 'highpass', (big ? 1800 : 2800) + Math.random() * 900)
  tone('sine', (big ? 120 : 190) + Math.random() * 40, big ? 70 : 120, big ? 0.07 : 0.035, big ? 0.22 : 0.09)
}

/** A new line: the console's carriage settling. */
export const newLine = () => { tone('sine', 140, 60, 0.12, 0.18); hiss(0.06, 0.08, 'lowpass', 900, 300) }

/** While the title types: a low hum that rises and brightens, the room charging up. */
export function charge(seconds: number) {
  const a = live(); if (!a) return
  const t = a.ac.currentTime, o = a.ac.createOscillator(), o2 = a.ac.createOscillator(), f = a.ac.createBiquadFilter(), g = a.ac.createGain()
  o.type = 'sawtooth'; o2.type = 'sine'
  o.frequency.setValueAtTime(55, t); o.frequency.exponentialRampToValueAtTime(110, t + seconds)
  o2.frequency.setValueAtTime(110, t); o2.frequency.exponentialRampToValueAtTime(330, t + seconds)
  f.type = 'lowpass'; f.frequency.setValueAtTime(200, t); f.frequency.exponentialRampToValueAtTime(2400, t + seconds)
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09, t + seconds); g.gain.exponentialRampToValueAtTime(0.0001, t + seconds + 0.15)
  o.connect(f); o2.connect(f); f.connect(g).connect(a.to)
  o.start(t); o2.start(t); o.stop(t + seconds + 0.2); o2.stop(t + seconds + 0.2)
  hiss(seconds, 0.05, 'bandpass', 400, 5000, 0, seconds * 0.9)                  // air rushing in
}

/** The way in: the monitor zaps off, a deep whoosh carries you through, and a shimmer as the page opens. */
export function enter() {
  tone('sawtooth', 1500, 40, 0.4, 0.07)                                         // the tube collapsing
  hiss(0.05, 0.2, 'lowpass', 1400, 300, 0.36)                                    // its click
  tone('sine', 90, 32, 0.9, 0.35, 0.38)                                          // a deep drop
  hiss(0.8, 0.16, 'bandpass', 3200, 300, 0.38, 0.05)                             // the whoosh through
  ;[76, 83, 88, 95].forEach((m, i) => tone('sine', 440 * 2 ** ((m - 69) / 12), 440 * 2 ** ((m - 69) / 12), 1.1, 0.05, 0.55 + i * 0.06)) // the light
}
