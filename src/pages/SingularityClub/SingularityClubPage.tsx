import { track } from '../../lib/analytics.ts'
import { useEffect, useState, type FormEvent } from 'react'
import { Nav } from '../../components/layout/Nav.tsx'
import { ENDPOINTS, errorMessage, post } from '../../lib/api.ts'
import styles from './SingularityClubPage.module.css'

/** The launch event's slug in the Agent360 events admin. */
export const SINGULARITY_CLUB_EVENT = 'eigi-singularity-club-2026-10-19'

export function SingularityClubPage() {
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle')
  const [error, setError] = useState('')
  useEffect(() => {
    if (window.location.hash === '#register') document.getElementById('register')?.scrollIntoView({ behavior: 'instant', block: 'start' })
  }, [])
  async function register(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status === 'sending') return
    const form = event.currentTarget
    const data = { ...Object.fromEntries(new FormData(form)), source_page: window.location.origin + window.location.pathname }
    setStatus('sending')
    setError('')
    try {
      const { ok, data: result } = await post(ENDPOINTS.eventRegistrations(SINGULARITY_CLUB_EVENT), JSON.stringify(data), { json: true, timeout: 15000 })
      if (!ok) throw new Error(errorMessage(result, 'Your registration could not be saved. Please try again.'))
      if (!result.registered) throw new Error('Your registration could not be confirmed. Please try again.')
      setStatus('success')
      track('club_register', {})
    } catch (cause) {
      setError(cause instanceof Error && cause.name === 'TimeoutError' ? 'The request timed out. Please try again.' : cause instanceof TypeError ? 'Unable to connect. Please try again.' : cause instanceof Error ? cause.message : 'Something went wrong. Please try again.')
      setStatus('error')
    }
  }
  return <>
    <Nav page="singularity-club" />
    <main id="top" className={styles.page}>
      <div className={`wrap ${styles.grid}`}>
        <section className={styles.story} aria-labelledby="club-title">
          <p className={styles.eyebrow}>For founders & independent builders</p>
          <h1 id="club-title">Eigi<br />Singularity<br /><span className="serif">Club.</span></h1>
          <p className={styles.tagline}>Unlock the abundance mindset.</p>
          <div className={styles.eclipse} aria-hidden="true"><span /></div>
          <p className={styles.date}><time dateTime="2026-10-19">19 October 2026</time><span>IIM Nagpur · Nagpur</span></p>
          <div className={styles.copy}>
            <h2>A new era. A different kind of builder.</h2>
            <p>AI is putting expert-level help within reach of anyone with an idea. As it gets cheaper and easier to use, we see a path towards abundance: hard problems solved faster, and more of what people need within reach.</p>
            <p>The companies of tomorrow can look different. Individuals and entrepreneurs can take the helm, build ambitious businesses with lean teams, and keep control of their ship.</p>
            <p>Eigi Singularity Club is a community for that mindset. For people who want to build boldly, learn together, and help this technology better our society.</p>
          </div>
        </section>
        <section id="register" className={styles.registration} aria-labelledby="register-title">
          {status === 'success' ? <div className={styles.success} role="status">
            <p className={styles.eyebrow}>You’re registered</p>
            <h2 id="register-title">See you in Nagpur.</h2>
            <p>Your registration for the Eigi Singularity Club launch on 19 October 2026 at IIM Nagpur has been saved.</p>
            <a className="btn ghost" href="/">Back to Eigi ↗</a>
          </div> : <>
            <p className={styles.eyebrow}>Be part of the beginning</p>
            <h2 id="register-title">Join the launch.</h2>
            <p className={styles.invite}>If you can attend our Singularity Club launch, please register.</p>
            <form onSubmit={register}>
              <fieldset disabled={status === 'sending'}>
                <label htmlFor="name">Name<input id="name" name="name" autoComplete="name" required maxLength={120} placeholder="Your full name" /></label>
                <label htmlFor="contact">Contact number<input id="contact" name="contact" type="tel" autoComplete="tel" required minLength={7} maxLength={30} placeholder="Include your country code" /></label>
                <label htmlFor="email">Email ID<input id="email" name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com" /></label>
                <label htmlFor="company">Where you work<input id="company" name="company" autoComplete="organization" required maxLength={160} placeholder="Company, venture, or independent builder" /></label>
                <label htmlFor="position">Position<input id="position" name="position" autoComplete="organization-title" required maxLength={120} placeholder="Your role or title" /></label>
                <div className={styles.trap} aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
                <p className={styles.privacy}>We’ll use these details to manage your registration and contact you about this launch. <a href="/privacy-policy">Privacy policy</a></p>
                {status === 'error' && <p className={styles.error} role="alert">{error} You can also reach us at <a href="mailto:buddy@eigi.ai">buddy@eigi.ai</a>.</p>}
                <button className={styles.submit} type="submit">{status === 'sending' ? 'Saving your registration…' : 'Register for the launch ↗'}</button>
              </fieldset>
            </form>
          </>}
        </section>
      </div>
      <div className={`wrap ${styles.foot}`}><a href="/">← Back to Eigi</a><a href="/humans/">Meet the humans behind Eigi ↗</a></div>
    </main>
  </>
}
