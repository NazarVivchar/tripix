import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const styles = readFileSync(join(import.meta.dirname, '../styles.css'), 'utf8');

describe('theme text sizes', () => {
  it('AC2: the theme file defines no text sizes or text line heights of its own', () => {
    expect(styles).not.toMatch(/--text-[\w\\.-]+\s*:/);
    expect(styles).not.toMatch(/--leading-[\w\\.-]+\s*:/);
  });
});
