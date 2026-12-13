# Agentic workflow (Plane -> Design -> Implementation -> Testing -> PR)

Started manually with `/work <WORK-ITEM-ID>` (e.g. `/work TRIPI-12`) from a Claude Code session in this repo.
The `/work` command is the orchestrator; it delegates to three subagents in `.claude/agents/`.
Plane is the source of truth: agents read the story from Plane and write results back as comments, links and state changes.

## Config

- Plane project: `Tripix` (identifier `TRIPI`, id `455face2-22c2-472f-be36-2967ab2433a2`)
- Design tool: OpenPencil (`.fig` files), reached through the open-pencil MCP server, which needs the OpenPencil app open with the file loaded. The earlier Figma files are no longer used.
- Tripix design file (OpenPencil; all screens are designed here; the design agent blocks the item if it is missing): `design/Tripix.fig` (in the repo; the only design file agents may change)
- shadcn kit (OpenPencil, reference for shadcn components and default theme variables): `design/shadcn-kit.fig` (in the repo; read only). Components are inserted from the app's `shadcn/ui` library, not copied from this file
- The OpenPencil app must open both files from the repo paths above (`design/...` in this checkout), not from copies elsewhere, so that saved changes land in the working tree. The files are plain Git files (no Git LFS, both are under 50 MB); use Git LFS only for a design file larger than 50 MB.
- Other links live on the "Links and resources" page under the PRD in Plane; update this section when a link there changes.
- Integration branch / PR base: `develop`
- Branch naming: `feature/<work-item-id-lowercase>/<short-slug>` (e.g. `feature/tripi-12/flight-search`)
- Run limits: one pass per `/work` run. Each review gate allows one fix and one re-review, then the item is moved to Blocked. A testing FAIL ends the run, with no automatic re-implementation; only the user starts another run. Details: "Run budget" in `.claude/commands/work.md`

## Starting a run

Every run, in every mode and from any branch, starts by checking out `develop` and pulling the latest changes (fast-forward only). The orchestrator does this once, before anything else; subagents stay on the branch they are given. If the working tree is not clean or the pull fails, the run stops without changing the Plane item. Exact steps: section 0 of `.claude/commands/work.md`.

## Plane states

| State            | Meaning                                                        | Set by       |
| ---------------- | -------------------------------------------------------------- | ------------ |
| Backlog          | Not ready                                                      | human        |
| Ready for Design | Story ready; needs design if labeled `needs-design`            | human        |
| Designing        | Design agent working                                           | orchestrator |
| Ready for Dev    | Design done (or not needed)                                    | orchestrator |
| In Progress      | Implementation and pre-commit review in progress               | orchestrator |
| Ready for QA     | Implementation done, draft PR open                             | orchestrator |
| Testing          | Testing agent working                                          | orchestrator |
| In Review        | All checks passed, PR ready for human review                   | orchestrator |
| Blocked          | Agent needs a human decision (reason is in the latest comment) | orchestrator |
| On Staging       | PR merged                                                      | human        |

Labels:

- `needs-design`: in the full pipeline the item goes through the design stage. Without it, design is skipped.
- `only-design`, `only-implement`, `only-test`: run just that stage. Only one may be set. The same can be forced with `/work <ID> design|implement|test` (second argument wins over labels and ignores the current state).

Single-stage modes: `design` ends in In Review; if `design/Tripix.fig` changed, the orchestrator commits it on a feature branch, and a draft PR is opened whenever that branch has commits beyond `origin/develop` (see "Design files in Git"); `implement` runs implementation plus the pre-commit review and leaves a draft PR (testing skipped); `test` verifies an existing PR or writes the tests the story asks for. See `.claude/commands/work.md`.

## Design files in Git

Both design files live in `design/` and are versioned with the code. `design/Tripix.fig` is the only repo file the design agent changes (it saves the document in OpenPencil before it reports); `design/shadcn-kit.fig` and everything else stay read only for it. The design agent never runs Git; the orchestrator commits and pushes its changes.

- **One open branch at a time.** A `.fig` file is binary and cannot be merged, so only one open branch may change `design/Tripix.fig` at a time. A branch is open when it has an open PR against `develop`; any unmerged branch with an open PR that changes the file counts. Before every design run (design mode, or the design stage of a full run) the orchestrator lists open PRs (`gh pr list --base develop`) and runs `git diff --name-only origin/develop...origin/<branch>` for each open feature branch (and each open PR's head). If another branch than this item's own changes `design/Tripix.fig`, the run stops: add a Plane comment naming that branch or PR, set `Blocked` and tell the user. The item's own branch, from an earlier run, does not count.
- **Local variables.** A design file uses only its own variable collections: `shadcn/ui`, `Spacing` and `Foundations`. Inserting a shadcn component that is new to the file adds a library collection, so after a design run that changed `design/Tripix.fig` the orchestrator closes the file in OpenPencil, runs `npm run design:fix` and then `npm run design:check` (see `README.md`). The file is not committed if either fails: the orchestrator sets `Blocked` and leaves it uncommitted. Steps: section A of `.claude/commands/work.md`.
- **Design-only run.** The orchestrator creates the feature branch before the design agent runs. After the agent reports, whether `DONE` or `BLOCKED`, if `design/Tripix.fig` changed and passes `design:check`, it commits the file on that branch and pushes. Whether or not this run changed the file, if the branch has commits beyond `origin/develop` and no PR, it opens a draft PR against `develop`. It leaves the working tree clean. A `BLOCKED` run that changed the file keeps those changes; they are never discarded. If the check fails, they stay uncommitted in the working tree. If the branch has no commits beyond `origin/develop`, no PR is made; the orchestrator switches back to `develop` and deletes the branch only if the run created it (a reused branch is kept).
- **Full run.** Design changes are committed on the story's feature branch, before the implementation commits, and are part of its PR.
- **Review gate.** `code-review-agent` cannot review a binary `.fig` file. The orchestrator checks it instead: `design:check` passes, `design/Tripix.fig` is the only design file changed, `design/shadcn-kit.fig` is unchanged (`git rev-parse origin/develop:design/shadcn-kit.fig` equals `git hash-object design/shadcn-kit.fig`), and the design summary comment is consistent with this. The gate reviews the code diff only and must not fail on the binary file.

## Plane access

Every agent can read whatever it needs in Plane: the work item (description, labels, state), its comments, links, relations, attachments and attached pages, and related work items. Look an item up by its identifier (`retrieve_by_identifier`, e.g. `TRIPI-12`).

Writes are limited:

| Who                                  | May write to Plane                                                 |
| ------------------------------------ | ------------------------------------------------------------------ |
| orchestrator (`/work`)               | State changes and comments (results, findings, blockers, PR links) |
| design-agent                         | Its summary comment                                                |
| implementation, testing, code-review | Nothing; they report back and the orchestrator records the outcome |

No agent creates, deletes or archives anything else, or edits a work item's title, description or labels. The Plane tools combine read and write actions in one tool, so this limit is a rule agents follow, not something tool permissions enforce.

## Tool access

Agent files have no `tools:` list, so every agent inherits the session's tools except those in its `disallowedTools`.

| Blocked for                          | Tools                                                                                |
| ------------------------------------ | ------------------------------------------------------------------------------------ |
| every agent                          | Spawning agents, artifacts, remote triggers, cron, Linear, Google Drive, Claude Docs |
| code-review, design                  | File editing (`Edit`, `Write`, `NotebookEdit`), Chrome browser                       |
| design                               | `Bash`                                                                               |
| code-review, implementation, testing | Figma tools that create or change content, including `use_figma`                     |
| design                               | The same Figma tools except `use_figma`                                              |

The open-pencil MCP server (`.mcp.json`) is not in any `disallowedTools` list yet, so its write tools are open to every agent. The agent files say it is read only for all but the design agent; add its tool names to the lists once they are known. The Figma entries above are left from the earlier setup.

Everything else is limited only by the `Limits` section of each agent file, which is an instruction and not enforced. This includes Plane writes (reading and writing share the same tools) and anything done through `Bash`.

- List full tool names or a whole MCP server. A pattern such as `Bash(git push *)` removes all of `Bash`.
- The lists name known tools only. A newly connected service or a new write tool is inherited until it is added.

## Rules for every agent

- Nothing is committed until the code-review agent returns APPROVE; only the orchestrator commits and pushes. Design file changes follow "Design files in Git" instead of the code review.
- Never merge a PR and never push to `main` or `develop`.
- Subagents never ask the user mid-run; if blocked, they report exactly what is needed; the orchestrator moves the item to Blocked and adds that as a comment.
- The orchestrator asks the user only for decisions the story and repo docs do not settle (such as library layout or naming) and for the go-ahead on a requested rework. If it cannot ask, it moves the item to Blocked.
- Keep Plane docs high-level; technical decisions live in the repo (code, README, ADRs).
- Run workspace tasks through `npm exec nx ...` (see CLAUDE.md), except the design scripts in `tools/design/`, which are not an Nx project and run as `npm run design:*`.
