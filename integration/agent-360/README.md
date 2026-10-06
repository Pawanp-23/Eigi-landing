# Landing revamp integration

Imported from `eigi-ai/Eigi-Landing-Revamp` at commit
`9961534` and kept as an independent React/Vite build. No Next.js conversion is
needed: the existing landing service serves static files through Nginx.

Run `npm ci && npm run check` in this directory. The landing Dockerfile builds
both the existing public application and this site. Nginx serves this site's
HTML at `/`, `/stories/`, `/humans/`, `/singularity-club/`, and `/careers/`, with its assets under `/revamp/`. All other routes,
including Explore, demos, agent views and legal documents, continue to load
the existing application and its original assets.

`VITE_APP_STUDIO_BASE_URL` uses the existing deployment setting. Optional
analytics remains disabled unless `VITE_GA_ID` is supplied. The landing
Dockerfile reads the parent `.env`, as does the existing application's build.

Manually run `production_lp_deployment.yml` with ref `landing-revamp` to deploy
only `vaani-lp`. It uses the existing landing host/environment credentials,
copies the landing Compose definition to a temporary file and pulls the image
built from that exact branch commit. It does not switch the server checkout or
restart other services. The workflow logs the previous image for rollback.


## Singularity Club registrations

The launch invitation opens on the homepage and links to `/singularity-club/`.
All five registration fields are saved by the landing container's Node service in
`singularity_registrations` in the existing MongoDB database. Records include the
event, registration ID and timestamp. The agent backend is unchanged. Success
appears only after an acknowledged majority database write; retrying
with the same email does not add another entry. No registration data is readable
through a public endpoint. The API process runs as the unprivileged nginx user.

Historical JSON registrations are migrated from the Docker volume
`eigi-singularity-registrations`, mounted at `/var/lib/eigi/singularity-registrations`.
Deployment validates all source files before migration, preserves IDs, original
registration times and details, then verifies every historical record in MongoDB.
Migration runs before and after cutover to catch registrations submitted while
the old image is still serving. It is repeatable and never rewrites or removes
the original files. Preserve the volume as a historical archive, including on
rollback. New signups are stored only in MongoDB; database backups must include
`singularity_registrations` and `career_applications`.

To repeat historical migration using existing SSH access:

```sh
docker exec vaani-lp node /opt/eigi-registration/migrate-registrations.mjs
```

The command prints source and verified counts without personal details. A
verification failure stops deployment; the original files remain intact.

Export from the landing host using existing SSH access:

```sh
docker exec vaani-lp node /opt/eigi-registration/export.mjs > singularity-club-registrations.csv
```

The CSV is read from MongoDB and includes registration time, name, contact,
email, workplace and position.
Keep exported personal details private. Only collect launch-related contact details.
The frontend shows a notice explaining their use. No email or WhatsApp messages are
sent automatically. The allowed production origins are `https://eigi.ai` and
`https://www.eigi.ai`; set `REGISTRATION_ORIGINS` explicitly for local browser tests.

Run storage, migration and HTTP checks with `npm test` in `registration/`.
Set `TEST_MONGODB_URL` to a disposable local MongoDB instance to include real
persistence, reconnection, concurrent retry and historical migration checks.


## Hiring page research (6 October 2026)

`/careers/` has three Eigi roles: GTM Intern, Sherpa (0–1 years), and Sensei
(3–4 years). Application buttons open the résumé upload form with the role preselected.
Location, compensation, internship duration and employment terms are not invented.
The descriptions adapt the research below to Eigi's brief; they do not imply
an affiliation with these companies or reproduce their hiring requirements.

- [Wispr Flow founder Tanay Kothari's UGC account](https://www.linkedin.com/posts/tankots_we-just-built-the-largest-ugc-program-ever-activity-7414700611843096576-0u6p): creator autonomy, selective recruitment, concrete hooks and rapid reuse of successful formats. He reports 500M views in 60 days, attributing the program to a 19-year-old student. The post does not identify the student or establish lead conversion or organic-only attribution. Eigi's adaptation emphasizes creator partnerships, narrative experiments and qualified interest instead of a views target.
- [OpenAI FDE role](https://openai.com/careers/forward-deployed-engineer-%28fde%29-sf-san-francisco/) and [DeployCo FDE role](https://deploy.co/careers/forward-deployed-engineer-us-new-york): customer discovery through production rollout, business outcomes, ambiguity and hands-on delivery. DeployCo also describes technical leaders who coach others. Eigi keeps its own experience bands and focuses the Sensei on production ownership and mentoring Sherpas.
- [Sierra's agent engineering explanation](https://sierra.ai/blog/meet-the-ai-agent-engineer) and [early career program](https://sierra.ai/uk/early-career-program): strong engineering plus customer/business curiosity, system integrations, agent reliability and real delivery with mentorship. Eigi's Sherpa combines product taste with implementation; Sensei brings systems judgment and coaching. Specific third-party technology stacks and employment terms are not copied into Eigi's roles.


### Hiring application storage

The Apply buttons select the role and open the form at `/careers/#apply`.
Required fields: name, email, contact number, role, and a PDF résumé up to 5 MiB.
The landing intake service stores one atomic document in `career_applications`
in the existing MongoDB database. The résumé is BSON Binary in `resume.data`;
metadata includes filename, content type, size and SHA-256. Status starts at `new`.
The UUID request ID deduplicates unchanged retries. Changed retries receive 409.
Success appears only after an acknowledged database write. There is no public
applicant-list or résumé-download endpoint. PDFs are stored as inert files and
never executed. Origin checks, rate limits and concurrency limits bound uploads.

`MONGODB_URL` and `DATABASE_NAME` use existing deployment secrets at runtime,
never in frontend assets or images. Deployment checks database connectivity
before replacing the landing container. Existing agent and Studio services
are untouched; event registration storage is preserved.

Administrators can export over SSH on the landing host:

```sh
docker exec vaani-lp node /opt/eigi-registration/applications-admin.mjs list > applications.jsonl
docker exec vaani-lp node /opt/eigi-registration/applications-admin.mjs resume APPLICATION_ID /tmp/resume.pdf
docker cp vaani-lp:/tmp/resume.pdf ./resume.pdf
```

Exports refuse to overwrite files. Keep applicant exports private. For local
integration tests set `TEST_MONGODB_URL` to a disposable MongoDB instance and run
`npm test` in `registration/`. Random test collections are cleaned up afterwards.
