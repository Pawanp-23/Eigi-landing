# Eigi Landing Revamp

The dedicated source repository for Eigi's current marketing pages. Synced on
6 October 2026 from `eigi-ai/agent-360`, branch `landing-revamp`, commit
`2da395585102795070b5bed36e2354484852e346`.

React 19, Vite 8, React Router, TypeScript, CSS Modules, Vitest and oxlint. This
repository is frontend only: the forms post to the Agent360 (Vaani) API.

## Structure

```
index.html            the only HTML entry
src/
  main.tsx            mounts the app inside BrowserRouter
  App.tsx             the router; routes.tsx lists each path, page, title and description
  pages/<Page>/       one folder per route: the page, its sections, styles and tests
    Home/ Stories/ Humans/ Careers/ SingularityClub/ NotFound/
  components/         shared layout (Nav, Footer) and brand art
  content/            page copy and site-wide facts
  lib/                api.ts (backend calls), analytics, page meta, hooks
  styles/             global CSS and design tokens
```

## Pages

- `/`: interactive landing page and Singularity Club launch announcement.
- `/humans/`: Humans at Eigi, mission, leadership and the technical tribe.
- `/singularity-club/`: 19 October 2026 launch at IIM Nagpur and registration form.
- `/careers/`: GTM Intern, Sherpa (0–1 years), Sensei (3–4 years) and résumé upload.
- `/stories/`: success stories.

The legal, Explore, demo and public agent routes are supplied by the existing
agent-360 landing application in production, not this standalone marketing repo.

## Local development

Use Node.js 22.12+ (or 20.19+).

```sh
npm ci
cp .env.example .env
npm run dev
```

Open `http://localhost:5173`. Set `VITE_APP_BASE_URL` to an Agent360 API
(local `http://localhost:4000` or a hosted one) to submit forms; that API must
allow `http://localhost:5173` in its CORS origins. Never use production applicant
data for local testing, and never commit `.env`. Analytics is off unless
`VITE_GA_ID` is supplied.

## Checks

```sh
npm run check   # lint, tests, build
```

CI runs the same command on every push and pull request.

## Form submissions

Both forms call the Agent360 API at `VITE_APP_BASE_URL` (see `src/lib/api.ts`):

| Form | Endpoint | Body |
|---|---|---|
| Singularity Club registration | `POST /v1/events/eigi-singularity-club-2026-10-19/registrations` | JSON: name, contact, email, company, position |
| Career application | `POST /v1/careers/openings/{role}/applications` | multipart: name, email, contact, `request_id`, PDF `resume` (5 MB max) |

Storage, deduplication, rate limits, admin review and exports live in the
Agent360 backend and its admin console, not here.

## Deployment

`npm run build` writes static files to `dist/` for the domain root (`/assets/...`).
Serve them from any static host with a single-page fallback: every path that is
not a file returns `dist/index.html`, and the router picks the page. Build with
`VITE_APP_BASE_URL` set to the Agent360 API for that environment.

The live site still deploys from `eigi-ai/agent-360`, branch `landing-revamp`;
pushing this repository does not change eigi.ai.

Earlier design history and archive tags remain intact.
