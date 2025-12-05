import { describe, it, expect } from 'vitest';
import { CSSGenerator } from '../../src/generator/css-generator.js';
import { parse } from '../../src/parser/parser.js';

describe('CSSGenerator', () => {
  const generator = new CSSGenerator();

  describe('Basic generation', () => {
    it('generates CSS for simple utility', () => {
      const result = parse('bg:blue');
      if (!result.success) throw new Error('Parse failed');

      const css = generator.generate(result.node);

      expect(css.selector).toBe('.bg\\:blue');
      expect(css.declarations).toContain('background-color: blue');
    });

    it('generates CSS with numeric value', () => {
      const result = parse('font:20');
      if (!result.success) throw new Error('Parse failed');

      const css = generator.generate(result.node);

      expect(css.declarations).toContain('font-size: 20px');
    });

    it('generates CSS for multi-value with pipes', () => {
      const result = parse('p:4|8');
      if (!result.success) throw new Error('Parse failed');

      const css = generator.generate(result.node);

      expect(css.declarations).toContain('padding: 4px 8px');
    });
  });

  describe('Value-implied properties', () => {
    it('generates CSS for flex', () => {
      const result = parse('flex');
      if (!result.success) throw new Error('Parse failed');

      const css = generator.generate(result.node);

      expect(css.declarations).toContain('display: flex');
    });

    it('generates CSS for block', () => {
      const result = parse('block');
      if (!result.success) throw new Error('Parse failed');

      const css = generator.generate(result.node);

      expect(css.declarations).toContain('display: block');
    });

    it('generates CSS for abs', () => {
      const result = parse('abs');
      if (!result.success) throw new Error('Parse failed');

      const css = generator.generate(result.node);

      expect(css.declarations).toContain('position: absolute');
    });

    it('generates CSS for bold', () => {
      const result = parse('bold');
      if (!result.success) throw new Error('Parse failed');

      const css = generator.generate(result.node);

      expect(css.declarations).toContain('font-weight: bold');
    });
  });

  describe('State modifiers', () => {
    it('generates CSS with hover state', () => {
      const result = parse('bg:blue:hover');
      if (!result.success) throw new Error('Parse failed');

      const css = generator.generate(result.node);

      expect(css.selector).toContain(':hover');
      expect(css.declarations).toContain('background-color: blue');
    });

    it('generates CSS with focus state', () => {
      const result = parse('text:red:focus');
      if (!result.success) throw new Error('Parse failed');

      const css = generator.generate(result.node);

      expect(css.selector).toContain(':focus');
    });

    it('generates CSS with multiple states', () => {
      const result = parse('bg:blue:hover:focus');
      if (!result.success) throw new Error('Parse failed');

      const css = generator.generate(result.node);

      expect(css.selector).toContain(':hover:focus');
    });
  });

  describe('Breakpoints', () => {
    it('generates CSS with media query', () => {
      const result = parse('font:20@md');
      if (!result.success) throw new Error('Parse failed');

      const css = generator.generate(result.node);

      expect(css.raw).toContain('@media (min-width: 768px)');
      expect(css.breakpoint).toBe('md');
    });

    it('generates CSS with max-width breakpoint', () => {
      const result = parse('p:4@<md');
      if (!result.success) throw new Error('Parse failed');

      const config = { breakpoints: { md: '768px' } };
      const generator = new CSSGenerator(config);
      const css = generator.generate(result.node);

      expect(css.raw).toContain('@media (max-width: 768px)');
    });
  });

  describe('Selectors', () => {
    it('generates CSS with descendant selector', () => {
      const result = parse('font:20_h1');
      if (!result.success) throw new Error('Parse failed');

      const css = generator.generate(result.node);

      expect(css.selector).toContain(' h1');
    });

    it('generates CSS with child selector', () => {
      const result = parse('color:red>p');
      if (!result.success) throw new Error('Parse failed');

      const css = generator.generate(result.node);

      expect(css.selector).toContain(' > p');
    });
  });

  describe('Multi-property utilities', () => {
    it('generates CSS for px (padding-left and padding-right)', () => {
      const result = parse('px:4');
      if (!result.success) throw new Error('Parse failed');

      const css = generator.generate(result.node);

      expect(css.declarations).toContain('padding-left: 4px');
      expect(css.declarations).toContain('padding-right: 4px');
    });

    it('generates CSS for py (padding-top and padding-bottom)', () => {
      const result = parse('py:8');
      if (!result.success) throw new Error('Parse failed');

      const css = generator.generate(result.node);

      expect(css.declarations).toContain('padding-top: 8px');
      expect(css.declarations).toContain('padding-bottom: 8px');
    });
  });

  describe('Grouped syntax', () => {
    it('generates CSS for grouped utilities', () => {
      const result = parse('{font:20;bg:blue}');
      if (!result.success) throw new Error('Parse failed');

      const css = generator.generate(result.node);

      expect(css.selector).toContain('group-');
      expect(css.declarations).toContain('font-size: 20px');
      expect(css.declarations).toContain('background-color: blue');
    });

    it('generates CSS for grouped with hover', () => {
      const result = parse('{bold;text:blue}:hover');
      if (!result.success) throw new Error('Parse failed');

      const css = generator.generate(result.node);

      expect(css.selector).toContain(':hover');
      expect(css.declarations).toContain('font-weight: bold');
      expect(css.declarations).toContain('color: blue');
    });
  });

  describe('Important modifier', () => {
    it('generates CSS with !important', () => {
      const result = parse('bg:blue!');
      if (!result.success) throw new Error('Parse failed');

      const css = generator.generate(result.node);

      expect(css.declarations).toContain('!important');
    });
  });

  describe('Complete CSS generation', () => {
    it('generates complete CSS for multiple utilities', () => {
      const nodes = [
        parse('bg:blue'),
        parse('font:20'),
        parse('p:4'),
      ].map((r) => {
        if (!r.success) throw new Error('Parse failed');
        return r.node;
      });

      const css = generator.generateCSS(nodes);

      expect(css).toContain('.bg\\:blue');
      expect(css).toContain('.font\\:20');
      expect(css).toContain('.p\\:4');
    });

    it('groups breakpoints in media queries', () => {
      const nodes = [
        parse('font:12@md'),
        parse('p:4@md'),
        parse('bg:blue'),
      ].map((r) => {
        if (!r.success) throw new Error('Parse failed');
        return r.node;
      });

      const css = generator.generateCSS(nodes);

      // Should have one @media query with both rules
      const mediaQueries = css.match(/@media/g);
      expect(mediaQueries).toHaveLength(1);
    });

    it('includes Open Props imports when configured', () => {
      const config = {
        openProps: { enabled: true, autoImport: true },
      };
      const generator = new CSSGenerator(config);

      const nodes = [parse('bg:blue')].map((r) => {
        if (!r.success) throw new Error('Parse failed');
        return r.node;
      });

      const css = generator.generateCSS(nodes);

      expect(css).toContain('@import "open-props/style"');
      expect(css).toContain('@import "open-props/normalize"');
    });

    it('wraps utilities in @layer when configured', () => {
      const config = { layers: true };
      const generator = new CSSGenerator(config);

      const nodes = [parse('bg:blue')].map((r) => {
        if (!r.success) throw new Error('Parse failed');
        return r.node;
      });

      const css = generator.generateCSS(nodes);

      expect(css).toContain('@layer utilities');
    });
  });

  describe('Value mapper integration', () => {
    it('uses custom value mapper when provided', () => {
      const valueMapper = (prop: string, value: string) => {
        if (value === 'blue-5') {
          return 'var(--blue-5)';
        }
        return value;
      };

      const generator = new CSSGenerator({}, valueMapper);
      const result = parse('bg:blue-5');
      if (!result.success) throw new Error('Parse failed');

      const css = generator.generate(result.node);

      expect(css.declarations).toContain('var(--blue-5)');
    });
  });
});
