---
name: tripix-commit-pr
description: Branch, commit, sync, combine commits and open pull requests in Tripix. Use when asked to create a branch, commit, push, squash or open a PR, for a Plane work item (TRIPI-N) or foundational work.
---

# Tripix commits and PRs

Do only the steps that were asked for. A request to commit does not include pushing or opening a PR.
Never commit on or push to `main` or `develop`, and never merge a PR.
During `/work`, `.claude/WORKFLOW.md` and `.claude/commands/work.md` also apply, including the review gate before any commit.

## Branch

- Work item: `feature/<work-item-id-lowercase>/<short-slug>`, e.g. `feature/tripi-12/flight-search`.
- No work item: `foundational/<short-slug>`.
- Run `git fetch origin`, then `git switch --no-track -c <branch> origin/develop`. Reuse the branch if it exists.
- If the current branch has commits that are not on `origin/develop`, tell the user they will not be on the new branch.
- If a work item ID is given, read the item in Plane and check that it matches the changes.

## Commit

- Check `git status` and the diff, including unstaged changes. Do not commit secrets.
- Subject: `[TRIPI-N] <summary>` or `[FOUNDATIONAL] <summary>`. Follow the style in `git log`, e.g. `[TRIPI-8] Added Angular skills`.
- End the message with the attribution lines supplied by the current session, if any.
- Never use `--no-verify`. The pre-commit hook runs `lint-staged` (ESLint and Prettier) and can change staged files, so check the resulting commit.

## Sync before a PR

1. `git fetch origin`
2. If the branch is behind `origin/develop`, merge `origin/develop` into it.
3. Check `git diff --stat origin/develop...HEAD`. It should list only this work's files.

If a dependency branch was merged into this one and its PR then landed under a new hash (squash or rebase merge), its files stay in the diff until `origin/develop` is merged in.

## Combine commits (only when asked)

Requires a clean working tree and a branch that is 0 commits behind `origin/develop` (sync first).
If the branch has been pushed, explain that history will be rewritten and get confirmation. Push with `--force-with-lease`.

```bash
git branch backup/<work-item-id-or-slug>
git reset --soft origin/develop
git commit
git diff backup/<work-item-id-or-slug> HEAD
```

The last command should print nothing, or only changes made by the hook. Check any such changes. If the commit fails, the changes stay staged and the backup keeps the old commits. Delete the backup only when the user agrees.

## Pull request

- Run `npm exec nx format:check` and the affected checks (`npm exec nx affected -- -t lint test build`). Report any failures.
- Push with `git push -u origin <branch>`.
- If the branch has no PR, run `gh pr create --draft --base develop`. If it has one, the push updates it.
- Title: same format as the commit subject.
- Body: work item ID and link (if any), what changed and why, how it was tested, open questions, non-blocking suggestions. State what was not tested. End with the PR attribution line supplied by the current session, if any.
