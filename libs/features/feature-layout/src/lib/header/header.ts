import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { HlmButtonImports } from '@tripix/ui-buttons';
import { HlmSheetImports } from '@tripix/ui-overlays';
import { filter, map } from 'rxjs';
import { NAV_LINKS, isNavLinkActive } from '../nav-links';

/**
 * The app header: the logo and the main navigation. From 1024px (`lg`) the
 * links sit in a row. Below that a Menu button opens them in a sheet.
 */
@Component({
  selector: 'tpx-header',
  imports: [RouterLink, HlmButtonImports, HlmSheetImports],
  templateUrl: './header.html',
})
export class Header {
  private readonly router = inject(Router);

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  protected readonly links = computed(() =>
    NAV_LINKS.map((link) => ({
      ...link,
      active: isNavLinkActive(link.path, this.url()),
    })),
  );
}
