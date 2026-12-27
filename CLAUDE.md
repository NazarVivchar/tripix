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

This layout and naming are the repo owner's convention. Nx's [folder structure guide](https://nx.dev/docs/kb/folder-structure) groups libraries by application or business domain instead; here they are grouped by type. The four library types come from Nx ([library types](https://nx.dev/docs/kb/project-dependency-rules)).

**Folders, names and tags.** There is one folder per type. The project name is the folder name and starts with the type prefix. The import path is `@tripix/<name>`.

| Folder             | Project name    | Type tag           |
| ------------------ | --------------- | ------------------ |
| `libs/features`    | `feature-*`     | `type:feature`     |
| `libs/ui`          | `ui-*`          | `type:ui`          |
| `libs/data-access` | `data-access-*` | `type:data-access` |
| `libs/utils`       | `utils-*`       | `type:util`        |

For example, `libs/ui/ui-buttons` is project `ui-buttons`, imported from `@tripix/ui-buttons`. The `utils-*` prefix maps to the singular `type:util` tag.

- **Grouping**: a library holds a related group of code, such as the button-family components in `ui-buttons`. Do not create a library per component, or a catch-all library such as `ui-shared`. Before creating a library, check whether the code belongs in an existing one.
- **Prefix**: components we write ourselves use the `tpx` prefix (selectors such as `tpx-search-form`). Code copied from spartan keeps its `hlm` names and filenames, and the libraries holding it use the `hlm` prefix (`ui-buttons`, `utils-styling`). If you add a component of ours to one of them, make the selector rules' `prefix` in its `eslint.config.mjs` a list (`['hlm', 'tpx']`). The lint config of those libraries also requires protected class properties (not methods) to start with an underscore, such as `protected readonly _label`, and that applies to our `tpx` components there too. `nx lint` checks this; lint run from the repo root does not.
- **Tags**: every project has one `scope:*` and one `type:*` tag in `project.json`. The scope is `shared`, or `tripix` for code only this app uses. The app is `scope:tripix`, `type:app`.
- **Boundaries**: allowed dependencies are the `depConstraints` in `eslint.config.mjs`. `feature` may depend on `feature`. An untagged project fails lint when it imports a library. Do not add a `*` constraint.
- **Imports**: import another library through its `@tripix/<name>` alias (paths in `tsconfig.base.json`), never by relative path. Inside one library, use relative imports.
- **Generator**: create libraries with `@nx/angular:library`, not by hand (see `.agents/skills/nx-generate/SKILL.md`). Dry-run first. `--directory` is the library's full path. Always pass `--name`, `--importPath`, `--prefix` and `--tags`:

  ```bash
  npm exec -- nx g @nx/angular:library --directory=libs/features/feature-search --name=feature-search --importPath=@tripix/feature-search --prefix=tpx --tags=scope:tripix,type:feature --unitTestRunner=none --style=none --no-interactive --dry-run
  ```

  Then run it without `--dry-run`, delete the placeholder component folder `src/lib/<name>`, remove its export from `src/index.ts`, and rewrite the `README.md`.

- **Buildable**: non-buildable by default (do not pass `--buildable`).
- **Tests**: follow `.claude/docs/testing.md`. Keep `--unitTestRunner=none` for a library with no logic of ours to test, such as copied spartan code, so it has no `test` target. For a library with logic, leave that flag out, replace the placeholder spec with real tests, and change `src/test-setup.ts` to call `setupTestBed()` as the app does.
- **Departures**: state any departure from these rules in your report or PR.

## spartan/ui

spartan/ui is the component library for all Tripix UI. Build from its components instead of ad-hoc markup. It has two layers:

- **Brain**: unstyled accessible primitives from npm (`@spartan-ng/brain`). Do not edit.
- **Helm**: styled components copied into this repo, grouped into our libraries:
  - `ui-buttons` (`libs/ui/ui-buttons`): button components. Currently `button`.
  - `ui-overlays` (`libs/ui/ui-overlays`): overlay components. Currently `sheet`.
  - `ui-forms` (`libs/ui/ui-forms`): form field components. Currently `input` and `label`.
  - `ui-cards` (`libs/ui/ui-cards`): card components. Currently `card`.
  - `utils-styling` (`libs/utils/utils-styling`): spartan's `utils` helpers (`hlm`, `classes`, `provideSpartanHlm`).

The copied code came from spartan CLI **1.11.0**, style **nova**. Update this line when you upgrade. It keeps spartan's code names and filenames. Keep our own changes to it as small as possible, so upgrades stay easy.

### Consult the spartan MCP server, not memory

Before using, adding or changing a spartan component, ask the `spartan-ui` MCP server for its current API and examples (`spartan_components_get` with `extract: "api"` or `"code"`; `spartan_docs_get` for topics such as `theming`, `dark-mode` and `cli`). Call `spartan_docs_get` with `extract: "none", format: "text"`: its default returns only code blocks, which is empty for pages such as `dark-mode` and `cli`. Do not rely on remembered APIs. The server reads the latest docs on spartan.ng, so if they disagree with the code in `libs/`, the code in the repo is what runs. If the server is unavailable, say so instead of guessing.

It is declared in `.mcp.json` (Claude Code) and `opencode.json` (opencode) and needs network access. Claude Code asks to approve the `spartan-ui` project server: run `claude` in the repo and approve it once. To redo that choice, run `claude mcp reset-project-choices`. `claude mcp get spartan-ui` shows the current status.

### Import paths

Only the helm import paths differ from spartan's examples; selectors, classes and functions are the same.

| spartan examples                                             | Tripix                                               |
| ------------------------------------------------------------ | ---------------------------------------------------- |
| `@spartan-ng/helm/utils`                                     | `@tripix/utils-styling`                              |
| `@spartan-ng/helm/<name>`, such as `@spartan-ng/helm/button` | The library holding it, such as `@tripix/ui-buttons` |

`@spartan-ng/brain/*` imports are unchanged. Add the component's exported `Hlm<Name>Imports` array to the standalone component's `imports`:

```ts
import { HlmButtonImports } from '@tripix/ui-buttons';

@Component({
  imports: [HlmButtonImports],
  template: `<button hlmBtn variant="outline" type="button">Search</button>`,
})
```

### Add or upgrade a component

Invoke the `tripix-spartan` skill (`.agents/skills/tripix-spartan/SKILL.md`) before adding or upgrading a spartan component. Never run `nx g @spartan-ng/cli:ui`, `init`, `ui-theme` or `migrate-helm-libraries` in this repo: they break our library layout or overwrite our files.

### Theming

Tailwind CSS v4 is configured in `.postcssrc.json`. The theme is the Tripix theme from `design/Tripix.fig`, defined as CSS variables in `apps/tripix/src/styles.css`. Use the token utilities (`bg-background`, `text-primary`, ...) so components follow the theme. Dark mode is the `dark` class on `<html>`, toggled by the `Theme` service (`libs/features/feature-layout/src/lib/theme/theme.ts`). It starts in the browser's `prefers-color-scheme`; `apps/tripix/src/index.html` applies that class before the first paint.
