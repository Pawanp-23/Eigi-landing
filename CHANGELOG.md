# Changelog

## Development

### Added

- Added Download (`/download/`), where a person gets the Eigi desktop app, in the home page's design.
  - The visitor's own machine leads: one button with the version, the size and what the build needs beside it. All three machines stay on the page, because people download for a machine they are not sitting at.
  - Nothing about a release is written into the site. The version, the link, the size and the checksum are read in the browser from the publishing job's own feed (`stable/latest.json`), so the page is right the moment a release goes out.
  - It tells the truth in every state the feed can be in: nothing published yet, one platform published weeks before another, a feed it cannot reach, and a phone. None of them leaves a dead button.
  - Only Apple Silicon is built, so the requirement is written beside the Mac button every time, and a Mac whose browser says it is Intel is offered Studio instead of a file it cannot open.
  - Ubuntu gets the two lines that install the package and register Eigi's signed repository, so `apt upgrade` keeps it current, with the plain `.deb` as the lesser route.
  - A download link is used only when it sits on the feed's own origin, so a feed that had been tampered with could not point a download button elsewhere.
  - Reached from the nav, the menu, the footer and the "Go deeper" cards, listed in `sitemap.xml` and `llms.txt`, and pre-rendered like every other page. New PostHog event: `download_click`. (branch `feat/download-page`)

- Added the Eigi handbook to the repo: `AGENTS.md` (with `CLAUDE.md`), `docs/handbook/` (context, workflow, culture, brand, AEO), a decision log in `docs/ADR.md` and a pull request template. Every change now follows one workflow: issue, branch from `development`, PR, review, changelog, merge commit. (PR [#19](https://github.com/eigi-ai/eigi-lp/pull/19))

- Rebuilt Our engineers (`/fde/`) as one of the site's own pages, in the home page's design. It was a separate app with its own look (dot grid, offset shadows, a mascot).
  - It now has the same header, ticker, theme switch and footer as every page, and is pre-rendered like them.
  - Every section uses a home page component: the four stages in the layers list (they play in turn), the disciplines in the stories list, the four stations in the dark grid, Embed/Engineer/Deploy in the pace cards, the building blocks in the claims grid, the Sherpas as photo cards and the FAQ as the cookbook's questions.
  - The copy is the FDE page's own; the two capabilities stay labelled as project concepts.
  - The Docker image no longer builds `fde/`, and nginx serves `/fde/` like any other page. The `fde/` folder is no longer used. (branch `feat/pages-redesign`)

- Added Privacy Policy, Terms of Service and Data Deletion at `/privacy-policy/`, `/terms-of-service/` and `/data-deletion/`. The footer already linked to them; they now render instead of the 404 page. The text is Eigi's actual policy, carried over from the Agent360 site, in the home page's own design: landing.css's unused `.lgl` legal-document styles (headings, lists, the on-page contents box, callouts and the document tabs), in light and dark. Every page is pre-rendered. (branch `feat/pages-redesign`)

- Added the console doorway into the FDE page: a dark console types three lines and MEET OUR FDE., with typing sounds and a glitch on the way in. Any link to `/fde/` opens through it.

- Added the new home page (the Halo Pro v3 design) as a React route. It covers:
  - the launch film with its live device thumbnail
  - See it work, with the Slack film and the Studio tour
  - the five layers, the system map, the 3D office, the job card, and light and dark themes
  - Talk to Buddy links that carry their section tag
  - new PostHog events: `film_play`, `studio_tour`, `theme_toggle` and `job_card_open`
  - menu and footer links to the real Careers, Humans, Cookbook, Success stories and Engineers pages

  The old home page and its content files are removed. (branch `feat/new-landing`)

- Every page now uses the home page's design: Success stories, Humans at Eigi, We are hiring and the 404 page.
  - Each page has the home page's header, footer and light/dark theme switch, a hero, the numbers band where there are real figures, "Go deeper" cards to the other pages, and the home page's closing band.
  - Careers keeps the résumé upload form, restyled.
  - Humans shows the founders and the whole tribe as photo cards.
  - The old site design is removed: its nav, footer, tribe deck and Sherpie art, global styles and four font packages. (branch `feat/new-landing`)

- Added the AI-Native Founder Cookbook at `/cookbook/`, with 10 recipes in two tracks.
  - The pages use the home page's own cookbook design, in light and dark, with the same header and footer.
  - Filter chips show one track or both, and each card opens its recipe's page.
  - On a recipe, visitors can tick off steps (remembered in their browser) and copy each prompt in one click.
  - Every page is pre-rendered with its full text plus HowTo, FAQ and breadcrumb structured data.
  - The cookbook is listed in `llms.txt`, the crawler text and `sitemap.xml`. (branch `feat/new-landing`)

- Every page is now pre-rendered, so AI crawlers and search engines read the full copy without running JavaScript. That covers home, stories, humans, careers, the club and the cookbook.
  - Each page has its own title, description, canonical URL, Open Graph tags and the Eigi organisation JSON-LD.
  - The cookbook index adds an ItemList of its recipes.
  - A path with no page of its own gets the app shell (`app.html`), so it shows the 404 page, not the home page's copy.
  (branch `feat/new-landing`)

- Added `llms-full.txt` (the guide plus every recipe in full) and a Markdown version of each recipe at `/cookbook/<slug>.md`, linked from `llms.txt`. nginx serves `.md` as text. (branch `feat/new-landing`)

- PostHog now measures the whole funnel. `docs/analytics.md` lists every event and the dashboards to build.
  - On the home page: which sections are seen (`section_view`).
  - On every page: which calls to action are clicked and where (`cta_click`).
  - In the cookbook: filter, copy prompt, tick step, finish recipe.
  - Careers applications and club registrations.
  - The site's events are sent straight away, so they survive the page changing.
  - DeepSeek and Mistral now count as AI answer engines, as does Copilot's copilot.com.
  (branch `feat/new-landing`)

- `llms.txt`, `agents.md` and the crawler text now say what the new home page says, from `src/content/home.ts`: the headline, the five layers, the four Eigis, how fast it moves, and security and control. A test fails if any of those lines is missing from the page. (branch `feat/new-landing`)

- Added PostHog analytics, switched on by `VITE_POSTHOG_KEY`: events go through our own `/ingest` proxy to PostHog's US cloud, nothing is kept in cookies or storage, and visits from AI answer engines (ChatGPT, Perplexity, Claude, Gemini and others) are tagged with `ai_source` and counted as `ai_visit`. Buddy clicks, middle clicks included, send only their section tag. (PR [#17](https://github.com/eigi-ai/eigi-lp/pull/17))

- Added a Docker image (nginx, single-page fallback) and QA/production deploy workflows; QA deploys on every push to `development` and replaces the old `vaani-lp` landing container. (PR [#7](https://github.com/eigi-ai/eigi-lp/pull/7))

### Changed

- The hiring page now leads with the job name: AI Forward Deployed Engineer (Sherpa) and FDE Engineering Lead (Sensei). The cards, role headings, Apply buttons and the application form's role list all follow. (branch `fix/careers-role-titles`)

- Matched the FDE page's top bar to eigi.ai's, and fixed the rope climber losing its seat after pause and play.

- Simplified the deploy step: one short SSH script per workflow, with a health check and `docker image prune -af`. (PR [#9](https://github.com/eigi-ai/eigi-lp/pull/9))

- Rebuilt the site as a frontend-only single-page app: one `index.html`, routes in `src/App.tsx`, one folder per page under `src/pages/`, per-page titles and a 404 page. Singularity Club registrations and career applications now post to the Agent360 API at `VITE_APP_BASE_URL`. (PR [#2](https://github.com/eigi-ai/eigi-lp/pull/2))

### Fixed

- Fixed the FDE doorway logging an unhandled `AbortError` on every visit to `/fde/`: skipping the page-to-page view transition is expected there, so its rejection is now handled. (PR [#21](https://github.com/eigi-ai/eigi-lp/pull/21))

- The Studio tour and the 3D office now name the sample workspace Eigi Studio. It was "Lantern Studio", and its addresses were at lanternstudio.co.

- Visits from AI answer engines now tag their first page view with `ai_source` too. It is registered when PostHog loads, before that page view is sent. (branch `feat/new-landing`)

- Fixed the deploy health check failing while nginx starts up. (PR [#11](https://github.com/eigi-ai/eigi-lp/pull/11))

### Removed

- Removed the Eigi Singularity Club page and its registration form: the 19 October 2026 launch is over. nginx sends `/singularity-club` to the home page. (branch `feat/new-landing`)

- Removed the Singularity Club launch pop-up from the home page now that the launch has passed; the Singularity Club page stays. (PR [#14](https://github.com/eigi-ai/eigi-lp/pull/14))

- Removed the `/revamp/` asset base (`VITE_ASSET_BASE`) and the `integration/agent-360/` deployment snapshots; the site always builds for the domain root. (PR [#5](https://github.com/eigi-ai/eigi-lp/pull/5))

- Removed the `registration/` Node + MongoDB intake service, its environment keys (`MONGODB_URL`, `DATABASE_NAME`, `REGISTRATION_DIR`, `REGISTRATION_ORIGINS`) and the MongoDB service in CI. (PR [#2](https://github.com/eigi-ai/eigi-lp/pull/2))
