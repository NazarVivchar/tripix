# Tripix

## Install

```bash
npm ci
```

## UI components and agents

The app uses [spartan/ui](https://www.spartan.ng). Its styled (helm) component code is copied into libraries grouped by type, with spartan's code names: `libs/ui/ui-buttons` (`@tripix/ui-buttons`), `libs/ui/ui-overlays` (`@tripix/ui-overlays`), `libs/ui/ui-forms` (`@tripix/ui-forms`), `libs/ui/ui-cards` (`@tripix/ui-cards`) and the styling helpers in `libs/utils/utils-styling` (`@tripix/utils-styling`). See the "Creating libraries" section of `CLAUDE.md` for how to add libraries, and `.agents/skills/tripix-spartan/SKILL.md` for how to add components and why `nx g @spartan-ng/cli:ui` must not be run in this repo.

Agents get the spartan MCP server from `.mcp.json` (Claude Code) or `opencode.json` (opencode). It is downloaded by `npx` on first start. Claude Code asks to approve the `spartan-ui` server: run `claude` in the repo and approve it once. To redo that choice, run `claude mcp reset-project-choices`.

## Scripts

- `npm start` - serves the app locally at http://localhost:4200.
- `npm run build` - creates a production build in `dist/apps/tripix`.
- `npm test` - runs the unit tests once.

## Deployment

`.github/workflows/deploy.yml` publishes the app to GitHub Pages at https://nazarvivchar.github.io/tripix/. On each push to `develop` it first runs the CI checks by calling `ci.yml` as a reusable workflow. Only if CI passes does it build with `--base-href=/tripix/` and deploy. Pull requests and other branches never deploy, and `main` is not deployed.

`ci.yml` no longer triggers on pushes to `develop`, so CI runs once per push there (through the deploy workflow). Pull requests to `main` or `develop` and pushes to `main` still run `ci.yml` on their own.

One-time setup in the GitHub repository settings (already done for this repository):

1. Settings > Pages > Source: GitHub Actions.
2. Settings > Environments > `github-pages` > Deployment branches and tags: allow `develop`, if it is not already allowed. Otherwise the deploy job is rejected.

Good to know:

- A commit with red CI on `develop` shows as a red Deploy run, and nothing is deployed.
- A green commit is skipped when `develop` has already moved on. After a red tip, nothing deploys until the next green commit.

Suggested repository setting, outside this change: branch protection on `develop` that requires the `ci` check of the CI workflow on pull requests.

## Design files

The designs are OpenPencil `.fig` files kept in `design/`:

- `design/Tripix.fig` - all Tripix screens and components.
- `design/shadcn-kit.fig` - the shadcn component kit and default theme variables (read only).

To open one, start the OpenPencil app and use File > Open with the file from this checkout. Open them from `design/`, not from a copy elsewhere, so that saved changes land in the repo. Git LFS is not used: both files are under 50 MB. Use Git LFS only for a design file larger than 50 MB.

A `.fig` file is binary and cannot be merged, so only one open branch may change `design/Tripix.fig` at a time. Design changes made by the agentic workflow are committed by the orchestrator (see `.claude/WORKFLOW.md`).

### Keeping the design file on local variables

`design/Tripix.fig` uses only its own variable collections (`shadcn/ui`, `Spacing`, `Foundations`). Inserting a shadcn component that is new to the file adds a library collection, also named `shadcn/ui`, and binds the component to it.

```bash
npm run design:fix     # move library bindings to local variables
npm run design:check   # read only; fails if any binding or collection is not local
npm run design:test    # tests of the two commands
```

Both commands work on `design/Tripix.fig`. For another file, pass its path after `--`, such as `npm run design:fix -- path/to/copy.fig`.

**Close the file in OpenPencil before `design:fix`**, and reopen it afterwards: the command cannot tell that the app has it open, and a later save from the app would undo the fix.

`design:fix` maps each library variable to the local `shadcn/ui` variable with the same name, which keeps its values. A variable with no local match is added with the library's Light and Dark values, and the command prints its name. The library collections are then removed. With nothing to fix, the file is not written. If something cannot be mapped, or there is no local `shadcn/ui` collection, the command fails and leaves the file unchanged.

The scripts are in `tools/design/`. They are not an Nx project, so `nx affected` does not run their tests.
