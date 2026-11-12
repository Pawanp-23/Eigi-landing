import { Footer } from '../../components/layout/Footer.tsx'
import { Nav } from '../../components/layout/Nav.tsx'
import { RECIPES, type Recipe } from '../../content/cookbook.ts'
import { CHECKED, COOKBOOK_PATH, recipePath, trackAnchor, trackTitle } from '../../lib/cookbook.ts'
import styles from './Cookbook.module.css'
import { EmailBox, Icon, Linked, Prompt } from './parts.tsx'

/**
 * A recipe page, in the brief's fixed order: breadcrumb, the question (H1), the short answer, For · Setup · Cost,
 * Ingredients, Steps, the prompt(s) to copy, Human check, Done when, Level up (when there is one), the email box,
 * then Next recipe and Back to the cookbook. Every word is the doc's. On wide screens For · Setup · Cost and the
 * section links sit in a sticky column beside one reading column.
 */
export function RecipePage({ recipe: r }: { recipe: Recipe }) {
  const next = RECIPES.find(x => x.n === r.n + 1)
  const others = r.n === 6 ? RECIPES.filter(x => x.n !== 6) : []   // recipe 6 links to the other nine
  const toc = [
    ['ingredients', 'Ingredients'], ['steps', 'Steps'],
    ...r.prompts.map((p, i) => [`prompt-${i + 1}-section`, p.label]),
    ['human-check', 'Human check'], ['done-when', 'Done when'], ...(r.levelUp ? [['level-up', 'Level up']] : []),
  ]
  return <>
    <Nav page="cookbook" />
    <main id="top" className={styles.page}>
      <article className={styles.recipe} aria-labelledby="recipe-title">
        <div className={`wrap ${styles.recipeGrid}`}>
          <header className={styles.recipeHead}>
            <nav aria-label="Breadcrumb" className={styles.crumbs}>
              <ol>
                <li><a href={COOKBOOK_PATH}>Cookbook</a></li>
                <li><a href={`${COOKBOOK_PATH}#${trackAnchor(r.track)}`}>Track {r.track}: {trackTitle(r.track)}</a></li>
                <li aria-current="page">{r.question}</li>
              </ol>
            </nav>
            <h1 id="recipe-title">{r.question}</h1>
            <p className={styles.answer}><Linked text={r.shortAnswer} self={r.n} /></p>
          </header>

          <aside className={styles.side}>
            <ul className={styles.facts}>
              <li><Icon name="user" size={17} /> <span><b>For:</b> {r.for}</span></li>
              <li><Icon name="clock" size={17} /> <span><b>Setup:</b> {r.setup}</span></li>
              <li><Icon name="coin" size={17} /> <span><b>Cost:</b> {r.cost}</span></li>
            </ul>
            <nav aria-label="On this page" className={styles.toc}>
              <ol>{toc.map(([id, label]) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}</ol>
            </nav>
          </aside>

          <div className={styles.body}>
            <section aria-labelledby="ingredients">
              <h2 id="ingredients">Ingredients</h2>
              <ul className={styles.checklist}>
                {r.ingredients.map(t => <li key={t}><span className={styles.tick}><Icon name="check" size={13} /></span> <span><Linked text={t} self={r.n} /></span></li>)}
              </ul>
              {r.notes.map(t => <p key={t} className={styles.note}><Linked text={t} self={r.n} /></p>)}
            </section>

            <section aria-labelledby="steps">
              <h2 id="steps">Steps</h2>
              <ol className={styles.timeline}>
                {r.steps.map((t, i) => <li key={t} id={`step-${i + 1}`}>
                  <Linked text={t} self={r.n} />
                  {others.length > 0 && i === r.steps.length - 1 && <ul className={styles.others}>
                    {others.map(o => <li key={o.slug}><a href={recipePath(o)}><span className={styles.othersNum}>{o.n}</span> {o.question}</a></li>)}
                  </ul>}
                </li>)}
              </ol>
            </section>

            {r.prompts.map((p, i) => <Prompt key={p.label} label={p.label} text={p.text} id={`prompt-${i + 1}`} />)}

            <div className={styles.outcome}>
              <section aria-labelledby="human-check" data-kind="check">
                <span className={styles.badge}><Icon name="shield" size={17} /></span>
                <div><h2 id="human-check">Human check</h2><p><Linked text={r.humanCheck} self={r.n} /></p></div>
              </section>
              <section aria-labelledby="done-when">
                <span className={styles.badge}><Icon name="flag" size={17} /></span>
                <div><h2 id="done-when">Done when</h2><p><Linked text={r.doneWhen} self={r.n} /></p></div>
              </section>
              {r.levelUp && <section aria-labelledby="level-up">
                <span className={styles.badge}><Icon name="up" size={17} /></span>
                <div><h2 id="level-up">Level up</h2><p><Linked text={r.levelUp} self={r.n} /></p></div>
              </section>}
            </div>
            <p className={styles.checked}><Icon name="calendar" size={14} /> Free-tier details checked {CHECKED}</p>

            <EmailBox />

            <nav aria-label="More recipes" className={styles.more}>
              {next && <a className={styles.nextRow} href={recipePath(next)}>
                <span className={styles.nextLabel}>Next recipe: </span>
                <span className={styles.nextQ}>{next.question}</span>
                <span className={styles.nextGo}> <Icon name="arrow" /></span>
              </a>}
              <a className={styles.backLink} href={COOKBOOK_PATH}>← Back to the cookbook</a>
            </nav>
          </div>
        </div>
      </article>
    </main>
    <Footer page="cookbook" />
  </>
}
