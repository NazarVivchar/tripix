import { NgOptimizedImage } from '@angular/common';
import { Component } from '@angular/core';
import { TripSearch } from '../trip-search/trip-search';
import { TripSummaryCard } from '../trip-summary-card/trip-summary-card';

/**
 * The first section of the Home page: the headline, the trip search and a
 * sample trip over a photo of Lisbon.
 *
 * Phone: text and search, then the photo, then the card below it.
 * `sm` (tablet): the same order, with the card on top of the photo.
 * `lg` (desktop): text and search on the left, the photo and card on the right.
 */
@Component({
  selector: 'tpx-home-hero',
  imports: [NgOptimizedImage, TripSearch, TripSummaryCard],
  host: { class: 'block' },
  template: `
    <section
      aria-labelledby="home-hero-heading"
      class="mx-auto flex w-full max-w-360 flex-col gap-8 px-5 py-7 sm:px-8 sm:py-10 lg:grid lg:grid-cols-[minmax(0,624fr)_minmax(0,640fr)] lg:items-center lg:gap-12 lg:p-16"
    >
      <div class="flex min-w-0 flex-col gap-5">
        <h1
          id="home-hero-heading"
          class="text-foreground text-4xl font-bold tracking-tight sm:text-6xl sm:leading-none"
        >
          Your next trip, planned in one place
        </h1>
        <p class="text-muted-foreground text-base">
          Tripix brings flights and hotels together, so you can compare, plan
          and book a journey without juggling tabs.
        </p>
        <tpx-trip-search />
      </div>

      <div class="relative flex min-w-0 flex-col gap-3">
        <div
          class="relative aspect-350/220 overflow-hidden rounded-2xl sm:rounded-4xl sm:aspect-704/420 lg:aspect-640/520"
        >
          <img
            ngSrc="images/lisbon-hero.jpg"
            alt=""
            fill
            priority
            class="object-cover"
          />
        </div>
        <tpx-trip-summary-card
          class="sm:absolute sm:bottom-4 sm:left-6 sm:w-80 lg:w-65"
        />
      </div>
    </section>
  `,
})
export class HomeHero {}
