# Eigi: context

## What Eigi is

> Eigi gives founders and small teams AI teammates that do real work across operations, support, sales and admin, inside the tools they already use, set up by a forward-deployed engineer who stays to improve them.

- **An Eigi** is an AI teammate with its own computer: browser, inbox, sheets, Slack, WhatsApp, even the phone. It works where the business already works, and **asks before it acts**: anything with the founder's name or money on it waits for their approval.
- **Sherpas** are our forward-deployed engineers (FDEs). They learn how a business works, find the repetitive work worth solving first, build the first workflow in the real tools, test it with the team, and stay to improve it. Four camps: find the starting point, build around the business, make it second nature, keep moving forward.
- **Buddy** is our own Eigi, on WhatsApp (+91 89560 86025) and email (buddy@eigi.ai). It's the quickest way to start a conversation with us.
- **Sensei** is the FDE engineering lead role.
- **Eigi Studio** (studio.eigi.ai) is the product side.

## Who it's for (ICP)

- Founders in the **US**, **solo or with a team under ten**, **pre-seed to Series A**, who want to stay lean.
- Strong signals: just raised or joined an accelerator, just launched, about to hire a first ops, support or engineering person, talk openly about AI-native ways of working.
- Sweet spot: **non-technical founders** and **service-heavy businesses** (agencies, clinics, consultancies).
- Tone for them: US English, USD, founder language (runway, raise, launch).
- A revised ICP is being prepared by Aman and Rashmin; when it lands, it replaces this section.

## People

| Person | Role | Owns |
|---|---|---|
| Aman Khandelwal | Co-founder & CEO | Direction, approvals, company facts, budget |
| Mrunmay Chichkhede | Co-founder & CTO | Infrastructure, servers, deploys, code review, access |
| Rashmin Chaudhari | Chief of Staff | GTM, ICP, keeping the tribe moving |
| Pawan Patil | FDE | The eigi.ai website and the FDE page; **owner of AEO** |
| The sherpas | FDEs | Client work; verify cookbook recipes |

## Where things live

| Thing | Where |
|---|---|
| Website code | GitHub `eigi-ai/eigi-lp` (private) |
| Live site | **https://eigi.ai** (no www; www redirects to it) |
| FDE page | eigi.ai/fde/, a page of this site (`src/pages/Fde/`). The old standalone app in `fde/` is no longer built. |
| Old Agent360 app | GitHub `eigi-ai/agent-360` (private). Hosted the previous site's legal pages. **Do not change without permission.** |
| Branches | `main` (live), `development` (integration), `feature/*` (all work) |
| Deploys | QA deploys automatically from `development`; production is a manual workflow from `main`, run by Aman or Mrunmay |
| Analytics | PostHog (US cloud), through our own `/ingest` proxy; GA4 code exists but has no key |
| Search | Google Search Console and Bing Webmaster Tools for eigi.ai |
| Local copies | `D:\EIGI-LANDING` and task worktrees `D:\eigi-*`; test tools in `D:\eigi-tools` |

## The website stack

- React 19, Vite 8, TypeScript, CSS Modules, React Router 7, Vitest, oxlint.
- Nginx serves the built site in Docker; the FDE app is built separately and served under `/fde/`.
- Commands: `npm run dev`, `npm run check` (lint + tests + build), `npm test`. A production build needs `VITE_APP_BASE_URL`.
- Analytics switch on only with their keys: `VITE_POSTHOG_KEY`, `VITE_GA_ID`.

## What's in motion (late October 2026)

- **AEO** (owned by Pawan): making eigi.ai readable by AI engines, the AI-native cookbook, a manual AI visibility tracker, and outreach to the sites AI cites. See AEO.md.
- **PostHog**: set up on the US cloud; settings need an Admin; the key goes into GitHub secrets.
- **Legal pages**: privacy, terms and data deletion must be restored unchanged from `agent-360`.
