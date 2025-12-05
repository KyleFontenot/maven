import { describe, it, expect } from 'vitest';
import { parse } from '../../src/parser/parser.js';

describe('Parser', () => {
  describe('Basic parsing', () => {
    it('parses simple property:value', () => {
      const result = parse('bg:blue');

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.node).toMatchObject({
          type: 'class',
          property: 'bg',
          values: ['blue'],
          states: [],
          breakpoints: [],
          selectors: [],
          important: false,
          grouped: [],
          raw: 'bg:blue',
        });
      }
    });

    it('parses property with numeric value', () => {
      const result = parse('font:20');

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.node.property).toBe('font');
        expect(result.node.values).toEqual(['20']);
      }
    });

    it('parses Open Props value', () => {
      const result = parse('p:size-4');

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.node.property).toBe('p');
        expect(result.node.values).toEqual(['size-4']);
      }
    });

    it('parses single-word utility', () => {
      const result = parse('flex');

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.node.property).toBe('flex');
        expect(result.node.values).toEqual([]);
      }
    });
  });

  describe('Multi-value parsing', () => {
    it('parses two values with pipe', () => {
      const result = parse('p:4|8');

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.node.property).toBe('p');
        expect(result.node.values).toEqual(['4', '8']);
      }
    });

    it('parses three values with pipes', () => {
      const result = parse('border:1|solid|gray-5');

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.node.property).toBe('border');
        expect(result.node.values).toEqual(['1', 'solid', 'gray-5']);
      }
    });

    it('parses four values', () => {
      const result = parse('m:1|2|3|4');

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.node.values).toEqual(['1', '2', '3', '4']);
      }
    });
  });

  describe('State modifiers', () => {
    it('parses hover state', () => {
      const result = parse('bg:blue:hover');

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.node.property).toBe('bg');
        expect(result.node.values).toEqual(['blue']);
        expect(result.node.states).toEqual(['hover']);
      }
    });

    it('parses focus state', () => {
      const result = parse('text:red:focus');

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.node.states).toEqual(['focus']);
      }
    });

    it('parses multiple states', () => {
      const result = parse('bg:blue:hover:focus');

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.node.states).toEqual(['hover', 'focus']);
      }
    });

    it('parses state with Open Props value', () => {
      const result = parse('bg:blue-5:hover');

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.node.values).toEqual(['blue-5']);
        expect(result.node.states).toEqual(['hover']);
      }
    });
  });

  describe('Breakpoints', () => {
    it('parses simple breakpoint', () => {
      const result = parse('font:20@md');

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.node.property).toBe('font');
        expect(result.node.values).toEqual(['20']);
        expect(result.node.breakpoints).toEqual(['md']);
      }
    });

    it('parses multiple breakpoints', () => {
      const result = parse('p:4@sm@md');

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.node.breakpoints).toEqual(['sm', 'md']);
      }
    });

    it('parses comparison breakpoint', () => {
      const result = parse('font:12@<md');

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.node.breakpoints).toEqual(['<md']);
      }
    });
  });

  describe('Selectors', () => {
    it('parses descendant selector', () => {
      const result = parse('font:20_h1');

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.node.selectors).toEqual(['_h1']);
      }
    });

    it('parses child selector', () => {
      const result = parse('color:red>p');

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.node.selectors).toEqual(['>p']);
      }
    });

    it('parses multiple selectors', () => {
      const result = parse('font:bold_h1>span');

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.node.selectors).toContain('_h1');
        expect(result.node.selectors).toContain('>span');
      }
    });
  });

  describe('Grouped syntax', () => {
    it('parses simple grouped utilities', () => {
      const result = parse('{font:20;bg:blue}');

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.node.property).toBe('group');
        expect(result.node.grouped).toHaveLength(2);
        expect(result.node.grouped[0]?.property).toBe('font');
        expect(result.node.grouped[1]?.property).toBe('bg');
      }
    });

    it('parses grouped with state modifier', () => {
      const result = parse('{font:bold;text:blue}:hover');

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.node.states).toEqual(['hover']);
        expect(result.node.grouped).toHaveLength(2);
      }
    });

    it('parses grouped with breakpoint', () => {
      const result = parse('{p:4;bg:white}@md');

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.node.breakpoints).toEqual(['md']);
      }
    });

    it('parses grouped with state and breakpoint', () => {
      const result = parse('{bg:blue;text:white}:hover@lg');

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.node.states).toEqual(['hover']);
        expect(result.node.breakpoints).toEqual(['lg']);
      }
    });
  });

  describe('Combined syntax', () => {
    it('parses value with state and breakpoint', () => {
      const result = parse('bg:blue-5:hover@md');

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.node).toMatchObject({
          property: 'bg',
          values: ['blue-5'],
          states: ['hover'],
          breakpoints: ['md'],
        });
      }
    });

    it('parses multi-value with state', () => {
      const result = parse('p:4|8:hover');

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.node.values).toEqual(['4', '8']);
        expect(result.node.states).toEqual(['hover']);
      }
    });

    it('parses selector with state and breakpoint', () => {
      const result = parse('font:bold_h1:hover@md');

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.node.selectors).toEqual(['_h1']);
        expect(result.node.states).toEqual(['hover']);
        expect(result.node.breakpoints).toEqual(['md']);
      }
    });
  });

  describe('Important modifier', () => {
    it('parses important flag', () => {
      const result = parse('bg:blue!');

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.node.important).toBe(true);
      }
    });

    it('parses important with state', () => {
      const result = parse('bg:blue:hover!');

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.node.important).toBe(true);
        expect(result.node.states).toEqual(['hover']);
      }
    });
  });

  describe('Error handling', () => {
    it('returns error for invalid syntax', () => {
      const result = parse('::invalid');

      expect(result.success).toBe(false);
    });

    it('returns error for unmatched group', () => {
      const result = parse('{font:20');

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.message).toContain('Unmatched');
      }
    });
  });

  describe('Edge cases', () => {
    it('parses hex color', () => {
      const result = parse('bg:#ff0000');

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.node.values).toEqual(['#ff0000']);
      }
    });

    it('parses percentage value', () => {
      const result = parse('w:50%');

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.node.values).toEqual(['50%']);
      }
    });

    it('parses calc function', () => {
      const result = parse('w:calc(100%-20px)');

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.node.values).toEqual(['calc(100%-20px)']);
      }
    });
  });
});
