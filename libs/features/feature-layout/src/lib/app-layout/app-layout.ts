import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Footer } from '../footer/footer';
import { Header } from '../header/header';

/**
 * The common layout of every page: the header on top, the page below it and
 * the footer at the bottom.
 */
@Component({
  selector: 'tpx-app-layout',
  imports: [Header, Footer, RouterOutlet],
  template: `
    <div class="flex min-h-dvh flex-col">
      <tpx-header />
      <main class="flex-1">
        <router-outlet />
      </main>
      <tpx-footer />
    </div>
  `,
})
export class AppLayout {}
