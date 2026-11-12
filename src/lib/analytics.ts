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

export type EventName =
  | 'hand_over_job' | 'approve_draft' | 'why_question' | 'trap_slider'
  | 'computer_app' | 'plate_cleared' | 'gateway_opened' | 'climb_summit' | 'talk_to_buddy' | 'story_film'
  | 'hero_tab' | 'ai_visit'
  // the home page (src/pages/Landing): the launch film, the Studio tour, the theme, the example job card
  | 'film_play' | 'studio_tour' | 'theme_toggle' | 'job_card_open'

let posthog: PostHog | null = null
const queued: [EventName, Record<string, string | number>][] = []

export function track(name: EventName, params: Record<string, string | number> = {}) {
  window.gtag?.('event', name, params)
  if (posthog) posthog.capture(name, params)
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
  [/(^|\.)copilot\.microsoft\.com$/, 'copilot'],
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
      for (const [name, params] of queued.splice(0)) ph.capture(name, params)
    })
  }

  if (source) {
    window.gtag?.('set', 'user_properties', { ai_source: source })
    track('ai_visit', { source, landing: location.pathname })
  }

  // Every Buddy link carries "ref: <section>" in its prefilled text; send just that tag, never the message.
  const onBuddy = (e: MouseEvent) => { const ref = buddyRef(e); if (ref) track('talk_to_buddy', { ref }) }
  document.addEventListener('click', onBuddy)
  document.addEventListener('auxclick', onBuddy)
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
