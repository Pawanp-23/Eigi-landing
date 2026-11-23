import { useState } from 'react'
import { COOKBOOK, RECIPES, type Recipe } from '../../content/cookbook.ts'
import { buddy } from '../../content/site.ts'
import { track } from '../../lib/analytics.ts'
import { CHECKED, pad, recipePath, trackAnchor } from '../../lib/cookbook.ts'
import { SitePage } from '../Landing/SitePage.tsx'
import './cookbook.css'
import { Linked } from './parts.tsx'
import { isDone, useHashTrack, useTicked } from './progress.ts'

type Filter = 'all' | Recipe['track']

/**
 * The AI-Native Founder Cookbook index: the title and why it exists, chips to show one track or both, a card for
 * every recipe (each its own page), the questions and a closing note. All copy comes from the cookbook doc. Every
 * card is in the HTML; the chips only hide the other track's cards.
 */
export function CookbookPage() {
  const c = COOKBOOK
  const [picked, setFilter] = useState<Filter | null>(null)
  const fromLink = useHashTrack()   // a "#track-a" link opens on that track
  const filter = picked ?? fromLink ?? 'all'
  const ticked = useTicked()

  const chips: { id: Filter; name: string; anchor?: string }[] = [
    { id: 'all', name: 'All recipes' },
    ...c.tracks.map(t => ({ id: t.id, name: t.title, anchor: trackAnchor(t.id) })),
  ]

  // the left column: the ten recipes, each its own page
  const rail = (
    <nav className="ridx" aria-label="The recipes">
      <span className="ridx-h">Ten recipes</span>
      {RECIPES.map(r => (
        <a key={r.slug} href={recipePath(r)}><b>{pad(r.n)}</b><span>{r.question}</span></a>
      ))}
    </nav>
  )

  return (
    <SitePage id="cookbook" path="/cookbook/" crumb="The Cookbook" labelledBy="cb-title" rail={rail} railWhatsapp={false}>
      <div className="w pgh">
        <div className="cbh">
            <span className="lab">{c.hero.eyebrow}</span>
            <h1 className="big" id="cb-title">{c.hero.h1}</h1>
            <p className="lede">{c.hero.sub}</p>
            <div className="acts">
              <a className="pill" href={recipePath(RECIPES[0])}>{c.hero.cta.replace(/\s*[↓→]$/, '')}</a>
              <span className="cbchk">Free-tier details checked {CHECKED}</span>
            </div>
          </div>

          {/* the intro, each line in its place: the definition, the two tracks as a pair of cards (each opens its
              filter), then the shape every recipe follows. The words are the intro's own, unchanged. */}
          <div className="cbi">
            <p className="cbi-lead">{c.intro[0]}</p>
            <p className="cbi-h">{c.intro[1]}</p>
            <div className="cbi-tracks">
              {c.intro.slice(2, 4).map((line, i) => {
                const cut = line.indexOf('. '), head = line.slice(0, cut), [tag, name] = head.split(': ')
                return (
                  <a key={tag} className="cbi-track" href={`#${trackAnchor(c.tracks[i].id)}`}>
                    <span>{tag}</span><b>{name}.</b><p>{line.slice(cut + 2)}</p>
                  </a>
                )
              })}
            </div>
            <p className="cbi-shape">{c.intro[4]}</p>
          </div>

          <div className="cbt" role="tablist" aria-label="Show recipes from">
            {chips.map(t => (
              <button key={t.id} id={t.anchor} type="button" role="tab" aria-selected={filter === t.id} aria-controls="cb-recipes"
                onClick={() => { setFilter(t.id); track('recipe_filter', { track: t.id }) }}><span>{t.name}</span></button>
            ))}
          </div>

          <div className="cbw" id="cb-recipes" role="tabpanel" aria-label={chips.find(t => t.id === filter)!.name}>
            <ol className="cbl">
              {RECIPES.map(r => (
                <li key={r.slug} id={`recipe-${r.n}`} hidden={filter !== 'all' && filter !== r.track}>
                  <a className="cbr" href={recipePath(r)} data-track={`Track ${r.track}`}>
                    <span className="n">{pad(r.n)}</span>
                    <span className="q">{r.question}</span>
                    <span className="cm">{r.setup} &middot; {r.cost}{isDone(r, ticked) && <span className="dn"> ✓ done</span>}</span>
                  </a>
                </li>
              ))}
            </ol>
          </div>

          <section className="cbf" aria-labelledby="cbf-title">
            <h2 className="big" id="cbf-title">Questions</h2>
            <div>
              {c.faq.map(({ q, a }) => (
                <details key={q} className="cbq">
                  <summary>{q}<i aria-hidden="true" /></summary>
                  <p><Linked text={a} /></p>
                </details>
              ))}
            </div>
          </section>

          <section className="cbc" aria-labelledby="cbc-title">
            <span className="lab">{c.closing.eyebrow}</span>
            <h2 className="big" id="cbc-title">{c.closing.h2}</h2>
            <p className="lede">{c.closing.body}</p>
            <a className="pill" href={buddy('I read the AI-Native Founder Cookbook. The job I would hand over first is:', 'cookbook')}
              target="_blank" rel="noopener noreferrer">{c.closing.cta}</a>
          </section>
      </div>
    </SitePage>
  )
}
