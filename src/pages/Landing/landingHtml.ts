import { LINKS } from '../../content/site.ts'
import footer from './markup/footer.html?raw'
import header from './markup/header.html?raw'
import main from './markup/main.html?raw'

/** The home page's markup, with the deploy's own Studio address wherever it links to Studio. */
export const landingHtml = (studio: string = LINKS.studio) =>
  [header, main, footer].join('\n').replaceAll('https://studio.eigi.ai/', studio)
