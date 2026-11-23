# The home page

The home page (`/`) is the Halo Pro v3 design. It was imported once from its design artifact. Edit the files here from now on; the artifact is no longer the source.

## How it is built

- **`markup/`**: the page's HTML in three parts: the header (ticker, nav, menu, job card), the main sections, and the footer. `landingHtml.ts` joins them and points every Studio link at the deploy's own Studio (`LINKS.studio`).
- **`landing.css`**: the page's original styles, now in one light theme. **`rail.css`** (with `Rail.tsx`) is the site's frame on top of it: the fixed left column, the phone's bottom bar, the photographs, the Slack, Discord and marquee sections, and the tokens (paper, ink, one green for the actions, Geist). The ticker, nav and job card stay in the markup for the scripts but are never shown.
- **`runtime/`**: the motion and interactions, one script per part of the page. `runtime/index.ts` runs them in their designed order once the markup is in the page. If one part fails, it logs an error and the rest keep running.
  - GSAP and ScrollTrigger come from npm. They are handed to the scripts as `window.gsap` and `window.ScrollTrigger`.
- **`LandingPage.tsx`**: renders the markup, starts the runtime once per page load, and wires `window.__eigiTrack` to the site's `track()`. The scripts are bound to the page's elements, so leaving `/` for another route reloads that route fresh.
- **`SiteChrome.tsx`**: the same header (ticker, nav, menu, theme switch) and footer for the site's other pages. On those pages:
  - links to home page sections point back to `/`
  - the job card stays on the home page
  - the cookbook uses it
- **Films and images**: `public/lp/` holds the launch film, the Studio tour, layer art and photos.

## Links

- **Real pages:** Careers, Humans at Eigi, Cookbook, Success stories, Engineers (`/fde/`) and the legal pages are separate routes. The `#…` links only jump to sections on this page.
- **Buddy links:** every Talk to Buddy link opens WhatsApp with `ref: <section>` at the end of its message. PostHog's `talk_to_buddy` event sends only that tag, never the message. `Landing.test.ts` checks every link has one.

## Analytics (PostHog)

| Event | When |
| --- | --- |
| `talk_to_buddy` | Any WhatsApp link, with its `ref` |
| `film_play` | The launch film in About starts |
| `studio_tour` | The Studio tab in See it work opens |
| `theme_toggle` | Light/dark switch, with the new `theme` |
| `job_card_open` | The job card pill opens |
| `approve_draft` | The job card's approve button (`where: job-card`) |

Page views and `ai_visit` come from `src/lib/analytics.ts`, as on every page.

## Editing

Change the markup, styles or a runtime script directly, then run `npm run check`. Keep IDs and classes the scripts look up (`#nav`, `#lf`, `#slack`, `#jbPill`, `#tka`, `#thm` …) or update both sides together.
