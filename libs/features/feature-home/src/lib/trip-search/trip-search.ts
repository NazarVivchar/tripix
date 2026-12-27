import { Component } from '@angular/core';
import { HlmButtonImports } from '@tripix/ui-buttons';
import { HlmInputImports, HlmLabelImports } from '@tripix/ui-forms';

let nextId = 0;

/**
 * The trip search: four text fields and a "Search trips" button.
 *
 * It does not search yet. The fields only hold their starting text and the
 * button does nothing. It is not a `<form>`, so Enter in a field cannot
 * submit or reload the page.
 *
 * On a phone, From and To take a full row and Dates and Travellers share one,
 * and the button is full width. From the `sm` breakpoint the fields are two
 * by two and the button is as wide as its text.
 */
@Component({
  selector: 'tpx-trip-search',
  imports: [HlmButtonImports, HlmInputImports, HlmLabelImports],
  host: {
    class: 'flex flex-col gap-2',
    role: 'search',
    'aria-label': 'Trip search',
  },
  template: `
    <div class="grid grid-cols-2 gap-x-2 gap-y-3">
      @for (field of fields; track field.label) {
        <div class="flex min-w-0 flex-col gap-2" [class]="field.span">
          <label hlmLabel class="leading-5" [for]="id + '-' + field.key">{{
            field.label
          }}</label>
          <input
            hlmInput
            class="h-11 text-sm"
            type="text"
            autocomplete="off"
            [id]="id + '-' + field.key"
            [value]="field.value"
          />
        </div>
      }
    </div>

    <button
      hlmBtn
      size="lg"
      type="button"
      class="h-11 w-full sm:w-auto sm:self-start"
    >
      Search trips
    </button>
  `,
})
export class TripSearch {
  protected readonly id = `tpx-trip-search-${nextId++}`;

  protected readonly fields = [
    {
      key: 'from',
      label: 'From',
      value: 'London',
      span: 'col-span-2 sm:col-span-1',
    },
    {
      key: 'to',
      label: 'To',
      value: 'Lisbon',
      span: 'col-span-2 sm:col-span-1',
    },
    { key: 'dates', label: 'Dates', value: '12–16 May', span: '' },
    { key: 'travellers', label: 'Travellers', value: '1 traveller', span: '' },
  ];
}
