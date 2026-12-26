import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import {
  CATEGORY_GLYPHS,
  CategoryIcon,
  categoryGlyphSvgMarkup,
  resolveIconCategory,
} from '../../src/components/map/categoryIcons';
import { PIN_CATEGORY_META } from '../../src/data/mapPins';
import type { MapPinCategory } from '../../src/types';

const categories = Object.keys(PIN_CATEGORY_META) as MapPinCategory[];

describe('category SVG marker icons', () => {
  it('has original glyph artwork for every pin category', () => {
    expect(categories.length).toBeGreaterThanOrEqual(40);
    for (const cat of categories) {
      expect(CATEGORY_GLYPHS[cat]?.length, cat).toBeGreaterThan(0);
      for (const el of CATEGORY_GLYPHS[cat]) {
        expect(el.d.length, cat).toBeGreaterThan(4);
      }
    }
    expect(Object.keys(CATEGORY_GLYPHS).sort()).toEqual([...categories].sort());
  });

  it('renders a labelled disc icon and a done badge', () => {
    const { container, rerender } = render(
      <CategoryIcon category="flamingo" size={28} label="Flamingos" />,
    );
    expect(container.querySelector('[role="img"]')?.getAttribute('aria-label')).toBe('Flamingos');
    expect(container.querySelectorAll('svg path').length).toBeGreaterThan(0);
    rerender(<CategoryIcon category="flamingo" size={28} done label="Flamingos found" />);
    // glyph svg + check-badge svg
    expect(container.querySelectorAll('svg').length).toBe(2);
  });

  it('produces inline SVG markup for divIcons without emoji', () => {
    for (const cat of categories) {
      const markup = categoryGlyphSvgMarkup(cat, 16);
      expect(markup.startsWith('<svg')).toBe(true);
      expect(markup).toContain('<path');
      expect(markup).not.toMatch(/[\u{1F300}-\u{1FAFF}]/u);
    }
  });

  it('maps legacy emoji custom-pin icons to SVG categories', () => {
    expect(resolveIconCategory('🦩', 'custom')).toBe('flamingo');
    expect(resolveIconCategory('📍', 'vault')).toBe('custom');
    expect(resolveIconCategory('weapon', 'custom')).toBe('weapon');
    expect(resolveIconCategory(undefined, 'safe')).toBe('safe');
    expect(resolveIconCategory('nonsense', 'safe')).toBe('safe');
  });
});
