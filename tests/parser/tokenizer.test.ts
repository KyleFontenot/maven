import { describe, it, expect } from 'vitest';
import { tokenize, classifyValue } from '../../src/parser/tokenizer.js';
import { TokenType } from '../../src/parser/types.js';

describe('Tokenizer', () => {
  describe('Basic tokenization', () => {
    it('tokenizes simple property:value', () => {
      const tokens = tokenize('bg:blue');

      expect(tokens).toEqual([
        { type: TokenType.VALUE, value: 'bg', position: 0 },
        { type: TokenType.SEPARATOR, value: ':', position: 2 },
        { type: TokenType.VALUE, value: 'blue', position: 3 },
      ]);
    });

    it('tokenizes property with numeric value', () => {
      const tokens = tokenize('font:20');

      expect(tokens).toEqual([
        { type: TokenType.VALUE, value: 'font', position: 0 },
        { type: TokenType.SEPARATOR, value: ':', position: 4 },
        { type: TokenType.VALUE, value: '20', position: 5 },
      ]);
    });

    it('tokenizes Open Props value', () => {
      const tokens = tokenize('bg:blue-5');

      expect(tokens).toEqual([
        { type: TokenType.VALUE, value: 'bg', position: 0 },
        { type: TokenType.SEPARATOR, value: ':', position: 2 },
        { type: TokenType.VALUE, value: 'blue-5', position: 3 },
      ]);
    });
  });

  describe('Multi-value with pipes', () => {
    it('tokenizes padding with two values', () => {
      const tokens = tokenize('p:4|8');

      expect(tokens).toHaveLength(5);
      expect(tokens[3]).toEqual({ type: TokenType.PIPE, value: '|', position: 3 });
    });

    it('tokenizes border with three values', () => {
      const tokens = tokenize('border:1|solid|gray-5');

      const pipeTokens = tokens.filter((t) => t.type === TokenType.PIPE);
      expect(pipeTokens).toHaveLength(2);
    });
  });

  describe('State modifiers', () => {
    it('tokenizes hover state', () => {
      const tokens = tokenize('bg:blue:hover');

      expect(tokens).toEqual([
        { type: TokenType.VALUE, value: 'bg', position: 0 },
        { type: TokenType.SEPARATOR, value: ':', position: 2 },
        { type: TokenType.VALUE, value: 'blue', position: 3 },
        { type: TokenType.SEPARATOR, value: ':', position: 7 },
        { type: TokenType.VALUE, value: 'hover', position: 8 },
      ]);
    });

    it('tokenizes focus state', () => {
      const tokens = tokenize('text:red:focus');

      expect(tokens[4]).toEqual({ type: TokenType.VALUE, value: 'focus', position: 9 });
    });
  });

  describe('Breakpoints', () => {
    it('tokenizes simple breakpoint', () => {
      const tokens = tokenize('font:20@md');

      expect(tokens).toContainEqual({
        type: TokenType.BREAKPOINT,
        value: '@md',
        position: 7,
      });
    });

    it('tokenizes breakpoint at start', () => {
      const tokens = tokenize('@lg');

      expect(tokens).toEqual([{ type: TokenType.BREAKPOINT, value: '@lg', position: 0 }]);
    });

    it('tokenizes comparison breakpoint', () => {
      const tokens = tokenize('p:4@<md');

      const breakpoint = tokens.find((t) => t.type === TokenType.BREAKPOINT);
      expect(breakpoint).toEqual({
        type: TokenType.BREAKPOINT,
        value: '@<md',
        position: 3,
      });
    });
  });

  describe('Selectors', () => {
    it('tokenizes descendant selector', () => {
      const tokens = tokenize('font:20_h1');

      expect(tokens).toContainEqual({
        type: TokenType.SELECTOR,
        value: '_h1',
        position: 7,
      });
    });

    it('tokenizes child selector', () => {
      const tokens = tokenize('color:red>p');

      expect(tokens).toContainEqual({
        type: TokenType.SELECTOR,
        value: '>p',
        position: 9,
      });
    });

    it('tokenizes selector without target', () => {
      const tokens = tokenize('font:bold_');

      expect(tokens).toContainEqual({
        type: TokenType.SELECTOR,
        value: '_',
        position: 9,
      });
    });
  });

  describe('Grouping syntax', () => {
    it('tokenizes group delimiters', () => {
      const tokens = tokenize('{font:20}');

      expect(tokens[0]).toEqual({
        type: TokenType.GROUP_START,
        value: '{',
        position: 0,
      });
      expect(tokens[tokens.length - 1]).toEqual({
        type: TokenType.GROUP_END,
        value: '}',
        position: 8,
      });
    });

    it('tokenizes semicolon separators', () => {
      const tokens = tokenize('{font:20;bg:blue}');

      const semicolons = tokens.filter((t) => t.type === TokenType.SEMICOLON);
      expect(semicolons).toHaveLength(1);
    });

    it('tokenizes complex grouped syntax', () => {
      const tokens = tokenize('{font:bold;text:blue}:hover');

      expect(tokens[0].type).toBe(TokenType.GROUP_START);
      expect(tokens[tokens.length - 1].value).toBe('hover');
    });
  });

  describe('Combined syntax', () => {
    it('tokenizes state and breakpoint', () => {
      const tokens = tokenize('bg:blue:hover@md');

      expect(tokens).toContainEqual({
        type: TokenType.BREAKPOINT,
        value: '@md',
        position: 13,
      });
    });

    it('tokenizes complex utility', () => {
      const tokens = tokenize('p:size-4|size-8:hover@lg');

      expect(tokens.some((t) => t.type === TokenType.PIPE)).toBe(true);
      expect(tokens.some((t) => t.type === TokenType.BREAKPOINT)).toBe(true);
    });
  });

  describe('Edge cases', () => {
    it('tokenizes hex colors', () => {
      const tokens = tokenize('bg:#ff0000');

      expect(tokens).toContainEqual({
        type: TokenType.VALUE,
        value: '#ff0000',
        position: 3,
      });
    });

    it('tokenizes percentage values', () => {
      const tokens = tokenize('w:50%');

      expect(tokens).toContainEqual({
        type: TokenType.VALUE,
        value: '50%',
        position: 2,
      });
    });

    it('tokenizes calc() function', () => {
      const tokens = tokenize('w:calc(100%-20px)');

      expect(tokens[2].value).toBe('calc(100%-20px)');
    });

    it('throws error on invalid character', () => {
      expect(() => tokenize('bg:blue^test')).toThrow();
    });
  });

  describe('Important modifier', () => {
    it('tokenizes important flag', () => {
      const tokens = tokenize('bg:blue!');

      expect(tokens).toContainEqual({
        type: TokenType.IMPORTANT,
        value: '!',
        position: 7,
      });
    });
  });
});

describe('classifyValue', () => {
  it('classifies pseudo-states', () => {
    expect(classifyValue('hover')).toBe('state');
    expect(classifyValue('focus')).toBe('state');
    expect(classifyValue('active')).toBe('state');
  });

  it('classifies numeric values', () => {
    expect(classifyValue('blue-5')).toBe('value');
    expect(classifyValue('size-4')).toBe('value');
  });

  it('classifies properties', () => {
    expect(classifyValue('bg')).toBe('property');
    expect(classifyValue('font')).toBe('property');
    expect(classifyValue('p')).toBe('property');
  });

  it('defaults to value for unknown strings', () => {
    expect(classifyValue('unknown')).toBe('value');
  });
});
