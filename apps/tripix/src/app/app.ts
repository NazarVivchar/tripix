import { Component, inject } from '@angular/core';
import { HlmButtonImports } from '@tripix/ui-buttons';
import { Theme } from './theme';

@Component({
  selector: 'app-root',
  imports: [HlmButtonImports],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly theme = inject(Theme);
}
