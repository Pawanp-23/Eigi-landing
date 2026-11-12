import { Footer } from '../../components/layout/Footer.tsx'
import { Nav } from '../../components/layout/Nav.tsx'
import { COOKBOOK, RECIPES } from '../../content/cookbook.ts'
import { buddy } from '../../content/site.ts'
import { recipePath, trackAnchor } from '../../lib/cookbook.ts'
import styles from './Cookbook.module.css'
import { EmailBox, Icon, type IconName, Linked } from './parts.tsx'

/** Splits a line after its first sentence (formatting only: the words stay exactly the doc's). */
const firstSentence = (s: string) => { const i = s.indexOf('. ') + 1; return i ? [s.slice(0, i), s.slice(i)] : [s, ''] }
const [lead, rest] = firstSentence(COOKBOOK.hero.h1)
const pad = (n: number) => String(n).padStart(2, '0')

/** The hero's contents card: every recipe, in its track, one click from its card below. */
function Contents() {
  return (
    <nav className={styles.contents} aria-label="Recipes in this cookbook">
      {COOKBOOK.tracks.map(t => (
        <div key={t.id} className={styles.contentsTrack}>
          <p className={styles.contentsHead}>Track {t.id} <span>{t.title}</span></p>
          <ol>
            {RECIPES.filter(r => r.track === t.id).map(r => (
              <li key={r.n}><a href={`#recipe-${r.n}`}><span className={styles.contentsN}>{pad(r.n)}</span>{r.question}</a></li>
            ))}
          </ol>
        </div>
      ))}
    </nav>
  )
}

/**
 * "Every recipe follows the same shape: a, b, c, d, and e. Pick the one…" drawn as five icon tiles. The commas
 * stay in the HTML (hidden visually), so the sentence reads exactly as the doc's to people and bots alike.
 */
const SHAPE_ICONS: IconName[] = ['target', 'tool', 'steps', 'terminal', 'shield']
function Shape({ text }: { text: string }) {
  const m = text.match(/^(.*?:) (.*?)\. (.*)$/)
  const items = m?.[2].split(/, (?:and )?/) ?? []
  const seps = m?.[2].match(/, (?:and )?/g) ?? []
  if (!m || items.length !== SHAPE_ICONS.length) return <p className={styles.shapeText}>{text}</p>
  return (
    <div className={styles.shape}>
      <p className={styles.shapeText}>{m[1]} </p>
      <p className={styles.shapeRow}>
        {items.map((t, i) => <span key={t} className={styles.shapeItemWrap}>
          <span className={styles.shapeItem}><span className={styles.shapeIcon}><Icon name={SHAPE_ICONS[i]} size={20} /></span><span className={styles.shapeLabel}>{t}</span></span>
          <span className="sr-only">{i < seps.length ? seps[i] : '. '}</span>
        </span>)}
      </p>
      <p className={styles.shapeText}>{m[3]}</p>
    </div>
  )
}

/**
 * The AI-Native Founder Cookbook index: hero, the email box, the intro (drawn as a map of the two tracks), a card
 * for every recipe in its track, the FAQ and the closing CTA. All copy comes word for word from the cookbook doc.
 */
export function CookbookPage() {
  const c = COOKBOOK
  return <>
    <Nav page="cookbook" />
    <main id="top" className={styles.page}>
      <section className={styles.hero} aria-labelledby="cookbook-title">
        <div className={`wrap ${styles.heroGrid}`}>
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>{c.hero.eyebrow}</p>
            <h1 id="cookbook-title">{lead} <em>{rest.trim()}</em></h1>
            <p className={styles.sub}>{c.hero.sub}</p>
            <a className={styles.primary} href="#recipe-1">{c.hero.cta}</a>
          </div>
          <Contents />
          <div className={styles.heroEmail}><EmailBox /></div>
        </div>
      </section>

      <section className={styles.intro} aria-label="About the cookbook">
        <div className="wrap">
          <p className={styles.statement}>{c.intro[0]}</p>
          <div className={styles.map}>
            <p className={styles.mapLabel}>{c.intro[1]}</p>
            <div className={styles.lanes}>
              {c.tracks.map((t, i) => {
                const [name, desc] = firstSentence(c.intro[2 + i])
                return (
                  <div key={t.id} className={styles.lane}>
                    <p><a href={`#${trackAnchor(t.id)}`}><strong>{name}</strong></a>{desc}</p>
                    <ol className={styles.stops} aria-label={`Track ${t.id} recipes`}>
                      {RECIPES.filter(r => r.track === t.id).map(r => (
                        <li key={r.n}><a href={`#recipe-${r.n}`} aria-label={r.question} title={r.question}>{r.n}</a></li>
                      ))}
                    </ol>
                  </div>
                )
              })}
            </div>
          </div>
          <Shape text={c.intro[4]} />
        </div>
      </section>

      {c.tracks.map(t => (
        <section key={t.id} id={trackAnchor(t.id)} className={styles.track} aria-labelledby={`${trackAnchor(t.id)}-h`}>
          <div className="wrap">
            <div className={styles.trackHead}>
              <h2 id={`${trackAnchor(t.id)}-h`}><span className={styles.trackTag}>Track {t.id}</span> {t.title}</h2>
              <p>{t.description}</p>
            </div>
            <ol className={styles.cards}>
              {RECIPES.filter(r => r.track === t.id).map(r => (
                <li key={r.slug} id={`recipe-${r.n}`} className={styles.card}>
                  <div className={styles.cardTop}>
                    <span className={styles.cardNum}>{pad(r.n)}</span>
                    <span className={styles.cardGo}><Icon name="arrow" size={18} /></span>
                  </div>
                  <h3><a href={recipePath(r)}>{r.question}</a></h3>
                  <p className={styles.cardAnswer}>{r.shortAnswer}</p>
                  <p className={styles.cardFor}><Icon name="user" size={15} /> <span><b>For:</b> {r.for}</span></p>
                  <p className={styles.cardMeta}>
                    <span><Icon name="clock" size={15} /> <span><b>Setup:</b> {r.setup}</span></span>
                    <span><Icon name="coin" size={15} /> <span><b>Cost:</b> {r.cost}</span></span>
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ))}

      <section id="faq" className={styles.faq} aria-labelledby="cookbook-faq">
        <div className={`wrap ${styles.faqGrid}`}>
          <h2 id="cookbook-faq">FAQ</h2>
          <div className={styles.faqList}>
            {c.faq.map(({ q, a }) => (
              <details key={q} className={styles.faqItem}>
                <summary>{q}</summary>
                <p><Linked text={a} /></p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.closing} aria-labelledby="cookbook-closing">
        <div className="wrap">
          <div className={styles.closingCard}>
            <div className={styles.closingCopy}>
              <p className={styles.eyebrow} data-tone="dark">{c.closing.eyebrow}</p>
              <h2 id="cookbook-closing">{c.closing.h2}</h2>
              <p className={styles.closingBody}>{c.closing.body}</p>
              <a className={styles.accent} href={buddy('I read the AI-Native Founder Cookbook. The job I would hand over first is:', 'cookbook')} target="_blank" rel="noopener noreferrer">{c.closing.cta}</a>
            </div>
            <EmailBox tone="dark" />
          </div>
        </div>
      </section>
    </main>
    <Footer page="cookbook" />
  </>
}
