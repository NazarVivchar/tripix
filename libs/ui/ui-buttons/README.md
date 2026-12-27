# ui-buttons

Button-family components. Tags: `scope:shared`, `type:ui`. Import from `@tripix/ui-buttons`.

| Folder           | Exports                         | Use                               |
| ---------------- | ------------------------------- | --------------------------------- |
| `src/lib/button` | `HlmButtonImports`, `HlmButton` | `<button hlmBtn>` or `<a hlmBtn>` |

The code is copied from [spartan/ui](https://www.spartan.ng) (CLI 1.11.0, style `nova`) with spartan's names. Besides the helm import paths, some classes in the `button` variants differ, to use theme colors that an opacity of the base color cannot express. Keep them when you upgrade:

- `default` hover: `bg-primary-80` instead of 80% opacity of `primary`.
- `destructive` background: `bg-destructive-10-destructive-20` and, on hover, `bg-destructive-20-destructive-30` instead of the opacity modifiers and their `dark:` overrides.

One class differs so that the focus border follows the design in dark mode. Keep it too:

- `outline` variant: `dark:focus-visible:border-ring`. Without it, `dark:border-input` wins over `focus-visible:border-ring` and the focused border stays grey in dark mode, where the design has the orange ring color.

Some classes also differ to use Tailwind's default text sizes and the radius from the design. Keep these too:

- `sm` size: `text-xs` (12px) instead of `text-[0.8rem]`, so the app has no custom text size.
- `xs`, `sm`, `icon-xs` and `icon-sm` sizes: `rounded-md` instead of `rounded-[min(var(--radius-md),...)]`.

To add or upgrade components, see `.agents/skills/tripix-spartan/SKILL.md`.
