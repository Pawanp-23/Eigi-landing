import { lazy } from 'react'

/** Home is the main landing, so it ships in the first bundle. */
export { LandingPage } from './Landing/LandingPage.tsx'

// Every other page loads its own chunk when a visitor first opens it.
export const StoriesPage = lazy(() => import('./Stories/StoriesPage.tsx').then(m => ({ default: m.StoriesPage })))
export const HumansPage = lazy(() => import('./Humans/HumansPage.tsx').then(m => ({ default: m.HumansPage })))
export const CareersPage = lazy(() => import('./Careers/CareersPage.tsx').then(m => ({ default: m.CareersPage })))
export const SingularityClubPage = lazy(() => import('./SingularityClub/SingularityClubPage.tsx').then(m => ({ default: m.SingularityClubPage })))
