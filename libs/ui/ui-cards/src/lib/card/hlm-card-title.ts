import { Directive } from '@angular/core';
import { classes } from '@tripix/utils-styling';

@Directive({
  selector: '[hlmCardTitle]',
  exportAs: 'hlmCardTitle',
  host: { 'data-slot': 'card-title' },
})
export class HlmCardTitle {
  constructor() {
    classes(
      () =>
        'text-base leading-snug font-medium group-data-[size=sm]/card:text-sm',
    );
  }
}
