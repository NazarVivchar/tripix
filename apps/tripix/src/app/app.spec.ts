import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  it('AC1, AC3: starts and renders the app name "Tripix"', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('h1')?.textContent).toBe('Tripix');
  });
});
