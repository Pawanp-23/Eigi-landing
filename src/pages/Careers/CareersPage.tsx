import { useEffect, useState } from 'react'
import { ApplicationForm } from './ApplicationForm.tsx'
import { Nav } from '../../components/layout/Nav.tsx'
import { Footer } from '../../components/layout/Footer.tsx'
import { useLookAt } from '../../lib/useLookAt.ts'
import { OPEN_ROLES, applicationLink } from '../../content/careers.ts'
import styles from './CareersPage.module.css'

export function CareersPage() {
  useLookAt()
  const [selectedRole, setSelectedRole] = useState(() => {
    const requested = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('role') : null
    return OPEN_ROLES.find(item => item.id === requested)?.id || OPEN_ROLES[0].id
  })
  useEffect(() => {
    if (window.location.hash === '#apply') document.getElementById('apply')?.scrollIntoView({ behavior: 'instant' })
  }, [])
  return <>
    <Nav page="careers" />
    <main id="top" data-paper>
      <section className={`section ${styles.hero}`} aria-labelledby="hiring-title">
        <div className="wrap">
          <div className={styles.intro}>
            <div>
              <p className="eyebrow dot">Three roles. One mission.</p>
              <h1 id="hiring-title">We are hiring.<br /><span className="serif">Join the tribe.</span></h1>
            </div>
            <div className={styles.story}>
              <p className={styles.promise}>Make AI work for everyone.</p>
              <p>We’re building AI teammates people can work with, and a technical tribe that helps businesses put them to work. It takes people who understand both the technology and the humans around it.</p>
              <p>Bring your curiosity, your craft, and your willingness to build through ambiguity. Help us shape how AI becomes part of everyday life.</p>
              <a href="/humans/">Meet the humans at Eigi ↗</a>
            </div>
          </div>
          <nav aria-label="Open roles" className={styles.roleNav}>
            {OPEN_ROLES.map((role, i) => <a key={role.id} href={`#${role.id}`} className={styles.roleCard}>
              <span className={styles.number}>0{i + 1} / {role.experience}</span>
              <h2>{role.title} <span aria-hidden="true">↗</span></h2>
              <p className={styles.track}>{role.track}</p>
              <p>{role.promise}</p>
            </a>)}
          </nav>
        </div>
      </section>
      <section className={`section ${styles.roles}`} aria-label="Role descriptions">
        <div className={`wrap ${styles.roleList}`}>
          {OPEN_ROLES.map(role => <article id={role.id} key={role.id} className={styles.role} aria-labelledby={`${role.id}-title`}>
            <div className={styles.roleHeader}>
              <div>
                <p className="eyebrow">{role.track}</p>
                <h2 id={`${role.id}-title`}>{role.title}</h2>
                <p className={styles.experience}>{role.experience}</p>
              </div>
              <a className="btn ink" href={applicationLink(role)}>Apply for {role.title} ↗</a>
            </div>
            <p className={styles.summary}>{role.summary}</p>
            <p className={styles.mission}>{role.mission}</p>
            <div className={styles.details}>
              <div><h3>What you’ll do</h3><ul>{role.work.map(item => <li key={item}>{item}</li>)}</ul></div>
              <div><h3>You’ll feel at home if</h3><ul>{role.fit.map(item => <li key={item}>{item}</li>)}</ul></div>
            </div>
            <div className={styles.proof}><h3>Show us your work.</h3><p>{role.proof}</p></div>
          </article>)}
        </div>
      </section>
      <section id="apply" className={`section ${styles.apply}`} aria-labelledby="apply-title">
        <div className={`wrap ${styles.applyInner}`}>
          <p className="eyebrow dot">A conversation starts with your work</p>
          <h2 id="apply-title">Sound like your <span className="serif">kind of people?</span></h2>
          <p className="lede">Choose your role, tell us how to reach you, and upload your résumé. We’d love to see what you’ve built.</p>
          <ApplicationForm role={selectedRole} onRoleChange={setSelectedRole} />
        </div>
      </section>
    </main>
    <Footer page="careers" />
  </>
}
