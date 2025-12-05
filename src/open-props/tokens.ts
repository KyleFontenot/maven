/**
 * Design tokens - Supports both open-props and attuned-props
 * This file maps utility values to CSS variable names
 */

export type PropsLibrary = 'open-props' | 'attuned-props';

/**
 * Color palettes available in both libraries
 * Open Props: 13 shades (0-12)
 * Attuned Props: 11 shades (0-10)
 */
export const COLOR_PALETTES = [
  'gray',
  'stone',
  'red',
  'pink',
  'purple',
  'violet',
  'indigo',
  'blue',
  'cyan',
  'teal',
  'green',
  'lime',
  'yellow',
  'orange',
  'choco',
  'brown',
  'sand',
  'camo',
] as const;

/**
 * Get the maximum shade number for a given library
 */
function getMaxShade(library: PropsLibrary): number {
  return library === 'open-props' ? 12 : 10;
}

/**
 * Generate all color token variations
 * Open Props: shades 0-12
 * Attuned Props: shades 0-10
 */
function generateColorTokens(library: PropsLibrary): Map<string, string> {
  const tokens = new Map<string, string>();
  const maxShade = getMaxShade(library);

  for (const palette of COLOR_PALETTES) {
    for (let shade = 0; shade <= maxShade; shade++) {
      const key = `${palette}-${shade}`;
      const value = `--${palette}-${shade}`;
      tokens.set(key, value);
    }

    // Also support just the color name (defaults to shade 5)
    tokens.set(palette, `--${palette}-5`);
  }

  return tokens;
}

/**
 * Size tokens (spacing)
 * Open Props provides sizes 0-15
 */
function generateSizeTokens(): Map<string, string> {
  const tokens = new Map<string, string>();

  for (let i = 0; i <= 15; i++) {
    tokens.set(`size-${i}`, `--size-${i}`);
  }

  // Fluid sizes
  for (let i = 0; i <= 10; i++) {
    tokens.set(`size-fluid-${i}`, `--size-fluid-${i}`);
  }

  return tokens;
}

/**
 * Font size tokens
 * Open Props provides font-size 0-8
 */
function generateFontSizeTokens(): Map<string, string> {
  const tokens = new Map<string, string>();

  for (let i = 0; i <= 8; i++) {
    tokens.set(`font-size-${i}`, `--font-size-${i}`);
  }

  // Fluid font sizes
  for (let i = 0; i <= 3; i++) {
    tokens.set(`font-size-fluid-${i}`, `--font-size-fluid-${i}`);
  }

  return tokens;
}

/**
 * Font weight tokens
 */
function generateFontWeightTokens(): Map<string, string> {
  const tokens = new Map<string, string>();

  for (let i = 1; i <= 9; i++) {
    tokens.set(`font-weight-${i}`, `--font-weight-${i}`);
  }

  return tokens;
}

/**
 * Line height tokens
 */
function generateLineHeightTokens(): Map<string, string> {
  const tokens = new Map<string, string>();

  for (let i = 0; i <= 5; i++) {
    tokens.set(`font-lineheight-${i}`, `--font-lineheight-${i}`);
    tokens.set(`leading-${i}`, `--font-lineheight-${i}`); // Alias
  }

  return tokens;
}

/**
 * Letter spacing tokens
 */
function generateLetterSpacingTokens(): Map<string, string> {
  const tokens = new Map<string, string>();

  for (let i = 0; i <= 7; i++) {
    tokens.set(`font-letterspacing-${i}`, `--font-letterspacing-${i}`);
    tokens.set(`tracking-${i}`, `--font-letterspacing-${i}`); // Alias
  }

  return tokens;
}

/**
 * Shadow tokens
 */
function generateShadowTokens(): Map<string, string> {
  const tokens = new Map<string, string>();

  for (let i = 1; i <= 6; i++) {
    tokens.set(`shadow-${i}`, `--shadow-${i}`);
  }

  // Inner shadows
  for (let i = 0; i <= 4; i++) {
    tokens.set(`inner-shadow-${i}`, `--inner-shadow-${i}`);
  }

  return tokens;
}

/**
 * Gradient tokens
 */
function generateGradientTokens(): Map<string, string> {
  const tokens = new Map<string, string>();

  for (let i = 1; i <= 30; i++) {
    tokens.set(`gradient-${i}`, `--gradient-${i}`);
  }

  return tokens;
}

/**
 * Border radius tokens
 */
function generateRadiusTokens(): Map<string, string> {
  const tokens = new Map<string, string>();

  for (let i = 0; i <= 6; i++) {
    tokens.set(`radius-${i}`, `--radius-${i}`);
  }

  tokens.set('radius-round', '--radius-round');
  tokens.set('radius-blob-1', '--radius-blob-1');
  tokens.set('radius-blob-2', '--radius-blob-2');
  tokens.set('radius-blob-3', '--radius-blob-3');
  tokens.set('radius-blob-4', '--radius-blob-4');
  tokens.set('radius-blob-5', '--radius-blob-5');

  return tokens;
}

/**
 * Border size tokens
 */
function generateBorderSizeTokens(): Map<string, string> {
  const tokens = new Map<string, string>();

  for (let i = 1; i <= 5; i++) {
    tokens.set(`border-size-${i}`, `--border-size-${i}`);
  }

  return tokens;
}

/**
 * Aspect ratio tokens
 */
function generateAspectRatioTokens(): Map<string, string> {
  return new Map([
    ['ratio-square', '--ratio-square'],
    ['ratio-landscape', '--ratio-landscape'],
    ['ratio-portrait', '--ratio-portrait'],
    ['ratio-widescreen', '--ratio-widescreen'],
    ['ratio-ultrawide', '--ratio-ultrawide'],
    ['ratio-golden', '--ratio-golden'],
  ]);
}

/**
 * Easing tokens
 */
function generateEasingTokens(): Map<string, string> {
  return new Map([
    ['ease-linear', '--ease-linear'],
    ['ease-in', '--ease-in'],
    ['ease-out', '--ease-out'],
    ['ease-in-out', '--ease-in-out'],
    ['ease-elastic-1', '--ease-elastic-1'],
    ['ease-elastic-2', '--ease-elastic-2'],
    ['ease-elastic-3', '--ease-elastic-3'],
    ['ease-elastic-4', '--ease-elastic-4'],
    ['ease-elastic-5', '--ease-elastic-5'],
    ['ease-spring-1', '--ease-spring-1'],
    ['ease-spring-2', '--ease-spring-2'],
    ['ease-spring-3', '--ease-spring-3'],
    ['ease-spring-4', '--ease-spring-4'],
    ['ease-spring-5', '--ease-spring-5'],
  ]);
}

/**
 * Z-index tokens
 */
function generateZIndexTokens(): Map<string, string> {
  return new Map([
    ['z-0', '--layer-0'],
    ['z-1', '--layer-1'],
    ['z-2', '--layer-2'],
    ['z-3', '--layer-3'],
    ['z-4', '--layer-4'],
    ['z-5', '--layer-5'],
  ]);
}

/**
 * Token manager for design tokens
 * Supports both open-props and attuned-props
 */
export class TokensManager {
  private tokens: Map<string, string>;
  private library: PropsLibrary;

  constructor(library: PropsLibrary = 'open-props') {
    this.library = library;
    this.tokens = this.generateAllTokens(library);
  }

  private generateAllTokens(library: PropsLibrary): Map<string, string> {
    return new Map([
      ...generateColorTokens(library),
      ...generateSizeTokens(),
      ...generateFontSizeTokens(),
      ...generateFontWeightTokens(),
      ...generateLineHeightTokens(),
      ...generateLetterSpacingTokens(),
      ...generateShadowTokens(),
      ...generateGradientTokens(),
      ...generateRadiusTokens(),
      ...generateBorderSizeTokens(),
      ...generateAspectRatioTokens(),
      ...generateEasingTokens(),
      ...generateZIndexTokens(),
    ]);
  }

  /**
   * Check if a value is a valid token
   */
  has(value: string): boolean {
    return this.tokens.has(value);
  }

  /**
   * Get the CSS variable name for a token
   */
  get(value: string): string | undefined {
    return this.tokens.get(value);
  }

  /**
   * Get the max shade for colors
   */
  getMaxShade(): number {
    return getMaxShade(this.library);
  }
}

/**
 * Default tokens for backwards compatibility (open-props)
 */
export const OPEN_PROPS_TOKENS = new Map([
  ...generateColorTokens('open-props'),
  ...generateSizeTokens(),
  ...generateFontSizeTokens(),
  ...generateFontWeightTokens(),
  ...generateLineHeightTokens(),
  ...generateLetterSpacingTokens(),
  ...generateShadowTokens(),
  ...generateGradientTokens(),
  ...generateRadiusTokens(),
  ...generateBorderSizeTokens(),
  ...generateAspectRatioTokens(),
  ...generateEasingTokens(),
  ...generateZIndexTokens(),
]);

/**
 * Check if a value is an Open Props token (backwards compatibility)
 */
export function isOpenPropsToken(value: string): boolean {
  return OPEN_PROPS_TOKENS.has(value);
}

/**
 * Get the CSS variable name for a token (backwards compatibility)
 */
export function getOpenPropsVariable(value: string): string | undefined {
  return OPEN_PROPS_TOKENS.get(value);
}
