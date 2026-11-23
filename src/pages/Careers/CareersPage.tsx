import { useEffect, useState, type CSSProperties } from 'react'
import { OPEN_ROLES, applicationLink } from '../../content/careers.ts'
import { SitePage } from '../Landing/SitePage.tsx'
import { ApplicationForm } from './ApplicationForm.tsx'

/** We are hiring (/careers/): three roles, each in full, then the application form (résumé upload). */
export function CareersPage() {
  const [selectedRole, setSelectedRole] = useState(() => {
    const requested = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('role') : null
    return OPEN_ROLES.find(item => item.id === requested)?.id || OPEN_ROLES[0].id
  })
  useEffect(() => {
    if (window.location.hash === '#apply') document.getElementById('apply')?.scrollIntoView({ behavior: 'instant' })
  }, [])
  // the left column: every open role, and the way to apply for it
  const rail = (
    <nav className="cr-roles" aria-label="Open roles">
      {OPEN_ROLES.map(role => (
        <div key={role.id} className="cr-role">
          <a href={`#${role.id}`}><b>{role.title}</b><span>{role.track}. {role.experience}</span></a>
          <a className="cr-apply" href={applicationLink(role)}>Apply for {role.title}</a>
        </div>
      ))}
    </nav>
  )
  return (
    <SitePage id="careers" path="/careers/" crumb="We are hiring" labelledBy="hiring-title" rail={rail}>
      <div className="photo cr-hero" style={{ '--ph': 'url(/lp/climb/stairway.jpg)', '--ph-s': 'url(/lp/climb/stairway-960.jpg)' } as CSSProperties}>
        <div className="sheet pgh">
        <span className="lab">Three roles. One mission.</span>
        <h1 className="big" id="hiring-title">We are hiring. <span className="mu">Join the tribe.</span></h1>
        </div>
      </div>
      {/* phones: the roles and how to apply follow the hero (on a computer they sit in the left column) */}
      <div className="rail-echo">{rail}</div>
      <div className="w pgh">
        <div className="cin">
          <p className="lede">Make AI work for everyone.</p>
          <div>
            <p>We’re building AI teammates people can work with, and a technical tribe that helps businesses put them to work. It takes people who understand both the technology and the humans around it.</p>
            <p>Bring your curiosity, your craft, and your willingness to build through ambiguity. Help us shape how AI becomes part of everyday life.</p>
            <p><a className="ul" href="/humans/">Meet the humans at Eigi ↗</a></p>
          </div>
        </div>
      </div>

      <section className="bg4" aria-labelledby="roles-glance-title">
        <div className="bh"><div className="hair" /><span className="lab">At a glance</span><h2 className="big" id="roles-glance-title">Three roles, one mission.</h2></div>
        <div className="g2">
          {OPEN_ROLES.map(role => (
            <a key={role.id} className="gc" href={`#${role.id}`}>
              <h3>{role.title}</h3>
              <ul>{role.work.slice(0, 3).map(item => <li key={item}>{item}</li>)}</ul>
              <p>{role.promise}</p>
            </a>
          ))}
        </div>
      </section>

      <div className="w">
        {OPEN_ROLES.map(role => (
          <article key={role.id} id={role.id} className="role" aria-labelledby={`${role.id}-title`}>
            <div className="rl">
              <span className="lab">{role.track}</span>
              <h2 id={`${role.id}-title`}>{role.title}</h2>
              <p className="xp">{role.experience}</p>
              <a className="btn line" href={applicationLink(role)}>Apply for {role.title}</a>
            </div>
            <div className="rr">
              <p className="sum">{role.summary}</p>
              <p>{role.mission}</p>
              <div className="two">
                <div><h3>What you’ll do</h3><ul>{role.work.map(item => <li key={item}>{item}</li>)}</ul></div>
                <div><h3>You’ll feel at home if</h3><ul>{role.fit.map(item => <li key={item}>{item}</li>)}</ul></div>
              </div>
              <div className="proof"><h3>Show us your work.</h3><p>{role.proof}</p></div>
            </div>
          </article>
        ))}

        <section id="apply" className="apply" aria-labelledby="apply-title">
          <div>
            <span className="lab">A conversation starts with your work</span>
            <h2 className="big" id="apply-title">Sound like your <span className="mu">kind of people?</span></h2>
            <p className="sec-p">Choose your role, tell us how to reach you, and upload your résumé. We’d love to see what you’ve built.</p>
          </div>
          <div className="pf-card"><ApplicationForm role={selectedRole} onRoleChange={setSelectedRole} /></div>
        </section>
      </div>
    </SitePage>
  )
}
