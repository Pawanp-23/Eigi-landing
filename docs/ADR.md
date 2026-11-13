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
