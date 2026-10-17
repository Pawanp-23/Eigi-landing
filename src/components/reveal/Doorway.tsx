import { useEffect, useRef, useState } from 'react'
import { DOORWAY } from '../../content/reveal.ts'
import styles from './Doorway.module.css'
import * as sound from './doorwaySound.ts'

/** The beats, in ms from the click: each line, the title, the screen switching off, and the end. */
const LINES = [700, 2500, 4300], TITLE = 6100, EXIT = 7900, DONE = 8800

/** Time since the doorway opened, ticking every frame. */
function useClock() {
  const [t, setT] = useState(0)
  useEffect(() => {
    let raf = 0
    const t0 = performance.now()
    const tick = (now: number) => { setT(now - t0); raf = requestAnimationFrame(tick) }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])
  return t
}

/** Which beat we're on: -1 before the first line, 0-2 a line, 3 the title, 4 switching off. */
const beatAt = (t: number) => (t >= EXIT ? 4 : t >= TITLE ? 3 : t >= LINES[2] ? 2 : t >= LINES[1] ? 1 : t >= LINES[0] ? 0 : -1)

/**
 * The doorway to the FDE page: an engineer's console in black. Each line types out with a blinking cursor
 * and stays, like a log (What you see is only the beginning. / But the real story starts elsewhere. / And
 * that's where things get interesting.), the log dims and MEET OUR FDE. types out big; then the screen
 * switches off like an old monitor, a line of light that opens onto the FDE page's paper, and `onDone`
 * fires. A click anywhere skips (the hint says so).
 */
export function Doorway({ onDone }: { onDone: () => void }) {
  const t = useClock()
  const beat = beatAt(t)
  const done = useRef(onDone)
  useEffect(() => { done.current = onDone })
  useEffect(() => { const d = setTimeout(() => done.current(), DONE); return () => clearTimeout(d) }, [])

  const typed = (text: string, start: number, per = 34) => text.slice(0, Math.max(0, Math.floor((t - start) / per)))

  // the sound: a key per letter typed, a thunk per new line, the room charging while the title types, then the way in
  const lineKeys = DOORWAY.lines.reduce((n, l, i) => n + (t >= LINES[i] ? typed(l, LINES[i]).replace(/ /g, '').length : 0), 0)
  const titleKeys = beat >= 3 ? typed(DOORWAY.title, TITLE + 150, 70).replace(/ /g, '').length : 0
  const heard = useRef({ lineKeys: 0, titleKeys: 0, beat: -1 })
  useEffect(() => {
    const h = heard.current
    if (beat !== h.beat) {
      if (beat >= 0 && beat <= 2) sound.newLine()
      if (beat === 3) sound.charge((EXIT - TITLE) / 1000)
      if (beat === 4) sound.enter()
      h.beat = beat
    }
    if (beat < 4 && lineKeys > h.lineKeys) sound.key()
    if (beat < 4 && titleKeys > h.titleKeys) sound.key(true)
    h.lineKeys = lineKeys; h.titleKeys = titleKeys
  }, [beat, lineKeys, titleKeys])
  useEffect(() => () => sound.stop(), [])

  return (
    <div className={styles.doorway} data-off={beat >= 4 || undefined} data-glitch={(beat === 3 && t >= EXIT - 380) || undefined}>
      <div className={styles.screen}>
        <div className={styles.log} data-dim={beat >= 3 || undefined}>
          {DOORWAY.lines.map((l, i) => t >= LINES[i] && (
            <p key={i} className={styles.line} data-old={beat > i || undefined}>
              <span className={styles.prompt}>›</span> {typed(l, LINES[i])}{beat === i && <span className={styles.caret} />}
            </p>
          ))}
        </div>
        {beat >= 3 && <p className={styles.title}>{typed(DOORWAY.title, TITLE + 150, 70)}<span className={styles.caret} /></p>}
      </div>
      <i className={styles.scan} />
      <i className={styles.light} />
      <p className={styles.skip} data-show={t > 1400 && beat < 4 ? true : undefined}>Click anywhere to skip</p>
    </div>
  )
}
