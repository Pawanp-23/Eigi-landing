import { useEffect, useRef, useState, type FormEvent } from 'react'
import { OPEN_ROLES } from '../../content/careers.ts'
import { track } from '../../lib/analytics.ts'
import { ENDPOINTS, errorMessage, post } from '../../lib/api.ts'
import styles from './ApplicationForm.module.css'

type Role = typeof OPEN_ROLES[number]['id']

export function ApplicationForm({ role, onRoleChange }: { role: Role; onRoleChange: (role: Role) => void }) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle')
  const [error, setError] = useState('')
  const [reference, setReference] = useState('')
  const requestId = useRef('')
  const confirmation = useRef<HTMLDivElement>(null)
  useEffect(() => { requestId.current = '' }, [role])
  useEffect(() => {
    if (status === 'success') confirmation.current?.scrollIntoView({ behavior: 'instant', block: 'center' })
  }, [status])
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status === 'sending') return
    const form = event.currentTarget
    const data = new FormData(form)
    const file = data.get('resume')
    if (!(file instanceof File) || !file.size || !file.name.toLowerCase().endsWith('.pdf') || file.size > 5 * 1024 * 1024) {
      setError('Please upload a PDF résumé, 5 MB or smaller.'); setStatus('error'); return
    }
    requestId.current ||= crypto.randomUUID()
    data.set('request_id', requestId.current)
    data.set('source_page', window.location.origin + window.location.pathname)
    setStatus('sending'); setError('')
    try {
      const { ok, data: result } = await post(ENDPOINTS.careerApplications(role), data, { timeout: 60000 })
      if (!ok || !result.applied || typeof result.id !== 'string') throw new Error(errorMessage(result, 'Your application could not be saved. Please try again.'))
      setReference(result.id); setStatus('success')
      track('apply_submit', { role })
    } catch (cause) {
      setError(cause instanceof Error && cause.name === 'TimeoutError' ? 'The upload timed out. Please try again with the same details.' : cause instanceof TypeError ? 'Unable to connect. Please try again.' : cause instanceof Error ? cause.message : 'Your application could not be saved. Please try again.')
      setStatus('error')
    }
  }
  if (status === 'success') return <div ref={confirmation} className={styles.success} role="status">
    <h3>Your application is in.</h3>
    <p>Thank you for applying to Eigi. Your details and résumé have been saved. Our team will review your application and contact you if there’s a fit.</p>
    <p className={styles.reference}>Application reference: {reference}</p>
  </div>
  return <form className={styles.form} onSubmit={submit} encType="multipart/form-data">
    <fieldset disabled={status === 'sending'}>
      <label htmlFor="application-role">Role<select id="application-role" name="role" required value={role} onChange={event => { onRoleChange(event.target.value as Role); requestId.current = '' }}>
        {OPEN_ROLES.map(item => <option key={item.id} value={item.id}>{item.title} · {item.track}</option>)}
      </select></label>
      <label htmlFor="application-name">Full name<input id="application-name" name="name" required autoComplete="name" maxLength={120} /></label>
      <div className={styles.row}>
        <label htmlFor="application-email">Email<input id="application-email" name="email" type="email" required autoComplete="email" maxLength={254} /></label>
        <label htmlFor="application-contact">Contact number<input id="application-contact" name="contact" type="tel" required autoComplete="tel" minLength={7} maxLength={30} placeholder="Include your country code" /></label>
      </div>
      <label htmlFor="application-resume">Résumé<input id="application-resume" name="resume" type="file" accept=".pdf,application/pdf" required aria-describedby="resume-help" /></label>
      <p id="resume-help" className={styles.help}>Upload a PDF, up to 5 MB.</p>
      <div className={styles.trap} aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <p className={styles.help}>We’ll use your details and résumé to review your application and contact you about opportunities at Eigi. <a href="/privacy-policy">Privacy policy</a></p>
      {status === 'error' && <p className={styles.error} role="alert">{error}</p>}
      <button className="btn ink" type="submit">{status === 'sending' ? 'Uploading and saving…' : 'Submit application ↗'}</button>
    </fieldset>
  </form>
}
