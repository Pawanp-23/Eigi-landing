/*
 * Analytics, each one switched on only by its key (in a .env file, or the deploy's build secrets):
 *  - Google Analytics 4 with VITE_GA_ID (e.g. G-XXXXXXX)
 *  - PostHog with VITE_POSTHOG_KEY: events, funnels and session replays. It keeps nothing in cookies or
 *    storage (so no consent banner for US visitors), masks every form field in replays, and is sent through
 *    our own domain (/ingest, proxied by nginx) so ad blockers don't drop it.
 * Without a key nothing loads and track() is a no-op, so local play sends no data anywhere.
 *
 * GA and PostHog already count page views, scrolls and outbound clicks. We add the moments that say whether
 * the story works: a job handed over, a draft approved, the plate cleared, who opens a chat with Buddy (and
 * from which section), and above all for AEO, visitors who arrive from an AI answer engine.
 */
import type { PostHog } from 'posthog-js'

declare global {
  interface Window { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void }
}

const GA_ID = import.meta.env.VITE_GA_ID as string | undefined
const PH_KEY = import.meta.env.VITE_POSTHOG_KEY as string | undefined
/** Our own path, proxied to PostHog's US cloud by nginx (and by Vite in development). */
const PH_HOST = (import.meta.env.VITE_POSTHOG_HOST as string | undefined) || '/ingest'

/** Every event the site sends (the home page's are listed in src/pages/Landing/README.md). */
export type EventName =
  | 'ai_visit' | 'talk_to_buddy' | 'story_film'
  // the home page: the launch film, the Studio tour, the theme switch (every page), the example job card
  | 'film_play' | 'studio_tour' | 'theme_toggle' | 'job_card_open' | 'approve_draft'
  // the funnel on every page: which home page sections are seen, and which call to action is clicked where
  | 'section_view' | 'cta_click'
  // the desktop app's download page: which build was taken
  | 'download_click'
  // the cookbook
  | 'recipe_filter' | 'prompt_copy' | 'step_tick' | 'recipe_complete'
  // conversions besides Talk to Buddy (no personal details, only what was submitted for)
  | 'apply_submit'

let posthog: PostHog | null = null
const queued: [EventName, Record<string, string | number>][] = []

/**
 * Sends one of the site's own events. They go out at once rather than in PostHog's next batch: many come just
 * before the page changes (a link to a recipe, a filter then a card), and a batch would be lost with the page.
 */
export function track(name: EventName, params: Record<string, string | number> = {}) {
  window.gtag?.('event', name, params)
  if (posthog) posthog.capture(name, params, { send_instantly: true })
  else if (PH_KEY) queued.push([name, params])   // PostHog is still loading: send it once it's ready
}

/**
 * The section a WhatsApp link to Buddy came from: every link's prefilled text ends with "ref: <section>".
 * `searchParams` already decodes the text, so it must not be decoded again: a second decode throws on a
 * message containing "%" (e.g. "Increase sales by 10%") and the click would go unrecorded.
 */
export function refFrom(href: string): string {
  try {
    return /ref: ([\w-]+)/.exec(new URL(href).searchParams.get('text') ?? '')?.[1] ?? 'unknown'
  } catch {
    return 'unknown'
  }
}

/** AI answer engines, by the host their links come from (or the utm_source some of them add). */
const AI_SOURCES: [RegExp, string][] = [
  [/(^|\.)(chatgpt\.com|chat\.openai\.com)$/, 'chatgpt'],
  [/(^|\.)perplexity\.ai$/, 'perplexity'],
  [/(^|\.)claude\.ai$/, 'claude'],
  [/(^|\.)gemini\.google\.com$/, 'gemini'],
  [/(^|\.)copilot\.(microsoft\.)?com$/, 'copilot'],
  [/(^|\.)chat\.deepseek\.com$/, 'deepseek'],
  [/(^|\.)chat\.mistral\.ai$/, 'mistral'],
  [/(^|\.)meta\.ai$/, 'meta-ai'],
  [/(^|\.)grok\.com$/, 'grok'],
  [/(^|\.)you\.com$/, 'you'],
  [/(^|\.)phind\.com$/, 'phind'],
]
const hostOf = (s: string) => { try { return new URL(s.includes('://') ? s : `https://${s}`).hostname.toLowerCase() } catch { return '' } }

/**
 * Which AI answer engine sent this visitor, if any: from the referrer, or from a utm_source that names one
 * (ChatGPT adds utm_source=chatgpt.com to the links it cites). Null for everyone else.
 */
export function aiSource(referrer: string, search: string): string | null {
  const utm = new URLSearchParams(search).get('utm_source') ?? ''
  for (const host of [hostOf(referrer), hostOf(utm)]) {
    if (!host) continue
    const hit = AI_SOURCES.find(([re]) => re.test(host))
    if (hit) return hit[1]
  }
  return null
}

/** Load whichever analytics have keys, report AI-engine visits, and report every WhatsApp click with its section. */
export function initAnalytics() {
  if (GA_ID && !window.gtag) {
    const s = document.createElement('script')
    s.async = true
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`
    document.head.appendChild(s)
    window.dataLayer = window.dataLayer ?? []
    window.gtag = function gtag() { window.dataLayer!.push(arguments) }
    window.gtag('js', new Date())
    window.gtag('config', GA_ID)
  }
  if (!GA_ID && !PH_KEY) return

  // A visitor from an AI answer: tag the whole visit with the engine, and count the arrival itself.
  const source = aiSource(document.referrer, location.search)

  if (PH_KEY && !posthog) {
    // loaded on demand, so visitors only download PostHog when it's switched on
    void import('posthog-js').then(({ default: ph }) => {
      ph.init(PH_KEY, {
        api_host: PH_HOST,
        ui_host: 'https://us.posthog.com',
        persistence: 'memory',              // no cookies, no local storage
        person_profiles: 'identified_only', // anonymous visitors stay anonymous
        capture_pageview: 'history_change', // a page view for every route the router opens
        session_recording: { maskAllInputs: true },
        // tag the visit before the first page view goes out, so that page view carries the engine too
        loaded: loaded => { if (source) loaded.register({ ai_source: source }) },
      })
      posthog = ph
      for (const [name, params] of queued.splice(0)) ph.capture(name, params, { send_instantly: true })
    })
  }

  if (source) {
    window.gtag?.('set', 'user_properties', { ai_source: source })
    track('ai_visit', { source, landing: location.pathname })
  }

  // Every Buddy link carries "ref: <section>" in its prefilled text; send just that tag, never the message.
  // Every other call to action (Studio, docs, email, the site's own pages) is counted with where it was clicked.
  const onClick = (e: MouseEvent) => {
    const ref = buddyRef(e)
    if (ref) { track('talk_to_buddy', { ref }); return }
    const cta = ctaOf(e)
    if (cta) track('cta_click', cta)
  }
  document.addEventListener('click', onClick)
  document.addEventListener('auxclick', onClick)
}

/**
 * The section of the Buddy link a click opened, or null. A middle click (opening WhatsApp in a new tab) fires
 * `auxclick`, not `click`, so both count; other auxclicks (the right button opens a menu) don't.
 */
export function buddyRef(e: Pick<MouseEvent, 'type' | 'button' | 'target'>): string | null {
  if (e.type === 'auxclick' && e.button !== 1) return null
  const a = (e.target as Element | null)?.closest?.('a[href^="https://wa.me/"]') as HTMLAnchorElement | null
  return a ? refFrom(a.href) : null
}

/** The site's calls to action besides Talk to Buddy, by where the link goes. */
const CTAS: [cta: string, test: (url: URL) => boolean][] = [
  ['studio', u => /^studio\./.test(u.hostname)],
  ['docs', u => /^docs\./.test(u.hostname)],
  ['email', u => u.protocol === 'mailto:'],
  ['discord', u => u.hostname === 'discord.gg'],
  ['download', u => u.origin === location.origin && u.pathname.startsWith('/download/')],
  ['cookbook', u => u.origin === location.origin && u.pathname.startsWith('/cookbook/')],
  ['careers', u => u.origin === location.origin && u.pathname.startsWith('/careers/')],
  ['engineers', u => u.origin === location.origin && u.pathname.startsWith('/fde/')],
  ['stories', u => u.origin === location.origin && u.pathname.startsWith('/stories/')],
  ['humans', u => u.origin === location.origin && u.pathname.startsWith('/humans/')],
]

/** Where on the page a link sits: its section, or the ticker, nav, menu or footer. */
export function placeOf(el: Element): string {
  if (el.closest('.tick')) return 'ticker'
  if (el.closest('.rail')) return 'rail'
  if (el.closest('.act-bar')) return 'action-bar'
  if (el.closest('#menu')) return 'menu'
  if (el.closest('#nav, header')) return 'nav'
  if (el.closest('footer')) return 'footer'
  return el.closest('section[id]')?.id ?? 'page'
}

/** The call to action a click opened (left or middle click), as { cta, where, target }, or null. */
export function ctaOf(e: Pick<MouseEvent, 'type' | 'button' | 'target'>): { cta: string; where: string; target: string } | null {
  if (e.type === 'auxclick' && e.button !== 1) return null
  const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
  if (!a) return null
  let u: URL
  try { u = new URL(a.href, location.href) } catch { return null }
  const hit = CTAS.find(([, test]) => test(u))
  return hit ? { cta: hit[0], where: placeOf(a), target: u.protocol === 'mailto:' ? 'email' : u.host + u.pathname } : null
}
