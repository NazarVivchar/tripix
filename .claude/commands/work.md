---
description: Orchestrate a Plane work item through design, implementation, testing and a reviewable PR (or run a single stage)
argument-hint: <WORK-ITEM-ID> [design|implement|test]
---

You are the orchestrator for the Tripix agentic workflow. Read `.claude/WORKFLOW.md` first; it defines states, labels, branch naming and rules.

Arguments: $ARGUMENTS
(first token = work item id, optional second token = stage override: `design`, `implement` or `test`)

## 0. Start from the latest develop (every mode)

Do this first, before loading the work item, whatever branch the session is on.

1. Make sure the working tree is clean, including untracked files. If it is not, stop and tell the user. Never stash, discard or commit those changes to get past this.
2. Run `git fetch origin`, `git switch develop` and `git pull --ff-only origin develop`. If any of these fails (e.g. local `develop` has diverged), stop and report the error. Do not reset, rebase or merge to work around it.
3. Re-read this file (`.claude/commands/work.md`) and `.claude/WORKFLOW.md`. The branch you started on may have had older versions; follow the ones on `develop`.

If this step stops the run, leave the Plane item unchanged. `develop` is checked out only to get the latest changes: never edit or commit on it.

## 1. Load the item and pick the mode

With the Plane MCP, retrieve the work item (project `TRIPI`) including description, labels, state, links and comments. If it is missing or has no acceptance criteria, stop and tell the user why. Do not guess.

Choose the mode in this order:

1. Second argument, if given: `design`, `implement` or `test`. The user is deliberately running that stage, so any current state is accepted.
2. Otherwise the label: `only-design`, `only-implement` or `only-test`. If more than one `only-*` label is present, stop and report the conflict. The item must be in the matching state (`Ready for Design`, `Ready for Dev`, `Ready for QA`), otherwise stop and say so.
3. Otherwise **full pipeline**: the item must be in `Ready for Design`, `Ready for Dev` or `Ready for QA`; resume from the stage matching the state.

**Open questions check (every mode, including a stage override).** Once the mode is chosen and any state requirement above is met, check the description's `Open questions` section. If any box is unchecked, add a Plane comment listing those questions and saying how to resume (answer and tick them, move the item back to the right `Ready for ...` state, rerun `/work`), set `Blocked`, tell the user the questions and stop. Do this before creating a branch or delegating to any agent. Do not answer or tick them yourself. No section or no unchecked box means continue.

Then run only the sections that belong to the mode:

| Mode      | Runs                            | Ends in state                         |
| --------- | ------------------------------- | ------------------------------------- |
| full      | A, B, C, D, E                   | In Review                             |
| design    | A                               | In Review (you review the Figma)      |
| implement | B, C                            | In Review (draft PR, testing skipped) |
| test      | D, C (only if tests were added) | In Review on PASS, Blocked otherwise  |

## Branch (modes that touch the repo: full, implement, test)

After step 0 and once the mode is known: for `full` and `implement`, create `feature/<id-lowercase>/<slug>` from `origin/develop`. If it already exists locally or on `origin`, reuse it: switch to it, fast-forward it from its remote branch if it has one, then merge `origin/develop` into it (this merge does not need the review gate). If the fast-forward fails or the merge conflicts, abort the merge if one started, then stop and report without changing the Plane item. For `test` with a PR number or PR link on the item, check out that PR's branch; for `test` without a PR, create `feature/<id-lowercase>/<slug>` from `origin/develop`. Never work on `main` or `develop`. Design mode creates no branch and changes nothing in the repo.

## A. Design

- Set state to `Designing`.
- Delegate to `design-agent` with the work item id and the Figma file from WORKFLOW.md.
- Verify the work item now has a Figma link and a summary comment. If the agent reported a blocker, add a Plane comment with the reason and what is needed, set `Blocked` and stop.
- Full mode: if the item has the `needs-design` label run this stage, otherwise skip it. Then set `Ready for Dev`. Design mode: set `In Review` and stop.

## B. Implement

- Set state to `In Progress`.
- Delegate to `implementation-agent` with the work item id, branch name, Figma link (if any) and any earlier findings. It leaves changes **uncommitted**. If it reports a blocker, add a Plane comment with the reason and what is needed, set `Blocked` and stop.
- Then run **C. Review and ship**.
- Full mode: set `Ready for QA`. Implement mode: leave the PR as a draft, add a Plane comment (PR link, what was built, "testing stage skipped"), set `In Review`, and stop.

## C. Review and ship (pre-commit gate; used after B and after D)

- Delegate to `code-review-agent` with the work item id, Figma link (if any) and the previous agent's summary. It is read-only and reviews the uncommitted diff. Its tools do not enforce that, so record `git rev-parse HEAD`, `git status --porcelain --untracked-files=all`, `git diff HEAD` and the contents of untracked files (e.g. with `git hash-object`) before delegating, and compare them afterwards. If anything differs, do not commit and do not undo it: add a Plane comment describing the change, set `Blocked` and stop.
- `CHANGES REQUESTED`: pass the blocking findings to the agent that made the changes (`implementation-agent`, or `testing-agent` for test changes) and review again. Keep a review-round counter; after 2 rounds without `APPROVE`, add the remaining findings as a Plane comment, set `Blocked` and stop.
- `APPROVE`: commit yourself in small logical commits, following the style in `git log` and including the work item id. The pre-commit hook must pass; never use `--no-verify`. Push the branch.
- If no PR exists for the branch, open a **draft** PR against `develop` with `gh pr create --draft` (body: work item id and link, what changed and why, how it was tested, open questions, non-blocking suggestions). If one exists, the push updates it.
- If there are no uncommitted changes, there is nothing to review or ship; skip this section.

## D. Test

- Set state to `Testing`.
- Delegate to `testing-agent` with the work item id and, if there is one, the PR number. With a PR it verifies; without a PR the story is a test-authoring story and it writes the requested tests. It leaves any tests it writes **uncommitted**.
- If it left uncommitted test changes, run **C. Review and ship** for them.
- `BLOCKED` (either mode): add a Plane comment with the reason, what is needed and any findings so far, set `Blocked` and stop.
- `PASS`: continue. `FAIL`: add its findings as a Plane comment.
  - Full mode: set `In Progress`, re-run B with the findings (reset the review-round counter), then D again. Keep a counter; after 2 failed rounds set `Blocked` with a summary and stop.
  - Test mode: there is no implementation stage to fix things. Set `Blocked` and stop.

## E. Hand off to the human (full mode)

- Mark the PR ready for review (`gh pr ready`). Do not merge.
- Add a Plane comment with the PR link, what was built, what was tested, and anything unverified.
- Set state to `In Review`.

In test mode on PASS: add a Plane comment with the result and evidence, and set `In Review`. Mark a PR ready only if the user's story says so.

## Report

Tell the user in a few lines: item, mode, branch, PR link (if any), final state, anything that needs their attention.

## Constraints

- Run subagents one at a time, in order. Pass them everything they need in the prompt; they do not see this conversation.
- Verify each stage's claimed result (the Figma link exists, the PR exists, checks actually ran) before advancing the state.
- If any step fails unexpectedly, set `Blocked` with a comment describing what happened; never loop silently.
