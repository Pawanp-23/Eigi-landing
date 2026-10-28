# Changelog

## Development

### Added

- Added the Eigi handbook to the repo: `AGENTS.md` (with `CLAUDE.md`), `docs/handbook/` (context, workflow, culture, brand, AEO), a decision log in `docs/ADR.md` and a pull request template. Every change now follows one workflow: issue, branch from `development`, PR, review, changelog, merge commit. (Issue [#18](https://github.com/eigi-ai/eigi-lp/issues/18))

- Added the console doorway into the FDE page: a dark console types three lines and MEET OUR FDE., with typing sounds and a glitch on the way in. Any link to `/fde/` opens through it.

- Added the FDE page at `eigi.ai/fde/`: the FDE site now lives in `fde/` as its own Vite app, built for `/fde/` and served by the same nginx image.

- Added the footer tribe parade and its hook.

- Added the phone edition of the home page, a real-desktop Eigi computer, and the team photos on Humans at Eigi.

- Added a Docker image (nginx, single-page fallback) and QA/production deploy workflows; QA deploys on every push to `development` and replaces the old `vaani-lp` landing container. (PR [#7](https://github.com/eigi-ai/eigi-lp/pull/7))

### Changed

- Matched the FDE page's top bar to eigi.ai's, and fixed the rope climber losing its seat after pause and play.

- Simplified the deploy step: one short SSH script per workflow, with a health check and `docker image prune -af`. (PR [#9](https://github.com/eigi-ai/eigi-lp/pull/9))

- Rebuilt the site as a frontend-only single-page app: one `index.html`, routes in `src/App.tsx`, one folder per page under `src/pages/`, per-page titles and a 404 page. Singularity Club registrations and career applications now post to the Agent360 API at `VITE_APP_BASE_URL`. (PR [#2](https://github.com/eigi-ai/eigi-lp/pull/2))

### Fixed

- Fixed the deploy health check failing while nginx starts up. (PR [#11](https://github.com/eigi-ai/eigi-lp/pull/11))

### Removed

- Removed the Singularity Club launch pop-up from the home page now that the launch has passed; the Singularity Club page stays. (PR [#14](https://github.com/eigi-ai/eigi-lp/pull/14))

- Removed the `/revamp/` asset base (`VITE_ASSET_BASE`) and the `integration/agent-360/` deployment snapshots; the site always builds for the domain root. (PR [#5](https://github.com/eigi-ai/eigi-lp/pull/5))

- Removed the `registration/` Node + MongoDB intake service, its environment keys (`MONGODB_URL`, `DATABASE_NAME`, `REGISTRATION_DIR`, `REGISTRATION_ORIGINS`) and the MongoDB service in CI. (PR [#2](https://github.com/eigi-ai/eigi-lp/pull/2))
