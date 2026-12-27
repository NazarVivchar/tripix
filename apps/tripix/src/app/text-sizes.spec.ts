import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { hlm } from '@tripix/utils-styling';

const styles = readFileSync(join(import.meta.dirname, '../styles.css'), 'utf8');
const sizes = [...styles.matchAll(/--text-([\w\\.]+?):/g)]
  .map(([, name]) => name.replace('\\', ''))
  .filter((name) => !name.includes('--'));

describe('text sizes', () => {
  it('AC5: defines the added design sizes', () => {
    expect(sizes).toEqual(['12.8px', '26px', '28px', '32px', '56px']);
  });

  it.each(sizes)(
    'AC7: merging text-%s replaces the size and keeps the color',
    (size) => {
      expect(hlm('text-primary-foreground text-sm', `text-${size}`)).toBe(
        `text-primary-foreground text-${size}`,
      );
    },
  );
});
