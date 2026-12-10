# Tripix

## Install

```bash
npm ci
```

## UI components and agents

The app uses [spartan/ui](https://www.spartan.ng). Its styled (helm) component code is copied into libraries grouped by type, with spartan's code names: `libs/ui/ui-buttons` (`@tripix/ui-buttons`) and the styling helpers in `libs/utils/utils-styling` (`@tripix/utils-styling`). See the "Creating libraries" and "spartan/ui" sections of `CLAUDE.md` for how to add libraries and components, and why `nx g @spartan-ng/cli:ui` must not be run in this repo.

Agents get the spartan MCP server from `.mcp.json` (Claude Code) or `opencode.json` (opencode). It is downloaded by `npx` on first start. Claude Code asks to approve the `spartan-ui` server: run `claude` in the repo and approve it once. To redo that choice, run `claude mcp reset-project-choices`.

## Scripts

- `npm start` - serves the app locally at http://localhost:4200.
- `npm run build` - creates a production build in `dist/apps/tripix`.
- `npm test` - runs the unit tests once.

## Design files

The designs are OpenPencil `.fig` files kept in `design/`:

- `design/Tripix.fig` - all Tripix screens and components.
- `design/shadcn-kit.fig` - the shadcn component kit and default theme variables (read only).

To open one, start the OpenPencil app and use File > Open with the file from this checkout. Open them from `design/`, not from a copy elsewhere, so that saved changes land in the repo. Git LFS is not used: both files are under 50 MB. Use Git LFS only for a design file larger than 50 MB.

A `.fig` file is binary and cannot be merged, so only one open branch may change `design/Tripix.fig` at a time. Design changes made by the agentic workflow are committed by the orchestrator (see `.claude/WORKFLOW.md`).
