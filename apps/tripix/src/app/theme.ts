import { DOCUMENT, Injectable, inject, signal } from '@angular/core';

/** Switches the color theme through the `dark` class on `<html>`. */
@Injectable({ providedIn: 'root' })
export class Theme {
  private readonly document = inject(DOCUMENT);
  private readonly dark = signal(false);

  readonly isDark = this.dark.asReadonly();

  toggle(): void {
    this.dark.update((value) => !value);
    this.document.documentElement.classList.toggle('dark', this.dark());
  }
}
