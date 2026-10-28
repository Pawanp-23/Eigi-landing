# Eigi website: project context

Updated 29 October 2026. This is `eigi-ai/eigi-lp`, the source of the live site at **https://eigi.ai**
(no www). The full company context is in [`docs/handbook/CONTEXT.md`](docs/handbook/CONTEXT.md); the rules
for working here are in [`AGENTS.md`](AGENTS.md).

**What Eigi is:** Eigi gives founders and small teams AI teammates that do real work across operations,
support, sales and admin, inside the tools they already use, set up by a forward-deployed engineer (a
sherpa) who stays to improve them. Buddy is our own Eigi on WhatsApp.

**Who it's for:** founders in the US, solo or with a team under ten, pre-seed to Series A, especially
non-technical founders and service businesses.

**Pages:** the home page, Success stories, Humans at Eigi, Careers (GTM Intern, Sherpa, Sensei), Singularity
Club, and the FDE page at `/fde/` (its own app in `fde/`). Aman Khandelwal is co-founder and CEO; Mrunmay
Chichkhede is co-founder and CTO.

**How it runs:** a single-page React app served by nginx in Docker. The Careers and Singularity Club forms
post to the Agent360 (Vaani) API at `VITE_APP_BASE_URL`; this repository stores nothing. QA deploys from
`development`; production is a manual workflow from `main`.

**Open items:** the privacy, terms and data-deletion pages were served by the old agent-360 landing app
and must be restored here unchanged; AEO work (crawler-readable content, PostHog, the AI-native cookbook)
is in progress; see [`docs/ADR.md`](docs/ADR.md) and [`docs/handbook/AEO.md`](docs/handbook/AEO.md).

**Keep:** the "Summit ink" visual language (see [`docs/handbook/BRAND.md`](docs/handbook/BRAND.md)),
reduced motion, no sideways scroll, illustrative demos labelled. Never invent team members, clients,
results, compensation, locations or employment terms. Analytics never sends personal details.

**Contacts:** `buddy@eigi.ai`, Buddy on WhatsApp `+91 89560 86025`, Studio `https://studio.eigi.ai/`,
documentation `https://docs.eigi.ai/`.

Earlier designs remain in the `archive/*` tags. Preserve repository history, credentials and deployment data.
