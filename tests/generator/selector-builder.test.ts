import { describe, it, expect } from 'vitest';
import {
  escapeClassName,
  buildSelector,
  generateGroupClassName,
} from '../../src/generator/selector-builder.js';

describe('SelectorBuilder', () => {
  describe('escapeClassName()', () => {
    it('escapes colons', () => {
      expect(escapeClassName('bg:blue')).toBe('bg\\:blue');
    });

    it('escapes @ symbols', () => {
      expect(escapeClassName('font:20@md')).toBe('font\\:20\\@md');
    });

    it('escapes multiple special characters', () => {
      expect(escapeClassName('bg:blue:hover@md')).toBe('bg\\:blue\\:hover\\@md');
    });

    it('escapes pipes', () => {
      expect(escapeClassName('p:4|8')).toBe('p\\:4\\|8');
    });

    it('escapes important', () => {
      expect(escapeClassName('bg:blue!')).toBe('bg\\:blue\\!');
    });

    it('does not escape regular characters', () => {
      expect(escapeClassName('flex')).toBe('flex');
    });
  });

  describe('buildSelector()', () => {
    it('builds simple selector', () => {
      expect(buildSelector('bg:blue')).toBe('.bg\\:blue');
    });

    it('builds selector with hover state', () => {
      expect(buildSelector('bg:blue', ['hover'])).toBe('.bg\\:blue:hover');
    });

    it('builds selector with multiple states', () => {
      expect(buildSelector('bg:blue', ['hover', 'focus'])).toBe('.bg\\:blue:hover:focus');
    });

    it('builds selector with descendant', () => {
      expect(buildSelector('font:20', [], ['_h1'])).toBe('.font\\:20 h1');
    });

    it('builds selector with child', () => {
      expect(buildSelector('color:red', [], ['>p'])).toBe('.color\\:red > p');
    });

    it('builds selector with adjacent sibling', () => {
      expect(buildSelector('m:4', [], ['+div'])).toBe('.m\\:4 + div');
    });

    it('builds selector with general sibling', () => {
      expect(buildSelector('p:2', [], ['~span'])).toBe('.p\\:2 ~ span');
    });

    it('builds selector with state and descendant', () => {
      expect(buildSelector('font:bold', ['hover'], ['_h1'])).toBe('.font\\:bold:hover h1');
    });

    it('builds selector with multiple selectors', () => {
      expect(buildSelector('color:red', [], ['_h1', '>span'])).toBe('.color\\:red h1 > span');
    });
  });

  describe('generateGroupClassName()', () => {
    it('generates consistent hash for same input', () => {
      const hash1 = generateGroupClassName('{font:20;bg:blue}');
      const hash2 = generateGroupClassName('{font:20;bg:blue}');
      expect(hash1).toBe(hash2);
    });

    it('generates different hashes for different inputs', () => {
      const hash1 = generateGroupClassName('{font:20;bg:blue}');
      const hash2 = generateGroupClassName('{font:24;bg:red}');
      expect(hash1).not.toBe(hash2);
    });

    it('generates class name with group- prefix', () => {
      const className = generateGroupClassName('{font:20}');
      expect(className).toMatch(/^group-[0-9a-f]{1,8}$/);
    });
  });
});
