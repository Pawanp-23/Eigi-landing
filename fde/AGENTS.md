# Eigi FDE: development guide

Instructions for AI coding assistants (Claude Code, Codex and others) and developers working on `fde/`, the
Forward Deployed Engineer page of eigi.ai. `CLAUDE.md` imports this file, so edit this one. Read `README.md`
first for how the page is built and shipped.

## Rules

- This folder is part of the eigi.ai repository (`eigi-ai/eigi-lp`). The root [`AGENTS.md`](../AGENTS.md) and
  [`docs/handbook/WORKFLOW.md`](../docs/handbook/WORKFLOW.md) apply: issue, worktree from `development`,
  `feat/<N>-<slug>`, PR into `development`, review, changelog, merge commit. Never push to `development` or `main`.
- Ask before deleting source or assets, rewriting history, force-pushing, merging, publishing or deploying.
  A passing local build does not authorize a deploy.
- The page is served under `/fde/`. Reference files from `public/` through `import.meta.env.BASE_URL`, and
  check a change with `npx vite build --base /fde/`, not only `npm run dev`.
- Keep the stylesheet order in `src/main.tsx`: it is an intentional cascade.
- Keep light/dark themes, reduced motion and the pause control working.
- Contact buttons go to Buddy on WhatsApp through `src/lib/buddy.ts`; give each one its own `ref`.
- Fonts are self-hosted (`@fontsource`), the same families as the main site. Do not add font CDNs.
- Do not invent clients, endorsements, staff, project counts or results. Label concepts honestly.
- Do not hand-edit or commit `node_modules/`, `dist/`, environment files, logs or caches.

## Placement

- Page composition, navigation and copy: `src/pages/LandingPage/index.tsx`
- Sections: a named folder under `src/pages/LandingPage/sections/` with an `index` entry point
- Hooks: `src/hooks/`; framework-free helpers: `src/lib/`
- Product-agnostic UI primitives: `src/components/ui/` (reuse one before adding another)
- Styles: `src/theme/`, imported from `src/main.tsx`; Tailwind setup and tokens: `src/index.css`
- Use the `@/` alias for shared imports and short relative paths inside a section

## Conventions

- kebab-case module files, PascalCase components; keep a file's JS or TS language as it is
- semantic HTML, keyboard and focus support, accessible labels
- use the configured formatter (`npm run format`) only when formatting is in scope, and review its diff
- no new dependency for something the current stack already does

## Validation

```sh
npm run typecheck
npm run lint
npx vite build --base /fde/
```

Then check the page served under `/fde/` together with the main site:
every file loads from `/fde/`, no console errors, no sideways scroll on a phone.
