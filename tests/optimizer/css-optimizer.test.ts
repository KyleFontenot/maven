import { describe, it, expect } from 'vitest';
import { CSSOptimizer } from '../../src/optimizer/css-optimizer.js';
import type { CSSRule } from '../../src/generator/css-generator.js';

describe('CSSOptimizer', () => {
  describe('optimize', () => {
    it('should remove comments', () => {
      const optimizer = new CSSOptimizer(false);
      const css = `
        /* This is a comment */
        .foo { color: red; }
        /* Another comment */
        .bar { color: blue; }
      `;

      const result = optimizer.optimize(css);

      expect(result).not.toContain('/*');
      expect(result).not.toContain('*/');
      expect(result).toContain('.foo');
      expect(result).toContain('.bar');
    });

    it('should minify CSS when enabled', () => {
      const optimizer = new CSSOptimizer(true);
      const css = `
        .foo {
          color: red;
          background: blue;
        }
        .bar {
          padding: 10px;
        }
      `;

      const result = optimizer.optimize(css);

      // Should be compact
      expect(result).not.toContain('\n');
      expect(result.length).toBeLessThan(css.length);
      expect(result).toContain('.foo');
      expect(result).toContain('.bar');
    });

    it('should not minify when disabled', () => {
      const optimizer = new CSSOptimizer(false);
      const css = `.foo { color: red; }\n.bar { color: blue; }`;

      const result = optimizer.optimize(css);

      // Should preserve some formatting
      expect(result).toContain('\n');
    });

    it('should deduplicate identical rules', () => {
      const optimizer = new CSSOptimizer(false);
      const css = `
        .foo { color: red; }
        .bar { color: red; }
        .baz { color: blue; }
      `;

      const result = optimizer.optimize(css);

      // Should combine .foo and .bar since they have same declarations
      expect(result).toContain('.foo, .bar');
      expect(result).toContain('color: red');
    });

    it('should merge identical media queries', () => {
      const optimizer = new CSSOptimizer(false);
      const css = `
        @media (min-width: 768px) {
          .foo { color: red; }
        }
        @media (min-width: 768px) {
          .bar { color: blue; }
        }
      `;

      const result = optimizer.optimize(css);

      // Should have only one @media block
      const mediaCount = (result.match(/@media/g) || []).length;
      expect(mediaCount).toBe(1);
      expect(result).toContain('.foo');
      expect(result).toContain('.bar');
    });
  });

  describe('optimizeRules', () => {
    it('should deduplicate rules by selector', () => {
      const optimizer = new CSSOptimizer(false);
      const rules: CSSRule[] = [
        {
          selector: '.foo',
          declarations: 'color: red;',
          raw: '.foo { color: red; }',
        },
        {
          selector: '.foo',
          declarations: 'background: blue;',
          raw: '.foo { background: blue; }',
        },
      ];

      const result = optimizer.optimizeRules(rules);

      expect(result.length).toBe(1);
      expect(result[0]!.selector).toBe('.foo');
      expect(result[0]!.declarations).toContain('color: red');
      expect(result[0]!.declarations).toContain('background: blue');
    });

    it('should handle breakpoint-specific rules', () => {
      const optimizer = new CSSOptimizer(false);
      const rules: CSSRule[] = [
        {
          selector: '.foo',
          declarations: 'color: red;',
          raw: '.foo { color: red; }',
          breakpoint: 'md',
        },
        {
          selector: '.foo',
          declarations: 'color: blue;',
          raw: '.foo { color: blue; }',
        },
      ];

      const result = optimizer.optimizeRules(rules);

      // Should keep both since they have different breakpoints
      expect(result.length).toBe(2);
    });
  });

  describe('sortProperties', () => {
    it('should sort CSS properties alphabetically', () => {
      const optimizer = new CSSOptimizer(false);
      const declarations = 'z-index: 10; color: red; background: blue;';

      const result = optimizer.sortProperties(declarations);

      expect(result.indexOf('background')).toBeLessThan(result.indexOf('color'));
      expect(result.indexOf('color')).toBeLessThan(result.indexOf('z-index'));
    });

    it('should preserve property values', () => {
      const optimizer = new CSSOptimizer(false);
      const declarations = 'padding: 10px 20px; margin: 5px;';

      const result = optimizer.sortProperties(declarations);

      expect(result).toContain('padding: 10px 20px');
      expect(result).toContain('margin: 5px');
    });
  });

  describe('getStats', () => {
    it('should calculate optimization statistics', () => {
      const optimizer = new CSSOptimizer(true);
      const original = `
        .foo {
          color: red;
          background: blue;
        }
      `;

      const optimized = optimizer.optimize(original);
      const stats = optimizer.getStats(original, optimized);

      expect(stats.originalSize).toBe(original.length);
      expect(stats.optimizedSize).toBe(optimized.length);
      expect(stats.savings).toBe(original.length - optimized.length);
      expect(stats.savingsPercent).toBeGreaterThan(0);
    });

    it('should show zero savings for identical strings', () => {
      const optimizer = new CSSOptimizer(false);
      const css = '.foo { color: red; }';

      const stats = optimizer.getStats(css, css);

      expect(stats.savings).toBe(0);
      expect(stats.savingsPercent).toBe(0);
    });

    it('should calculate savings percentage correctly', () => {
      const optimizer = new CSSOptimizer(false);
      const original = '12345678901234567890'; // 20 chars
      const optimized = '1234567890'; // 10 chars

      const stats = optimizer.getStats(original, optimized);

      expect(stats.savingsPercent).toBe(50);
    });
  });

  describe('complex optimization', () => {
    it('should handle complete optimization pipeline', () => {
      const optimizer = new CSSOptimizer(true);
      const css = `
        /* Header styles */
        .header { color: red; }
        .header { background: blue; } /* duplicate selector */

        /* Same declarations, different selectors */
        .foo { padding: 10px; }
        .bar { padding: 10px; }

        /* Media queries */
        @media (min-width: 768px) {
          .responsive { font-size: 20px; }
        }
        @media (min-width: 768px) {
          .another { color: green; }
        }
      `;

      const result = optimizer.optimize(css);

      // Should be minified
      expect(result.length).toBeLessThan(css.length);

      // Should not contain comments
      expect(result).not.toContain('/*');

      // Should deduplicate
      expect(result).toMatch(/\.foo,\s*\.bar/);

      // Should merge media queries
      const mediaCount = (result.match(/@media/g) || []).length;
      expect(mediaCount).toBe(1);
    });
  });
});
