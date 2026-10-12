import { Sherpie } from '../../../components/brand/Sherpie.tsx'
import { FAQ } from '../../../content/faq.ts'
import { buddy } from '../../../content/site.ts'
import styles from './Faq.module.css'

/** The same questions and answers as structured data, so search engines can show them as an FAQ. */
const SCHEMA = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ.items.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
}).replace(/</g, '\\u003c')

/**
 * Questions people ask before they start, as inked cards that open in place. Built on <details>, so every
 * answer opens with a click, a tap or the keyboard, and stays readable with no script at all.
 */
export function Faq() {
  return (
    <section id="faq" className={`section ${styles.faq}`} aria-labelledby="faq-title">
      <div className={`wrap ${styles.grid}`}>
        <div className={styles.head}>
          <p className="eyebrow dot">{FAQ.eyebrow}</p>
          <h2 id="faq-title">{FAQ.title[0]} <span className="serif">{FAQ.title[1]}</span></h2>
          <div className={styles.ask}>
            <Sherpie className={styles.sherpie} lines={['Ask me anything.', 'There are no silly questions.', 'Buddy knows the rest.']} />
            <p>{FAQ.ask}</p>
            <a className="btn ink" href={buddy(FAQ.askText, 'faq')} target="_blank" rel="noopener noreferrer">Talk to Buddy ↗</a>
          </div>
        </div>

        <div className={styles.list}>
          {FAQ.items.map((item, i) => <details key={item.q} className={styles.item} name="faq">
            <summary>
              <span className={styles.n}>{String(i + 1).padStart(2, '0')}</span>
              <span className={styles.q}>{item.q}</span>
              <span className={styles.toggle} aria-hidden="true" />
            </summary>
            <p className={styles.a}>{item.a}</p>
          </details>)}
        </div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: SCHEMA }} />
    </section>
  )
}
