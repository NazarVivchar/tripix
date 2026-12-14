import { brnClasses, type BrnClassesOptions } from '@spartan-ng/brain/core';
import type { ClassValue } from 'cn';
import { createCn } from 'cn/config';

/**
 * Merges class values and resolves Tailwind CSS conflicts.
 *
 * Our text sizes named in pixels (`text-12.8px`, defined in the app's
 * `styles.css`) are registered as font sizes. Without this they are read as
 * text colors, and merging removes the real color.
 */
export const hlm = createCn({
  extend: {
    classGroups: {
      'font-size': [
        { text: [(value: string) => /^\d+(\.\d+)?px$/.test(value)] },
      ],
    },
  },
});

/**
 * This function dynamically adds and removes classes for a given element without requiring
 * the a class binding (e.g. `[class]="..."`) which may interfere with other class bindings.
 * The classes are merged with `hlm`.
 */
export function classes(
  computed: () => ClassValue[] | string,
  options: Omit<BrnClassesOptions, 'merge'> = {},
) {
  brnClasses(computed, { ...options, merge: hlm });
}
