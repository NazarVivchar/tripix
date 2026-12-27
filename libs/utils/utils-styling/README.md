# utils-styling

Class merging and style configuration for UI components. Tags: `scope:shared`, `type:util`. Import from `@tripix/utils-styling`.

- `hlm`: merges class values and resolves conflicting Tailwind classes.
- `classes`: applies merged classes to a component's host element.
- `provideSpartanHlm`: app-level CDK overlay defaults for overlay components. The app does not register it yet.

The code is copied from the [spartan/ui](https://www.spartan.ng) `utils` helpers (CLI 1.11.0) with spartan's names.

One change to keep when you upgrade: `hlm` is created with `createCn` instead of being `cn`, so that text sizes named in pixels (such as `text-12.8px`) are merged as font sizes, not text colors.

To upgrade it, see `.agents/skills/tripix-spartan/SKILL.md`.
