# Eigi FDE

The Forward Deployed Engineer page of eigi.ai, served at **https://www.eigi.ai/fde/**.

It is its own Vite app (React 19, TypeScript, Tailwind CSS 4, shadcn/Base UI, Motion), kept apart from the
main site so its Tailwind reset never touches the other pages. It used to be a separate site at fde.eigi.ai
(repo `eigi-ai/eigi-fde`); it now lives here and ships with the main site.

## Run it

```sh
cd fde
npm ci
npm run dev          # http://localhost:5173/
```

Before a change goes in:

```sh
npm run typecheck
npm run lint
npx vite build --base /fde/     # in Git Bash: MSYS_NO_PATHCONV=1 npx vite build --base /fde/
```

## How it ships

The root `Dockerfile` builds this folder with `--base /fde/` and copies `dist/` to `/fde/` in the nginx image.
The root `nginx.conf` sends `/fde` to `/fde/`, caches `/fde/assets/`, and answers every other `/fde/` path
with this page. There is no separate deploy for it.

Because the page is served under `/fde/`, any file from `public/` must be referenced through
`import.meta.env.BASE_URL` (see the logo in `src/pages/LandingPage/index.tsx`), never as `/file`.

## Where things are

- `src/pages/LandingPage/index.tsx`: the page: header, menu, footer, and the order of the sections
- `src/pages/LandingPage/sections/EigiSections/`: the sections (hero, machine, method, team, tribe, mascots)
- `src/pages/LandingPage/sections/FAQSection/`: the questions
- `src/theme/eigi-*.css`: the page's styles; `src/main.tsx` imports them in cascade order, keep it
- `src/lib/buddy.ts`: the WhatsApp link to Buddy, the same number as the rest of eigi.ai
- `src/components/ui/`: the shadcn component kit
