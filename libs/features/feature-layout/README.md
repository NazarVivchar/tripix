# feature-layout

The common layout of the app. Tags: `scope:tripix`, `type:feature`. Import from `@tripix/feature-layout`.

- `AppLayout` (`tpx-app-layout`): the header on top and the routed page below it. The app uses it as the parent route of all pages.
- `Header` (`tpx-header`, internal): the logo and the main navigation. From 1024px (`lg`) the six links sit in a row. Below that a Menu button opens them in a sheet (`@tripix/ui-overlays`) from the right.
- `NAV_LINKS` and `isNavLinkActive` (internal): the links, and whether a link is the current page. Home is active only on `/`.

Run `npm exec nx test feature-layout` to run the unit tests.
