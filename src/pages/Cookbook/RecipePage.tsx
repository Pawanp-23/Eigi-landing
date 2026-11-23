import { RECIPES, type Recipe } from '../../content/cookbook.ts'
import { CHECKED, COOKBOOK_PATH, pad, recipePath, trackTitle } from '../../lib/cookbook.ts'
import { SitePage } from '../Landing/SitePage.tsx'
import './cookbook.css'
import { Linked, Prompt } from './parts.tsx'
import { toggleStep, useTicked } from './progress.ts'

/**
 * A recipe page, in the brief's fixed order: the question (H1), the short answer, For · Setup · Cost, Ingredients,
 * Steps (tick them off as you go), the prompt(s) to copy, Human check, Done when, Level up (when there is one),
 * then the recipes before and after. Every word is the doc's.
 */
export function RecipePage({ recipe: r }: { recipe: Recipe }) {
  const prev = RECIPES.find(x => x.n === r.n - 1), next = RECIPES.find(x => x.n === r.n + 1)
  const others = r.n === 6 ? RECIPES.filter(x => x.n !== 6) : []   // recipe 6 links to the other nine
  const done = useTicked()[r.slug] ?? []

  // the left column: what is on this recipe, then the recipe before and after it
  const rail = (
    <nav className="ridx" aria-label="On this page">
      <span className="ridx-h">On this page</span>
      <a href="#ingredients"><b>01</b><span>Ingredients</span></a>
      <a href="#steps"><b>02</b><span>Steps</span></a>
      <a href="#human-check"><b>03</b><span>Human check</span></a>
      <a href="#done-when"><b>04</b><span>Done when</span></a>
      {r.levelUp && <a href="#level-up"><b>05</b><span>Level up</span></a>}
      {prev && <a href={recipePath(prev)}><b>&larr;</b><span>{prev.question}</span></a>}
      {next && <a href={recipePath(next)}><b>&rarr;</b><span>{next.question}</span></a>}
      <a href={COOKBOOK_PATH}><b>&equiv;</b><span>All recipes</span></a>
    </nav>
  )

  return (
    <SitePage id="cookbook" path="/cookbook/" crumb={`Recipe ${pad(r.n)}`} labelledBy="recipe-title" rail={rail} railWhatsapp={false} sectionClass="reading">
      <div className="w">
        <article className="cbv" aria-labelledby="recipe-title">
            <a className="cb-back" href={COOKBOOK_PATH}>&larr; Back to the cookbook</a>
            <header>
              <div className="cvn"><span>Recipe {pad(r.n)}</span><em>Track {r.track}: {trackTitle(r.track)}</em></div>
              <h1 id="recipe-title">{r.question}</h1>
              <p className="ans"><Linked text={r.shortAnswer} self={r.n} /></p>
              <dl className="cvm">
                <div><dt>For</dt><dd>{r.for}</dd></div>
                <div><dt>Setup</dt><dd>{r.setup}</dd></div>
                <div><dt>Cost</dt><dd>{r.cost}</dd></div>
              </dl>
            </header>

            <section aria-labelledby="ingredients">
              <h2 id="ingredients">Ingredients</h2>
              <ul className="ing">{r.ingredients.map(t => <li key={t}><Linked text={t} self={r.n} /></li>)}</ul>
              {r.notes.map(t => <p key={t} className="note"><Linked text={t} self={r.n} /></p>)}
            </section>

            <section aria-labelledby="steps">
              <div className="sh">
                <h2 id="steps">Steps</h2>
                <span className="cpr"><i style={{ width: `${(done.length / r.steps.length) * 100}%` }} /></span>
                <small aria-live="polite">{done.length} of {r.steps.length} done</small>
              </div>
              <ol className="stp">
                {r.steps.map((t, k) => (
                  <li key={t} id={`step-${k + 1}`} className={done.includes(k) ? 'd' : undefined}>
                    <button type="button" className="ck" aria-pressed={done.includes(k)} aria-label={`Mark step ${k + 1} done`} onClick={() => toggleStep(r.slug, k)} />
                    <span>
                      <Linked text={t} self={r.n} />
                      {others.length > 0 && k === r.steps.length - 1 && <ul className="oth">
                        {others.map(o => <li key={o.slug}><a href={recipePath(o)}><b>{pad(o.n)}</b> {o.question}</a></li>)}
                      </ul>}
                    </span>
                  </li>
                ))}
              </ol>
            </section>

            {r.prompts.map((p, i) => <Prompt key={p.label} label={p.label} text={p.text} id={`prompt-${i + 1}`} recipe={r.slug} />)}

            <div className="hcg">
              <section className="hc" aria-labelledby="human-check"><h2 id="human-check">Human check</h2><p><Linked text={r.humanCheck} self={r.n} /></p></section>
              <section className="dw" aria-labelledby="done-when"><h2 id="done-when">Done when</h2><p><Linked text={r.doneWhen} self={r.n} /></p></section>
            </div>
            {r.levelUp && <section className="lu" aria-labelledby="level-up"><h2 id="level-up">Level up</h2><p><Linked text={r.levelUp} self={r.n} /></p></section>}
            <p className="chk">Free-tier details checked {CHECKED}</p>

            <nav className="cvp" aria-label="More recipes">
              {prev && <a href={recipePath(prev)}><small>&larr; Recipe {pad(prev.n)}</small>{prev.question}</a>}
              {next && <a className="nx" href={recipePath(next)}><small>Next recipe {pad(next.n)} &rarr;</small>{next.question}</a>}
            </nav>
          </article>
        </div>
    </SitePage>
  )
}
