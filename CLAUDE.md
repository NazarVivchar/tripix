<!-- nx configuration start-->
<!-- Leave the start & end comments to automatically receive updates. -->

# General Guidelines for working with Nx

- For navigating/exploring the workspace, invoke the `nx-workspace` skill first - it has patterns for querying projects, targets, and dependencies
- When running tasks (for example build, lint, test, e2e, etc.), always prefer running the task through `nx` (i.e. `nx run`, `nx run-many`, `nx affected`) instead of using the underlying tooling directly
- Prefix nx commands with the workspace's package manager (e.g., `pnpm nx build`, `npm exec nx test`) - avoids using globally installed CLI
- You have access to the Nx MCP server and its tools, use them to help the user
- For Nx plugin best practices, check `node_modules/@nx/<plugin>/PLUGIN.md`. Not all plugins have this file - proceed without it if unavailable.
- NEVER guess CLI flags - always check nx_docs or `--help` first when unsure

## Scaffolding & Generators

- For scaffolding tasks (creating apps, libs, project structure, setup), ALWAYS invoke the `nx-generate` skill FIRST before exploring or calling MCP tools

## When to use nx_docs

- USE for: advanced config options, unfamiliar flags, migration guides, plugin configuration, edge cases
- DON'T USE for: basic generator syntax (`nx g @nx/react:app`), standard commands, things you already know
- The `nx-generate` skill handles generator discovery internally - don't call nx_docs just to look up generator syntax

<!-- nx configuration end-->

## Agentic workflow

Work items are delivered through the Plane-driven workflow described in `.claude/WORKFLOW.md`. Start it with `/work <WORK-ITEM-ID>`. Agents never merge PRs and never push to `main` or `develop`.

Story format for Plane work items: `.claude/docs/story-template.md`. Testing rules and token-saving defaults: `.claude/docs/testing.md`.

## spartan/ui

spartan/ui is the component library for all Tripix UI. Build from its components instead of ad-hoc markup. It has two layers:

- **Brain**: unstyled accessible primitives from npm (`@spartan-ng/brain`). Do not edit.
- **Helm**: styled components copied into this repo, all under `libs/ui/<component>/src` (Nx project `ui-helm`). This code is ours and can be edited.

### Consult the spartan MCP server, not memory

Before using, adding or changing a spartan component, ask the `spartan-ui` MCP server for its current API and examples (`spartan_components_get` with `extract: "api"` or `"code"`; `spartan_docs_get` for topics such as `theming`, `dark-mode` and `cli`). Do not rely on remembered APIs. The server reads the latest docs on spartan.ng, so if they disagree with the code in `libs/ui`, the code in the repo is what runs. If the server is unavailable, say so instead of guessing.

It is declared in `.mcp.json` (Claude Code) and `opencode.json` (opencode) and needs network access. Claude Code asks to approve the `spartan-ui` project server: run `claude` in the repo and approve it once. To redo that choice, run `claude mcp reset-project-choices`. `claude mcp get spartan-ui` shows the current status.

### Add a component

Add a component only when a feature needs it.

1. Preview, then generate (settings come from `components.json`; components it depends on are added too):

   ```bash
   npm exec -- nx g @spartan-ng/cli:ui <name> --no-interactive --dry-run
   npm exec -- nx g @spartan-ng/cli:ui <name> --no-interactive
   ```

   Use a name the MCP server lists. An unknown name makes the generator prompt.

2. The generator does not format its output. Run `npm exec -- prettier --write libs/ui tsconfig.base.json nx.json package.json`.
3. Check `package.json` for new dependencies. Keep `@spartan-ng/brain` and `@spartan-ng/cli` on the same version.
4. Run `npm exec -- nx run-many -t lint test build typecheck`.

### Import convention

Import from the component's `@spartan-ng/helm/<component>` alias (paths in `tsconfig.base.json`), never by relative path into `libs/ui`. Add the component's exported `Hlm<Name>Imports` array to the standalone component's `imports`:

```ts
import { HlmButtonImports } from '@spartan-ng/helm/button';

@Component({
  imports: [HlmButtonImports],
  template: `<button hlmBtn variant="outline" type="button">Search</button>`,
})
```

Nx module boundaries: the app is tagged `type:app` and `ui-helm` is tagged `type:ui`.

### Theming

Tailwind CSS v4 is configured in `.postcssrc.json`. The theme is spartan's `neutral` default, defined as CSS variables in `apps/tripix/src/styles.css`. Use the token utilities (`bg-background`, `text-primary`, ...) so components follow the theme. Dark mode is the `dark` class on `<html>`, toggled by the `Theme` service (`apps/tripix/src/app/theme.ts`).
