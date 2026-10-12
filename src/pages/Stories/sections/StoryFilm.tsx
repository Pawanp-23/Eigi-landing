import { useEffect, useRef, useState, type CSSProperties } from 'react'
import film from '../../../assets/stories/eigi-story-1080p.mp4'
import poster from '../../../assets/stories/eigi-story-poster.webp'
import { STORY_FILM } from '../../../content/stories.ts'
import { track } from '../../../lib/analytics.ts'
import { prefersReducedMotion } from '../../../lib/motion.ts'
import { useWide } from '../../../lib/useWide.ts'
import styles from './StoryFilm.module.css'

/**
 * Story 00, ours: the Eigi film in an inked, dark film panel. On wide screens it plays as a silent loop once
 * it's in view (the subtitles are in the picture); "Watch with sound" starts it over with sound and controls.
 * Phones and reduced motion get the poster and a play button, and nothing downloads until it's wanted.
 * A gold fuse burns from a spark to a volcano as the film plays.
 */
export function StoryFilm() {
  const video = useRef<HTMLVideoElement>(null)
  const isWide = useWide()
  const [mode, setMode] = useState<'idle' | 'preview' | 'watching'>('idle')
  const [progress, setProgress] = useState(0)

  // the silent preview: wide screens only, only while on screen, never for reduced motion
  useEffect(() => {
    const v = video.current
    if (!v || !isWide || prefersReducedMotion() || mode === 'watching') return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { v.muted = true; v.play().then(() => setMode('preview')).catch(() => {}) } else v.pause()
    }, { threshold: 0.5 })
    io.observe(v)
    return () => io.disconnect()
  }, [isWide, mode])

  const watch = () => {
    const v = video.current
    if (!v) return
    v.currentTime = 0; v.muted = false; v.loop = false
    v.play().catch(() => {})
    setMode('watching')
    track('story_film', { action: 'watch' })
  }

  return (
    <figure className={styles.film} data-mode={mode}>
      <div className={styles.chrome}>
        <span className={styles.lights} aria-hidden="true"><i /><i /><i /></span>
        <span>{STORY_FILM.label}</span>
        <span className={styles.length}>{STORY_FILM.length}</span>
      </div>
      <div className={styles.screen}>
        <video
          ref={video} className={styles.video} src={film} poster={poster} playsInline loop={mode !== 'watching'} muted
          preload={isWide ? 'metadata' : 'none'} controls={mode === 'watching'} aria-label={STORY_FILM.alt}
          onTimeUpdate={e => setProgress(e.currentTarget.currentTime / (e.currentTarget.duration || 1))}
          onEnded={() => { setMode('idle'); setProgress(1) }}
        />
        {mode !== 'watching' && <button type="button" className={styles.play} onClick={watch}>
          <span className={styles.triangle} aria-hidden="true" />{STORY_FILM.watch}
        </button>}
      </div>
      {/* the fuse: a spark at one end, a volcano at the other, burning gold as the film plays */}
      <div className={styles.fuse} aria-hidden="true" style={{ '--p': progress } as CSSProperties}>
        <span className={styles.end}>
          <svg viewBox="0 0 24 24"><path d="M12 3c1 3 4 4.5 4 8a4 4 0 0 1-8 0c0-2 1-3 1.5-4 .5 1.5 1.5 2 2 2C11 7 11 5 12 3z" /></svg>{STORY_FILM.fuse[0]}
        </span>
        <span className={styles.line}><i /></span>
        <span className={styles.end}>
          {STORY_FILM.fuse[1]}<svg viewBox="0 0 24 24"><path d="M2 20l6-9 2 2 2-5 2 5 2-2 6 9zM12 3v3M9 4l1 2M15 4l-1 2" /></svg>
        </span>
      </div>
      <figcaption className={styles.caption}>
        <b>{STORY_FILM.hook[0]}</b> <span className="serif">{STORY_FILM.hook[1]}</span>
      </figcaption>
    </figure>
  )
}
