# Changelog

## Development

### Added

- Added PostHog analytics, switched on by `VITE_POSTHOG_KEY`: events go through our own `/ingest` proxy to PostHog's US cloud, nothing is kept in cookies or storage, and visits from AI answer engines (ChatGPT, Perplexity, Claude, Gemini and others) are tagged with `ai_source` and counted as `ai_visit`. Buddy clicks, middle clicks included, send only their section tag. (PR [#17](https://github.com/eigi-ai/eigi-lp/pull/17))

- Added a Docker image (nginx, single-page fallback) and QA/production deploy workflows; QA deploys on every push to `development` and replaces the old `vaani-lp` landing container. (PR [#7](https://github.com/eigi-ai/eigi-lp/pull/7))

### Changed

- Simplified the deploy step: one short SSH script per workflow, with a health check and `docker image prune -af`. (PR [#9](https://github.com/eigi-ai/eigi-lp/pull/9))

- Rebuilt the site as a frontend-only single-page app: one `index.html`, routes in `src/App.tsx`, one folder per page under `src/pages/`, per-page titles and a 404 page. Singularity Club registrations and career applications now post to the Agent360 API at `VITE_APP_BASE_URL`. (PR [#2](https://github.com/eigi-ai/eigi-lp/pull/2))

### Fixed

- Fixed the deploy health check failing while nginx starts up. (PR [#11](https://github.com/eigi-ai/eigi-lp/pull/11))

### Removed

- Removed the `/revamp/` asset base (`VITE_ASSET_BASE`) and the `integration/agent-360/` deployment snapshots; the site always builds for the domain root. (PR [#5](https://github.com/eigi-ai/eigi-lp/pull/5))

- Removed the `registration/` Node + MongoDB intake service, its environment keys (`MONGODB_URL`, `DATABASE_NAME`, `REGISTRATION_DIR`, `REGISTRATION_ORIGINS`) and the MongoDB service in CI. (PR [#2](https://github.com/eigi-ai/eigi-lp/pull/2))
