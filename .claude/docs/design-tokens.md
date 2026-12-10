# Design tokens

Rules for spacing and color in the Tripix design file. The design agent reads this before designing.

## Spacing

- Spacing uses a 4px grid. 2px is the only exception, for very tight spots.
- Collection `Spacing`, variables `space/<step>`. One step is 4px, matching Tailwind: `space/4` = 16px = `p-4`, `m-4`, `gap-4`. `space/0-5` = 2px.
- Allowed steps: 0, 0.5, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16, 20, 24 (0 to 96px). Keep all of them.
- For layout spacing use `space/*`, not the kit's `spacing * N` variables.
- Margins are expressed as auto-layout padding or gap.
- The internal spacing of shadcn components stays as shipped, even where it is off the grid.

## Color

- Colors come from the `shadcn/ui` collection (Light and Dark modes).
- Bind every fill, stroke and effect color to one of its variables. No raw hex values.

## Missing tokens

If a layout needs a spacing value or color that has no variable, do not add a variable and do not hardcode the value. Report BLOCKED.
