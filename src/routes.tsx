import type { ReactNode } from 'react'
import type { PageMeta } from './lib/usePageMeta.ts'
import { RECIPES } from './content/cookbook.ts'
import { INDEX_DESCRIPTION, INDEX_TITLE, metaDescription, recipePath, recipeTitle } from './lib/cookbook.ts'
import { CookbookPage } from './pages/Cookbook/CookbookPage.tsx'
import { RecipePage } from './pages/Cookbook/RecipePage.tsx'
import { CareersPage, HumansPage, LandingPage, SingularityClubPage, StoriesPage } from './pages/index.ts'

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
    path: '/singularity-club/', element: <SingularityClubPage />,
    title: 'Eigi · Eigi Singularity Club',
    description: 'Unlock the abundance mindset. Join the Eigi Singularity Club launch on 19 October 2026 at IIM Nagpur.',
  },
  // The AI-Native Founder Cookbook. Not lazy-loaded: these pages are pre-rendered into full HTML at build time, and
  // loading them eagerly lets the app take over without the content blinking out while a chunk downloads.
  { path: '/cookbook/', element: <CookbookPage />, title: INDEX_TITLE, description: INDEX_DESCRIPTION },
  ...RECIPES.map(r => ({ path: recipePath(r), element: <RecipePage recipe={r} />, title: recipeTitle(r), description: metaDescription(r.shortAnswer) })),
]

/** Shown for any path not listed above. No path: it gets no canonical URL and is marked noindex. */
export const NOT_FOUND: PageMeta = { title: 'Eigi · Page not found', description: 'This page does not exist. Head back to eigi.ai.' }
