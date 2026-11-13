# Analytics: what eigi.ai measures, and how to read it

PostHog (US cloud) switches on when the build has `VITE_POSTHOG_KEY`: the `VITE_POSTHOG_KEY` secret for production; QA uses `VITE_POSTHOG_QA_KEY` if it exists, otherwise the same `VITE_POSTHOG_KEY` (filter QA out in PostHog by host `qa.eigi.ai`). Events go to `/ingest` on our own domain, and nginx passes them on, so ad blockers don't drop them.

Privacy: nothing is kept in cookies or storage (`persistence: 'memory'`), and visitors stay anonymous. Session recordings mask every input. Events never carry what someone typed, only which button, section or recipe.

All the code is in `src/lib/analytics.ts`. Every event goes through `track()`.

## Where visitors come from

| What | How |
| --- | --- |
| AI answer engines | `ai_visit` (`source`: chatgpt, perplexity, claude, gemini, copilot, meta-ai, grok, deepseek, mistral…, `landing`: first page). The visit's `ai_source` is registered before the first page view, so every event in that visit carries it. |
| Search, social, campaigns | PostHog's own `$referring_domain`, `$initial_referrer` and `utm_*` on `$pageview`. |

## Events

| Event | Properties | Fires when |
| --- | --- | --- |
| `$pageview` / `$pageleave` | PostHog's own, including scroll depth on leave | Every page, every route change |
| `ai_visit` | `source`, `landing` | A visit arrives from an AI answer engine |
| `section_view` | `section` (hero, about, layers, system, slack, office, build, pace, security, tools, stories, explore, book…) | A home page section reaches the upper half of the screen, once per visit |
| `talk_to_buddy` | `ref`: the section or place (hero, nav, menu, ticker, job-card, footer, cookbook…) | Any Talk to Buddy / WhatsApp link, left or middle click. **The main conversion.** |
| `cta_click` | `cta` (studio, docs, email, cookbook, careers, engineers, stories, humans), `where`, `target` | Any other call to action |
| `film_play` | `film` | The launch film in About starts |
| `studio_tour` | | The Studio tab in See it work opens |
| `theme_toggle` | `theme` | Light/dark switch, on any page |
| `job_card_open` / `approve_draft` | `where` | The example job card is opened / approved |
| `recipe_filter` | `track` (all, A, B) | A cookbook filter chip |
| `prompt_copy` | `recipe`, `prompt` | Copy prompt on a recipe |
| `step_tick` | `recipe`, `step`, `done` (1 ticked, 0 unticked) | A recipe step is ticked |
| `recipe_complete` | `recipe` | Every step of a recipe is ticked |
| `apply_submit` | `role` | A careers application is saved (the API confirmed it) |
| `story_film` | `action` | The Stories film plays |

## Dashboards to build in PostHog

1. **Acquisition.** Unique visitors by `$referring_domain` and `ai_source` (breakdown), weekly. `ai_visit` by `source`, with each source's landing pages.
2. **Home page funnel.** `$pageview` (path `/`) → `section_view` about → layers → build → book → `talk_to_buddy`. Breakdown by `ai_source` and device type.
3. **Where Buddy conversations start.** `talk_to_buddy` broken down by `ref`.
4. **Studio intent.** `cta_click` where `cta = studio`, by `where`; `studio_tour` per visit.
5. **Cookbook.** `$pageview` on `/cookbook/*` by path → `prompt_copy` → `step_tick` → `recipe_complete`; then `talk_to_buddy` with `ref = cookbook`. This answers which recipes bring people in and which turn them into conversations.
6. **AEO results.** Visits with `ai_source` set, and their landing pages (cookbook recipes are built to be cited), against `talk_to_buddy` from those visits.
7. **Hiring.** `$pageview` `/careers/` → `apply_submit` by `role`.

## Checking it end to end

Before a release, the site is driven in a real browser against the production build. `/ingest` is intercepted locally and every event is decoded, so nothing reaches the real project, and each event above is checked to arrive with the right properties. The unit tests cover the attribution rules: `aiSource`, `buddyRef` and `ctaOf` in `src/lib/analytics.test.ts`.
