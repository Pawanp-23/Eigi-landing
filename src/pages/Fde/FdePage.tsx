import { useEffect, useState, type CSSProperties } from 'react'
import {
  FDE_APPROACH, FDE_BLOCKS, FDE_CAPABILITIES, FDE_DISCIPLINES, FDE_ENGAGEMENT, FDE_FAQ, FDE_FOCUS, FDE_HERO,
  FDE_METHOD, FDE_STAGES, FDE_STATIONS,
} from '../../content/fde.ts'
import { TRIBE } from '../../content/people.ts'
import { buddy } from '../../content/site.ts'
import { prefersReducedMotion } from '../../lib/motion.ts'
import { photoOf } from '../../lib/teamPhotos.ts'
import { SitePage } from '../Landing/SitePage.tsx'
import './fde.css'

/** How long each of the four stages stays open before the next one takes over (ms). */
const STAGE_MS = 5200

/**
 * From ambition to execution: the home page's layers list (.hs-list), four stages long. Each opens in turn,
 * its bar filling as it plays; a click or a key picks one, hovering pauses it, and with reduced motion it
 * simply waits for a click.
 */
function Stages() {
  const [on, setOn] = useState(0)
  // plays on its own in the browser; pre-rendered, and with reduced motion, it waits for a click
  const [auto, setAuto] = useState(() => typeof window !== 'undefined' && !prefersReducedMotion())
  const [held, setHeld] = useState(false)
  useEffect(() => {
    if (!auto || held) return
    const t = setTimeout(() => setOn(i => (i + 1) % FDE_STAGES.length), STAGE_MS)
    return () => clearTimeout(t)
  }, [on, auto, held])

  return (
    <div className="fe-stages" onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
      <div className="fe-stages-h"><span>From ambition to execution</span><span>Four stages, one team</span></div>
      <ol className="hs-list">
        {FDE_STAGES.map((s, i) => (
          <li key={s.tag} className={`hs-s${i === on ? ' on' : ''}`} data-auto={auto && !held && i === on ? '' : undefined}>
            <i className="hs-bar" aria-hidden="true"><b style={{ '--f': i < on ? 1 : 0 } as CSSProperties} /></i>
            <button type="button" aria-expanded={i === on} onClick={() => { setOn(i); setAuto(false) }}>
              <span className="hs-tag">{s.tag}</span><span>{s.name}</span>
            </button>
            <div className="hs-more">
              <p>{s.copy}</p>
              <div className="hs-chips">{s.tags.map(t => <span key={t}>{t}</span>)}</div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}

/** The page's sections, as the left column lists them. */
const FDE_INDEX = [
  ['approach', 'Approach'], ['disciplines', 'Disciplines'], ['possibilities', 'Possibilities'], ['expertise', 'Expertise'],
  ['method', 'Method'], ['building-blocks', 'Building blocks'], ['sherpas', 'Sherpas'], ['faq', 'FAQ'],
] as const

/** Our engineers (/fde/): Eigi's forward-deployed engineers, in the site's two-column frame. */
export function FdePage() {
  const talk = (ref: string) => buddy('I would like to build something with your engineers.', ref)
  const sherpas = TRIBE.filter(t => t.team === 'sherpa')
  // the left column: the one action this page is for, then the page itself, section by section
  const rail = <>
    <a className="btn acc" href={talk('fde-rail')} target="_blank" rel="noopener noreferrer">Let’s build together ↗</a>
    <nav className="fe-index" aria-label="On this page">
      <ul>{FDE_INDEX.map(([id, label]) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}</ul>
    </nav>
  </>
  return (
    <SitePage id="fde" path="/fde/" labelledBy="fde-title" closing="Let’s build something useful." rail={rail} railWhatsapp={false}>
      <div className="photo drawing fe-top" style={{ '--ph': 'url(/lp/climb/contour-route.jpg)', '--ph-s': 'url(/lp/climb/contour-route-960.jpg)' } as CSSProperties}>
      <div className="w pgh pg-hero fe-hero">
        <div>
          <span className="lab">{FDE_HERO.eyebrow}</span>
          <h1 className="big" id="fde-title">{FDE_HERO.heading[0]} <span className="mu">{FDE_HERO.heading[1]}</span></h1>
          <div className="cin">
            <p className="lede">{FDE_HERO.lede}</p>
            <div><p>{FDE_HERO.body}</p></div>
          </div>
          <div className="acts">
            <a className="pill" href={talk('fde-hero')} target="_blank" rel="noopener noreferrer">Let’s build together ↗</a>
            <a className="pill o" href="#possibilities">Explore our work ↓</a>
          </div>
        </div>
        <Stages />
      </div>
      </div>
      {/* phones: the page's index follows the hero (on a computer it sits in the left column) */}
      <div className="rail-echo">{rail}</div>

      <section className="sec" id="approach" aria-labelledby="approach-title">
        <div className="w">
          <div className="hair" /><span className="lab">Our approach</span>
          <h2 className="big" id="approach-title">{FDE_APPROACH.heading[0]} <span className="mu">{FDE_APPROACH.heading[1]}</span></h2>
          <p className="lede fe-wide">{FDE_APPROACH.copy}</p>
          <ol className="fe-run" aria-label="An engagement, first week to production">
            {FDE_ENGAGEMENT.map((s, i) => (
              <li key={s.name}><span className="hs-tag">0{i + 1}</span><b>{s.name}</b><span>{s.sub}</span></li>
            ))}
          </ol>
          <p className="sec-p">{FDE_APPROACH.line} <a className="ul" href="#sherpas">Meet your engineering partners ↓</a></p>
        </div>
      </section>

      <section className="sec" id="disciplines" aria-labelledby="disciplines-title">
        <div className="w">
          <div className="hair" /><span className="lab">The minds behind the system</span>
          <h2 className="big" id="disciplines-title">Human ingenuity. <span className="mu">Many disciplines, one direction.</span></h2>
          <div className="sl">
            {FDE_DISCIPLINES.map(d => (
              <article key={d.label}>
                <small><em>{d.label}</em></small>
                <h3>{d.title}</h3>
                <div><p>{d.copy}</p><ul className="tags">{d.tags.map(t => <li key={t}>{t}</li>)}</ul></div>
              </article>
            ))}
          </div>
          <p className="fe-focus-h">Different skills. Shared ambition.</p>
        </div>
        {/* the skills as a ribbon across the page: one list, drawn twice so the loop is seamless (the copy is hidden from screen readers) */}
        <div className="fe-ribbon">
          <div className="fe-ribbon-t">
            {[0, 1].map(copy => (
              <ul key={copy} aria-label={copy ? undefined : 'Different skills'} aria-hidden={copy ? true : undefined}>
                {FDE_FOCUS.map(f => <li key={f}>{f}</li>)}
              </ul>
            ))}
          </div>
        </div>
      </section>

      <section className="sec" id="possibilities" aria-labelledby="possibilities-title">
        <div className="w">
          <div className="hair" /><span className="lab">Possibilities</span>
          <h2 className="big" id="possibilities-title">What we can build together. <span className="mu">Shaped around how you work.</span></h2>
          {FDE_CAPABILITIES.map(c => (
            <article key={c.id} id={c.id} className="role" aria-labelledby={`${c.id}-title`}>
              <div className="rl">
                <span className="lab">{c.category}</span>
                <h2 id={`${c.id}-title`}>{c.title}</h2>
                <p className="xp">Project concept</p>
              </div>
              <div className="rr">
                <p className="sum">{c.description}</p>
                <p>{c.detail}</p>
                <div className="two"><div><h3>How it works</h3><ol className="fe-steps">{c.steps.map(s => <li key={s}>{s}</li>)}</ol></div></div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="bg4 fe-machine" id="expertise" aria-labelledby="expertise-title">
        <div className="bh"><div className="hair" /><span className="lab">From question to production</span><h2 className="big" id="expertise-title">Areas of expertise. The FDE machine, end to end.</h2><p>Four stations, twenty jobs, one line: a problem goes in at the first and comes out as a system in production.</p></div>
        <div className="g2">
          {FDE_STATIONS.map((s, i) => (
            <article key={s.title} className="gc"><h3>0{i + 1} · {s.title}</h3><ul>{s.items.map(it => <li key={it}>{it}</li>)}</ul><p>{s.description}</p></article>
          ))}
        </div>
      </section>

      <section className="pace" id="method" aria-labelledby="method-title">
        <div className="w">
          <div className="ph3"><div className="hair" /><span className="lab">Forward, together</span><h2 className="big" id="method-title">Your team. Extended.</h2></div>
          {FDE_METHOD.map(m => (
            <article key={m.step}><span className="lab">{m.step} · {m.sub}</span><h3>{m.title}</h3><p>{m.copy}</p></article>
          ))}
        </div>
      </section>

      <section className="sec" id="building-blocks" aria-labelledby="blocks-title">
        <div className="w">
          <div className="hair" /><span className="lab">Connected intelligence</span>
          <h2 className="big" id="blocks-title">The building blocks. <span className="mu">Intelligence, connected.</span></h2>
          <ul className="pts fe-blocks">{FDE_BLOCKS.map(b => <li key={b.name}><b>{b.name}</b><span>{b.detail}</span></li>)}</ul>
        </div>
      </section>

      <section className="sec" id="sherpas" aria-labelledby="sherpas-title">
        <div className="w">
          <div className="hair" /><span className="lab">The tribe · our Sherpas</span>
          <h2 className="big" id="sherpas-title">Creative Eigi minds. <span className="mu">Sherpas, with you on the climb.</span></h2>
          <p className="sec-p">Our forward-deployed engineers work alongside your team: they learn how the work gets done, build around real needs, and stay until AI is part of the everyday.</p>
          <div className="pg">
            {sherpas.map(t => {
              const src = photoOf(t.name, t.photo)
              return (
                <article key={t.name} className="pc">
                  <figure>{src && <img src={src} alt={`${t.name}, ${t.role}`} width="240" height="279" loading="lazy" decoding="async" />}</figure>
                  <div>{t.name}<span>{t.role}</span>{t.hook && <p>{t.hook}</p>}</div>
                </article>
              )
            })}
          </div>
          <div className="fe-quote">
            <p className="lede">Great work starts with listening. <span className="mu">We build with your team, from the first conversation to the final handover.</span></p>
            <a className="pill" href={talk('fde-tribe')} target="_blank" rel="noopener noreferrer">Let’s build together ↗</a>
          </div>
        </div>
      </section>

      <section className="sec" id="faq" aria-labelledby="faq-title">
        <div className="w fe-faq">
          <div>
            <div className="hair" /><span className="lab">Questions</span>
            <h2 className="big" id="faq-title">Good questions. <span className="mu">Clear answers.</span></h2>
            <p className="sec-p">What to expect when you build with our forward deployed engineers.</p>
            <p className="sec-p"><a className="ul" href={buddy('I have a question about working with your engineers.', 'fde-faq')} target="_blank" rel="noopener noreferrer">Have another question? Ask Buddy ↗</a></p>
          </div>
          <div>{FDE_FAQ.map(f => <details key={f.q} className="cbq"><summary>{f.q}<i aria-hidden="true" /></summary><p>{f.a}</p></details>)}</div>
        </div>
      </section>
    </SitePage>
  )
}
