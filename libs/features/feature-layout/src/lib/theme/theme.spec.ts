import { TestBed } from '@angular/core/testing';
import { Theme } from './theme';

type MatchMedia = typeof window.matchMedia;

function mockBrowserTheme(preference: 'dark' | 'light' | 'none'): void {
  window.matchMedia = ((query: string) => ({
    matches: preference === 'dark' && query === '(prefers-color-scheme: dark)',
  })) as MatchMedia;
}

describe('Theme', () => {
  const classes = document.documentElement.classList;
  const original = window.matchMedia;

  afterEach(() => {
    classes.remove('dark');
    window.matchMedia = original;
  });

  it('AC2: starts dark, with the "dark" class on <html>, when the browser prefers dark', () => {
    mockBrowserTheme('dark');
    const theme = TestBed.inject(Theme);

    expect(theme.isDark()).toBe(true);
    expect(classes.contains('dark')).toBe(true);
  });

  it('AC3: starts light when the browser prefers light', () => {
    mockBrowserTheme('light');
    const theme = TestBed.inject(Theme);

    expect(theme.isDark()).toBe(false);
    expect(classes.contains('dark')).toBe(false);
  });

  it('AC3: starts light when the browser has no preference', () => {
    mockBrowserTheme('none');
    const theme = TestBed.inject(Theme);

    expect(theme.isDark()).toBe(false);
    expect(classes.contains('dark')).toBe(false);
  });

  it('AC3: starts light when matchMedia is missing', () => {
    (window as { matchMedia?: MatchMedia }).matchMedia = undefined;
    const theme = TestBed.inject(Theme);

    expect(theme.isDark()).toBe(false);
    expect(classes.contains('dark')).toBe(false);
  });

  it('AC2: removes a "dark" class that does not match a light browser theme', () => {
    mockBrowserTheme('light');
    classes.add('dark');
    TestBed.inject(Theme);

    expect(classes.contains('dark')).toBe(false);
  });

  it('AC4: toggling switches to the other theme and back, and the class follows', () => {
    mockBrowserTheme('light');
    const theme = TestBed.inject(Theme);

    theme.toggle();
    expect(theme.isDark()).toBe(true);
    expect(classes.contains('dark')).toBe(true);

    theme.toggle();
    expect(theme.isDark()).toBe(false);
    expect(classes.contains('dark')).toBe(false);
  });

  it('AC4: toggling from a dark start switches to light', () => {
    mockBrowserTheme('dark');
    const theme = TestBed.inject(Theme);

    theme.toggle();

    expect(theme.isDark()).toBe(false);
    expect(classes.contains('dark')).toBe(false);
  });
});
