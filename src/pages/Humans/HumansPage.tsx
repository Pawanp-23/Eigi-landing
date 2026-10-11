import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Footer } from '../../components/layout/Footer.tsx'
import { Nav } from '../../components/layout/Nav.tsx'
import { useLookAt } from '../../lib/useLookAt.ts'
import { Founders } from './sections/Founders.tsx'
import { LINKS } from '../../content/site.ts'
import styles from './HumansPage.module.css'

const TribeDeck = lazy(() => import('./sections/TribeDeck.tsx').then(m => ({ default: m.TribeDeck })))

export function HumansPage() {
  useLookAt()
  return <>
    <Nav page="humans" />
    <main id="top" data-paper>
      <section className={`section ${styles.mission}`} aria-labelledby="humans-title">
        <div className={`wrap ${styles.missionGrid}`}>
          <div className={styles.intro}>
            <p className="eyebrow dot">One mission. One technical tribe.</p>
            <h1 id="humans-title">Humans <span className="serif">at Eigi.</span></h1>
            <p className={styles.promise}>We’re on a mission to make AI work for everyone.</p>
          </div>
          <div className={styles.story}>
            <p>AI is changing how work gets done, faster than most businesses can keep up. Something this big should help better our society, not just the biggest companies.</p>
            <p>That’s why we’re building a technical tribe: people who care about turning AI’s possibilities into something useful in everyday life.</p>
            <p>Our Sensei and Sherpas are all members of this tribe. Different roles, one shared purpose: to help people and communities move forward with AI.</p>
            <a className="btn ghost" href="#people">Meet the tribe ↓</a>
          </div>
        </div>
      </section>
      <Founders />
      <section id="sherpas" className={`section ${styles.sherpas}`} aria-labelledby="sherpas-title">
        <div className={`wrap ${styles.sherpasGrid}`}>
          <div className={styles.intro}>
            <p className="eyebrow dot">Our forward-deployed engineers</p>
            <h2 id="sherpas-title">Sherpas. <span className="serif">With you on the climb.</span></h2>
          </div>
          <div className={styles.team}>
            <p className="eyebrow">Members of our technical tribe</p>
            <h3>People who make AI work in the real world.</h3>
            <p className="lede">Our FDE teammates work alongside your team: understanding the work, building around real needs, and helping AI become part of the everyday.</p>
            <p className="lede">They bring our mission to life, one workflow and one working relationship at a time.</p>
            <a className="btn ghost" href={LINKS.email}>Say hello to the tribe ↗</a>
          </div>
        </div>
        <DeckWhenNear />
      </section>
    </main>
    <Footer page="humans" />
  </>
}

/**
 * The tribe deck is the heaviest thing on the page (twelve cards, photos and animated Sherpies), so its code loads
 * and it renders only when the visitor scrolls near it. Its space is held in the meantime, so nothing jumps.
 */
function DeckWhenNear() {
  const [near, setNear] = useState(false)
  const hold = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = hold.current
    if (!el || typeof IntersectionObserver === 'undefined') { setNear(true); return }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect() } }, { rootMargin: '1200px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return <div ref={hold} style={{ minHeight: near ? undefined : 'clamp(560px, 70vw, 760px)' }}>
    {near && <Suspense fallback={null}><TribeDeck /></Suspense>}
  </div>
}
