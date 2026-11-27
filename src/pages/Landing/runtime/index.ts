import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

// each script exports one function that wires up its own part of the page
const SCRIPTS = import.meta.glob<() => void>('./*.js', { eager: true, import: 'default' })

declare global {
  interface Window { gsap?: typeof gsap; ScrollTrigger?: typeof ScrollTrigger }
}

/**
 * The home page's motion and interactions, in the order they were designed to run: each one finds its own section
 * in the page (rendered by LandingPage) and wires it up. GSAP comes from npm and is handed to the scripts as the
 * global they expect.
 */
const ORDER = [
  'main', 'seen', 'numbers', 'slackFilm', 'launchFilm', 'seeItWork', 'studioLink',
  'layers', 'sysLayers', 'fourEigis', 'filmLight', 'systemMap', 'footer', 'filmPoster', 'filmDevices', 'frames',
] as const

export function startLanding() {
  gsap.registerPlugin(ScrollTrigger)
  window.gsap = gsap
  window.ScrollTrigger = ScrollTrigger
  for (const name of ORDER) {
    const run = SCRIPTS[`./${name}.js`]
    // one part failing must never take the rest of the page down with it
    try { run() } catch (error) { console.error(`landing: ${name} failed`, error) }
  }
}
