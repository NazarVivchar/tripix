import { NgIcon } from '@ng-icons/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { Header } from './header';

describe('Header theme toggle', () => {
  afterEach(() => document.documentElement.classList.remove('dark'));

  it('AC5, AC4: the label names the action and the icon the current theme, and both update after a switch', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Header);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const toggle = () =>
      root.querySelector<HTMLButtonElement>('button[aria-label*="theme"]');

    const iconName = () =>
      fixture.debugElement.query(By.directive(NgIcon)).componentInstance.name();

    expect(toggle()?.getAttribute('aria-label')).toBe('Switch to dark theme');
    expect(iconName()).toBe('lucideSun');

    toggle()?.click();
    await fixture.whenStable();

    expect(toggle()?.getAttribute('aria-label')).toBe('Switch to light theme');
    expect(iconName()).toBe('lucideMoon');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });
});
