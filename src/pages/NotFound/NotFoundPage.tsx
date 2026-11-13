import { SitePage } from '../Landing/SitePage.tsx'

/** Any path the site does not serve. */
export function NotFoundPage() {
  return (
    <SitePage id="not-found" crumb="404" labelledBy="not-found-title">
      <div className="w pgh">
        <span className="lab">404</span>
        <h1 className="big" id="not-found-title">This page isn’t here. <span className="mu">The link may be old, or the address may have a typo.</span></h1>
        <div className="acts"><a className="pill" href="/">Back to Eigi</a><a className="ul" href="/cookbook/">Or read the Cookbook ↗</a></div>
      </div>
    </SitePage>
  )
}
