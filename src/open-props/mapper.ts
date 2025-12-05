import { TokensManager, COLOR_PALETTES, type PropsLibrary } from './tokens.js';

/**
 * Design Tokens Mapper - Maps utility values to CSS variables
 * Supports both open-props and attuned-props
 */
export class OpenPropsMapper {
  private enabled: boolean;
  private customTokens: Map<string, string>;
  private tokensManager: TokensManager;

  constructor(
    enabled = true,
    customTokens: Record<string, string> = {},
    library: PropsLibrary = 'open-props'
  ) {
    this.enabled = enabled;
    this.customTokens = new Map(Object.entries(customTokens));
    this.tokensManager = new TokensManager(library);
  }

  /**
   * Map a value to Open Props variable or return the original value
   *
   * @param property - CSS property name
   * @param value - The value to map
   * @returns Mapped value (CSS variable or original)
   *
   * @example
   * ```ts
   * mapper.mapValue('background-color', 'blue-5')
   * // => 'var(--blue-5)'
   *
   * mapper.mapValue('padding', 'size-4')
   * // => 'var(--size-4)'
   *
   * mapper.mapValue('background-color', '#ff0000')
   * // => '#ff0000' (unchanged)
   * ```
   */
  mapValue(property: string, value: string): string {
    if (!this.enabled) {
      return value;
    }

    // Check custom tokens first
    if (this.customTokens.has(value)) {
      const customValue = this.customTokens.get(value)!;
      // If custom value is already a var(), return as-is
      if (customValue.startsWith('var(')) {
        return customValue;
      }
      return `var(${customValue})`;
    }

    // Skip if value is already a CSS variable
    if (value.startsWith('var(')) {
      return value;
    }

    // Skip if value has units or is a CSS function
    if (
      value.includes('px') ||
      value.includes('rem') ||
      value.includes('em') ||
      value.includes('%') ||
      value.includes('vh') ||
      value.includes('vw') ||
      value.includes('calc(') ||
      value.includes('rgb(') ||
      value.includes('rgba(') ||
      value.includes('hsl(') ||
      value.includes('url(')
    ) {
      return value;
    }

    // Skip hex colors
    if (value.startsWith('#')) {
      return value;
    }

    // Skip CSS keywords that shouldn't be mapped
    const cssKeywords = new Set([
      'auto',
      'none',
      'inherit',
      'initial',
      'unset',
      'transparent',
      'currentColor',
      'solid',
      'dashed',
      'dotted',
      'double',
      'flex',
      'grid',
      'block',
      'inline',
      'inline-block',
      'absolute',
      'relative',
      'fixed',
      'sticky',
      'static',
      'hidden',
      'visible',
      'bold',
      'normal',
      'italic',
      'underline',
      'center',
      'left',
      'right',
      'top',
      'bottom',
      'middle',
      'baseline',
      'white',
      'black',
    ]);

    if (cssKeywords.has(value)) {
      return value;
    }

    // Smart inference based on property (before direct token match for better context)
    const inferred = this.inferToken(property, value);
    if (inferred) {
      return `var(${inferred})`;
    }

    // Direct token match (fallback)
    if (this.tokensManager.has(value)) {
      const varName = this.tokensManager.get(value)!;
      return `var(${varName})`;
    }

    // If it's just a number, return as-is (will get px added by normalizeValue)
    if (/^\d+(\.\d+)?$/.test(value)) {
      return value;
    }

    // Return original value as fallback
    return value;
  }

  /**
   * Smart token inference based on property and value
   * Tries to intelligently map values to Open Props tokens
   */
  private inferToken(property: string, value: string): string | undefined {
    // Color inference
    if (
      property.includes('color') ||
      property.includes('background') ||
      property.includes('border') ||
      property.includes('text') ||
      property.includes('fill') ||
      property.includes('stroke')
    ) {
      // Check if it's a color palette name
      for (const palette of COLOR_PALETTES) {
        if (value === palette) {
          // Default to shade 5 for base color names
          return `--${palette}-5`;
        }
      }

      // Check for color-shade pattern without exact match
      const colorMatch = value.match(/^([a-z]+)-?(\d{1,2})?$/);
      if (colorMatch) {
        const [, colorName, shade] = colorMatch;
        if (COLOR_PALETTES.includes(colorName as any)) {
          const shadeNum = shade ? parseInt(shade, 10) : 5;
          const maxShade = this.tokensManager.getMaxShade();
          if (shadeNum >= 0 && shadeNum <= maxShade) {
            return `--${colorName}-${shadeNum}`;
          }
        }
      }
    }

    // Size/spacing inference
    if (
      property.includes('padding') ||
      property.includes('margin') ||
      property.includes('gap') ||
      property.includes('width') ||
      property.includes('height')
    ) {
      // Check if value starts with 'size'
      if (value.startsWith('size')) {
        if (this.tokensManager.has(value)) {
          return this.tokensManager.get(value);
        }
      }

      // Try to map numbers to size tokens
      const numMatch = value.match(/^(\d{1,2})$/);
      if (numMatch) {
        const num = parseInt(numMatch[1]!, 10);
        if (num >= 0 && num <= 15) {
          return `--size-${num}`;
        }
      }
    }

    // Font size inference
    if (property.includes('font-size')) {
      // Check if it starts with 'font-size' or 'size'
      if (value.startsWith('size-') && !value.startsWith('size-fluid')) {
        const sizeMatch = value.match(/^size-(\d+)$/);
        if (sizeMatch) {
          const num = parseInt(sizeMatch[1]!, 10);
          if (num >= 0 && num <= 8) {
            return `--font-size-${num}`;
          }
        }
      }

      // Try to map numbers to font-size tokens
      const numMatch = value.match(/^(\d)$/);
      if (numMatch) {
        const num = parseInt(numMatch[1]!, 10);
        if (num >= 0 && num <= 8) {
          return `--font-size-${num}`;
        }
      }
    }

    // Shadow inference
    if (property.includes('shadow')) {
      const numMatch = value.match(/^(\d)$/);
      if (numMatch) {
        const num = parseInt(numMatch[1]!, 10);
        if (num >= 1 && num <= 6) {
          return `--shadow-${num}`;
        }
      }
    }

    // Border radius inference
    if (property.includes('radius') || (property.includes('border') && value.includes('radius'))) {
      if (value === 'round') {
        return '--radius-round';
      }

      const numMatch = value.match(/^(\d)$/);
      if (numMatch) {
        const num = parseInt(numMatch[1]!, 10);
        if (num >= 0 && num <= 6) {
          return `--radius-${num}`;
        }
      }
    }

    return undefined;
  }

  /**
   * Batch map multiple values
   */
  mapValues(property: string, values: string[]): string[] {
    return values.map((v) => this.mapValue(property, v));
  }
}
