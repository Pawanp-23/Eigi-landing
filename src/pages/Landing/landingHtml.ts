import { LINKS } from '../../content/site.ts'
import footer from './markup/footer.html?raw'
import header from './markup/header.html?raw'
import main from './markup/main.html?raw'

const withStudio = (html: string, studio: string) => html.replaceAll('https://studio.eigi.ai/', studio)

/** The home page's markup, with the deploy's own Studio address wherever it links to Studio. */
export const landingHtml = (studio: string = LINKS.studio) => withStudio([header, main, footer].join('\n'), studio)

/**
 * The home page's header (ticker, nav, menu) or footer, for the site's other pages: links to home page sections
 * point back to the home page, the logo goes home, and the job card (a home page story) stays on the home page.
 */
export function chromeHtml(part: 'header' | 'footer', current?: string, studio: string = LINKS.studio) {
  let html = part === 'header'
    ? header.replace(/<aside class="jb"[\s\S]*?<\/aside>/, '').replace('href="#top"', 'href="/"')
    : footer
  html = html.replace(/href="#(?!top")([\w-]+)"/g, 'href="/#$1"')
  // links to the page you're on say so (screen readers announce it; the menu can show it)
  if (current) html = html.replaceAll(`href="${current}"`, `href="${current}" aria-current="page"`)
  return withStudio(html, studio)
}
