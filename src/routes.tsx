import type { ReactNode } from 'react'
import type { PageMeta } from './lib/usePageMeta.ts'
import { CareersPage } from './pages/Careers/CareersPage.tsx'
import { HomePage } from './pages/Home/HomePage.tsx'
import { HumansPage } from './pages/Humans/HumansPage.tsx'
import { SingularityClubPage } from './pages/SingularityClub/SingularityClubPage.tsx'
import { StoriesPage } from './pages/Stories/StoriesPage.tsx'

/** Every route on the site, with the title and description the browser tab and crawlers see. */
export const ROUTES: (PageMeta & { element: ReactNode })[] = [
  {
    path: '/', element: <HomePage />,
    title: 'Eigi · AI teammates and the engineers who make them stick',
    description: 'Everyone sold you AI. Nobody showed you how. Eigi gives your business AI teammates that do real work, and a real engineer who sets them up and stays. Built for teams under ten.',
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
]

/** Shown for any path not listed above. */
export const NOT_FOUND: PageMeta = { path: '/', title: 'Eigi · Page not found', description: 'This page does not exist. Head back to eigi.ai.' }
