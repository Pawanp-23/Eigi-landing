# Landing revamp integration

Imported from `eigi-ai/Eigi-Landing-Revamp` at commit
`9961534` and kept as an independent React/Vite build. No Next.js conversion is
needed: the existing landing service serves static files through Nginx.

Run `npm ci && npm run check` in this directory. The landing Dockerfile builds
both the existing public application and this site. This site is a single-page app:
Nginx serves its one `revamp/index.html` at `/`, `/stories/`, `/humans/`, `/singularity-club/`
and `/careers/`, and its router picks the page. Assets load from `/revamp/`. All other routes,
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


## Form submissions

The Singularity Club registration and careers application forms post to the
Agent360 API at `VITE_APP_BASE_URL` (`/v1/events/{slug}/registrations` and
`/v1/careers/openings/{slug}/applications`). The landing container serves static
files only: no Node process, no database credentials. Registrations and
applications are reviewed and exported in the Agent360 admin console.

The historical `eigi-singularity-registrations` Docker volume and the old
`singularity_registrations` / `career_applications` collections are not touched by
this image; migrate them into Agent360 before retiring the old intake service.


## Hiring page research (6 October 2026)

`/careers/` has three Eigi roles: GTM Intern, Sherpa (0–1 years), and Sensei
(3–4 years). Application buttons open the résumé upload form with the role preselected.
Location, compensation, internship duration and employment terms are not invented.
The descriptions adapt the research below to Eigi's brief; they do not imply
an affiliation with these companies or reproduce their hiring requirements.

- [Wispr Flow founder Tanay Kothari's UGC account](https://www.linkedin.com/posts/tankots_we-just-built-the-largest-ugc-program-ever-activity-7414700611843096576-0u6p): creator autonomy, selective recruitment, concrete hooks and rapid reuse of successful formats. He reports 500M views in 60 days, attributing the program to a 19-year-old student. The post does not identify the student or establish lead conversion or organic-only attribution. Eigi's adaptation emphasizes creator partnerships, narrative experiments and qualified interest instead of a views target.
- [OpenAI FDE role](https://openai.com/careers/forward-deployed-engineer-%28fde%29-sf-san-francisco/) and [DeployCo FDE role](https://deploy.co/careers/forward-deployed-engineer-us-new-york): customer discovery through production rollout, business outcomes, ambiguity and hands-on delivery. DeployCo also describes technical leaders who coach others. Eigi keeps its own experience bands and focuses the Sensei on production ownership and mentoring Sherpas.
- [Sierra's agent engineering explanation](https://sierra.ai/blog/meet-the-ai-agent-engineer) and [early career program](https://sierra.ai/uk/early-career-program): strong engineering plus customer/business curiosity, system integrations, agent reliability and real delivery with mentorship. Eigi's Sherpa combines product taste with implementation; Sensei brings systems judgment and coaching. Specific third-party technology stacks and employment terms are not copied into Eigi's roles.
