import aman from '../../../assets/founders/aman-khandelwal.webp'
import mrunmay from '../../../assets/founders/mrunmay-chichkhede.webp'
import { FOUNDERS } from '../../../content/people.ts'
import { LINKS } from '../../../content/site.ts'
import styles from './Founders.module.css'

const PHOTOS = [aman, mrunmay]

/** Senior leadership, part of the Humans at Eigi technical tribe. */
export function Founders() {
  return (
    <section id="people" className={`section ${styles.people}`} aria-labelledby="people-title">
      <div className={`wrap ${styles.peopleGrid}`}>
        <div className={styles.intro}>
          <p className="eyebrow dot">Our senior leadership</p>
          <h2 id="people-title">Sensei. <span className="serif">Guiding the tribe.</span></h2>
          <p className="lede">Our Sensei bring the direction and care that guide our technical tribe. Together with our Sherpas, they’re building towards one mission: making AI work for everyone.</p>
          <a className="btn ghost" href={LINKS.email}>Say hello to the team ↗</a>
        </div>
        <ul className={styles.founders}>
          {FOUNDERS.map((f, i) => <li key={f.name} className={styles.founder}>
            <img src={PHOTOS[i]} alt={`${f.name}, ${f.role}`} width="320" height="400" loading="lazy" decoding="async" />
            <div className={styles.about}>
              <span className={styles.role}>{f.role}</span>
              <h3>{f.name}</h3>
              <p>{f.line}</p>
            </div>
          </li>)}
        </ul>
      </div>
    </section>
  )
}
