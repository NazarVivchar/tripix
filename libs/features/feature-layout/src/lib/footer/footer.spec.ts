import { NAV_LINKS } from '../nav-links';
import { FOOTER_LINKS } from './footer';

describe('Footer links', () => {
  it('AC2: lists the five pages in header order, without Home', () => {
    expect(FOOTER_LINKS.map((link) => link.label)).toEqual([
      'Flights',
      'Hotels',
      'Flight + hotel',
      'Trip',
      'My bookings',
    ]);
  });

  it('AC3: each link opens the same page as the header link of that name', () => {
    for (const link of FOOTER_LINKS) {
      expect(NAV_LINKS).toContainEqual(link);
    }
  });
});
