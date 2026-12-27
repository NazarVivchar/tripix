import { NAV_LINKS, isNavLinkActive } from './nav-links';

describe('isNavLinkActive', () => {
  it('AC7: Home is active on "/" only, not on every page', () => {
    expect(isNavLinkActive('/', '/')).toBe(true);
    expect(isNavLinkActive('/', '/flights')).toBe(false);
    expect(isNavLinkActive('/', '/flight-hotel')).toBe(false);
  });

  it('AC7: Home stays active when the URL has a query string or fragment', () => {
    expect(isNavLinkActive('/', '/?q=1')).toBe(true);
    expect(isNavLinkActive('/', '/#top')).toBe(true);
    expect(isNavLinkActive('/', '/flights?q=1')).toBe(false);
  });

  it('AC7: each other link is active on its own page only', () => {
    for (const { path } of NAV_LINKS) {
      for (const other of NAV_LINKS) {
        expect(isNavLinkActive(path, other.path)).toBe(path === other.path);
      }
    }
  });

  it('AC7: a link ignores the query string and is active on pages below it', () => {
    expect(isNavLinkActive('/flights', '/flights?from=AMS')).toBe(true);
    expect(isNavLinkActive('/flights', '/flights/results')).toBe(true);
  });

  it('AC7: a link does not match a page whose path only starts with its own', () => {
    expect(isNavLinkActive('/flights', '/flights-deals')).toBe(false);
    expect(isNavLinkActive('/trip', '/trips')).toBe(false);
  });
});
