# Eigi_ai — Forward Deployed Engineer

An interactive FDE website with a pointer-responsive pixel hero, light/dark themes, scroll-driven AI capability cards, floating expertise cards, and engineering-discipline sections.

## Local development

Requires Node.js **22.13.0 or newer**, npm, and **Git LFS**.

```sh
git lfs install
git clone https://github.com/Pawanp-23/eigi-ai-fde.git
cd eigi-ai-fde
npm ci
npm run dev
```

Open the local URL printed by the development server (normally `http://localhost:5173`).

## Validation and production build

```sh
npm run typecheck
npm run build
```

`npm start` previews the generated static production build after `npm run build`. It does not publish the website.

## Technology

- React 19, TypeScript and Vite
- Three.js for the interactive scenes
- Motion for scroll effects and transitions
- Tailwind CSS and Base UI components
- Static Vite build output served by nginx from a Docker image

The project follows the same conventional Vite `src/` organization as Eigi School.

## Project structure

- `src/pages/LandingPage/index.tsx` — page composition and navigation
- `src/pages/LandingPage/sections/EigiSections/` — active sections, styled after the main [eigi.ai](https://eigi.ai/) site
- `src/theme/eigi-clean.css` — active stylesheet and design tokens (warm paper, neutral black ink — no green tint — outlines, offset shadows, Bricolage Grotesque / Instrument Serif / Geist)
- `src/theme/eigi-motion.css` — motion layer (entrances, live status cues, hover feedback). It is disabled by `prefers-reduced-motion` and by the visitor-facing pause control
- `src/theme/eigi-scroll.css` — scroll-driven reveals: Approach word scrub on the ink panel, stacking Disciplines cards (covered cards collapse to header tabs), Building blocks switching on
- `src/theme/eigi-engagement.css` and `sections/EigiSections/engagement.tsx` — hero "FDE engagement · live view": engineers move through Embed → Connect → Build → Evaluate → Deploy while each stage fills in, ending LIVE (illustrative content)
- `sections/EigiSections/mascot-parade.tsx` and `src/theme/eigi-mascots.css` — hero mascots (original chibi engineers) that play one act at a time in a fixed order: sit on the main button, press next on the stage card, poke its tag, peek around it, and walk the engagement card to check its status
- `sections/EigiSections/rope-climber.tsx` — a builder mascot on a rope from the navbar: twists side to side around the rope (±30°, never edge-on) as the page scrolls, hops onto the "Talk to Buddy" button at the end, and climbs back up when scrolling up (hidden on phones)
- `src/hooks/useScrollFrame.ts` — shared rAF scroll measurement used by the scroll sections
- `src/pages/LandingPage/sections/` — page sections organized in named folders with `index` entry points
- `src/pages/LandingPage/sections/HeroSection/` — active and retained hero variants
- `src/pages/LandingPage/sections/FrontierSection/`, `ExpeditionSection/` — Three.js scenes and renderers
- `src/components/common/ScrollDetail/` — shared scroll effects used by page sections
- `src/hooks/usePageMotion.jsx` — landing-page motion orchestration
- `src/components/ui/` — reusable Base UI and Shadcn-style primitives
- `public/` — favicon, model, texture and asset credits

## Website and content

[Existing hosted website](https://eigi-ai-studio.pawanpatil2305.chatgpt.site/)

Pushing to `main` runs two GitHub Actions workflows: `ci.yml` validates types and builds with advisory lint reporting, and `production_fde_deployment.yml` builds the Docker image, pushes it to Docker Hub, and deploys it to EC2.

The contact links use `buddy@eigi.ai`. The team section shows eigi's Sherpas (names, roles and lines from eigi.ai/humans) as hanging ID badges with original illustrated avatars; there are no photos. Capability examples and the engagement view are illustrative, not client endorsements.

The site builds for the domain root by default. To serve it under a sub-path such as `/fde/`, build with `vite build --base /fde/`; asset paths follow `import.meta.env.BASE_URL`.

Motion controls and reduced-motion preferences provide simpler presentations. WebGL is required for the full 3D experience.

## Assets and configuration

Third-party model and texture attribution is recorded in [public/credits.txt](public/credits.txt). Preserve those credits when redistributing the assets.

Keep credentials in ignored local environment files. Dependencies, generated build output, local tool state, and environment files are excluded from Git.

## Repository organization and release notes

- `src/theme/` — `eigi-clean.css` is the active stylesheet; the previous dark-theme section styles remain unimported for comparison and rollback
- `src/pages/LandingPage/sections/HeroSection/scroll-morph-hero.tsx` — interactive AI capability cards
- `src/pages/LandingPage/sections/HeroSection/signal-hero.tsx` — default pixel hero
- `public/media/` — active alternate video hero assets
- `src/theme/archive/media/` — superseded, unimported media preserved with Git LFS and excluded from the build
- `docs/PRODUCTION.md` — release process, validation status, and remaining limitations
- `.github/workflows/ci.yml` — pull request and main branch validation
- `.github/workflows/production_fde_deployment.yml` — Docker image build, push, and EC2 deployment

See [production handoff](docs/PRODUCTION.md) before deploying. See [design specification](docs/design.md) for design history.
