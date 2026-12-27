import { DOCUMENT, Injectable, inject, signal } from '@angular/core';

const DARK_QUERY = '(prefers-color-scheme: dark)';

/**
 * Switches the color theme through the `dark` class on `<html>`.
 *
 * It starts in the browser's theme (`prefers-color-scheme`): dark when the
 * browser prefers dark, light when it prefers light or has no preference. The
 * choice is not stored and later browser theme changes are not followed.
 *
 * `index.html` runs a small script with the same query before the first paint,
 * so a dark browser never shows light colors. This service then takes over the
 * class and keeps it in sync with `isDark`.
 */
@Injectable({ providedIn: 'root' })
export class Theme {
  private readonly document = inject(DOCUMENT);
  private readonly dark = signal(this.prefersDark());

  readonly isDark = this.dark.asReadonly();

  constructor() {
    this.applyClass();
  }

  toggle(): void {
    this.dark.update((value) => !value);
    this.applyClass();
  }

  private applyClass(): void {
    this.document.documentElement.classList.toggle('dark', this.dark());
  }

  /** False when there is no window or no `matchMedia` (server, old browsers). */
  private prefersDark(): boolean {
    return this.document.defaultView?.matchMedia?.(DARK_QUERY).matches ?? false;
  }
}
