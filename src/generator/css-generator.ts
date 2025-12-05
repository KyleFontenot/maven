import { ClassNode } from '../parser/types.js';
import { PropertyResolver } from './property-resolver.js';
import { buildSelector, generateGroupClassName } from './selector-builder.js';
import type { Config } from '../config/schema.js';

/**
 * Generated CSS rule
 */
export interface CSSRule {
  selector: string;
  declarations: string;
  raw: string;
  breakpoint?: string;
  layer?: string;
}

/**
 * CSS Generator - Converts AST nodes to CSS rules
 */
export class CSSGenerator {
  private config: Partial<Config>;
  private valueMapper?: (property: string, value: string) => string;

  constructor(config: Partial<Config> = {}, valueMapper?: (property: string, value: string) => string) {
    this.config = config;
    this.valueMapper = valueMapper;
  }

  /**
   * Generate CSS rule from a ClassNode
   *
   * @param node - The AST node to convert
   * @returns CSSRule object
   */
  generate(node: ClassNode): CSSRule {
    // Handle grouped syntax differently
    if (node.property === 'group' && node.grouped.length > 0) {
      return this.generateGrouped(node);
    }

    // Check if this is a value-implied property (flex, block, abs, etc.)
    const implied = PropertyResolver.getImpliedPropertyValue(node.property);
    if (implied && node.values.length === 0) {
      return this.generateSimpleRule(
        node.raw,
        implied.property,
        [implied.value],
        node.states,
        node.selectors,
        node.important,
        node.breakpoints[0]
      );
    }

    // Resolve property name
    const property = PropertyResolver.resolve(node.property);

    // Handle multi-property (px, py, etc.)
    if (PropertyResolver.isMultiProperty(node.property)) {
      return this.generateMultiPropertyRule(node);
    }

    // Generate standard rule
    return this.generateSimpleRule(
      node.raw,
      property,
      node.values,
      node.states,
      node.selectors,
      node.important,
      node.breakpoints[0]
    );
  }

  /**
   * Generate a simple CSS rule
   */
  private generateSimpleRule(
    className: string,
    property: string,
    values: string[],
    states: string[],
    selectors: string[],
    important: boolean,
    breakpoint?: string
  ): CSSRule {
    // Build selector
    const selector = buildSelector(className, states, selectors);

    // Resolve values (apply Open Props mapping if available, then normalize)
    const resolvedValues = values.map((v) => {
      let value = v;

      if (this.valueMapper) {
        value = this.valueMapper(property, v);
      }

      // If the value is still a plain number after mapping, normalize it
      if (/^\d+(\.\d+)?$/.test(value)) {
        value = PropertyResolver.normalizeValue(property, value);
      }

      return value;
    });

    // Build declarations
    const value = resolvedValues.join(' ');
    const importantFlag = important ? ' !important' : '';
    const declarations = `${property}: ${value}${importantFlag};`;

    // Build complete rule
    const raw = this.buildRule(selector, declarations, breakpoint);

    return {
      selector,
      declarations,
      raw,
      breakpoint,
      layer: 'utilities',
    };
  }

  /**
   * Generate CSS rule for multi-property utilities (px, py, etc.)
   */
  private generateMultiPropertyRule(node: ClassNode): CSSRule {
    const properties = PropertyResolver.splitMultiProperty(node.property);
    const selector = buildSelector(node.raw, node.states, node.selectors);

    // Resolve values
    const resolvedValues = node.values.map((v) => {
      let value = v;

      if (this.valueMapper) {
        value = this.valueMapper(properties[0]!, v);
      }

      // If the value is still a plain number after mapping, normalize it
      if (/^\d+(\.\d+)?$/.test(value)) {
        value = PropertyResolver.normalizeValue(properties[0]!, value);
      }

      return value;
    });

    const value = resolvedValues.join(' ');
    const importantFlag = node.important ? ' !important' : '';

    // Create declaration for each property
    const declarations = properties
      .map((prop) => `${prop}: ${value}${importantFlag};`)
      .join(' ');

    const raw = this.buildRule(selector, declarations, node.breakpoints[0]);

    return {
      selector,
      declarations,
      raw,
      breakpoint: node.breakpoints[0],
      layer: 'utilities',
    };
  }

  /**
   * Generate CSS rule for grouped syntax
   */
  private generateGrouped(node: ClassNode): CSSRule {
    // Generate a unique class name for the group
    const groupClassName = generateGroupClassName(node.raw);
    const selector = buildSelector(groupClassName, node.states, node.selectors);

    // Generate declarations for each grouped utility
    const declarations = node.grouped
      .map((groupedNode) => {
        // Get property and values for this node
        const implied = PropertyResolver.getImpliedPropertyValue(groupedNode.property);

        if (implied && groupedNode.values.length === 0) {
          return `${implied.property}: ${implied.value};`;
        }

        const property = PropertyResolver.resolve(groupedNode.property);

        const resolvedValues = groupedNode.values.map((v) => {
          let value = v;

          if (this.valueMapper) {
            value = this.valueMapper(property, v);
          }

          // If the value is still a plain number after mapping, normalize it
          if (/^\d+(\.\d+)?$/.test(value)) {
            value = PropertyResolver.normalizeValue(property, value);
          }

          return value;
        });

        const value = resolvedValues.join(' ');
        const importantFlag = groupedNode.important ? ' !important' : '';

        return `${property}: ${value}${importantFlag};`;
      })
      .join(' ');

    const raw = this.buildRule(selector, declarations, node.breakpoints[0]);

    return {
      selector,
      declarations,
      raw,
      breakpoint: node.breakpoints[0],
      layer: 'utilities',
    };
  }

  /**
   * Build complete CSS rule string
   */
  private buildRule(selector: string, declarations: string, breakpoint?: string): string {
    const rule = `${selector} { ${declarations} }`;

    // Wrap in media query if breakpoint specified
    if (breakpoint) {
      const mediaQuery = this.getMediaQuery(breakpoint);
      return `${mediaQuery} {\n  ${rule}\n}`;
    }

    return rule;
  }

  /**
   * Get media query for a breakpoint
   */
  private getMediaQuery(breakpoint: string): string {
    const breakpoints = this.config.breakpoints || {
      sm: '640px',
      md: '768px',
      lg: '1024px',
      xl: '1280px',
    };

    // Handle comparison operators
    if (breakpoint.startsWith('<')) {
      const bp = breakpoint.slice(1);
      const size = breakpoints[bp];
      return `@media (max-width: ${size})`;
    } else if (breakpoint.startsWith('>')) {
      const bp = breakpoint.slice(1);
      const size = breakpoints[bp];
      return `@media (min-width: ${size})`;
    }

    // Default: min-width (mobile-first)
    const size = breakpoints[breakpoint];
    if (size) {
      return `@media (min-width: ${size})`;
    }

    // Fallback for unknown breakpoints
    return `@media (min-width: ${breakpoint})`;
  }

  /**
   * Generate CSS for multiple nodes
   *
   * @param nodes - Array of AST nodes
   * @returns Complete CSS string
   */
  generateCSS(nodes: ClassNode[]): string {
    const rules = nodes.map((node) => this.generate(node));

    // Group by breakpoint
    const noBreakpoint: CSSRule[] = [];
    const breakpointGroups = new Map<string, CSSRule[]>();

    for (const rule of rules) {
      if (rule.breakpoint) {
        const existing = breakpointGroups.get(rule.breakpoint) || [];
        existing.push(rule);
        breakpointGroups.set(rule.breakpoint, existing);
      } else {
        noBreakpoint.push(rule);
      }
    }

    // Build final CSS
    const parts: string[] = [];

    // Add imports if design tokens enabled
    if (this.config.openProps?.autoImport) {
      const library = this.config.openProps?.library || 'open-props';

      if (library === 'attuned-props') {
        parts.push('@import "attuned-props/style";');
        parts.push('@import "attuned-props/normalize";');

        // Add recursive-colors if enabled
        if (this.config.openProps?.recursiveColors) {
          parts.push('@import "attuned-props/colors-recursive";');
        }
      } else {
        // Default to open-props
        parts.push('@import "open-props/style";');
        parts.push('@import "open-props/normalize";');
      }

      parts.push('');
    }

    // Add layer wrapper if enabled
    if (this.config.layers) {
      parts.push('@layer utilities {');
    }

    // Add non-breakpoint rules
    for (const rule of noBreakpoint) {
      parts.push(`  ${rule.raw}`);
    }

    // Add breakpoint rules
    for (const [breakpoint, groupRules] of breakpointGroups) {
      const mediaQuery = this.getMediaQuery(breakpoint);
      parts.push(`  ${mediaQuery} {`);
      for (const rule of groupRules) {
        // Extract just the rule without the media query wrapper
        const innerRule = rule.raw.split('\n')[1]?.trim() || rule.raw;
        parts.push(`    ${innerRule}`);
      }
      parts.push('  }');
    }

    // Close layer
    if (this.config.layers) {
      parts.push('}');
    }

    return parts.join('\n');
  }
}
