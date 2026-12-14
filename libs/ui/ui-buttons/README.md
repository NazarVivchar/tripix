# ui-buttons

Button-family components. Tags: `scope:shared`, `type:ui`. Import from `@tripix/ui-buttons`.

| Folder           | Exports                         | Use                               |
| ---------------- | ------------------------------- | --------------------------------- |
| `src/lib/button` | `HlmButtonImports`, `HlmButton` | `<button hlmBtn>` or `<a hlmBtn>` |

The code is copied from [spartan/ui](https://www.spartan.ng) (CLI 1.11.0, style `nova`) with spartan's names. Besides the helm import paths, some classes in the `button` variants differ, to use theme colors that an opacity of the base color cannot express. Keep them when you upgrade:

- `default` hover: `bg-primary-80` instead of 80% opacity of `primary`.
- `destructive` background: `bg-destructive-10-destructive-20` and, on hover, `bg-destructive-20-destructive-30` instead of the opacity modifiers and their `dark:` overrides.

To add or upgrade components, see the "spartan/ui" section of the root `CLAUDE.md`.
