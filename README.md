# Eigi Landing Revamp

The dedicated source repository for Eigi's current marketing pages. Synced on
6 October 2026 from `eigi-ai/agent-360`, branch `landing-revamp`, commit
`2da395585102795070b5bed36e2354484852e346`.

React 19, Vite 8, TypeScript, CSS Modules, Vitest and oxlint. Marketing source is
at the repository root; the landing-only Node intake service is in `registration/`.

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
npm --prefix registration ci
cp .env.example .env
npm run dev
```

Open `http://localhost:5173`. Static pages work without a database. To submit
forms locally, start a **disposable local MongoDB instance** at port 27017, then
run the intake service in another terminal:

```sh
npm run intake
```

Vite forwards `/api` to the intake service on `127.0.0.1:3001`. Local origins,
database name and the registration directory are configured in `.env.example`.
Never use production applicant data or production credentials for local testing.
Never commit `.env`, local registration data, database exports or résumés.
Analytics is off unless `VITE_GA_ID` is supplied.

## Checks

```sh
npm run check
npm run check:intake
# Optional real database integration test against the disposable local instance:
TEST_MONGODB_URL=mongodb://127.0.0.1:27017 npm run check:intake
```

CI runs frontend lint/tests/build and intake tests with a disposable MongoDB.

## Submission storage

Hiring applications use `career_applications` in the configured MongoDB database.
Each atomic record stores name, email, contact, selected role, submission time,
status and the uploaded PDF (BSON Binary, maximum 5 MiB). The API confirms success
only after an acknowledged write. Unchanged request retries do not add duplicate
applications. Files are private; there is no public applicant-list or résumé API.

Singularity Club registrations use `singularity_registrations` in the same
existing MongoDB database. Each record includes name, contact, email, workplace,
position, event, registration ID and time. An acknowledged majority write is
required before success, and the event/email key deduplicates retries.
Historical JSON registrations in `eigi-singularity-registrations` are migrated
and verified before and after deployment; original files remain untouched.
Preserve the volume as an archive and include both collections in database
backups. The administrator CSV export now reads MongoDB. No automatic messages
are sent by either form.

Administrative export commands are documented in
[`integration/agent-360/README.md`](integration/agent-360/README.md).

## Production integration

The live site still deploys from **`eigi-ai/agent-360`, branch `landing-revamp`**.
Pushing this dedicated repository does not deploy or change the live site.
The files in `integration/agent-360/` are reference snapshots of the production
landing Dockerfile, Nginx configuration, Compose definition and workflow. They
contain no credentials and are not active deployment workflows in this repo.

To integrate reviewed changes into agent-360:

1. Copy marketing source into `frontend/landing_page/revamp/` and intake source
   into `frontend/landing_page/registration/`, excluding `.env`, local data,
   `node_modules` and `dist`.
2. Build marketing assets with `VITE_ASSET_BASE=/revamp/` (the dedicated repo uses
   `/` by default for local development). Preserve existing agent-360 public
   routes and its landing deployment configuration.
3. Run the frontend and intake checks, then the landing-only deployment workflow
   from `landing-revamp`. Keep database secrets in the existing deployment secret
   settings; do not copy them into this repository.

Earlier design history and archive tags remain intact.
