# Design tokens

Rules for spacing, color and text in the Tripix design file. The design agent reads this before designing.

## Collections

Use only the file's local variable collections:

- `shadcn/ui` (Light and Dark modes): colors, including the `shadow` color (dark on the light theme, light on the dark theme), and the variables shadcn components use.
- `Spacing`: layout spacing.
- `Foundations`: shared values that are the same in both themes, such as the radius steps and all text sizes.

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

- Colors come from the `shadcn/ui` collection (Light and Dark modes). This includes shadow colors: bind them to `shadow` in `shadcn/ui`, so a shadow follows the theme. Do not use a separate shadow variable for one component.
- Bind every fill, stroke and effect color to one of these variables. No raw hex values.
- Bind a component's shadows on the component definition, not on its copies.

## Text

- Text sizes and line heights come only from Tailwind's default scale (`node_modules/tailwindcss/theme.css`). The app defines none of its own, so a design that leaves the scale cannot be built without custom styling.
- Scale (size / line height, px): `xs` 12/16, `sm` 14/20, `base` 16/24, `lg` 18/28, `xl` 20/28, `2xl` 24/32, `3xl` 30/36, `4xl` 36/40, `5xl` 48/48, `6xl` 60/60, `7xl` 72/72, `8xl` 96/96, `9xl` 128/128.
- Size variables are named after Tailwind (`text-xs`, `text-sm`, `text-2xl`, ...) with Tailwind's pixel value. All of them live in `Foundations`, and every text layer, including the text inside shadcn components, binds its font size to the `Foundations` variable, not to the `text-*` variables of the `shadcn/ui` collection (those stay as they are and are not used by our layers).
- A shadcn component that is newly inserted arrives with its text bound to the library's `text-*` variables. `design:fix` maps those to the local `shadcn/ui` collection (or adds them to it when it has no variable of that name), so rebind the text to `Foundations` before you report. Rebind it as an override on each instance text layer; the component definitions are left as shipped, like the internal spacing of shadcn components. `npm run design:check` does not catch a missed rebind.
- Every text layer uses a fixed pixel line height equal to Tailwind's default for its size (see the scale). No percentage or custom line heights.
- Letter spacing uses Tailwind's steps: `tracking-tight` is -2.5%, `tracking-tighter` -5%, `tracking-wide` 2.5%, `tracking-wider` 5%, `tracking-widest` 10%.
- Do not use any other size, such as 12.8, 26, 28 or 32px. Pick the nearest scale step, and ask in the story if the choice changes the design.

## Missing tokens

If a design needs a value that has no variable, add one to the local collection it belongs to (`shadcn/ui`, `Spacing` or `Foundations`). Do not hardcode the value.

- Check first that no existing variable fits.
- A `shadcn/ui` variable gets both a Light and a Dark value.
- A `Spacing` variable follows the naming and the 4px grid above.
- A text size variable goes to `Foundations` and follows Tailwind's scale and names above. Never add a size outside it.
- Never change, rename or delete an existing variable.
- List every added variable, with its collection and values, in the summary comment.
