# Architecture decision records

Decisions that shape this repository, newest last. Add an entry when a change introduces or changes architecture, a data contract, a deployment path or an important trade-off. Keep IDs stable; supersede old decisions explicitly instead of editing them away.

| ID | Decision | Date | Status |
|---|---|---|---|
| [ADR-001](#adr-001-a-frontend-only-single-page-app) | A frontend-only single-page app | 2026-10-11 | Accepted |
| [ADR-002](#adr-002-the-fde-page-lives-in-this-repo-at-fde) | The FDE page lives in this repo at `/fde/` | 2026-10-15 | Superseded by ADR-008 |
| [ADR-003](#adr-003-crawler-readable-content-before-server-rendering) | Crawler-readable content before server rendering | 2026-10-21 | Accepted (PR #16, merged in #22) |
| [ADR-004](#adr-004-eigiai-without-www-is-the-one-official-address) | eigi.ai without www is the one official address | 2026-10-24 | Accepted (PR #16, merged in #22) |
| [ADR-005](#adr-005-posthog-cookieless-through-our-own-domain) | PostHog, cookieless, through our own domain | 2026-10-24 | Accepted (PR #17, merged in #22) |
| [ADR-006](#adr-006-the-ai-visibility-tracker-is-manual) | The AI visibility tracker is manual | 2026-10-24 | Accepted |
| [ADR-007](#adr-007-one-change-workflow-for-every-eigi-repo) | One change workflow for every Eigi repo | 2026-10-29 | Accepted (issue #18) |
| [ADR-008](#adr-008-the-fde-page-is-a-page-of-the-main-site) | The FDE page is a page of the main site | 2026-11-13 | Accepted (PR #23) |
| [ADR-009](#adr-009-the-download-page-reads-the-release-feed-in-the-browser) | The download page reads the release feed in the browser | 2026-11-19 | Accepted (branch `feat/download-page`) |

---

## ADR-001: A frontend-only single-page app
- **Context:** the site began as several Vite entry points synced from agent-360, with its own Node + MongoDB intake service.
- **Decision:** one `index.html`, routes in `src/routes.tsx` and `src/App.tsx`, one folder per page. The forms post to the Agent360 API at `VITE_APP_BASE_URL`; this repo stores no personal data.
- **Consequences:** simple to host (nginx in Docker) and to test. Pages are rendered in the browser, so crawlers that don't run JavaScript see little (addressed by ADR-003).
- **Alternatives:** keeping the intake service here (rejected: duplicate storage and a second backend to secure).
- **References:** PR #2, PR #5, PR #7.

## ADR-002: The FDE page lives in this repo at `/fde/`
- **Context:** the FDE page was a separate site; we wanted one site and one deploy.
- **Decision:** the FDE app keeps its own Vite build in `fde/`, built with `--base /fde/` and served by the same nginx image under `/fde/`. Links to it from the main site open through the console doorway.
- **Consequences:** one domain and one deploy; two apps with their own dependencies and checks.
- **Alternatives:** merging the FDE page into the main app (rejected for now: different stack and styles); keeping a subdomain (rejected: splits the site).

## ADR-003: Crawler-readable content before server rendering
- **Context:** most AI crawlers don't run JavaScript; they read about 32 words on eigi.ai.
- **Decision:** at build time, write what crawlers need from the same content files as the site: the home page as plain HTML in `<noscript>`, Organization and WebSite structured data, `llms.txt`, `agents.md` and a dated sitemap. Server rendering follows as a separate decision.
- **Consequences:** crawlers read about 584 words at once, with no runtime change. Every URL still shares the home page's crawler text until server rendering lands.
- **Alternatives:** server rendering first (slower to ship; needs a Node server); serving bots a different page (rejected: cloaking).
- **References:** PR #16.

## ADR-004: eigi.ai without www is the one official address
- **Context:** both `eigi.ai` and `www.eigi.ai` served the site, so engines saw two copies.
- **Decision:** `https://eigi.ai` everywhere (canonical tags, sitemap, robots.txt, llms.txt, structured data); the server redirects `www.eigi.ai` to it with a 301, keeping the path. A test keeps www out.
- **Consequences:** one site in search and AI answers; needs the server redirect.
- **Alternatives:** www as canonical (rejected: the brand is "eigi.ai", and switching later would cost more).
- **References:** PR #16.

## ADR-005: PostHog, cookieless, through our own domain
- **Context:** live analytics was off (no GA key), and AEO needs to see visits from AI engines.
- **Decision:** PostHog (US cloud), switched on only by `VITE_POSTHOG_KEY` and loaded after the page. No cookies or storage (`persistence: memory`), form fields masked in replays, events sent through `/ingest` on our domain (nginx proxies to PostHog, passing the visitor's address for country lookup; the project discards IPs). Visits from AI answer engines send `ai_visit` and tag the visit with `ai_source`. GA stays optional.
- **Consequences:** no consent banner for US visitors and no ad-blocker loss; each full page load is a new anonymous visit.
- **Alternatives:** GA only (weaker funnels, no replays); PostHog's managed proxy (paid).
- **References:** PR #17.

## ADR-006: The AI visibility tracker is manual
- **Context:** measuring whether AI engines mention Eigi could use five paid APIs.
- **Decision:** a fixed sheet of founder questions, asked by hand in fresh chats with identical wording: ChatGPT and Perplexity weekly; Claude, Gemini, Grok and Google AI Mode monthly. Every cited site is logged for the citation map.
- **Consequences:** no API keys or spend; about an hour a week. Automate later only if it earns its keep.
- **Alternatives:** API-driven tracking (cost and key management); paid AEO tools.

## ADR-007: One change workflow for every Eigi repo
- **Context:** there were several near-misses with direct pushes to shared branches, and the website repo had no written rules.
- **Decision:** the same workflow as LRN: issue → worktree from `development` → `feat/<N>-<slug>` → PR into `development` → review → `CHANGELOG.md` → merge commit (never squash). Agents may prepare `development` → `main` PRs; a human merges them, with explicit permission. Rules live in `AGENTS.md` and `docs/handbook/`.
- **Consequences:** every change is tracked, reviewed and release-noted; slightly more ceremony for small changes.
- **References:** issue #18.

## ADR-008: The FDE page is a page of the main site
- **Context:** after the home page moved to the Halo Pro v3 design, the FDE app in `fde/` (ADR-002) kept its own components and look. Restyling it could not make it match.
- **Decision:** `/fde/` is rebuilt as a page of the main app (`src/pages/Fde/`), on `SitePage` and `landing.css`, with its copy in `src/content/fde.ts`. It is pre-rendered like every page. The Docker image no longer builds `fde/` and nginx no longer serves it. The console doorway into `/fde/` stays. Supersedes ADR-002.
- **Consequences:** one app, one design, one set of checks; the page shares the site's header, footer, themes and components. The `fde/` folder stays in the repo, unused, until the team decides to remove it.
- **References:** PR #23.

## ADR-009: The download page reads the release feed in the browser
- **Context:** the desktop app is signed and published to `downloads.eigi.ai`, but nothing on the site points at it. Each platform is built and published on its own, so what is out changes without this site changing, and before the first release nothing is published at all.
- **Decision:** `/download/` reads `stable/latest.json`, the file the publishing job writes, in the visitor's browser, and takes the version, link, size and checksum from it. Nothing about a release is written into this repo or baked into a build. The page says what is true in each state the feed can be in: a build for this machine, this machine still to come, nothing published, and a feed it cannot reach. A link from the feed is used only when it sits on the feed's own origin, so a feed that had been tampered with cannot send a download button elsewhere. The feed's address is `VITE_DESKTOP_FEED_URL`, defaulting to the public one.
- **Consequences:** a release needs no change here and no deploy; the page is right the minute the publishing job finishes. The download host must allow this site's origin (CORS), or the page can only say it could not reach the service. The first paint, and every pre-rendered copy, shows the waiting state, so the machines are read from the feed a moment after the page appears.
- **Alternatives:** writing the version and links into the site and deploying with each release (rejected: the site would be wrong between a release and its deploy, and wrong again for a platform published later); proxying the feed through our own nginx (kept in reserve if CORS cannot be set on the bucket); pre-rendering the feed's contents at build time (same staleness as hard-coding).
- **References:** branch `feat/download-page`; the feed is written by `scripts/desktop/publish_release.py` in `eigi-ai/eigi-agent`.

## ADR-010: The site sits in a fixed left column, in one light theme
- **Context:** visitors have to understand what Eigi is in a few seconds and always see a next step: download Eigi, text Eigi on WhatsApp, or join the Discord. The home page's floating nav, ticker and job card hid those actions as people scrolled, and the light/dark switch doubled the design work.
- **Decision:** the home page, `/download/`, `/careers/` and `/fde/` share a two-column frame after exe.dev: a left column that stays in place (name, one line, the page's own actions, the Discord link, the nav) and the page scrolling on the right. Below 900px the column becomes the top of the page and the two main actions stay in a bar at the bottom of the screen. One light theme only; the theme switch is retired. Type follows Harbor's in free fonts (Newsreader, Geist, Geist Mono) rather than its paid Affairs and ABC Diatype. The 3D office section is removed. The old header, ticker and job card stay in the home page's markup, hidden, because its scripts look them up.
- **Consequences:** every page in the frame shows its main action at all times. Other pages (stories, humans, cookbook) still use the old header until they move into the frame. Hidden markup remains in the home page until its scripts are untangled from it. Switching to Harbor's actual fonts later means buying web licenses and changing the three font tokens in `rail.css`.
- **Alternatives:** keeping the floating nav with a sticky call to action (rejected: the actions still scroll out of reach on long sections); licensing Affairs and ABC Diatype now (declined for now); deleting the old header markup and rewriting its scripts (deferred: larger change, no visible gain).
- **References:** issue #34, branch `feat/34-site-redesign-fixed-rail`.

## ADR-011: Warm paper, a real share card, and the five home sections the review sent back
- **Context:** the frame landed on a cool, sage-tinted paper (`#f7f8f2`) although the brand calls for warm paper, which left the photography and the green feeling cold. The share card was still `favicon.jpg`, 128px. Rashmin's review of #34 (commit `f70e938`) named five home sections to finish: Ask in Slack, Four Eigis, What we have built, the Buddy card's "Gondia, India" label, and the Go-deeper cards.
- **Decision:** paper and neutrals are warm (`#faf7ef`, cream `#f3efe4`, sand `#e9e3d4`, hairline `#e3ddcd`), the ink stays green-black (`#14211a`) and one green (`#1c6b38`) still marks only what should be clicked; `theme-color`, the dark footer band's hairlines and the share card carry the same values. Ask in Slack becomes a photograph band with the copy on a paper sheet; Four Eigis becomes a two-by-two spec sheet; the three stories sit side by side under one ink rule; the Buddy card leads with "Free for anyone"; Go deeper becomes three text cards. A 1200x630 `og.jpg` is built from the site's own type and logo, with `summary_large_image`.
- **Consequences:** every section reuses a component the design already has (photo sheet, spec grid, hairline, mono label) rather than adding a new one. The colour values live in two token blocks (`landing.css` and the `html:root` override in `rail.css`); they have to be kept in step. The desktop hero gets its full first screen back, with the contour map fading out under the copy.
- **Alternatives:** keeping the cool paper (rejected: contradicts BRAND.md and reads washed against the photographs); removing Four Eigis outright (rejected: the four roles and their jobs are approved copy, so the section was re-set rather than cut); a photograph in each Go-deeper card (rejected in review: three pictures competed with the stories above).
- **References:** PR #36, issue #34, review commit `f70e938`.

## ADR-012: The fonts and the film's script are served from the site
- **Context:** every page asked Google for its type (two preconnects, then a stylesheet, then the faces), and the launch film in the About section asked a second CDN for Inter and a third for GSAP. That put three third-party hosts on the critical path of a page that otherwise reads only from eigi.ai, with the privacy question and an extra connection on every visit.
- **Decision:** Newsreader, Geist and Geist Mono, plus Inter for the film, are served from `public/fonts` with a generated `fonts.css` that keeps each family's unicode-range subsets; the two latin faces the first screen needs are preloaded. The film's GSAP is copied from the installed package into `public/vendor/gsap.min.js`. All of them are OFL-licensed.
- **Consequences:** the site now makes no third-party request except the desktop release feed it is designed to read. `fonts.css` is generated, so changing a family or a weight means regenerating it rather than editing by hand. Latin Newsreader is the largest single asset at about 129 KB.
- **Alternatives:** keeping the Google Fonts links (rejected: third-party requests on every page); linking the film to the app's bundled GSAP (rejected: the film is a separate static page, so it needs its own copy).
- **References:** issue #34, branch `feat/34-site-redesign-v2`.
## ADR-013: Every page wears the frame, and each indexes itself in the left column
- **Context:** ADR-010 moved the home page, /download/, /careers/ and /fde/ into the two-column frame and left the rest on the old header, with its ticker and theme switch. That left two headers on one site, a switch that only appeared on some pages, and the cookbook on its own greys and an orange callout outside the palette.
- **Decision:** every page renders through SitePage with a rail: humans, success stories, the cookbook index, each recipe, the three legal documents and the 404. The rail's block indexes the page itself rather than repeating its copy: the tribe's two groups, the two stories, the ten recipes, a recipe's sections and its neighbours, the three legal documents, the ways back from a 404. A page that changes its own layout passes sectionClass (a recipe's reading view). The cookbook's headings, chips and callout move onto the site's serif, hairlines and single green via frame-scoped rules, keeping its own layout.
- **Consequences:** one header, one set of actions and one footer everywhere. The legal pages' in-page tab bar stands down inside the frame, and a phone gets the same list through .rail-echo. The old header remains only as SitePage's fallback for a page that passes no rail. Two tests that asserted the old header (the ticker, the theme switch) now assert the frame.
- **Alternatives:** copying each page's old layout into the frame by hand (rejected: the frame already styles their sections); leaving the cookbook on its own type (rejected: it read as a different site next to the rest).
- **References:** issue #34, branch eat/34-site-redesign-v2.

## ADR-014: The workshop's registrations go to the Agent360 API, and its questions come from the event
- **Context:** the AI Workshop page wrote its questions into its own HTML and sent registrations to a Google Sheet through an Apps Script. The API now stores event registrations with each event's own questions (agent-360 #2392), set by an admin in Studio (agent-360 #2394). The workshop's event exists there as `eigi-ai-workshop-cohort-registration`.
- **Decision:** the page reads the event from `GET /v1/events/eigi-ai-workshop-cohort-registration` and draws its questions in its own style (numbered rows, pills for one choice, the tick box beside Register). Full name, email and phone stay in the page, as the API asks them on every event. Registrations go to `POST /v1/events/<slug>/registrations` with `answers` by question key. The page is static HTML in `public/`, so it can't read `VITE_APP_BASE_URL` itself: the build writes it into `/workshop/api.js`, which the page loads.
- **Consequences:** a question added, reworded or reordered in Studio reaches the page without a release here. The registrations, their answers and the CSV live in Studio, next to the event's seat limit and sign-up window. The form can't load without the API; it then says so and points to Buddy on WhatsApp. Registrations already in the Google Sheet stay there; `scripts/workshop-sheet.gs` is no longer used by the page.
- **Alternatives:** keeping the page's own fields and only posting them to the API (rejected: every new question would need a change here as well as in Studio); moving the page into the React app to read `VITE_APP_BASE_URL` directly (rejected: a large rewrite of a page that is finished).
- **References:** issue #74; agent-360 #2391, #2392, #2393, #2394.
