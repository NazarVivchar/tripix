import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButtonImports } from '@tripix/ui-buttons';
import { NAV_LINKS } from '../nav-links';

/** The footer links: the main pages without Home, in header order. */
export const FOOTER_LINKS = NAV_LINKS.filter((link) => link.path !== '/');

/**
 * The site footer: the brand, links to the main pages and a note that this is
 * a demo app. From 1024px (`lg`) the brand sits left and the links right in
 * one row. From 640px (`sm`) the links are a row below the brand. Below that
 * they are a column.
 */
@Component({
  selector: 'tpx-footer',
  imports: [RouterLink, HlmButtonImports],
  template: `
    <footer
      class="bg-background text-foreground px-5 py-8 sm:px-8 sm:py-10 lg:px-16 lg:py-12"
    >
      <div class="border-border flex flex-col gap-8 border-t pt-8">
        <div class="flex flex-col gap-8 lg:flex-row lg:justify-between">
          <div class="flex flex-col gap-2 lg:py-1">
            <span class="text-base leading-6 font-bold">Tripix</span>
            <p class="text-muted-foreground text-sm leading-5">
              Flights, hotels and trip planning in one place.
            </p>
          </div>

          <nav
            aria-label="Footer"
            class="flex flex-col items-start gap-1 sm:flex-row sm:gap-4"
          >
            @for (link of links; track link.path) {
              <a hlmBtn variant="ghost" size="sm" [routerLink]="link.path">{{
                link.label
              }}</a>
            }
          </nav>
        </div>

        <p class="text-muted-foreground text-xs leading-4">
          Tripix is a demo app. All names, content and offers shown are made up.
        </p>
      </div>
    </footer>
  `,
})
export class Footer {
  protected readonly links = FOOTER_LINKS;
}
