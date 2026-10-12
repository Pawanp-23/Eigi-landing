import { ChapterBar } from '../../components/layout/ChapterBar.tsx'
import { Footer } from '../../components/layout/Footer.tsx'
import { Nav } from '../../components/layout/Nav.tsx'
import { useLookAt } from '../../lib/useLookAt.ts'
import { Climb } from './sections/Climb.tsx'
import { Computer } from './sections/Computer.tsx'
import { Faq } from './sections/Faq.tsx'
import { Gateway } from './sections/Gateway.tsx'
import { Hero } from './sections/Hero.tsx'
import { Plate } from './sections/Plate.tsx'
import { Trap } from './sections/Trap.tsx'
import { Why } from './sections/Why.tsx'

/**
 * The landing page, top to bottom: hand a job over, the story (why, the trap, the Eigi computer),
 * then play (your plate, the gateway, the climb), and the questions people ask before they start.
 * Success stories live on their own page (/stories/).
 */
export function HomePage() {
  useLookAt()
  return <>
    <Nav />
    <ChapterBar />
    <main id="top" data-parallax data-paper>
      <Hero />
      <Why />
      <Trap />
      <Computer />
      <Plate />
      <Gateway />
      <Climb />
      <Faq />
    </main>
    <Footer />
  </>
}
