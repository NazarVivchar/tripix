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

1. **Choose the library.** Put the component in the existing library for its group (a button-family component goes in `ui-buttons`). If no group fits, create a library as described in "Creating libraries" with `--prefix=hlm`, then replace its `eslint.config.mjs` with a copy of the one in `libs/ui/ui-buttons`, which has the lint overrides that spartan code needs. That config also requires protected class properties to start with an underscore, including in our own `tpx` components in such a library.
2. **Generate in a throwaway copy.** The copy is a clone of the last commit in `../tripix-spartan`, next to the repo. Every step from here on works in its own shell call: run each command from the repo root, and replace `<name>`, `<component>` and `<library>` before running it. `<name>` is spartan's component name. Run this whole block as one command. The `&&` chain stops it at the first error, so keep every `&&` (`set -e` is not reliable here: some tool shells ignore it):

   ```bash
   test -f components.json &&
     git clone --quiet --local . ../tripix-spartan &&
     touch ../tripix-spartan/.spartan-throwaway &&
     (
       cd ../tripix-spartan &&
         npm ci &&
         NX_DAEMON=false NX_NO_CLOUD=true npm exec -- nx g @spartan-ng/cli:ui <name> --no-interactive < /dev/null &&
         test -d libs/spartan/<name> &&
         npm exec -- prettier --write libs/spartan &&
         ls libs/spartan &&
         echo "Throwaway copy ready: $(pwd)"
     )
   ```

   Continue only if it ends with `Throwaway copy ready`. Use a name the MCP server lists; for an unknown name the generator creates nothing and the block fails. If `git clone` says `../tripix-spartan` already exists, a copy was left over: check it, remove it with the command in step 8, and start again. `ls` shows `<name>`, the components it depends on and `utils`.

3. **Copy the source.** The new components are `<name>` and each dependency listed by `ls` that the repo does not have yet. Never copy `utils` or components the repo already has. Put each new component in the library for its group, which can differ between them (step 1). For each one, dependencies first, create its folder and copy its files:

   ```bash
   mkdir -p libs/ui/<library>/src/lib/<component>
   cp ../tripix-spartan/libs/spartan/<component>/src/lib/* libs/ui/<library>/src/lib/<component>/
   ```

   Keep filenames and code as generated.

4. **Rewrite the helm imports** in all the copied files. This is the only change to the code:
   - `@spartan-ng/helm/utils` becomes `@tripix/utils-styling`.
   - `@spartan-ng/helm/<other>` for a component in the same library becomes a relative import, such as `../button`. Do not use the library's own alias: `nx lint` of the library allows it (`allowCircularSelfDependency` in its `eslint.config.mjs`), but lint run from the repo root, as in the pre-commit hook, rejects it.
   - `@spartan-ng/helm/<other>` for a component in another library becomes that library's `@tripix/<library>` alias.
5. **Export every new component, including its `Hlm<Name>Imports` array.** Do this for `<name>` and for each dependency copied in step 3, each in its own library. A relative import of a dependency fails to compile without its `index.ts`.

   ```bash
   cp ../tripix-spartan/libs/spartan/<component>/src/index.ts libs/ui/<library>/src/lib/<component>/index.ts
   ```

   In that `index.ts`, change the `./lib/` paths to `./`. Then add `export * from './lib/<component>';` to the library's `src/index.ts`, and a row for the component to the library's `README.md`.

6. **Add dependencies.** Show what the generator changed in the copy's `package.json`:

   ```bash
   git -C ../tripix-spartan diff -- package.json
   ```

   No output means nothing to add. Otherwise install each added or changed package in the repo with the same version range: `npm install <package>@<range>` if it is under `dependencies`, or `npm install -D <package>@<range>` if it is under `devDependencies`. Keep `@spartan-ng/brain` and `@spartan-ng/cli` on the same version.

7. **Format and verify:**

   ```bash
   npm exec -- prettier --write libs package.json
   grep -rn "@spartan-ng/helm" apps libs
   npm exec -- nx run-many -t lint test build typecheck
   ```

   The `grep` should print nothing. A component that nothing uses is not compiled by the app build, so also use it in a template before relying on the build.

8. **Remove the throwaway copy:**

   ```bash
   test -f ../tripix-spartan/.spartan-throwaway && rm -rf ../tripix-spartan && test ! -e ../tripix-spartan && echo "Removed ../tripix-spartan"
   ```

   It removes only a folder that step 2 marked. No `Removed` message means nothing was confirmed as removed: check that you are in the repo root.

### Upgrade spartan

These steps have not been tried on a real upgrade, and no migration has been verified in this repo.

1. **Generate the old and new versions** in two throwaway copies with the block in "Add a component" step 2. Replace every `../tripix-spartan` in it with `../tripix-spartan-old` for the first run and `../tripix-spartan-new` for the second. The generator takes one name per run, so repeat the generator line and its `test -d` line, each ending in `&&`, for each component the repo has (`utils` comes with them). For the new copy only, add these lines after `npm ci &&`:

   ```bash
   npm install --save-exact @spartan-ng/brain@<new> &&
   npm install -D --save-exact @spartan-ng/cli@<new> &&
   ```

2. **See what spartan changed** and apply those changes to our copies, keeping our import paths. The second command shows dependency changes:

   ```bash
   diff -r ../tripix-spartan-old/libs/spartan ../tripix-spartan-new/libs/spartan
   diff ../tripix-spartan-old/package.json ../tripix-spartan-new/package.json
   ```

   Then remove both copies with the command in "Add a component" step 8, replacing the folder name.

3. **Update the packages** in the repo. Both are pinned to an exact version, and it must be the same one:

   ```bash
   npm install --save-exact @spartan-ng/brain@<new>
   npm install -D --save-exact @spartan-ng/cli@<new>
   ```

   `.mcp.json` and `opencode.json` pin the MCP server package, `@spartan-ng/mcp`. If `npm view @spartan-ng/mcp@<new> version` prints a version, set that version in both files. Otherwise keep the current pin in both and say so in your report.

4. **Run the migrations that apply** (see spartan's release notes), starting from a committed tree, with `--dry-run` first. Review each diff and confirm the migration changed what it should: they can skip our code without failing. For example, `migrate-cn` only scans `componentsPath`, and checks that look for `@spartan-ng/helm/*` aliases do not match ours. Some migrations take `--importAlias`, write imports under it or generate libraries. Port any needed change into our libraries, then remove everything that was generated; `git status` and `git diff` against the committed tree show it. `migrate-hlm` generates `utils` here: besides the new folder under `libs/spartan`, undo the edits that run made to `tsconfig.base.json`, `package.json` and `nx.json`, then run `npm install` to bring `package-lock.json` in line.
5. **Never run `migrate-helm-libraries`.** It looks for per-component aliases, so it would not find our grouped libraries, and it removes and regenerates the libraries it does find, overwriting customisations. `migrate-date-picker-min-max` calls it, so do not rely on that migration to update library code.
6. Update the CLI version at the top of this section and in the library READMEs, then run `npm exec -- nx run-many -t lint test build typecheck`.

### Theming

Tailwind CSS v4 is configured in `.postcssrc.json`. The theme is the Tripix theme from `design/Tripix.fig`, defined as CSS variables in `apps/tripix/src/styles.css`. Use the token utilities (`bg-background`, `text-primary`, ...) so components follow the theme. Dark mode is the `dark` class on `<html>`, toggled by the `Theme` service (`apps/tripix/src/app/theme.ts`).
