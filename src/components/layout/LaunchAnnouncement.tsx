import { useState } from 'react'
import styles from './LaunchAnnouncement.module.css'

/** The launch invitation opens on every homepage visit. */
export function LaunchAnnouncement() {
  const [open, setOpen] = useState(true)
  return <div className={styles.launch}>
    <button className={styles.tab} aria-expanded={open} aria-controls="launch-invitation" onClick={() => setOpen(!open)}>
      <span className={styles.spark} aria-hidden="true">✦</span> Singularity starts here <span aria-hidden="true">{open ? '−' : '+'}</span>
    </button>
    {open && <div id="launch-invitation" className={styles.panel} role="region" aria-label="Eigi Singularity Club launch">
      <button className={styles.close} aria-label="Collapse launch announcement" onClick={() => setOpen(false)}>×</button>
      <p className={styles.kicker}>For founders & independent builders</p>
      <p className={styles.title}>Eigi Singularity Club <span>is launching.</span></p>
      <p className={styles.tagline}>Unlock the abundance mindset.</p>
      <div className={styles.bottom}>
        <p><strong>19 October 2026</strong><span>IIM Nagpur · Nagpur</span></p>
        <a href="/singularity-club/#register" className={styles.register}>Be there. Register ↗</a>
      </div>
    </div>}
  </div>
}
