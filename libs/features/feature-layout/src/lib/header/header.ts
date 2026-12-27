import { DOCUMENT } from '@angular/common';
import {
  Component,
  DestroyRef,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { provideIcons, NgIcon } from '@ng-icons/core';
import { lucideMoon, lucideSun } from '@ng-icons/lucide';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { HlmButtonImports } from '@tripix/ui-buttons';
import { HlmSheetImports } from '@tripix/ui-overlays';
import { filter, map } from 'rxjs';
import { NAV_LINKS, isNavLinkActive } from '../nav-links';
import { Theme } from '../theme/theme';

/**
 * The app header: the logo, the main navigation and the theme toggle. From
 * 1024px (`lg`) the links sit in a row. Below that a Menu button opens them in
 * a sheet. The toggle stays in the header at every width.
 *
 * It sticks to the top of the viewport and shows a shadow while the page is
 * scrolled down. The host is `display: contents` so the header sticks within
 * the whole layout and not just within its own host element.
 */
@Component({
  selector: 'tpx-header',
  imports: [RouterLink, NgIcon, HlmButtonImports, HlmSheetImports],
  providers: [provideIcons({ lucideSun, lucideMoon })],
  templateUrl: './header.html',
  host: { class: 'contents' },
})
export class Header {
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly theme = inject(Theme);

  /** True while the page is scrolled down, so the header shows a shadow. */
  protected readonly scrolled = signal(false);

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

  constructor() {
    // Browser only: there is no scroll position on the server.
    afterNextRender(() => {
      const view = this.document.defaultView;
      if (!view) return;
      const update = () => this.scrolled.set(view.scrollY > 0);
      update();
      view.addEventListener('scroll', update, { passive: true });
      this.destroyRef.onDestroy(() =>
        view.removeEventListener('scroll', update),
      );
    });
  }
}
