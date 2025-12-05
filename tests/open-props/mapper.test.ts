import { describe, it, expect } from 'vitest';
import { OpenPropsMapper } from '../../src/open-props/mapper.js';

describe('OpenPropsMapper', () => {
  const mapper = new OpenPropsMapper();

  describe('Color mapping', () => {
    it('maps exact color tokens', () => {
      expect(mapper.mapValue('background-color', 'blue-5')).toBe('var(--blue-5)');
      expect(mapper.mapValue('color', 'red-9')).toBe('var(--red-9)');
      expect(mapper.mapValue('border-color', 'gray-3')).toBe('var(--gray-3)');
    });

    it('maps base color names to shade 5', () => {
      expect(mapper.mapValue('background-color', 'blue')).toBe('var(--blue-5)');
      expect(mapper.mapValue('color', 'red')).toBe('var(--red-5)');
      expect(mapper.mapValue('background-color', 'purple')).toBe('var(--purple-5)');
    });

    it('handles all color shades 0-12', () => {
      expect(mapper.mapValue('color', 'blue-0')).toBe('var(--blue-0)');
      expect(mapper.mapValue('color', 'blue-6')).toBe('var(--blue-6)');
      expect(mapper.mapValue('color', 'blue-12')).toBe('var(--blue-12)');
    });

    it('preserves hex colors', () => {
      expect(mapper.mapValue('background-color', '#ff0000')).toBe('#ff0000');
      expect(mapper.mapValue('color', '#123456')).toBe('#123456');
    });

    it('preserves CSS color functions', () => {
      expect(mapper.mapValue('color', 'rgb(255,0,0)')).toBe('rgb(255,0,0)');
      expect(mapper.mapValue('color', 'rgba(0,0,0,0.5)')).toBe('rgba(0,0,0,0.5)');
      expect(mapper.mapValue('color', 'hsl(120,50%,50%)')).toBe('hsl(120,50%,50%)');
    });

    it('preserves CSS keywords', () => {
      expect(mapper.mapValue('color', 'transparent')).toBe('transparent');
      expect(mapper.mapValue('color', 'currentColor')).toBe('currentColor');
      expect(mapper.mapValue('color', 'white')).toBe('white');
      expect(mapper.mapValue('color', 'black')).toBe('black');
    });
  });

  describe('Size/spacing mapping', () => {
    it('maps size tokens', () => {
      expect(mapper.mapValue('padding', 'size-4')).toBe('var(--size-4)');
      expect(mapper.mapValue('margin', 'size-8')).toBe('var(--size-8)');
      expect(mapper.mapValue('width', 'size-10')).toBe('var(--size-10)');
    });

    it('infers size tokens from numbers', () => {
      expect(mapper.mapValue('padding', '4')).toBe('var(--size-4)');
      expect(mapper.mapValue('margin', '8')).toBe('var(--size-8)');
      expect(mapper.mapValue('gap', '2')).toBe('var(--size-2)');
    });

    it('maps fluid sizes', () => {
      expect(mapper.mapValue('padding', 'size-fluid-3')).toBe('var(--size-fluid-3)');
    });

    it('handles all size tokens 0-15', () => {
      expect(mapper.mapValue('padding', 'size-0')).toBe('var(--size-0)');
      expect(mapper.mapValue('padding', 'size-15')).toBe('var(--size-15)');
    });

    it('preserves values with units', () => {
      expect(mapper.mapValue('padding', '20px')).toBe('20px');
      expect(mapper.mapValue('margin', '1.5rem')).toBe('1.5rem');
      expect(mapper.mapValue('width', '50%')).toBe('50%');
      expect(mapper.mapValue('height', '100vh')).toBe('100vh');
    });
  });

  describe('Font size mapping', () => {
    it('maps font-size tokens', () => {
      expect(mapper.mapValue('font-size', 'font-size-3')).toBe('var(--font-size-3)');
      expect(mapper.mapValue('font-size', 'font-size-6')).toBe('var(--font-size-6)');
    });

    it('infers font-size from size- pattern', () => {
      expect(mapper.mapValue('font-size', 'size-3')).toBe('var(--font-size-3)');
      expect(mapper.mapValue('font-size', 'size-6')).toBe('var(--font-size-6)');
    });

    it('infers font-size from single digit numbers', () => {
      expect(mapper.mapValue('font-size', '3')).toBe('var(--font-size-3)');
      expect(mapper.mapValue('font-size', '6')).toBe('var(--font-size-6)');
    });

    it('handles all font-size tokens 0-8', () => {
      expect(mapper.mapValue('font-size', 'font-size-0')).toBe('var(--font-size-0)');
      expect(mapper.mapValue('font-size', 'font-size-8')).toBe('var(--font-size-8)');
    });
  });

  describe('Shadow mapping', () => {
    it('maps shadow tokens', () => {
      expect(mapper.mapValue('box-shadow', 'shadow-2')).toBe('var(--shadow-2)');
      expect(mapper.mapValue('box-shadow', 'shadow-5')).toBe('var(--shadow-5)');
    });

    it('infers shadow from numbers', () => {
      expect(mapper.mapValue('box-shadow', '2')).toBe('var(--shadow-2)');
      expect(mapper.mapValue('box-shadow', '5')).toBe('var(--shadow-5)');
    });

    it('handles all shadow tokens 1-6', () => {
      expect(mapper.mapValue('box-shadow', 'shadow-1')).toBe('var(--shadow-1)');
      expect(mapper.mapValue('box-shadow', 'shadow-6')).toBe('var(--shadow-6)');
    });
  });

  describe('Border radius mapping', () => {
    it('maps radius tokens', () => {
      expect(mapper.mapValue('border-radius', 'radius-2')).toBe('var(--radius-2)');
      expect(mapper.mapValue('border-radius', 'radius-4')).toBe('var(--radius-4)');
    });

    it('maps radius-round', () => {
      expect(mapper.mapValue('border-radius', 'round')).toBe('var(--radius-round)');
      expect(mapper.mapValue('border-radius', 'radius-round')).toBe('var(--radius-round)');
    });

    it('infers radius from numbers', () => {
      expect(mapper.mapValue('border-radius', '2')).toBe('var(--radius-2)');
      expect(mapper.mapValue('border-radius', '4')).toBe('var(--radius-4)');
    });
  });

  describe('Line height mapping', () => {
    it('maps line height tokens', () => {
      expect(mapper.mapValue('line-height', 'font-lineheight-3')).toBe('var(--font-lineheight-3)');
    });

    it('maps leading alias', () => {
      expect(mapper.mapValue('line-height', 'leading-3')).toBe('var(--font-lineheight-3)');
    });
  });

  describe('Letter spacing mapping', () => {
    it('maps letter spacing tokens', () => {
      expect(mapper.mapValue('letter-spacing', 'font-letterspacing-2')).toBe(
        'var(--font-letterspacing-2)'
      );
    });

    it('maps tracking alias', () => {
      expect(mapper.mapValue('letter-spacing', 'tracking-2')).toBe('var(--font-letterspacing-2)');
    });
  });

  describe('Gradient mapping', () => {
    it('maps gradient tokens', () => {
      expect(mapper.mapValue('background-image', 'gradient-5')).toBe('var(--gradient-5)');
      expect(mapper.mapValue('background', 'gradient-15')).toBe('var(--gradient-15)');
    });
  });

  describe('Font weight mapping', () => {
    it('maps font weight tokens', () => {
      expect(mapper.mapValue('font-weight', 'font-weight-7')).toBe('var(--font-weight-7)');
      expect(mapper.mapValue('font-weight', 'font-weight-9')).toBe('var(--font-weight-9)');
    });

    it('preserves CSS keywords', () => {
      expect(mapper.mapValue('font-weight', 'bold')).toBe('bold');
      expect(mapper.mapValue('font-weight', 'normal')).toBe('normal');
    });
  });

  describe('Custom tokens', () => {
    it('uses custom tokens when provided', () => {
      const customMapper = new OpenPropsMapper(true, {
        primary: '--color-primary',
        secondary: '--color-secondary',
      });

      expect(customMapper.mapValue('background-color', 'primary')).toBe('var(--color-primary)');
      expect(customMapper.mapValue('color', 'secondary')).toBe('var(--color-secondary)');
    });

    it('custom tokens take precedence over Open Props', () => {
      const customMapper = new OpenPropsMapper(true, {
        'blue-5': '--my-custom-blue',
      });

      expect(customMapper.mapValue('background-color', 'blue-5')).toBe('var(--my-custom-blue)');
    });
  });

  describe('Disabled mapper', () => {
    it('returns original values when disabled', () => {
      const disabledMapper = new OpenPropsMapper(false);

      expect(disabledMapper.mapValue('background-color', 'blue-5')).toBe('blue-5');
      expect(disabledMapper.mapValue('padding', 'size-4')).toBe('size-4');
      expect(disabledMapper.mapValue('font-size', 'font-size-3')).toBe('font-size-3');
    });
  });

  describe('Edge cases', () => {
    it('preserves CSS calc functions', () => {
      expect(mapper.mapValue('width', 'calc(100%-20px)')).toBe('calc(100%-20px)');
    });

    it('preserves CSS var() functions', () => {
      expect(mapper.mapValue('padding', 'var(--my-custom)')).toBe('var(--my-custom)');
    });

    it('preserves url() functions', () => {
      expect(mapper.mapValue('background-image', 'url(/image.png)')).toBe('url(/image.png)');
    });

    it('preserves CSS keywords', () => {
      expect(mapper.mapValue('display', 'flex')).toBe('flex');
      expect(mapper.mapValue('position', 'absolute')).toBe('absolute');
      expect(mapper.mapValue('border-style', 'solid')).toBe('solid');
    });

    it('handles pure numbers', () => {
      expect(mapper.mapValue('z-index', '100')).toBe('100');
      expect(mapper.mapValue('opacity', '0.5')).toBe('0.5');
    });
  });

  describe('Batch mapping', () => {
    it('maps multiple values', () => {
      const values = ['blue-5', 'size-4', '#ff0000'];
      const result = mapper.mapValues('padding', values);

      expect(result).toEqual(['var(--blue-5)', 'var(--size-4)', '#ff0000']);
    });
  });
});
