# Design tokens

Rules for spacing and color in the Tripix design file. The design agent reads this before designing.

## Collections

Use only the file's local variable collections:

- `shadcn/ui` (Light and Dark modes): colors, and the variables shadcn components use.
- `Spacing`: layout spacing.
- `Foundations`: shared values such as the radius steps and the `shadow` color.

Insert shadcn components only from the app's `shadcn/ui` library (`insert_library_component`), never from `design/shadcn-kit.fig`: the kit's components use its own collections (such as `mode`, `tokens` and `tw/*`), which are not allowed here.

Inserting a shadcn component that is new to the file adds a library collection, also named `shadcn/ui`. Never add variables to it. The workflow moves its bindings to the local collections and removes it (`npm run design:fix`, see `README.md`).

## Spacing

- Spacing uses a 4px grid. 2px is the only exception, for very tight spots.
- Collection `Spacing`, variables `space/<step>`. One step is 4px, matching Tailwind: `space/4` = 16px = `p-4`, `m-4`, `gap-4`. `space/0-5` = 2px.
- Allowed steps: 0, 0.5, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16, 20, 24 (0 to 96px). Keep all of them.
- For layout spacing use `space/*`, not the kit's `spacing * N` variables.
- Margins are expressed as auto-layout padding or gap.
- The internal spacing of shadcn components stays as shipped, even where it is off the grid.

## Color

- Colors come from the `shadcn/ui` collection (Light and Dark modes). Shadow colors are the exception: bind them to `shadow` in `Foundations`.
- Bind every fill, stroke and effect color to one of these variables. No raw hex values.
- Bind a component's shadows on the component definition, not on its copies.

## Missing tokens

If a design needs a value that has no variable, add one to the local collection it belongs to (`shadcn/ui`, `Spacing` or `Foundations`). Do not hardcode the value.

- Check first that no existing variable fits.
- A `shadcn/ui` variable gets both a Light and a Dark value.
- A `Spacing` variable follows the naming and the 4px grid above.
- Never change, rename or delete an existing variable.
- List every added variable, with its collection and values, in the summary comment.
