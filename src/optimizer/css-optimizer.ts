import type { CSSRule } from '../generator/css-generator.js';

/**
 * CSS Optimizer - Optimizes generated CSS output
 */
export class CSSOptimizer {
  private minify: boolean;

  constructor(minify = false) {
    this.minify = minify;
  }

  /**
   * Optimize CSS output
   */
  optimize(css: string): string {
    let optimized = css;

    // Remove comments
    optimized = this.removeComments(optimized);

    // Deduplicate rules
    optimized = this.deduplicateRules(optimized);

    // Merge media queries
    optimized = this.mergeMediaQueries(optimized);

    // Minify if enabled
    if (this.minify) {
      optimized = this.minifyCSS(optimized);
    }

    return optimized;
  }

  /**
   * Optimize array of CSS rules
   */
  optimizeRules(rules: CSSRule[]): CSSRule[] {
    // Deduplicate rules by selector
    const uniqueRules = new Map<string, CSSRule>();

    for (const rule of rules) {
      const key = `${rule.selector}:${rule.breakpoint || 'base'}`;

      if (uniqueRules.has(key)) {
        // Merge declarations
        const existing = uniqueRules.get(key)!;
        existing.declarations = this.mergeDeclarations(
          existing.declarations,
          rule.declarations
        );
      } else {
        uniqueRules.set(key, { ...rule });
      }
    }

    return Array.from(uniqueRules.values());
  }

  /**
   * Remove CSS comments
   */
  private removeComments(css: string): string {
    return css.replace(/\/\*[\s\S]*?\*\//g, '');
  }

  /**
   * Deduplicate identical CSS rules
   */
  private deduplicateRules(css: string): string {
    // Extract rules
    const rules = new Map<string, Set<string>>();
    const ruleRegex = /([^{]+)\{([^}]+)\}/g;
    let match;

    while ((match = ruleRegex.exec(css)) !== null) {
      const selector = match[1]!.trim();
      const declarations = match[2]!.trim();

      if (!rules.has(declarations)) {
        rules.set(declarations, new Set());
      }
      rules.get(declarations)!.add(selector);
    }

    // Rebuild CSS with deduplicated rules
    let result = '';
    for (const [declarations, selectors] of rules) {
      const combinedSelectors = Array.from(selectors).join(', ');
      result += `${combinedSelectors} { ${declarations} }\n`;
    }

    return result;
  }

  /**
   * Merge declarations from two rule strings
   */
  private mergeDeclarations(decl1: string, decl2: string): string {
    const props = new Map<string, string>();

    // Parse first declaration
    const pairs1 = decl1.split(';').filter((s) => s.trim());
    for (const pair of pairs1) {
      const [prop, value] = pair.split(':').map((s) => s.trim());
      if (prop && value) {
        props.set(prop, value);
      }
    }

    // Parse second declaration (overwrites)
    const pairs2 = decl2.split(';').filter((s) => s.trim());
    for (const pair of pairs2) {
      const [prop, value] = pair.split(':').map((s) => s.trim());
      if (prop && value) {
        props.set(prop, value);
      }
    }

    // Rebuild
    return Array.from(props.entries())
      .map(([prop, value]) => `${prop}: ${value};`)
      .join(' ');
  }

  /**
   * Merge identical media queries
   */
  private mergeMediaQueries(css: string): string {
    const mediaQueries = new Map<string, string[]>();
    const nonMedia: string[] = [];

    // Simple approach: extract @media blocks with their content
    const mediaRegex = /@media\s*([^{]+)\{([^}]*(?:\{[^}]*\}[^}]*)*)\}/g;
    let lastIndex = 0;
    let match;

    while ((match = mediaRegex.exec(css)) !== null) {
      // Add content before this media query
      if (match.index > lastIndex) {
        const before = css.substring(lastIndex, match.index);
        if (before.trim()) {
          nonMedia.push(before);
        }
      }

      const query = match[1]!.trim();
      const content = match[2]!.trim();

      if (!mediaQueries.has(query)) {
        mediaQueries.set(query, []);
      }
      if (content) {
        mediaQueries.get(query)!.push(content);
      }

      lastIndex = match.index + match[0].length;
    }

    // Add remaining content
    if (lastIndex < css.length) {
      const remaining = css.substring(lastIndex);
      if (remaining.trim()) {
        nonMedia.push(remaining);
      }
    }

    // Rebuild CSS with merged media queries
    let result = nonMedia.join('');

    for (const [query, contents] of mediaQueries) {
      if (contents.length > 0) {
        result += `\n@media ${query} {\n  ${contents.join('\n  ')}\n}\n`;
      }
    }

    return result;
  }

  /**
   * Minify CSS
   */
  private minifyCSS(css: string): string {
    return (
      css
        // Remove comments
        .replace(/\/\*[\s\S]*?\*\//g, '')
        // Remove extra whitespace
        .replace(/\s+/g, ' ')
        // Remove whitespace around special characters
        .replace(/\s*([{};:,])\s*/g, '$1')
        // Remove last semicolon in blocks
        .replace(/;}/g, '}')
        // Remove whitespace at start/end
        .trim()
    );
  }

  /**
   * Sort CSS properties for better compression
   */
  sortProperties(declarations: string): string {
    const props = declarations
      .split(';')
      .filter((s) => s.trim())
      .map((s) => s.trim())
      .sort();

    return props.join('; ') + (props.length > 0 ? ';' : '');
  }

  /**
   * Get CSS size statistics
   */
  getStats(
    original: string,
    optimized: string
  ): {
    originalSize: number;
    optimizedSize: number;
    savings: number;
    savingsPercent: number;
  } {
    const originalSize = original.length;
    const optimizedSize = optimized.length;
    const savings = originalSize - optimizedSize;
    const savingsPercent = ((savings / originalSize) * 100).toFixed(2);

    return {
      originalSize,
      optimizedSize,
      savings,
      savingsPercent: parseFloat(savingsPercent),
    };
  }
}
