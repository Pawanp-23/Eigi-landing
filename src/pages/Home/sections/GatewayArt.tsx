import { m } from 'motion/react'
import { Sherpie } from '../../../components/brand/Sherpie.tsx'
import { GATEWAY } from '../../../content/gateway.ts'
import styles from './Gateway.module.css'

/** The four panel illustrations. Each one plays when its panel switches on (`on`), and rests when it's off. */

const pop = { type: 'spring', stiffness: 260, damping: 18 } as const
const GREEN = '#2e855c'

/** 01 You: your Eigi asks first, and a cursor clicks Approve. */
export function Approval({ on }: { on: boolean }) {
  return <m.div className={styles.card} initial={false} animate={on ? { opacity: 1, y: 0, rotate: -1.5 } : { opacity: 0, y: 18, rotate: 2 }} transition={pop}>
    <div className={styles.chrome}><span className={styles.lights}><i /><i /><i /></span>Your Eigi · needs you</div>
    <p className={styles.cardLine}>{GATEWAY.approval.draft}</p>
    <div className={styles.cardBtns}>
      <m.span className={styles.approve} initial={false}
        animate={on ? { backgroundColor: GREEN, color: '#ffffff', borderColor: GREEN } : { backgroundColor: '#ffffff', color: '#17211f', borderColor: '#cbcbc3' }}
        transition={{ delay: on ? 1.05 : 0, duration: 0.25 }}>
        {GATEWAY.approval.approve} ✓
      </m.span>
      <span className={styles.edit}>{GATEWAY.approval.edit}</span>
    </div>
    {/* the cursor glides in, presses, and lets go */}
    <m.svg className={styles.cursor} viewBox="0 0 24 24" aria-hidden="true" initial={false}
      animate={on ? { x: [70, 0, 0, 0], y: [50, 0, 0, 0], scale: [1, 1, 0.82, 1], opacity: [0, 1, 1, 1] } : { x: 70, y: 50, opacity: 0 }}
      transition={{ duration: 1.3, times: [0, 0.6, 0.8, 1], ease: 'easeOut', delay: on ? 0.2 : 0 }}>
      <path d="M4 2l15 9-7 1.5L9 20z" fill="#17211f" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
    </m.svg>
  </m.div>
}

/** 02 The sherpas: Sherpie, and the set-up ticking off. */
export function Setup({ on }: { on: boolean }) {
  return <div className={styles.setup}>
    <m.div className={styles.sherpie} initial={false} animate={on ? { y: 0, rotate: 0, opacity: 1 } : { y: 30, rotate: -12, opacity: 0 }} transition={pop}>
      <Sherpie cheek="#2e855c" />
    </m.div>
    <m.ol className={styles.checklist} initial={false} animate={on ? 'on' : 'off'} variants={{ on: { transition: { staggerChildren: 0.28, delayChildren: 0.25 } }, off: {} }}>
      {GATEWAY.setup.map((task, i) => <m.li key={task} variants={{ on: { opacity: 1, x: 0 }, off: { opacity: 0, x: -10 } }} transition={pop}>
        <m.span className={styles.tick} variants={{ on: { scale: 1, backgroundColor: GREEN }, off: { scale: 0.4, backgroundColor: '#e3e2dc' } }} transition={pop}>{i === 2 ? '↻' : '✓'}</m.span>
        {task}
      </m.li>)}
    </m.ol>
  </div>
}

/** The tools your Eigis work in, drawn as simple marks (not anyone's logo). */
const TOOLS = [
  { label: 'Chat', bg: '#25a55f', d: 'M5 18l1.2-3.4A7 7 0 1 1 9 17.4z' },
  { label: 'Email', bg: '#d45b42', d: 'M4 7h16v10H4zM4 7l8 6 8-6' },
  { label: 'Sheets', bg: '#2e855c', d: 'M5 5h14v14H5zM5 10h14M5 14.5h14M10 5v14' },
  { label: 'Calendar', bg: '#3a62c2', d: 'M5 7h14v12H5zM5 11h14M9 4v5M15 4v5' },
  { label: 'Team chat', bg: '#6b4fbb', d: 'M9 4l-2 16M17 4l-2 16M4 9h16M3 15h16' },
  { label: 'CRM', bg: '#e2a630', d: 'M12 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM5 20c1-4 4-6 7-6s6 2 7 6' },
]
const TILT = [-8, 6, -4, 9, -6, 4]

/** 03 Your Eigis: the tools tumble in, and the jobs get done. */
export function Tools({ on }: { on: boolean }) {
  return <div className={styles.tools}>
    <ul className={styles.tiles} aria-label="Works in your tools">
      {TOOLS.map((t, i) => <m.li key={t.label} style={{ backgroundColor: t.bg }} aria-label={t.label} initial={false}
        animate={on ? { y: 0, rotate: TILT[i], opacity: 1 } : { y: -36, rotate: TILT[i] * 3, opacity: 0 }}
        transition={{ ...pop, delay: on ? i * 0.07 : 0 }}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d={t.d} /></svg>
      </m.li>)}
    </ul>
    <m.ul className={styles.done} initial={false} animate={on ? 'on' : 'off'} variants={{ on: { transition: { staggerChildren: 0.22, delayChildren: 0.55 } }, off: {} }}>
      {GATEWAY.done.map(job => <m.li key={job} variants={{ on: { opacity: 1, y: 0 }, off: { opacity: 0, y: 8 } }} transition={pop}><span>✓</span>{job}</m.li>)}
    </m.ul>
  </div>
}

/** 04 The gateway: the three colours fly into one door, which lights up with a comic burst behind it. */
export function Door({ on }: { on: boolean }) {
  const dots = [{ c: '#d45b42', x: -46, y: -30 }, { c: '#2e855c', x: 46, y: -30 }, { c: '#3a62c2', x: 0, y: 48 }]
  return <div className={styles.door} aria-hidden="true">
    <svg viewBox="-60 -60 120 120" className={styles.doorSvg}>
      {/* action lines */}
      {Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * Math.PI * 2
        return <m.line key={i} x1={Math.cos(a) * 34} y1={Math.sin(a) * 34} x2={Math.cos(a) * 58} y2={Math.sin(a) * 58}
          stroke="#17211f" strokeWidth="2" strokeLinecap="round" initial={false}
          animate={on ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }} transition={{ delay: on ? 0.75 + i * 0.015 : 0, duration: 0.35 }} />
      })}
      <m.path d="M-20 34V-6a20 20 0 0 1 40 0v40z" stroke="#17211f" strokeWidth="3" initial={false}
        animate={on ? { fill: '#e2a630' } : { fill: '#ffffff' }} transition={{ delay: on ? 0.7 : 0, duration: 0.3 }} />
      <m.text x="0" y="16" textAnchor="middle" className={styles.inf} initial={false} animate={{ opacity: on ? 1 : 0 }} transition={{ delay: on ? 0.8 : 0 }}>∞</m.text>
      {dots.map((d, i) => <m.circle key={d.c} r="7" fill={d.c} stroke="#17211f" strokeWidth="2" initial={false}
        animate={on ? { cx: [d.x, 0], cy: [d.y, 8], opacity: [1, 0] } : { cx: d.x, cy: d.y, opacity: 1 }}
        transition={{ duration: 0.6, delay: on ? 0.1 + i * 0.08 : 0, ease: 'easeIn' }} />)}
    </svg>
  </div>
}
