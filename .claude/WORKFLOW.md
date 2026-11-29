# Agentic workflow (Plane -> Design -> Implementation -> Testing -> PR)

Started manually with `/work <WORK-ITEM-ID>` (e.g. `/work TRIPI-12`) from a Claude Code session in this repo.
The `/work` command is the orchestrator; it delegates to three subagents in `.claude/agents/`.
Plane is the source of truth: agents read the story from Plane and write results back as comments, links and state changes.

## Config

- Plane project: `Tripix` (identifier `TRIPI`, id `455face2-22c2-472f-be36-2967ab2433a2`)
- Figma file: `TODO: paste the Tripix Figma file URL here` (design agent blocks the item until this is set)
- Integration branch / PR base: `develop`
- Branch naming: `feature/<work-item-id-lowercase>/<short-slug>` (e.g. `feature/tripi-12/flight-search`)
- Retry caps: implementation <-> review loop and implementation <-> testing loop each run at most 2 rounds, then the item is moved to Blocked

## Starting a run

Every run, in every mode and from any branch, starts by checking out `develop` and pulling the latest changes (fast-forward only). The orchestrator does this once, before anything else; subagents stay on the branch they are given. If the working tree is not clean or the pull fails, the run stops without changing the Plane item. Exact steps: section 0 of `.claude/commands/work.md`.

## Plane states

| State            | Meaning                                                        | Set by       |
| ---------------- | -------------------------------------------------------------- | ------------ |
| Backlog / Todo   | Not ready                                                      | you          |
| Ready for Design | Story ready; needs design if labeled `needs-design`            | you          |
| Designing        | Design agent working                                           | orchestrator |
| Ready for Dev    | Design done (or not needed)                                    | orchestrator |
| In Progress      | Implementation and pre-commit review in progress               | orchestrator |
| Ready for QA     | Implementation done, draft PR open                             | orchestrator |
| Testing          | Testing agent working                                          | orchestrator |
| In Review        | All checks passed, PR ready for human review                   | orchestrator |
| Blocked          | Agent needs a human decision (reason is in the latest comment) | any agent    |
| Done             | PR merged                                                      | you          |

Labels:

- `needs-design`: in the full pipeline the item goes through the design stage. Without it, design is skipped.
- `only-design`, `only-implement`, `only-test`: run just that stage. Only one may be set. The same can be forced with `/work <ID> design|implement|test` (second argument wins over labels and ignores the current state).

Single-stage modes: `design` ends in In Review with no repo changes; `implement` runs implementation plus the pre-commit review and leaves a draft PR (testing skipped); `test` verifies an existing PR or writes the tests the story asks for. See `.claude/commands/work.md`.

## Rules for every agent

- Nothing is committed until the code-review agent returns APPROVE; only the orchestrator commits and pushes.
- Never merge a PR and never push to `main` or `develop`.
- Never ask the user mid-run; if blocked, move the item to Blocked with a comment saying exactly what is needed.
- Keep Plane docs high level; technical decisions live in the repo (code, README, ADRs).
- Run workspace tasks through `npm exec nx ...` (see CLAUDE.md).
