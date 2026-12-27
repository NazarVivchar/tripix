import { Component } from '@angular/core';
import { HomeHero } from '../home-hero/home-hero';

/** The "Home" page. It has the hero section so far. */
@Component({
  selector: 'tpx-feature-home',
  imports: [HomeHero],
  template: '<tpx-home-hero />',
})
export class FeatureHome {}
