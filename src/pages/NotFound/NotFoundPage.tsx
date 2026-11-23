import { SitePage } from '../Landing/SitePage.tsx'

/** Any path the site does not serve. */
export function NotFoundPage() {
  // the left column: the ways back into the site
  const rail = (
    <nav className="ridx" aria-label="Where to go">
      <span className="ridx-h">Where to go</span>
      <a href="/"><b>&larr;</b><span>Home</span></a>
      <a href="/cookbook/"><b>01</b><span>The Cookbook</span></a>
      <a href="/stories/"><b>02</b><span>Success stories</span></a>
      <a href="/careers/"><b>03</b><span>We are hiring</span></a>
    </nav>
  )
  return (
    <SitePage id="not-found" path="/" crumb="404" labelledBy="not-found-title" rail={rail} closing="Still looking for something?">
      <div className="w pgh">
        <span className="lab">404</span>
        <h1 className="big" id="not-found-title">This page isn’t here. <span className="mu">The link may be old, or the address may have a typo.</span></h1>
        <div className="acts"><a className="pill" href="/">Back to Eigi</a><a className="ul" href="/cookbook/">Or read the Cookbook ↗</a></div>
      </div>
    </SitePage>
  )
}
