# Eigi website (eigi-lp)

The source of the live site at **https://eigi.ai**. First synced on 6 October 2026 from
`eigi-ai/agent-360`, branch `landing-revamp`, commit `2da395585102795070b5bed36e2354484852e346`.

**Before your first change:** read [`AGENTS.md`](AGENTS.md) and the handbook in [`docs/handbook/`](docs/handbook/README.md).
Every change follows one workflow: issue, worktree from `development`, `feat/<N>-<slug>`, PR into
`development`, review, `CHANGELOG.md`, merge commit. Nothing goes to `main` without explicit permission.

React 19, Vite 8, React Router, TypeScript, CSS Modules, Vitest and oxlint. This
repository is frontend only: the forms post to the Agent360 (Vaani) API.

## Structure

```
index.html            the only HTML entry
src/
  main.tsx            mounts the app inside BrowserRouter
  App.tsx             the router; routes.tsx lists each path, page, title and description
  pages/<Page>/       one folder per route: the page, its sections, styles and tests
    Landing/ Stories/ Humans/ Careers/ Fde/ Cookbook/ Legal/ NotFound/
  components/         the doorway into the FDE page (the header and footer are pages/Landing's)
  content/            page copy and site-wide facts
  lib/                api.ts (backend calls), analytics, page meta, hooks
  styles/             site-wide basics and the page-to-page transition (the design is pages/Landing/landing.css)
```

## Pages

- `/`: the home page (the Halo Pro v3 design; see `src/pages/Landing/README.md`).
- `/humans/`: Humans at Eigi, mission, leadership and the technical tribe.
- `/careers/`: GTM Intern, Sherpa (0–1 years), Sensei (3–4 years) and résumé upload.
- `/stories/`: success stories.
- `/fde/`: Our engineers, the forward-deployed engineers, reached through the console doorway.
- `/cookbook/`: the AI-Native Founder Cookbook, ten recipes, each its own pre-rendered page.
- `/privacy-policy/`, `/terms-of-service/`, `/data-deletion/`: the legal pages, Eigi's actual policy text.

Every page uses the home page's design: its header, footer, light/dark theme and page system (`src/pages/Landing/SitePage.tsx`).

Decisions that shape the repo are in [`docs/ADR.md`](docs/ADR.md).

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
| Career application | `POST /v1/careers/openings/{role}/applications` | multipart: name, email, contact, `request_id`, PDF `resume` (5 MB max) |

Storage, deduplication, rate limits, admin review and exports live in the
Agent360 backend and its admin console, not here.

## Deployment

The `Dockerfile` builds the site with Node and serves `dist/` from nginx on port 82
(`nginx.conf`: single-page fallback, `no-cache` pages, long-cached `/assets/`).
`VITE_*` values are build arguments: Vite bakes them in, so each environment has its own image.

| Workflow | Trigger | Image | Host |
|---|---|---|---|
| `qa_deployment_ui.yml` | push to `development` | `cliniq360/eigi-lp-qa` | `QA_EC2_HOST` |
| `production_deployment_ui.yml` | manual, `main` only | `cliniq360/eigi-lp` | `EC2_HOST` |

Each builds and pushes in GitHub Actions, copies the compose file to
`/home/ec2-user/eigi-lp-deploy` on the host, pulls the image, removes the old
agent-360 `vaani-lp` container, starts `eigi-lp` on port 3000, checks it answers,
and runs `docker image prune -af`. To roll back, re-run an earlier successful run.

Secrets: `DOCKERHUB_USERNAME`, `DOCKERHUB_PASSWORD`, `EC2_SSH_KEY`, `QA_EC2_HOST`,
`EC2_HOST`, `VITE_APP_QA_BASE_URL`, `VITE_APP_QA_STUDIO_BASE_URL`, `VITE_APP_BASE_URL`,
`VITE_APP_STUDIO_BASE_URL`, and optionally `VITE_GA_QA_ID` / `VITE_GA_ID` (analytics stays off without them).

eigi.ai is served by this repository's image, deployed from `main`.

Earlier design history and archive tags remain intact.
