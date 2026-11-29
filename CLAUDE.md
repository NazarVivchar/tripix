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
- **Prefix**: components we write ourselves use the `tpx` prefix (selectors such as `tpx-search-form`). Code copied from spartan keeps its `hlm` names and filenames, and the libraries holding it use the `hlm` prefix (`ui-buttons`, `utils-styling`). If you add a component of ours to one of them, make the selector rules' `prefix` in its `eslint.config.mjs` a list (`['hlm', 'tpx']`).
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

### Do not run the spartan generator in this repo

Never run `nx g @spartan-ng/cli:ui` in this repo, only in a throwaway copy (below). It creates one library per component with `@spartan-ng/helm/*` aliases, which is not our layout. Do not re-run `init` or `ui-theme` either: they rewrite `apps/tripix/src/styles.css`.

`components.json` is kept for the throwaway copies and for spartan's migrations:

- `style: "nova"` keeps generated code in the style we copied. A `components.json` without `style` gets `vega`.
- `componentsPath: "libs/spartan"` is a folder this repo does not have, so anything generated by mistake stays apart from our libraries.
- `importAlias: "@spartan-ng/helm"` matches none of our aliases, so anything a tool writes with it is easy to spot. Do not change it to `@tripix`: generated aliases would look like ours.

### Add a component

Add a component only when a feature needs it. Read its docs through the MCP server first.

1. **Choose the library.** Put the component in the existing library for its group (a button-family component goes in `ui-buttons`). If no group fits, create a library as described in "Creating libraries" with `--prefix=hlm`, then replace its `eslint.config.mjs` with a copy of the one in `libs/ui/ui-buttons`, which has the lint overrides that spartan code needs.
2. **Generate in a throwaway copy** outside the repo. Run this from the repo root, in one shell. `<name>` is spartan's component name:

   ```bash
   REPO="$(pwd)"
   TMP="$(mktemp -d)"
   rsync -a --exclude .git --exclude .claude --exclude node_modules --exclude .nx --exclude .angular --exclude dist "$REPO/" "$TMP/"
   cd "$TMP"
   git init --quiet
   npm ci
   NX_DAEMON=false NX_NO_CLOUD=true npm exec -- nx g @spartan-ng/cli:ui <name> --no-interactive
   npm exec -- prettier --write libs/spartan
   ls libs/spartan
   diff "$REPO/package.json" package.json
   cd "$REPO"
   ```

   Use a name the MCP server lists; an unknown name makes the generator prompt. `libs/spartan` contains `<name>`, the components it depends on and `utils`.

3. **Copy the source.** For `<name>`, and for each dependency the repo does not have yet, copy `$TMP/libs/spartan/<name>/src/lib/*` into `libs/ui/<library>/src/lib/<name>/`. Never copy `utils` or components the repo already has. Keep filenames and code as generated. A dependency from another group goes in that group's library.
4. **Rewrite the helm imports** in the copied files. This is the only change to the code:
   - `@spartan-ng/helm/utils` becomes `@tripix/utils-styling`.
   - `@spartan-ng/helm/<other>` for a component in the same library becomes a relative import, such as `../button`. Do not use the library's own alias: `nx lint` of the library allows it (`allowCircularSelfDependency` in its `eslint.config.mjs`), but lint run from the repo root, as in the pre-commit hook, rejects it.
   - `@spartan-ng/helm/<other>` for a component in another library becomes that library's `@tripix/<library>` alias.
5. **Export it, including the `Hlm<Name>Imports` array.** Copy `$TMP/libs/spartan/<name>/src/index.ts` to `src/lib/<name>/index.ts`, change its `./lib/` paths to `./`, add `export * from './lib/<name>';` to the library's `src/index.ts`, and add a row to the library's `README.md`.
6. **Add dependencies.** Install in the repo each package that the `diff` in step 2 shows as added, with the same version range (`npm install <package>@<range>`). No output means nothing to add. Keep `@spartan-ng/brain` and `@spartan-ng/cli` on the same version.
7. **Format and verify**, then delete the throwaway copy with `rm -rf "$TMP"`:

   ```bash
   npm exec -- prettier --write libs package.json
   grep -rn "@spartan-ng/helm" apps libs
   npm exec -- nx run-many -t lint test build typecheck
   ```

   The `grep` should print nothing. A component that nothing uses is not compiled by the app build, so also use it in a template before relying on the build.

### Upgrade spartan

These steps have not been tried on a real upgrade, and no migration has been verified in this repo.

1. **Generate the old and new versions** in two throwaway copies, using the commands in "Add a component" step 2. Generate every component the repo has (`utils` comes with them). In the second copy, run `npm install @spartan-ng/brain@<new> @spartan-ng/cli@<new>` after `npm ci`.
2. **See what spartan changed**: run `diff -r` on the two `libs/spartan` folders and apply those changes to our copies, keeping our import paths. Check the new version's `package.json` diff for dependency changes too.
3. **Update the packages** in the repo. `@spartan-ng/brain` and `@spartan-ng/cli` must be on the same version.
4. **Run the migrations that apply** (see spartan's release notes), starting from a committed tree, with `--dry-run` first. Review each diff and confirm the migration changed what it should: they can skip our code without failing. For example, `migrate-cn` only scans `componentsPath`, and checks that look for `@spartan-ng/helm/*` aliases do not match ours. Some migrations take `--importAlias`, write imports under it or generate libraries (`migrate-hlm` generates `utils` here). Port any needed change into our libraries, then remove what was generated.
5. **Never run `migrate-helm-libraries`.** It looks for per-component aliases, so it would not find our grouped libraries, and it removes and regenerates the libraries it does find, overwriting customisations. `migrate-date-picker-min-max` calls it, so do not rely on that migration to update library code.
6. Update the CLI version at the top of this section and in the library READMEs, then run `npm exec -- nx run-many -t lint test build typecheck`.

### Theming

Tailwind CSS v4 is configured in `.postcssrc.json`. The theme is `neutral`, defined as CSS variables in `apps/tripix/src/styles.css`. Use the token utilities (`bg-background`, `text-primary`, ...) so components follow the theme. Dark mode is the `dark` class on `<html>`, toggled by the `Theme` service (`apps/tripix/src/app/theme.ts`).
