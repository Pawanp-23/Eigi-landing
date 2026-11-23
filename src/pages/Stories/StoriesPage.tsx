import { buddy } from '../../content/site.ts'
import { STORIES, STORIES_PAGE, STORY_FILM } from '../../content/stories.ts'
import { SitePage, Stats } from '../Landing/SitePage.tsx'
import { StoryFilm } from './StoryFilm.tsx'

/** The Success stories page (/stories/): our own story as a film, then real client and community stories only. */
export function StoriesPage() {
  const p = STORIES_PAGE
  // the left column: every story on the page, by name
  const rail = (
    <nav className="ridx" aria-label="The stories">
      <span className="ridx-h">Stories</span>
      {STORIES.map((s, i) => (
        <a key={s.title} href={`#story-${i + 1}`}><b>{String(i + 1).padStart(2, '0')}</b><span>{s.label}</span></a>
      ))}
    </nav>
  )
  return (
    <SitePage id="stories" path="/stories/" crumb="Success stories" labelledBy="stories-title" closing={p.outro.join(' ')} rail={rail} railWhatsapp={false}>
      <div className="w pgh sth">
        <div>
          <span className="lab">{p.eyebrow}</span>
          <h1 className="big" id="stories-title">{p.heading[0]} <span className="mu">{p.heading[1]}</span></h1>
          <p>{p.lede}</p>
          <p className="sth-line">{STORY_FILM.line}</p>
        </div>
        <StoryFilm />
      </div>

      {/* phones: the story index follows the hero (on a computer it sits in the left column) */}
      <div className="rail-echo">{rail}</div>
      <Stats label="Eigi in numbers" items={[
        { value: '90%', what: 'faster client onboarding since Buddy took it over', source: 'Eigi, measured, October 2026' },
        { value: '67%', what: 'of AI projects bought from specialist partners succeeded', source: <a href="https://fortune.com/2025/08/18/mit-report-95-percent-generative-ai-pilots-at-companies-failing-cfo/" target="_blank" rel="noopener noreferrer">MIT NANDA, 2025 ↗</a> },
        { value: '<20%', what: 'of US businesses with four or fewer people use AI', source: <a href="https://www.census.gov/library/stories/2026/05/ai-use-businesses.html" target="_blank" rel="noopener noreferrer">US Census Bureau, 2026 ↗</a> },
      ]} />

      <section className="bg4" aria-labelledby="built-title">
        <div className="bh"><div className="hair" /><span className="lab">What we have built so far</span><h2 className="big" id="built-title">Real work, with real Eigis.</h2></div>
        <div className="g2">
          {STORIES.map((s, i) => (
            <a key={s.title} className="gc" href={`#story-${i + 1}`}>
              <h3>{s.label}</h3>
              <ul>{(s.tags ?? [s.agent]).slice(0, 3).map(t => <li key={t}>{t}</li>)}</ul>
              <p>{s.status}</p>
            </a>
          ))}
        </div>
      </section>

      <div className="w" id="real-stories">
        {STORIES.map((s, i) => (
          <article key={s.title} className="role sto" data-kind="story" aria-labelledby={`story-${i + 1}`}>
            <div className="rl">
              <span className="lab">Story {String(i + 1).padStart(2, '0')} · {s.label}</span>
              <span className="sto-status">{s.status}</span>
              <h2 id={`story-${i + 1}`}>{s.title}</h2>
              <p className="sto-agent">{s.agent}</p>
              {s.cta && <a className="pill" href={buddy(s.cta.text, s.cta.ref)} target="_blank" rel="noopener noreferrer">{s.cta.label}</a>}
            </div>
            <div className="rr">
              <div className="two">
                <div><h3>{p.flip.challenge}</h3><p>{s.challenge}</p></div>
                <div><h3>{p.flip.withEigi}</h3><p>{s.withEigi}</p></div>
              </div>
              {s.tags && <ul className="tags" aria-label="What the Eigi took over">{s.tags.map(t => <li key={t}>{t}</li>)}</ul>}
              {s.small && <p className="sto-small">{s.small}</p>}
            </div>
          </article>
        ))}
      </div>
    </SitePage>
  )
}
