import { LINKS } from '../../content/site.ts'
import { downloadMenuHtml } from '../../lib/downloadMenu.ts'
import footer from './markup/footer.html?raw'
import header from './markup/header.html?raw'
import main from './markup/main.html?raw'

const withStudio = (html: string, studio: string) => html.replaceAll('https://studio.eigi.ai/', studio)

/** The home page's markup, with the deploy's own Studio address wherever it links to Studio. */
const DOWNLOAD = '<a class="btn acc" href="/download/" data-download>Download eigi</a>'

/** The hero's and the closing call's Download eigi carry the menu of every other way in (the closing one opens upwards). */
function withMenus(html: string) {
  const hero = html.indexOf(DOWNLOAD), book = html.lastIndexOf(DOWNLOAD)
  if (hero < 0) return html
  let out = html
  if (book > hero) out = out.slice(0, book) + downloadMenuHtml('book', true) + out.slice(book + DOWNLOAD.length)
  return out.slice(0, hero) + downloadMenuHtml('hero') + out.slice(hero + DOWNLOAD.length)
}

export const landingHtml = (studio: string = LINKS.studio) => withStudio([header, withMenus(main), footer].join('\n'), studio)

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
