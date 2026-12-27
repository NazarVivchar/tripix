export interface NavLink {
  readonly label: string;
  readonly path: string;
}

/** The main pages, in the order they appear in the header and the menu sheet. */
export const NAV_LINKS: readonly NavLink[] = [
  { label: 'Home', path: '/' },
  { label: 'Flights', path: '/flights' },
  { label: 'Hotels', path: '/hotels' },
  { label: 'Flight + hotel', path: '/flight-hotel' },
  { label: 'Trip', path: '/trip' },
  { label: 'My bookings', path: '/bookings' },
];

/**
 * Whether a link is the current page for the given URL. Query string and
 * fragment are ignored. A link matches its own path and the pages below it,
 * except Home (`/`), which matches only `/` and not every page.
 */
export function isNavLinkActive(linkPath: string, url: string): boolean {
  const path = url.split(/[?#]/)[0] || '/';
  if (linkPath === '/') {
    return path === '/';
  }
  return path === linkPath || path.startsWith(`${linkPath}/`);
}
