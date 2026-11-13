## Summary
<!-- What changes, in plain words, and why. -->

Closes #<!-- issue number (merging into development doesn't auto-close it; close it after the merge) -->

## What stays the same
<!-- Anything a reviewer might worry about that this PR does not touch. -->

## How it was tested
- [ ] `npx tsc -b`, `npm run lint`, `npm test`
- [ ] Production build (`VITE_APP_BASE_URL=… npx vite build`)
- [ ] FDE app, if touched: `npm run typecheck`, `npm run lint`, `npx vite build --base /fde/`
- [ ] Browser checks on the served build: desktop and phone, no console errors, no sideways scroll
- [ ] Anything not run, and why:

## Reviewer actions
<!-- Secrets to add, server or DNS changes, settings to flip. "None" if none. -->

## Checklist
- [ ] Branched from `development`, PR targets `development`
- [ ] `CHANGELOG.md` updated under `## Development`
- [ ] `docs/ADR.md` updated if a real decision was made (or not needed)
- [ ] No secrets, `.env` or generated files staged
- [ ] No invented facts, numbers or claims in copy
