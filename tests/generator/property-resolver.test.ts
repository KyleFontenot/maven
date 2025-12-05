import { describe, it, expect } from 'vitest';
import { PropertyResolver } from '../../src/generator/property-resolver.js';

describe('PropertyResolver', () => {
  describe('resolve()', () => {
    it('resolves bg to background-color', () => {
      expect(PropertyResolver.resolve('bg')).toBe('background-color');
    });

    it('resolves p to padding', () => {
      expect(PropertyResolver.resolve('p')).toBe('padding');
    });

    it('resolves m to margin', () => {
      expect(PropertyResolver.resolve('m')).toBe('margin');
    });

    it('resolves font to font-size', () => {
      expect(PropertyResolver.resolve('font')).toBe('font-size');
    });

    it('resolves text to color', () => {
      expect(PropertyResolver.resolve('text')).toBe('color');
    });

    it('resolves w to width', () => {
      expect(PropertyResolver.resolve('w')).toBe('width');
    });

    it('resolves h to height', () => {
      expect(PropertyResolver.resolve('h')).toBe('height');
    });

    it('resolves shadow to box-shadow', () => {
      expect(PropertyResolver.resolve('shadow')).toBe('box-shadow');
    });

    it('resolves rounded to border-radius', () => {
      expect(PropertyResolver.resolve('rounded')).toBe('border-radius');
    });

    it('resolves multi-properties like px', () => {
      expect(PropertyResolver.resolve('px')).toBe('padding-left padding-right');
    });

    it('resolves multi-properties like py', () => {
      expect(PropertyResolver.resolve('py')).toBe('padding-top padding-bottom');
    });

    it('returns full property name unchanged', () => {
      expect(PropertyResolver.resolve('background-color')).toBe('background-color');
    });

    it('returns unknown properties unchanged', () => {
      expect(PropertyResolver.resolve('custom-prop')).toBe('custom-prop');
    });
  });

  describe('isValueImplied()', () => {
    it('returns true for flex', () => {
      expect(PropertyResolver.isValueImplied('flex')).toBe(true);
    });

    it('returns true for block', () => {
      expect(PropertyResolver.isValueImplied('block')).toBe(true);
    });

    it('returns true for abs', () => {
      expect(PropertyResolver.isValueImplied('abs')).toBe(true);
    });

    it('returns false for bg', () => {
      expect(PropertyResolver.isValueImplied('bg')).toBe(false);
    });
  });

  describe('getImpliedPropertyValue()', () => {
    it('returns implied value for flex', () => {
      const result = PropertyResolver.getImpliedPropertyValue('flex');
      expect(result).toEqual({ property: 'display', value: 'flex' });
    });

    it('returns implied value for block', () => {
      const result = PropertyResolver.getImpliedPropertyValue('block');
      expect(result).toEqual({ property: 'display', value: 'block' });
    });

    it('returns implied value for abs', () => {
      const result = PropertyResolver.getImpliedPropertyValue('abs');
      expect(result).toEqual({ property: 'position', value: 'absolute' });
    });

    it('returns implied value for bold', () => {
      const result = PropertyResolver.getImpliedPropertyValue('bold');
      expect(result).toEqual({ property: 'font-weight', value: 'bold' });
    });

    it('returns undefined for non-implied properties', () => {
      const result = PropertyResolver.getImpliedPropertyValue('bg');
      expect(result).toBeUndefined();
    });
  });

  describe('isMultiProperty()', () => {
    it('returns true for px', () => {
      expect(PropertyResolver.isMultiProperty('px')).toBe(true);
    });

    it('returns true for py', () => {
      expect(PropertyResolver.isMultiProperty('py')).toBe(true);
    });

    it('returns false for p', () => {
      expect(PropertyResolver.isMultiProperty('p')).toBe(false);
    });
  });

  describe('splitMultiProperty()', () => {
    it('splits px into padding-left and padding-right', () => {
      const result = PropertyResolver.splitMultiProperty('px');
      expect(result).toEqual(['padding-left', 'padding-right']);
    });

    it('splits py into padding-top and padding-bottom', () => {
      const result = PropertyResolver.splitMultiProperty('py');
      expect(result).toEqual(['padding-top', 'padding-bottom']);
    });

    it('returns single property for non-multi properties', () => {
      const result = PropertyResolver.splitMultiProperty('p');
      expect(result).toEqual(['padding']);
    });
  });

  describe('normalizeValue()', () => {
    it('adds px to numeric padding values', () => {
      expect(PropertyResolver.normalizeValue('padding', '20')).toBe('20px');
    });

    it('adds px to numeric width values', () => {
      expect(PropertyResolver.normalizeValue('width', '100')).toBe('100px');
    });

    it('adds px to numeric font-size values', () => {
      expect(PropertyResolver.normalizeValue('font-size', '16')).toBe('16px');
    });

    it('preserves values with px unit', () => {
      expect(PropertyResolver.normalizeValue('padding', '20px')).toBe('20px');
    });

    it('preserves values with rem unit', () => {
      expect(PropertyResolver.normalizeValue('font-size', '1.5rem')).toBe('1.5rem');
    });

    it('preserves percentage values', () => {
      expect(PropertyResolver.normalizeValue('width', '50%')).toBe('50%');
    });

    it('preserves hex color values', () => {
      expect(PropertyResolver.normalizeValue('background-color', '#ff0000')).toBe('#ff0000');
    });

    it('preserves CSS variables', () => {
      expect(PropertyResolver.normalizeValue('padding', 'var(--size-4)')).toBe('var(--size-4)');
    });

    it('preserves calc functions', () => {
      expect(PropertyResolver.normalizeValue('width', 'calc(100%-20px)')).toBe(
        'calc(100%-20px)'
      );
    });

    it('preserves keyword values', () => {
      expect(PropertyResolver.normalizeValue('display', 'flex')).toBe('flex');
    });

    it('does not add px to z-index', () => {
      expect(PropertyResolver.normalizeValue('z-index', '100')).toBe('100');
    });

    it('does not add px to opacity', () => {
      expect(PropertyResolver.normalizeValue('opacity', '0.5')).toBe('0.5');
    });
  });
});
