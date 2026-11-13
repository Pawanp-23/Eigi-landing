import { useEffect, useRef, useState, type CSSProperties } from 'react'
import film from '../../assets/stories/eigi-story-1080p.mp4'
import poster from '../../assets/stories/eigi-story-poster.webp'
import { STORY_FILM } from '../../content/stories.ts'
import { track } from '../../lib/analytics.ts'
import { prefersReducedMotion } from '../../lib/motion.ts'
import { useWide } from '../../lib/useWide.ts'

/**
 * Story 00, ours: the Eigi film. On wide screens it plays as a silent loop once it's in view (the subtitles are in
 * the picture); "Watch with sound" starts it over with sound and controls. Phones and reduced motion get the
 * poster and the button, and nothing downloads until it's wanted. A line under it fills as the film plays.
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
    <figure className="sfm" data-mode={mode}>
      <video
        ref={video} src={film} poster={poster} playsInline loop={mode !== 'watching'} muted
        preload={isWide ? 'metadata' : 'none'} controls={mode === 'watching'} aria-label={STORY_FILM.alt}
        onTimeUpdate={e => setProgress(e.currentTarget.currentTime / (e.currentTarget.duration || 1))}
        onEnded={() => { setMode('idle'); setProgress(1) }}
      />
      {mode !== 'watching' && <button type="button" className="pill sfm-play" onClick={watch}>▶&nbsp; {STORY_FILM.watch}</button>}
      <div className="sfm-bar" aria-hidden="true" style={{ '--p': progress } as CSSProperties}><i /></div>
      <figcaption>
        <b>{STORY_FILM.hook[0]} {STORY_FILM.hook[1]}</b>
        <span>{STORY_FILM.label} · {STORY_FILM.length}</span>
      </figcaption>
    </figure>
  )
}
