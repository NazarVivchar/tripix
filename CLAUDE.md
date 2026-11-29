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

## Creating libraries

Nx guidance ([folder structure](https://nx.dev/docs/kb/folder-structure), [library types](https://nx.dev/docs/kb/project-dependency-rules), [tags in multiple dimensions](https://nx.dev/docs/guides/enforce-module-boundaries/tag-multiple-dimensions)):

- **Folders**: group libraries by the application or business domain they serve, with shared code under `libs/shared`. Put the type in the library's folder name: `libs/<scope>/<type>-<name>`, for example `libs/tripix/feature-search`. Grouping folders can nest, and a nested library can be named by its type alone, for example `libs/shared/seatmap/data-access`.
- **Types**: `feature`, `ui`, `data-access` and `util`.
- **Tags**: tag in two dimensions, scope and type, and enforce them with module boundary rules.

Repo conventions (not Nx guidance):

- **Scopes**: `shared`, or `tripix` (the app's own code).
- **Project names**: `<scope>-<type>-<name>`, for example `tripix-feature-search`. Pass it as `--name`, or Nx names the library after its last folder.
- **Tags**: every project has one `scope:*` and one `type:*` tag in `project.json`. The app is `scope:tripix`, `type:app`. Allowed dependencies are the `depConstraints` in `eslint.config.mjs`. They let `feature` depend on `feature`, which follows the library types page's text; the example in the tags page does not allow it. An untagged project fails lint when it imports a library. Do not add a `*` constraint.
- **Generator**: create libraries with a generator, not by hand (see `.agents/skills/nx-generate/SKILL.md`). Dry-run first. For `@nx/*` library generators, `--directory` is the library's full path. For example:

  ```bash
  npm exec -- nx g @nx/angular:library --directory=libs/tripix/feature-search --name=tripix-feature-search --tags=scope:tripix,type:feature --no-interactive --dry-run
  ```

- **Buildable**: non-buildable by default.
- **Departures**: state any departure from the Nx guidance or these conventions in your report or PR. Current ones are the spartan libraries, `libs/shared/ui/<component>` and `libs/shared/util/utils`: their folders and project names (`button`, `utils`) lack the type prefix and `<scope>-<type>-<name>` form, because the spartan generator names each library after the component and places it under the parent folder it is given. Do not copy this layout for other libraries.

## spartan/ui

spartan/ui is the component library for all Tripix UI. Build from its components instead of ad-hoc markup. It has two layers:

- **Brain**: unstyled accessible primitives from npm (`@spartan-ng/brain`). Do not edit.
- **Helm**: styled components copied into this repo. This code is ours and can be edited. It has one Nx library per component:
  - components: `libs/shared/ui/<component>` (project `<component>`, tags `scope:shared`, `type:ui`)
  - shared helpers: `libs/shared/util/utils` (project `utils`, tags `scope:shared`, `type:util`)

### Consult the spartan MCP server, not memory

Before using, adding or changing a spartan component, ask the `spartan-ui` MCP server for its current API and examples (`spartan_components_get` with `extract: "api"` or `"code"`; `spartan_docs_get` for topics such as `theming`, `dark-mode` and `cli`). Call `spartan_docs_get` with `extract: "none", format: "text"`: its default returns only code blocks, which is empty for pages such as `dark-mode` and `cli`. Do not rely on remembered APIs. The server reads the latest docs on spartan.ng, so if they disagree with the code in `libs/shared`, the code in the repo is what runs. If the server is unavailable, say so instead of guessing.

It is declared in `.mcp.json` (Claude Code) and `opencode.json` (opencode) and needs network access. Claude Code asks to approve the `spartan-ui` project server: run `claude` in the repo and approve it once. To redo that choice, run `claude mcp reset-project-choices`. `claude mcp get spartan-ui` shows the current status.

### Add a component

Add a component only when a feature needs it.

1. Preview, then generate. Use the generator, which reads `components.json` (`libs/shared/ui`, one library per component, non-buildable). Always pass `--tags`:

   ```bash
   npm exec -- nx g @spartan-ng/cli:ui <name> --tags=scope:shared,type:ui --no-interactive --dry-run
   npm exec -- nx g @spartan-ng/cli:ui <name> --tags=scope:shared,type:ui --no-interactive
   ```

   Use a name the MCP server lists. An unknown name makes the generator prompt. `--tags` applies to every library created in the run, including components pulled in as dependencies, so all of them get `type:ui`. The existing `utils` library is skipped and keeps `type:util`. Never create `utils` in the same run. If `utils` has to be recreated, generate it alone, before any component. The generator skips it while the `@spartan-ng/helm/utils` alias is still in `tsconfig.base.json`, so the old library and its alias must be gone first. `--directory` is the parent folder; the generator adds `utils`:

   ```bash
   npm exec -- nx g @spartan-ng/cli:ui utils --directory=libs/shared/util --tags=scope:shared,type:util --no-interactive
   ```

2. The generator does not format its output. Run `npm exec -- prettier --write libs/shared tsconfig.base.json nx.json package.json`.
3. Check the tags in each new `project.json`, and replace the placeholder text in its `README.md`.
4. Check `package.json` for new dependencies. Keep `@spartan-ng/brain` and `@spartan-ng/cli` on the same version.
5. Run `npm exec -- nx run-many -t lint test build typecheck`.

spartan migration generators (such as `migrate-helm-libraries`) recreate libraries under `libs/shared/ui` without tags. After running one, check that `utils` is still in `libs/shared/util` and that every library keeps its tags.

### Import convention

Import from the component's `@spartan-ng/helm/<component>` alias (paths in `tsconfig.base.json`), never by relative path into `libs/shared`. Add the component's exported `Hlm<Name>Imports` array to the standalone component's `imports`:

```ts
import { HlmButtonImports } from '@spartan-ng/helm/button';

@Component({
  imports: [HlmButtonImports],
  template: `<button hlmBtn variant="outline" type="button">Search</button>`,
})
```

### Theming

Tailwind CSS v4 is configured in `.postcssrc.json`. The theme is `neutral`, defined as CSS variables in `apps/tripix/src/styles.css`. Use the token utilities (`bg-background`, `text-primary`, ...) so components follow the theme. Dark mode is the `dark` class on `<html>`, toggled by the `Theme` service (`apps/tripix/src/app/theme.ts`).
