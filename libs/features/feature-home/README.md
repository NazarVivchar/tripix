# feature-home

The "Home" page (route `/`). It has the hero section so far. Tags: `scope:tripix`, `type:feature`. Import from `@tripix/feature-home`; the app lazy-loads `FeatureHome` as a route.

| Component             | Selector                | Use                                                                                             |
| --------------------- | ----------------------- | ----------------------------------------------------------------------------------------------- |
| `HomeHero` (internal) | `tpx-home-hero`         | The hero: headline, trip search, Lisbon photo and sample trip. The page's `h1` is here.         |
| `TripSearch`          | `tpx-trip-search`       | From, To, Dates and Travellers fields and a "Search trips" button. UI only, it does not search. |
| `TripSummaryCard`     | `tpx-trip-summary-card` | A fixed London to Lisbon example trip with prices and a total.                                  |

The hero photo is `apps/tripix/public/images/lisbon-hero.jpg`, taken from `design/Tripix.fig`.
