import { TestBed } from '@angular/core/testing';
import { Theme } from './theme';

describe('Theme', () => {
  afterEach(() => document.documentElement.classList.remove('dark'));

  it('AC3: toggling adds and removes the "dark" class on <html>', () => {
    const theme = TestBed.inject(Theme);
    const classes = document.documentElement.classList;

    expect(theme.isDark()).toBe(false);
    expect(classes.contains('dark')).toBe(false);

    theme.toggle();
    expect(theme.isDark()).toBe(true);
    expect(classes.contains('dark')).toBe(true);

    theme.toggle();
    expect(theme.isDark()).toBe(false);
    expect(classes.contains('dark')).toBe(false);
  });
});
