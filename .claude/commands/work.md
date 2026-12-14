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
2. Note the commit you are on (`git rev-parse HEAD`). Then run `git fetch origin`, `git switch develop` and `git pull --ff-only origin develop`. If any of these fails (e.g. local `develop` has diverged), stop and report the error. Do not reset, rebase or merge to work around it.
3. Run `git diff --name-only <noted commit> HEAD -- .claude/commands/work.md .claude/WORKFLOW.md` and re-read only the files it lists: the branch you started on had different versions, so follow the ones on `develop`. If it lists nothing, what you have already loaded is current.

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
| design    | A                               | In Review (you review the design)     |
| implement | B, C                            | In Review (draft PR, testing skipped) |
| test      | D, C (only if tests were added) | In Review on PASS, Blocked otherwise  |

## Branch (every mode)

After step 0 and once the mode is known: for `full`, `implement` and `design`, create `feature/<id-lowercase>/<slug>` from `origin/develop`. If it already exists locally or on `origin`, reuse it: switch to it, fast-forward it from its remote branch if it has one, then merge `origin/develop` into it (this merge does not need the review gate). If the fast-forward fails or the merge conflicts, abort the merge if one started, then stop and report without changing the Plane item. For `test` with a PR number or PR link on the item, check out that PR's branch; for `test` without a PR, create `feature/<id-lowercase>/<slug>` from `origin/develop`. Never work on `main` or `develop`. In design mode the branch exists so that a changed `design/Tripix.fig` can be committed; if the branch has no commits beyond `origin/develop`, open no PR and switch back to `develop`. Delete the branch only if this run created it and it has no commits beyond `origin/develop`; a reused branch is always kept. Say in the report which branch is left checked out.

## Run budget (every mode)

One `/work` run is one pass. A testing `FAIL` ends the run: never send it back to implementation in the same run.

| Agent                | Most runs in one `/work` run                                                             |
| -------------------- | ---------------------------------------------------------------------------------------- |
| design-agent         | 1                                                                                        |
| implementation-agent | 2: the implementation, plus one fix after review                                         |
| testing-agent        | 1 test run, plus one fix to tests it wrote, after their review                           |
| code-review-agent    | 2 per review gate (a review and one re-review). Gates: implementation changes, new tests |

Starting an agent and resuming one (`SendMessage`) both count. Continuing an agent that was cut off before it reported does not. Never reset a count. If the next step needs a run that the budget does not allow, add a Plane comment with the open findings and how to resume, set `Blocked`, tell the user and stop. Only the user can start another run.

**Rework the user asks for** after a run has ended or while it is running: first say what will change and which agents will run, then wait for the go-ahead (a request that already says to go ahead after seeing this counts). One go-ahead allows one new pass with the same budget.

## A. Design

- Run the one-open-branch check from "Design files in Git" in `.claude/WORKFLOW.md`: if another open branch or PR (not this item's own) changes `design/Tripix.fig`, add a Plane comment naming it, set `Blocked` and stop. Do this before the state change and before delegating.
- Set state to `Designing`.
- Delegate to `design-agent` with the work item id and the design file paths from WORKFLOW.md (the OpenPencil app must have them open from the repo paths; if `list_documents` does not show one, open it with `open_document`). It may change `design/Tripix.fig` only, saves it in OpenPencil before reporting and does not run Git.
- Whatever it reports (`DONE` or `BLOCKED`), check `git status --porcelain --untracked-files=all`: only `design/Tripix.fig` may be changed, and `design/shadcn-kit.fig` must be unchanged (`git rev-parse origin/develop:design/shadcn-kit.fig` equals `git hash-object design/shadcn-kit.fig`). If anything else changed, do not commit; add a Plane comment, set `Blocked` and stop. Do not undo it.
- If `design/Tripix.fig` changed, put it back on local variables before committing (this also applies when the agent reported `BLOCKED`):
  1. Close it in OpenPencil, which must not have the file open while it is written: find the document for this checkout's `design/Tripix.fig` with `list_documents`, call `close_document` on it without an `unsaved` option, and confirm that it is gone. If it cannot be closed this way, ask the user to close it and wait. If you cannot ask, treat this as a failure.
  2. Run `npm run design:fix`, then `npm run design:check` (run `npm ci` first if the packages are not installed). Keep the output of the first: its `Added variables` line names what it added.
  3. If closing or either command fails, do not commit the file. Leave it in the working tree (never discard it), add a Plane comment naming the problem (the command's message), every variable added (by the design agent and by `design:fix`), the branch, that the file is uncommitted there and how to resume (the next run stops on an unclean working tree, so first fix the problem with the file closed in OpenPencil, run `npm run design:fix` and `npm run design:check` until both pass, commit and push the file on that branch, then move the item back to the right `Ready for ...` state and rerun `/work <ID>`). Then set `Blocked`, tell the user and stop.
  4. Repeat the `git status` check above. If `design:fix` added variables, add a Plane comment listing them.
  5. Reopen `design/Tripix.fig` with `open_document` and confirm that `list_documents` shows it, so that later stages can read the design.
- If `design/Tripix.fig` changed and passed, commit it yourself on the feature branch (message with the work item id, in the style of `git log`; a binary file, so it skips the code review gate) and push the branch. This also applies when the agent reported `BLOCKED`: keep the changes, never discard them, and commit them once `design:check` passes. Full mode: do not open the PR here unless implementation will not run; the file becomes part of the story's PR, which is opened as described in C or, if C is skipped, before E.
- Design mode, whether or not this run changed the file: if the branch has commits beyond `origin/develop` (such as a `design/Tripix.fig` committed by hand after a failed run) and no PR, push it and open a draft PR against `develop` (`gh pr create --draft`; body: work item id and link, the design summary, and that the `.fig` file is binary and cannot be merged). Leave the working tree clean.
- Verify the work item now has a summary comment naming the design file, page and frames. If the agent reported a blocker, add a Plane comment with the reason and what is needed (and the PR or branch holding any kept design changes), set `Blocked` and stop.
- Full mode: if the item has the `needs-design` label run this stage, otherwise skip it. Then set `Ready for Dev`. Design mode: set `In Review` and stop (if the branch has no commits beyond `origin/develop`, no PR remains, nor a branch this run created).

## B. Implement

- Set state to `In Progress`.
- Before delegating: if the story needs a new library or naming convention that neither it nor the repo's docs define, ask the user to decide. If you cannot ask, add a Plane comment, set `Blocked` and stop.
- Delegate to `implementation-agent` with the work item id, branch name, design reference (file, page and frames, if any) and any earlier findings (on a resumed run, the latest review and test findings from the Plane comments). It leaves changes **uncommitted**. If it reports a blocker, add a Plane comment with the reason and what is needed, set `Blocked` and stop.
- Then run **C. Review and ship**.
- Full mode: set `Ready for QA`. Implement mode: leave the PR as a draft, add a Plane comment (PR link, what was built, "testing stage skipped"), set `In Review`, and stop.

## C. Review and ship (pre-commit gate; used after B and after D)

- Delegate to `code-review-agent` with the work item id, design reference (if any) and the previous agent's summary. It cannot review a binary `.fig` file, so design changes are committed and checked in A, before this gate, and the gate reviews the code diff only. It is read-only and reviews the uncommitted diff. Its tools do not enforce that, so record `git rev-parse HEAD`, `git status --porcelain --untracked-files=all`, `git diff HEAD` and the contents of untracked files (e.g. with `git hash-object`) before delegating, and compare them afterwards. If anything differs, do not commit and do not undo it: add a Plane comment describing the change, set `Blocked` and stop.
- `CHANGES REQUESTED`: pass the blocking findings to the agent that made the changes (`implementation-agent`, or `testing-agent` for test changes) and review once more. If the re-review is not `APPROVE`, add the remaining findings as a Plane comment, set `Blocked` and stop.
- A finding that would make documented steps or required behaviour fail must be fixed even if the verdict is `APPROVE` or the reviewer calls it optional. That fix uses the same single fix and re-review, not an extra one. If they are already used, set `Blocked` as above.
- `APPROVE`: commit yourself in small logical commits, following the style in `git log` and including the work item id. The pre-commit hook must pass; never use `--no-verify`. Push the branch.
- If no PR exists for the branch, open a **draft** PR (also when this section is skipped for lack of uncommitted changes, as long as the branch has commits beyond `origin/develop`, such as design-only commits from A; E must never find no PR) against `develop` with `gh pr create --draft` (body: work item id and link, what changed and why, how it was tested, open questions, non-blocking suggestions). If one exists, the push updates it.
- If there are no uncommitted changes, there is nothing to review or ship; skip this section.

## D. Test

- Set state to `Testing`.
- Delegate to `testing-agent` with the work item id and, if there is one, the PR number. With a PR it verifies; without a PR the story is a test-authoring story and it writes the requested tests. It leaves any tests it writes **uncommitted**.
- If it left uncommitted test changes, run **C. Review and ship** for them.
- `BLOCKED` (either mode): add a Plane comment with the reason, what is needed and any findings so far, set `Blocked` and stop.
- `PASS`: continue. `FAIL`: add its findings as a Plane comment.
  - Every mode: set `Blocked`, tell the user the findings and stop. Do not run implementation or testing again. In the comment, say how to resume: move the item to `Ready for Dev` and rerun `/work <ID>`, or run `/work <ID> implement` and later `/work <ID> test` to go one stage at a time.

## E. Hand off to the human (full mode)

- If no PR exists yet (nothing was left for C to ship), open the draft PR first, as in C. Then mark the PR ready for review (`gh pr ready`). Do not merge.
- Add a Plane comment with the PR link, what was built, what was tested, and anything unverified.
- Set state to `In Review`.

In test mode on PASS: add a Plane comment with the result and evidence, and set `In Review`. Mark a PR ready only if the user's story says so.

## Report

Tell the user in a few lines: item, mode, branch, PR link (if any), final state, anything that needs their attention.

## Constraints

- Run subagents one at a time, in order. Pass them everything they need in the prompt; they do not see this conversation.
- If the user skips or only partly answers a question that affects the work, ask it again. Do not infer the answer from another one.
- When only documentation changed since the last test, test only the affected acceptance criteria, and state which results carry over and from which commit.
- Verify each stage's claimed result (the design summary exists, the PR exists, checks actually ran) before advancing the state.
- If any step fails unexpectedly, set `Blocked` with a comment describing what happened; never loop silently.
