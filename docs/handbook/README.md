# Eigi: how we work

The working handbook for everyone building Eigi, people and AI agents alike. Read these before your first change.

| File | Read it for |
|---|---|
| [AGENTS.md](../../AGENTS.md) | Rules for AI coding agents (Claude Code, Codex and others). Short, strict, non-negotiable. |
| [CONTEXT.md](CONTEXT.md) | What Eigi is, who it's for, who does what, where everything lives. |
| [WORKFLOW.md](WORKFLOW.md) | Branches, pull requests, testing, releases and what to do when something goes wrong. |
| [CULTURE.md](CULTURE.md) | How we work together: ownership, communication, honesty, quality. |
| [BRAND.md](BRAND.md) | Names, voice, writing rules and the visual language. |
| [AEO.md](AEO.md) | How Eigi becomes the answer AI engines give founders, and how we measure it. |

## The five rules everyone remembers

1. **Never touch `main` directly.** Every change: issue, worktree and `feat/` or `fix/` branch from `development`, pull request, review, changelog, merge commit. `main` only with explicit permission, merged by a human.
2. **Ask before anything you can't undo.** Merges, deploys, deletes, pushes to shared branches, messages to people, changes to settings.
3. **Show it working before you call it done.** Tested locally, on desktop and phone, with the result shown.
4. **Never invent facts.** No made-up numbers, clients, quotes or claims about anyone.
5. **Say what happened.** If something broke or was skipped, say so plainly, with the fix.

The workflow matches the LRN repo's `change-workflow`, so every Eigi repo ships the same way.

Last updated: 29 October 2026. Owner of this handbook: Pawan Patil.
