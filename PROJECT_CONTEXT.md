# Eigi landing page: project context

Updated 6 October 2026. This is `eigi-ai/Eigi-Landing-Revamp`, the dedicated
landing source repository. Its latest source was synced from agent-360 commit
`2da395585102795070b5bed36e2354484852e346` on `landing-revamp`.

The current marketing pages include the interactive homepage, Humans at Eigi,
Singularity Club, hiring and success stories. The homepage's former People
section is now the separate Humans page. Aman Khandelwal is co-founder and CEO;
Mrunmay Chichkhede is co-founder and CTO. The hiring roles are GTM Intern, Sherpa
(0–1 years) and Sensei (3–4 years).

The Singularity Club launches on 19 October 2026 at IIM Nagpur. Its five-field
registration form saves all five fields, event, ID and time in the existing
MongoDB database's `singularity_registrations` collection. Historical JSON entries
are migrated and verified without deleting or rewriting the archive volume.
Job applications save name, email, contact, role and a PDF résumé in the same
database's `career_applications` collection. Entries and exports remain private.

The agent backend, Studio and runtime are outside this repository. Production
still deploys from agent-360's `landing-revamp` branch; this repo has validation CI
and production integration references, but no active production deployment.
See README for local setup, tests, source mapping and operational details.

Keep the existing visual language: snow/paper backgrounds, ink text, Bricolage
Grotesque headlines, Instrument Serif accents, Geist body and Geist Mono labels.
Respect reduced motion, avoid horizontal overflow and label illustrative demos.
Do not invent team members, role compensation, locations or employment terms.
Analytics is optional and does not send submitted personal details.

Contacts: `buddy@eigi.ai`, Buddy WhatsApp `+91 92252 99611`, Studio
`https://studio.eigi.ai/`, documentation `https://docs.eigi.ai/`.

Earlier designs remain in the existing `archive/*` tags. Preserve repository
history, credentials and deployment data when making changes.
