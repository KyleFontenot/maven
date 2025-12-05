/**
 * Property resolver - Maps short property names to full CSS property names
 */

/**
 * Property mapping from shorthand to full CSS property names
 */
const PROPERTY_MAP: Record<string, string> = {
  // Background
  bg: 'background-color',
  background: 'background',
  'bg-image': 'background-image',
  'bg-size': 'background-size',
  'bg-position': 'background-position',
  'bg-repeat': 'background-repeat',
  'bg-attachment': 'background-attachment',

  // Foreground/Text
  fg: 'color',
  text: 'color',
  color: 'color',

  // Padding
  p: 'padding',
  padding: 'padding',
  px: 'padding-left padding-right',
  py: 'padding-top padding-bottom',
  pt: 'padding-top',
  pr: 'padding-right',
  pb: 'padding-bottom',
  pl: 'padding-left',

  // Margin
  m: 'margin',
  margin: 'margin',
  mx: 'margin-left margin-right',
  my: 'margin-top margin-bottom',
  mt: 'margin-top',
  mr: 'margin-right',
  mb: 'margin-bottom',
  ml: 'margin-left',

  // Width/Height
  w: 'width',
  width: 'width',
  'min-w': 'min-width',
  'max-w': 'max-width',
  h: 'height',
  height: 'height',
  'min-h': 'min-height',
  'max-h': 'max-height',

  // Display
  d: 'display',
  display: 'display',
  block: 'display',
  inline: 'display',
  flex: 'display',
  grid: 'display',
  hidden: 'display',
  'inline-block': 'display',
  'inline-flex': 'display',
  'inline-grid': 'display',

  // Position
  pos: 'position',
  position: 'position',
  rel: 'position',
  abs: 'position',
  fixed: 'position',
  sticky: 'position',
  static: 'position',
  top: 'top',
  right: 'right',
  bottom: 'bottom',
  left: 'left',

  // Z-index
  z: 'z-index',
  'z-index': 'z-index',

  // Flexbox
  'flex-direction': 'flex-direction',
  'flex-wrap': 'flex-wrap',
  'flex-grow': 'flex-grow',
  'flex-shrink': 'flex-shrink',
  'flex-basis': 'flex-basis',
  'justify-content': 'justify-content',
  'align-items': 'align-items',
  'align-content': 'align-content',
  'align-self': 'align-self',
  order: 'order',
  gap: 'gap',
  'row-gap': 'row-gap',
  'column-gap': 'column-gap',

  // Grid
  'grid-template-columns': 'grid-template-columns',
  'grid-template-rows': 'grid-template-rows',
  'grid-cols': 'grid-template-columns',
  'grid-rows': 'grid-template-rows',
  'grid-column': 'grid-column',
  'grid-row': 'grid-row',
  'grid-area': 'grid-area',

  // Typography
  font: 'font-size',
  'font-family': 'font-family',
  'font-size': 'font-size',
  'font-weight': 'font-weight',
  'font-style': 'font-style',
  'line-height': 'line-height',
  leading: 'line-height',
  'letter-spacing': 'letter-spacing',
  tracking: 'letter-spacing',
  'text-align': 'text-align',
  'text-decoration': 'text-decoration',
  'text-transform': 'text-transform',
  'text-indent': 'text-indent',
  'white-space': 'white-space',
  'word-break': 'word-break',
  'word-wrap': 'word-wrap',
  capitalize: 'text-transform',
  uppercase: 'text-transform',
  lowercase: 'text-transform',
  underline: 'text-decoration',
  'line-through': 'text-decoration',
  'no-underline': 'text-decoration',
  italic: 'font-style',
  bold: 'font-weight',

  // Border
  border: 'border',
  'border-width': 'border-width',
  'border-style': 'border-style',
  'border-color': 'border-color',
  'border-top': 'border-top',
  'border-right': 'border-right',
  'border-bottom': 'border-bottom',
  'border-left': 'border-left',
  'border-radius': 'border-radius',
  rounded: 'border-radius',
  radius: 'border-radius',

  // Effects
  opacity: 'opacity',
  shadow: 'box-shadow',
  'box-shadow': 'box-shadow',
  'text-shadow': 'text-shadow',

  // Transforms
  transform: 'transform',
  rotate: 'transform',
  scale: 'transform',
  translate: 'transform',
  skew: 'transform',

  // Transitions
  transition: 'transition',
  duration: 'transition-duration',
  delay: 'transition-delay',
  ease: 'transition-timing-function',

  // Overflow
  overflow: 'overflow',
  'overflow-x': 'overflow-x',
  'overflow-y': 'overflow-y',

  // Cursor
  cursor: 'cursor',
  pointer: 'cursor',

  // Other
  'object-fit': 'object-fit',
  'object-position': 'object-position',
  visibility: 'visibility',
  'pointer-events': 'pointer-events',
  'user-select': 'user-select',
};

/**
 * Special case values that imply specific properties
 */
const VALUE_IMPLIED_PROPERTIES: Record<string, { property: string; value: string }> = {
  flex: { property: 'display', value: 'flex' },
  grid: { property: 'display', value: 'grid' },
  block: { property: 'display', value: 'block' },
  inline: { property: 'display', value: 'inline' },
  'inline-block': { property: 'display', value: 'inline-block' },
  'inline-flex': { property: 'display', value: 'inline-flex' },
  hidden: { property: 'display', value: 'none' },

  abs: { property: 'position', value: 'absolute' },
  rel: { property: 'position', value: 'relative' },
  fixed: { property: 'position', value: 'fixed' },
  sticky: { property: 'position', value: 'sticky' },
  static: { property: 'position', value: 'static' },

  capitalize: { property: 'text-transform', value: 'capitalize' },
  uppercase: { property: 'text-transform', value: 'uppercase' },
  lowercase: { property: 'text-transform', value: 'lowercase' },

  italic: { property: 'font-style', value: 'italic' },
  bold: { property: 'font-weight', value: 'bold' },

  underline: { property: 'text-decoration', value: 'underline' },
  'line-through': { property: 'text-decoration', value: 'line-through' },
  'no-underline': { property: 'text-decoration', value: 'none' },

  pointer: { property: 'cursor', value: 'pointer' },
};

/**
 * Property Resolver class
 */
export class PropertyResolver {
  /**
   * Resolve a short property name to full CSS property name(s)
   *
   * @param property - Short property name
   * @returns Full CSS property name(s), separated by space if multiple
   *
   * @example
   * ```ts
   * PropertyResolver.resolve('bg') // => 'background-color'
   * PropertyResolver.resolve('p') // => 'padding'
   * PropertyResolver.resolve('px') // => 'padding-left padding-right'
   * ```
   */
  static resolve(property: string): string {
    // Check if it's in our mapping
    if (PROPERTY_MAP[property]) {
      return PROPERTY_MAP[property]!;
    }

    // If not found, assume it's already a full CSS property
    return property;
  }

  /**
   * Check if a property name is a value-implied property (like 'flex', 'block')
   *
   * @param property - Property name to check
   * @returns True if it implies a specific value
   */
  static isValueImplied(property: string): boolean {
    return property in VALUE_IMPLIED_PROPERTIES;
  }

  /**
   * Get the implied property and value for value-implied properties
   *
   * @param property - Property name
   * @returns Object with property and value, or undefined
   */
  static getImpliedPropertyValue(
    property: string
  ): { property: string; value: string } | undefined {
    return VALUE_IMPLIED_PROPERTIES[property];
  }

  /**
   * Check if a property maps to multiple CSS properties (like px, py)
   *
   * @param property - Property name
   * @returns True if it maps to multiple properties
   */
  static isMultiProperty(property: string): boolean {
    const resolved = this.resolve(property);
    return resolved.includes(' ');
  }

  /**
   * Split multi-property into individual properties
   *
   * @param property - Property name
   * @returns Array of individual CSS property names
   */
  static splitMultiProperty(property: string): string[] {
    const resolved = this.resolve(property);
    return resolved.split(' ');
  }

  /**
   * Normalize a value based on property type
   * Adds units where needed (px for numeric values in certain properties)
   *
   * @param property - CSS property name
   * @param value - The value to normalize
   * @returns Normalized value with appropriate units
   */
  static normalizeValue(property: string, value: string): string {
    // If value already has a unit or is a keyword, return as-is
    if (
      value.includes('px') ||
      value.includes('%') ||
      value.includes('em') ||
      value.includes('rem') ||
      value.includes('vh') ||
      value.includes('vw') ||
      value.includes('var(') ||
      value.includes('calc(') ||
      value.startsWith('#') ||
      isNaN(Number(value))
    ) {
      return value;
    }

    // Properties that need px for numeric values
    const pxProperties = new Set([
      'width',
      'height',
      'min-width',
      'max-width',
      'min-height',
      'max-height',
      'padding',
      'padding-top',
      'padding-right',
      'padding-bottom',
      'padding-left',
      'margin',
      'margin-top',
      'margin-right',
      'margin-bottom',
      'margin-left',
      'border-width',
      'border-radius',
      'top',
      'right',
      'bottom',
      'left',
      'font-size',
      'letter-spacing',
      'word-spacing',
      'text-indent',
      'gap',
      'row-gap',
      'column-gap',
    ]);

    if (pxProperties.has(property)) {
      return `${value}px`;
    }

    // Return as-is for other properties
    return value;
  }
}
