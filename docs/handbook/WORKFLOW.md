# Workflow: issues, branches, pull requests, releases

This is the standard way every Eigi repo ships a change (it matches the LRN repo's `change-workflow`):

**issue → worktree from `development` → build and test → push → PR into `development` → review → `CHANGELOG.md` → merge commit → clean up**, and later, only with permission, **`development` → `main`**.

## The branches

```
main         ← live. Changed only through a reviewed PR from development, merged by a human, with explicit permission.
development  ← integration and the base for every PR. Changed only through reviewed PRs. Deploys to QA automatically.
feat/* fix/* ← all work, always branched from the latest development, each in its own worktree.
```

**Never** commit or push to `main` or `development` directly. **Never** open a PR against `main` for normal work. **Never** force-push.

## 1. Create a GitHub issue

State the problem, the proposed approach, and acceptance criteria. Note its number `N`: it names the branch and links the PR.

```bash
gh issue create --title "<concise title>" --label enhancement --body-file <file>
```

## 2. Create a worktree from `development`

```bash
git fetch origin development
git worktree add -b <type>/<N>-<slug> D:/worktrees/<repo>-<N>-<slug> origin/development
```

- `<type>` is `feat` or `fix`; `<slug>` is a short kebab-case summary, for example `feat/42-cookbook-template`.
- Do all the work inside that worktree. Keep worktrees on `D:`, never in the Windows Temp folder (Storage Sense deletes it).

## 3. Build and test

Match the nearby code. Then run everything that applies, and report anything you couldn't run:

- **Website (`eigi-lp`):** `npx tsc -b`, `npm run lint`, `npm test`, a production build (`VITE_APP_BASE_URL=… npx vite build`); the FDE app: `npm run typecheck`, `npm run lint`, `npx vite build --base /fde/`.
- **Browser checks:** the site served locally, then the suites in `D:\eigi-tools\t\pw` (page sweep, matrix, mobile, FDE doorway and links). Desktop 1440 px and phone 390 px, no console errors, no sideways scroll.
- **AEO checks** when relevant: fetch pages as an AI crawler (`curl -A GPTBot …`) and confirm the content is there.

Show the result to the owner locally (a preview link plus screenshots) before committing, unless they said otherwise.

## 4. Commit and push

Conventional commits that reference the issue. Stage files explicitly, never `git add -A`. Never stage `.env`, `node_modules`, `dist` or other generated folders.

```bash
git add <explicit files>
git commit -m "feat(scope): <what changed> (#N)"
git push -u origin <type>/<N>-<slug>
```

The body explains **why**, in plain words. AI-assisted commits end with the agent's co-author line.

## 5. Open a PR into `development`

Summary, what stays the same, how it was tested (with numbers), and anything the reviewer must do (secrets, server changes). Request **Mrunmay** as reviewer.

```bash
gh pr create --base development --head <type>/<N>-<slug> --title "<title>" --body-file <file>
```

## 6. Review

Self-review first (`/code-review <PR>`), fix what's confirmed, push, and note intentional non-changes in a PR comment. Then wait for the human review.

## 7. Update `CHANGELOG.md`

Under `## Development`, in the right heading (`Added`, `Changed`, `Fixed`, `Removed`), short and user-facing:

```markdown
- Added the AI-native cookbook's recipe template. (PR [#42](https://github.com/eigi-ai/eigi-lp/pull/42))
```

Include it on the PR branch before merging. Never invent PR links.

## 8. Merge into `development`, only when approved

- A **merge commit**, never squash, so the branch history stays visible: `gh pr merge <PR> --merge`.
- Merging into `development` doesn't auto-close the issue, so close it: `gh issue close N -c "Merged into development via #<PR>."`
- QA deploys automatically. **Re-test `development`** on a fresh build.

## 9. Clean up

```bash
git worktree remove D:/worktrees/<repo>-<N>-<slug>
git branch -d <type>/<N>-<slug>
git worktree prune
```

Delete the branch on GitHub too. Keep only `main`, `development` and open work.

## Release: `development` → `main`

1. Only after `development` is tested, and only with **explicit permission** for this release. Earlier permission doesn't carry over.
2. Agents may **prepare** the PR `development` → `main`, including the accumulated `CHANGELOG.md` entries with links to the PRs being promoted. **A human merges it.**
3. All checks green → merged on GitHub → test `main` on a fresh build.
4. **Production deploy** is a manual workflow, run by Aman or Mrunmay (or by us only when they say so).
5. Check the live site afterwards, including the AI-crawler view: `curl -A GPTBot https://eigi.ai/`

## Decisions: `docs/ADR.md`

When a change introduces or changes architecture, a data contract or an important trade-off, add a dated entry: context, decision, consequences, alternatives. Keep existing IDs; supersede old decisions explicitly. No filler entries.

## GitHub checks

| Workflow | When | What |
|---|---|---|
| CI · check | PRs, feature branches, development, main | lint, tests, build |
| CI · image | same | builds the Docker image and serves a page from it |
| QA deployment | pushes to development | deploys to the QA server |
| Production deployment | manual | deploys main to eigi.ai |

A red QA deployment can be the server, not the code: read the log (`gh run view <id> --log-failed`) before assuming.

## When something goes wrong

- **Something reached a shared branch the wrong way** (a direct push, a wrong merge): never rewrite history. Branch `revert/<what>` from it, `git revert` the change, open a PR, let it be reviewed and merged, then redo the change properly.
- **A test fails:** fix the cause. If the test is genuinely out of date, update it in the same PR and say why.
- **Two PRs touch the same lines:** whichever merges second brings in `development` and resolves the conflict on its own branch.
