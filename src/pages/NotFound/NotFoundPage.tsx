import { Footer } from '../../components/layout/Footer.tsx'
import { Nav } from '../../components/layout/Nav.tsx'

/** Any path the site does not serve. */
export function NotFoundPage() {
  return <>
    <Nav page="not-found" />
    <main id="top" data-paper>
      <section className="section" aria-labelledby="not-found-title">
        <div className="wrap">
          <p className="eyebrow dot">404</p>
          <h1 id="not-found-title">This page <span className="serif">isn’t here.</span></h1>
          <p className="lede">The link may be old, or the address may have a typo.</p>
          <p><a className="btn ink" href="/">Back to Eigi ↗</a></p>
        </div>
      </section>
    </main>
    <Footer page="not-found" />
  </>
}
