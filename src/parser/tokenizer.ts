import { Token, TokenType, ParseError } from './types.js';

/**
 * Pattern definitions for tokenization
 * Order matters! More specific patterns should come first
 */
const PATTERNS: Array<{ type: TokenType; regex: RegExp }> = [
  // Group delimiters
  { type: TokenType.GROUP_START, regex: /^\{/ },
  { type: TokenType.GROUP_END, regex: /^\}/ },
  { type: TokenType.SEMICOLON, regex: /^;/ },

  // Breakpoint (must come before separator to capture @md, @lg, etc.)
  { type: TokenType.BREAKPOINT, regex: /^@([<>])?([a-z0-9]+)/i },

  // Pipe separator for multi-value
  { type: TokenType.PIPE, regex: /^\|/ },

  // Colon separator
  { type: TokenType.SEPARATOR, regex: /^:/ },

  // Important modifier
  { type: TokenType.IMPORTANT, regex: /^!/ },

  // Selectors (descendant _, child >, adjacent +, sibling ~)
  { type: TokenType.SELECTOR, regex: /^(_|>|\+|~)([a-z0-9-]+)?/i },

  // Values and properties (includes: alphanumeric, dash, dot, %, #, parentheses for calc)
  // This is intentionally broad and will be refined during parsing
  { type: TokenType.VALUE, regex: /^[a-z0-9-#.%]+(\([^)]*\))?/i },
];

/**
 * Tokenize a class name string into an array of tokens
 *
 * @param className - The class name to tokenize
 * @returns Array of tokens
 * @throws {ParseError} If invalid characters are encountered
 *
 * @example
 * ```ts
 * tokenize('bg:blue-5')
 * // Returns: [
 * //   { type: 'PROPERTY', value: 'bg', position: 0 },
 * //   { type: 'SEPARATOR', value: ':', position: 2 },
 * //   { type: 'VALUE', value: 'blue-5', position: 3 }
 * // ]
 * ```
 */
export function tokenize(className: string): Token[] {
  const tokens: Token[] = [];
  let position = 0;
  let currentInput = className;

  while (position < className.length) {
    let matched = false;

    // Skip whitespace (should not exist in a single class name, but handle it)
    if (currentInput[0] === ' ') {
      position++;
      currentInput = className.slice(position);
      continue;
    }

    // Try each pattern
    for (const { type, regex } of PATTERNS) {
      const match = currentInput.match(regex);

      if (match) {
        const value = match[0];

        tokens.push({
          type,
          value,
          position,
        });

        position += value.length;
        currentInput = className.slice(position);
        matched = true;
        break;
      }
    }

    if (!matched) {
      throw new ParseError(
        `Invalid character at position ${position}`,
        className,
        position,
        'Check class name syntax'
      );
    }
  }

  return tokens;
}

/**
 * Classify a token as property or state based on context
 * This is a helper for the parser to distinguish between:
 * - bg:blue (property:value)
 * - bg:blue:hover (property:value:state)
 *
 * @param value - The token value to classify
 * @returns 'property' | 'state' | 'value'
 */
export function classifyValue(value: string): 'property' | 'state' | 'value' {
  // Known CSS pseudo-states
  const PSEUDO_STATES = new Set([
    'hover',
    'focus',
    'active',
    'visited',
    'disabled',
    'checked',
    'focus-within',
    'focus-visible',
    'target',
    'first',
    'last',
    'odd',
    'even',
    'before',
    'after',
  ]);

  if (PSEUDO_STATES.has(value)) {
    return 'state';
  }

  // If it contains numbers, likely a value (blue-5, size-4)
  if (/\d/.test(value)) {
    return 'value';
  }

  // Common CSS properties (abbreviated)
  const COMMON_PROPERTIES = new Set([
    'bg',
    'background',
    'text',
    'color',
    'font',
    'p',
    'padding',
    'px',
    'py',
    'pt',
    'pr',
    'pb',
    'pl',
    'm',
    'margin',
    'mx',
    'my',
    'mt',
    'mr',
    'mb',
    'ml',
    'w',
    'width',
    'h',
    'height',
    'border',
    'rounded',
    'radius',
    'shadow',
    'opacity',
    'z',
    'flex',
    'grid',
    'gap',
    'leading',
    'tracking',
  ]);

  if (COMMON_PROPERTIES.has(value)) {
    return 'property';
  }

  // Default to value
  return 'value';
}
