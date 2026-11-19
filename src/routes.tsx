import type { ReactNode } from 'react'
import type { PageMeta } from './lib/usePageMeta.ts'
import { RECIPES } from './content/cookbook.ts'
import { INDEX_DESCRIPTION, INDEX_TITLE, metaDescription, recipePath, recipeTitle } from './lib/cookbook.ts'
import { CookbookPage } from './pages/Cookbook/CookbookPage.tsx'
import { RecipePage } from './pages/Cookbook/RecipePage.tsx'
import { DATA_DELETION, PRIVACY_POLICY, TERMS_OF_SERVICE } from './content/legal/index.ts'
import { CareersPage, DownloadPage, FdePage, HumansPage, LandingPage, LegalPage, StoriesPage } from './pages/index.ts'

/** Every route on the site, with the title and description the browser tab and crawlers see. */
export const ROUTES: (PageMeta & { path: string; element: ReactNode })[] = [
  {
    path: '/', element: <LandingPage />,
    title: 'Eigi · AI teammates and the engineers who make them stick',
    description: 'Eigi gives founders and small teams AI teammates that do real work in the tools they already use, and a real engineer who sets them up and stays. Built for teams under ten.',
    ogTitle: 'Run a bigger business than your headcount.',
    ogDescription: 'AI teammates that answer your leads, chase your invoices and keep your CRM current, in the tools you already use. You approve what goes out.',
  },
  {
    path: '/download/', element: <DownloadPage />,
    title: 'Eigi · Download the desktop app',
    description: 'Eigi for macOS, Windows and Ubuntu: the whole of Eigi in one app on your own machine, with your files, your terminal and the apps you already use.',
    ogTitle: 'Eigi, on your own machine.',
  },
  {
    path: '/stories/', element: <StoriesPage />,
    title: 'Eigi · Success stories',
    description: 'Real businesses with Eigis and our engineers at work.',
  },
  {
    path: '/humans/', element: <HumansPage />,
    title: 'Eigi · Humans at Eigi',
    description: 'Meet the technical tribe on a mission to make AI work for everyone.',
  },
  {
    path: '/careers/', element: <CareersPage />,
    title: 'Eigi · We are hiring',
    description: 'Join Eigi as a GTM Intern, Sherpa AI Forward Deployed Engineer, or Sensei FDE Engineering Lead. Help make AI work for everyone.',
  },
  {
    path: '/fde/', element: <FdePage />,
    title: 'Eigi · Our engineers',
    description: 'Forward deployed engineers who turn complex workflows into AI systems that work in the real world. We embed with your team to design, build, and deploy.',
    ogTitle: 'Your mission. Our engineers.',
  },
  // The AI-Native Founder Cookbook: the index and a page per recipe.
  { path: '/cookbook/', element: <CookbookPage />, title: INDEX_TITLE, description: INDEX_DESCRIPTION },
  ...RECIPES.map(r => ({ path: recipePath(r), element: <RecipePage recipe={r} />, title: recipeTitle(r), description: metaDescription(r.shortAnswer) })),
  // The site's legal documents: one LegalPage component, three sets of content.
  {
    path: PRIVACY_POLICY.path, element: <LegalPage doc={PRIVACY_POLICY} crumb="Privacy policy" id="privacy-policy" />,
    title: 'Eigi · Privacy policy',
    description: 'How Eigi collects, uses, shares, retains and protects personal data, including voice and audio data and anything processed through the Eigi browser extension.',
  },
  {
    path: TERMS_OF_SERVICE.path, element: <LegalPage doc={TERMS_OF_SERVICE} crumb="Terms of service" id="terms-of-service" />,
    title: 'Eigi · Terms of service',
    description: 'The terms that govern access to and use of the Eigi website, agent studio and related services.',
  },
  {
    path: DATA_DELETION.path, element: <LegalPage doc={DATA_DELETION} crumb="Data deletion" id="data-deletion" />,
    title: 'Eigi · Data deletion',
    description: 'How to delete the data Eigi holds about you, including data from a connected Instagram account and the Eigi browser extension.',
  },
]

/** Shown for any path not listed above. No path: it gets no canonical URL and is marked noindex. */
export const NOT_FOUND: PageMeta = { title: 'Eigi · Page not found', description: 'This page does not exist. Head back to eigi.ai.' }
