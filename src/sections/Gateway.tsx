import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { GATEWAY } from '../content/gateway.ts'
import { buddy } from '../content/site.ts'
import { track } from '../lib/analytics.ts'
import { depthAt, project, type Body, type View } from '../lib/gravity.ts'
import { prefersReducedMotion } from '../lib/motion.ts'
import styles from './Gateway.module.css'

/** Each part's colour and where it starts on the sheet: you at the back, the engineers front left, the Eigis front right. */
const BODIES = [
  { id: 'you', rgb: '212, 91, 66', angle: Math.PI / 2 },
  { id: 'sherpa', rgb: '46, 133, 92', angle: Math.PI * 7 / 6 },
  { id: 'eigi', rgb: '58, 98, 194', angle: -Math.PI / 6 },
]
const GOLD = '226, 166, 48'

const clamp = (n: number) => Math.min(1, Math.max(0, n))
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2)
/** How far through the stretch of scroll from a to b we are, eased. */
const phase = (p: number, a: number, b: number) => ease(clamp((p - a) / (b - a)))

/** Everything the picture needs at scroll position p (0 to 1) and time t (seconds, for a gentle idle drift). */
function scene(p: number, t: number) {
  const come = phase(p, 0.06, 0.52)                  // the three spiral in
  const merge = phase(p, 0.5, 0.6)                   // and meet
  const wave = clamp((p - 0.58) / 0.28)              // the shockwave travels out
  const r = 0.78 * (1 - come)
  const spin = come * 2.1 * Math.PI + come * come * Math.PI + Math.sin(t * 0.3) * 0.12  // a gentle sway at rest
  const bodies: Body[] = BODIES.map(b => ({
    x: Math.cos(b.angle + spin) * r * (1 + Math.sin(t * 0.9 + b.angle) * 0.02),
    z: Math.sin(b.angle + spin) * r * 0.85,
    w: 1,
  }))
  // each body's pull; when all three sit together their wells add up, so this stays modest
  const pull = (0.13 + 0.05 * come + 0.06 * merge) * (1 - 0.7 * wave)
  const spread = 0.34 - 0.06 * merge + 0.1 * wave
  const step = wave > 0.3 ? 3 : merge > 0.5 ? 2 : come > 0.3 ? 1 : 0
  return { come, merge, wave, bodies, pull, spread, step }
}

/**
 * What Eigi is, as a gravity field drawn in the site's contour lines. You, the forward-deployed engineers and
 * your Eigis are three glowing bodies, each pressing a well into the sheet. As you scroll (the section holds
 * still) they spiral together and pull the sheet into one funnel, meet in a flash of gold, and send a
 * shockwave out that flattens it, leaving one bright point: "Gateway to singularity. Your business, AI-first."
 */
export function Gateway() {
  const scroller = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const tags = useRef<(HTMLDivElement | null)[]>([])
  const [step, setStep] = useState(0)

  useEffect(() => {
    const el = scroller.current, st = stage.current, cv = canvas.current
    const ctx = cv?.getContext('2d')
    if (!el || !st || !cv || !ctx) return
    const calm = prefersReducedMotion()
    let p = 0, frame = 0, visible = false, shown = -1, w = 0, h = 0, dpr = 1
    const start = performance.now()

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.75)
      w = st.clientWidth; h = st.clientHeight
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr)
    }
    const read = () => {
      const r = el.getBoundingClientRect()
      p = clamp((parseFloat(getComputedStyle(st).top) - r.top) / Math.max(1, r.height - st.offsetHeight))
    }

    const draw = (now: number) => {
      const s = scene(p, calm ? 0 : (now - start) / 1000)
      const phone = w < 700
      // the sheet lifts as the well deepens, so the point at its bottom stays in clear view
      const view: View = { cx: w / 2, cy: h * ((phone ? 0.56 : 0.52) - 0.16 * s.merge * (1 - 0.6 * s.wave)), scale: Math.min(w * (phone ? 0.46 : 0.34), h * 0.48) }
      const wave = { r: s.wave * 2.6, amp: 0.07 * Math.sin(Math.PI * Math.min(1, s.wave * 1.15)) }
      const at = (x: number, z: number) => project(x, z, depthAt(x, z, s.bodies, s.spread, s.pull, wave), view)

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)

      // the sheet: contour lines across and along, fading towards the back
      const lines = (gold: boolean) => {
        const rows = phone ? 22 : 30, cols = phone ? 26 : 42, samples = phone ? 48 : 72
        for (let i = 0; i <= rows; i++) {
          const z = -1.15 + (i / rows) * 2.55
          ctx.globalAlpha = gold ? 1 : 0.05 + 0.17 * (1 - i / rows)
          ctx.beginPath()
          for (let j = 0; j <= samples; j++) { const [x, y] = at(-2.2 + (j / samples) * 4.4, z); if (j) ctx.lineTo(x, y); else ctx.moveTo(x, y) }
          ctx.stroke()
        }
        for (let i = 0; i <= cols; i++) {
          const x = -2.2 + (i / cols) * 4.4
          ctx.globalAlpha = gold ? 1 : 0.1
          ctx.beginPath()
          for (let j = 0; j <= samples; j++) { const [sx, sy] = at(x, -1.15 + (j / samples) * 2.55); if (j) ctx.lineTo(sx, sy); else ctx.moveTo(sx, sy) }
          ctx.stroke()
        }
      }
      ctx.lineWidth = 1
      ctx.strokeStyle = 'rgb(247, 246, 242)'
      lines(false)

      // where the pull is strongest, the lines catch the gold
      const [gx, gy] = at(0, 0)
      const heat = 0.25 * s.come + 0.55 * s.merge * (1 - 0.5 * s.wave)
      if (heat > 0.01) {
        ctx.save()
        const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, view.scale * 0.75)
        g.addColorStop(0, `rgba(${GOLD}, ${0.75 * heat})`)
        g.addColorStop(1, `rgba(${GOLD}, 0)`)
        ctx.strokeStyle = g
        ctx.lineWidth = 1.2
        lines(true)
        ctx.restore()
      }

      // the three bodies, glowing in the bottom of their wells
      ctx.globalCompositeOperation = 'lighter'
      s.bodies.forEach((b, n) => {
        const [x, y, f] = at(b.x, b.z)
        const a = 1 - s.merge
        if (a > 0.01) {
          const rad = (phone ? 26 : 38) * f
          const g = ctx.createRadialGradient(x, y, 0, x, y, rad * 2.2)
          g.addColorStop(0, `rgba(${BODIES[n].rgb}, ${0.95 * a})`)
          g.addColorStop(0.25, `rgba(${BODIES[n].rgb}, ${0.5 * a})`)
          g.addColorStop(1, `rgba(${BODIES[n].rgb}, 0)`)
          ctx.globalAlpha = 1
          ctx.fillStyle = g
          ctx.beginPath(); ctx.arc(x, y, rad * 2.2, 0, Math.PI * 2); ctx.fill()
          ctx.fillStyle = `rgba(255, 250, 240, ${0.9 * a})`
          ctx.beginPath(); ctx.arc(x, y, 3.2 * f, 0, Math.PI * 2); ctx.fill()
        }
        const tag = tags.current[n]
        if (tag) {
          tag.style.transform = `translate(${x}px, ${y}px)`
          tag.style.opacity = String(clamp(1 - s.come * 2.4))
        }
      })

      // the singularity: a flash where they meet, then one steady bright point
      if (s.merge > 0.01) {
        const flash = s.merge * (1 - s.wave) * 1.4 + 0.35 * s.merge
        const rad = view.scale * (0.18 + 0.5 * s.merge * (1 - s.wave))
        const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, rad)
        g.addColorStop(0, `rgba(255, 244, 214, ${Math.min(1, flash)})`)
        g.addColorStop(0.18, `rgba(${GOLD}, ${0.7 * Math.min(1, flash)})`)
        g.addColorStop(1, `rgba(${GOLD}, 0)`)
        ctx.globalAlpha = 1
        ctx.fillStyle = g
        ctx.beginPath(); ctx.arc(gx, gy, rad, 0, Math.PI * 2); ctx.fill()
        ctx.fillStyle = `rgba(255, 252, 244, ${s.merge})`
        ctx.beginPath(); ctx.arc(gx, gy, 4 + 2 * Math.sin((now - start) / 500) * (calm ? 0 : 0.5), 0, Math.PI * 2); ctx.fill()
      }
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 1

      st.style.setProperty('--b', s.wave.toFixed(3))
      st.style.setProperty('--come', s.come.toFixed(3))
      if (s.step !== shown) { shown = s.step; setStep(s.step) }
    }

    const loop = (now: number) => { draw(now); frame = visible && !calm ? requestAnimationFrame(loop) : 0 }
    const kick = () => { if (!frame) frame = requestAnimationFrame(loop) }
    const onScroll = () => { read(); kick() }
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick() })
    const ro = new ResizeObserver(() => { resize(); read(); kick() })

    resize(); read(); draw(performance.now())
    io.observe(st); ro.observe(st)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { cancelAnimationFrame(frame); io.disconnect(); ro.disconnect(); window.removeEventListener('scroll', onScroll) }
  }, [])

  const done = step === 3
  useEffect(() => { if (done) track('gateway_opened') }, [done])

  return (
    <section id="gateway" className={styles.gateway} aria-labelledby="gateway-title">
      <div className={styles.track} ref={scroller}>
        <div className={styles.stage} ref={stage} data-step={step}>
          <canvas ref={canvas} className={styles.canvas} aria-hidden="true" />

          {GATEWAY.parts.map((part, n) => <div key={part.id} ref={el => { tags.current[n] = el }} className={styles.tag} aria-hidden="true">
            <span className={styles.tagCard} style={{ '--c': `rgb(${BODIES[n].rgb})` } as CSSProperties}>
              <span className={styles.tagName}>{part.title}</span>
              <span className={styles.tagAlone}>“{part.alone}”</span>
            </span>
          </div>)}

          <div className={`wrap ${styles.head}`}>
            <p className="eyebrow dot">{GATEWAY.eyebrow}</p>
            <h2 id="gateway-title">{GATEWAY.title[0]} <span className="serif">{GATEWAY.title[1]}</span></h2>
            <ul className={styles.roles}>
              {GATEWAY.parts.map((part, n) => <li key={part.id} style={{ '--c': `rgb(${BODIES[n].rgb})` } as CSSProperties}><b>{part.title}</b> {part.note}</li>)}
            </ul>
          </div>

          <div className={styles.promise} aria-hidden={!done}>
            <p className={styles.promiseTitle}>{GATEWAY.final.title}</p>
            <p className={`serif ${styles.promiseSub}`}>{GATEWAY.final.sub}</p>
            <a className={styles.cta} href={buddy(GATEWAY.final.text, GATEWAY.final.ref)} target="_blank" rel="noopener noreferrer" tabIndex={done ? 0 : -1}>{GATEWAY.final.cta} ↗</a>
          </div>

          <ol className={`wrap ${styles.steps}`} aria-label="From three parts to one">
            {GATEWAY.steps.map((s, i) => <li key={s.label} data-state={i < step ? 'past' : i === step ? 'now' : 'next'} aria-current={i === step ? 'step' : undefined}>
              <span className={styles.num}>{String(i + 1).padStart(2, '0')}</span>
              <span className={styles.label}>{s.label}</span>
              <span className={styles.text}>{s.text}</span>
            </li>)}
          </ol>
        </div>
      </div>

      <div className={`wrap ${styles.foot}`}>
        <p className={styles.vision}>{GATEWAY.vision}</p>
        <ul className={styles.stats}>
          {GATEWAY.stats.map(s => <li key={s.figure}><b>{s.figure}</b><span>{s.claim} <a href={s.href} target="_blank" rel="noopener noreferrer">{s.source} ↗</a></span></li>)}
        </ul>
      </div>
    </section>
  )
}
