# feature-layout

The common layout of the app. Tags: `scope:tripix`, `type:feature`. Import from `@tripix/feature-layout`.

- `AppLayout` (`tpx-app-layout`): the header on top and the routed page below it. The app uses it as the parent route of all pages.
- `Header` (`tpx-header`, internal): the logo, the main navigation and the light/dark theme toggle (an icon button, visible at every width, next to the Menu button on narrow widths). From 1024px (`lg`) the six links sit in a row. Below that a Menu button opens them in a sheet (`@tripix/ui-overlays`) from the right.
- `Theme` (internal): switches the `dark` class on `<html>`. It starts in the browser's `prefers-color-scheme` (dark, or light when light or no preference); the choice is not stored. `apps/tripix/src/index.html` adds the class before the first paint for a dark browser.
- `NAV_LINKS` and `isNavLinkActive` (internal): the links, and whether a link is the current page. Home is active only on `/`.

Run `npm exec nx test feature-layout` to run the unit tests.
