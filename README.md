# Tripix

## Install

```bash
npm ci
```

## UI components and agents

The app uses [spartan/ui](https://www.spartan.ng). The styled (helm) component code is in `libs/shared/ui`, one Nx library per component, with shared helpers in `libs/shared/util/utils`. See the "spartan/ui" and "Creating libraries" sections of `CLAUDE.md` for how to add components and libraries.

Agents get the spartan MCP server from `.mcp.json` (Claude Code) or `opencode.json` (opencode). It is downloaded by `npx` on first start. Claude Code asks to approve the `spartan-ui` server: run `claude` in the repo and approve it once. To redo that choice, run `claude mcp reset-project-choices`.

## Scripts

- `npm start` - serves the app locally at http://localhost:4200.
- `npm run build` - creates a production build in `dist/apps/tripix`.
- `npm test` - runs the unit tests once.
