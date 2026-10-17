import { Suspense, type ReactNode } from 'react'
import { Route, Routes } from 'react-router'
import { FdeEntrance } from './components/layout/FdeEntrance.tsx'
import { usePageMeta, type PageMeta } from './lib/usePageMeta.ts'
import { NotFoundPage } from './pages/NotFound/NotFoundPage.tsx'
import { NOT_FOUND, ROUTES } from './routes.tsx'

/** Applies a route's head tags, then renders its page. */
function Page({ meta, children }: { meta: PageMeta; children: ReactNode }) {
  usePageMeta(meta)
  return children
}

/** The whole site: one entry, one router. Paths match with or without the trailing slash. */
export function App() {
  return <>
    <Suspense fallback={null}>
      <Routes>
        {ROUTES.map(({ element, ...meta }) => <Route key={meta.path} path={meta.path} element={<Page meta={meta}>{element}</Page>} />)}
        <Route path="*" element={<Page meta={NOT_FOUND}><NotFoundPage /></Page>} />
      </Routes>
    </Suspense>
    {/* every link to the FDE page goes in through the dark */}
    <FdeEntrance />
  </>
}
