/**
 * Selector builder - Builds CSS selectors with proper escaping
 */

/**
 * Escape special characters in CSS class names
 * Characters that need escaping: : @ . # [ ] ( ) { } | > ~ + !
 *
 * @param className - The class name to escape
 * @returns Escaped class name for use in CSS selector
 *
 * @example
 * ```ts
 * escapeClassName('bg:blue') // => 'bg\\:blue'
 * escapeClassName('font:20@md') // => 'font\\:20\\@md'
 * ```
 */
export function escapeClassName(className: string): string {
  return className.replace(/[:@.#\[\](){}|>~+!]/g, '\\$&');
}

/**
 * Build a CSS selector from a class name with modifiers
 *
 * @param className - The original class name
 * @param states - Pseudo-states to apply (hover, focus, etc.)
 * @param selectors - Child/descendant selectors
 * @returns Complete CSS selector string
 *
 * @example
 * ```ts
 * buildSelector('bg:blue', ['hover'], [])
 * // => '.bg\\:blue:hover'
 *
 * buildSelector('font:20', [], ['_h1'])
 * // => '.font\\:20 h1'
 *
 * buildSelector('bg:blue', ['hover'], ['>p'])
 * // => '.bg\\:blue:hover > p'
 * ```
 */
export function buildSelector(
  className: string,
  states: string[] = [],
  selectors: string[] = []
): string {
  let selector = `.${escapeClassName(className)}`;

  // Add pseudo-states
  for (const state of states) {
    selector += `:${state}`;
  }

  // Add child/descendant selectors
  for (const sel of selectors) {
    if (sel.startsWith('_')) {
      // Descendant selector
      const target = sel.slice(1);
      if (target) {
        selector += ` ${target}`;
      }
    } else if (sel.startsWith('>')) {
      // Child selector
      const target = sel.slice(1);
      if (target) {
        selector += ` > ${target}`;
      }
    } else if (sel.startsWith('+')) {
      // Adjacent sibling
      const target = sel.slice(1);
      if (target) {
        selector += ` + ${target}`;
      }
    } else if (sel.startsWith('~')) {
      // General sibling
      const target = sel.slice(1);
      if (target) {
        selector += ` ~ ${target}`;
      }
    }
  }

  return selector;
}

/**
 * Generate a unique class name for grouped syntax
 * Uses a hash of the grouped utilities to create a stable identifier
 *
 * @param className - The original grouped class syntax
 * @returns Generated unique class name
 *
 * @example
 * ```ts
 * generateGroupClassName('{font:20;bg:blue}:hover')
 * // => 'group-a1b2c3d4'
 * ```
 */
export function generateGroupClassName(className: string): string {
  // Simple hash function for generating stable class names
  let hash = 0;
  for (let i = 0; i < className.length; i++) {
    const char = className.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32-bit integer
  }

  // Convert to positive hex string
  const hexHash = (Math.abs(hash) >>> 0).toString(16).slice(0, 8);
  return `group-${hexHash}`;
}
