import { Component } from '@angular/core';
import { HlmCardImports } from '@tripix/ui-cards';

/**
 * A fixed example trip: a London to Lisbon flight and hotel with the total.
 * It shows the same text every time and does not react to anything.
 */
@Component({
  selector: 'tpx-trip-summary-card',
  imports: [HlmCardImports],
  host: { class: 'block' },
  template: `
    <hlm-card class="ring-0 border-border border [--card-spacing:--spacing(5)]">
      <div hlmCardContent class="flex flex-col gap-3">
        <div class="flex flex-col gap-1">
          <p hlmCardTitle class="leading-6 font-bold">London → Lisbon</p>
          <p hlmCardDescription>12–16 May · 4 nights · 1 traveller</p>
        </div>

        @for (line of lines; track line.name) {
          <div class="flex items-start justify-between gap-4">
            <div class="flex flex-col gap-0.5">
              <span class="text-foreground text-sm font-medium">{{
                line.name
              }}</span>
              <span class="text-muted-foreground text-xs">{{
                line.detail
              }}</span>
            </div>
            <span class="text-foreground text-sm font-medium">{{
              line.price
            }}</span>
          </div>
        }

        <hr class="border-border" />

        <div class="flex items-center justify-between gap-4">
          <span class="text-foreground text-sm font-medium">Trip total</span>
          <span class="text-foreground text-2xl font-bold">€612</span>
        </div>
      </div>
    </hlm-card>
  `,
})
export class TripSummaryCard {
  protected readonly lines = [
    { name: 'Return flights', detail: 'Out 07:40 · Back 19:10', price: '€168' },
    { name: 'Casa do Miradouro', detail: 'Alfama · 4 nights', price: '€444' },
  ];
}
