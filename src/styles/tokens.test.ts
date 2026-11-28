// @vitest-environment node
// Written with Claude Code
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contrastRatio } from '@/lib/contrast';
import { colors, groupColors, storyColors, textPairs } from './tokens';

const css = readFileSync(new URL('./index.css', import.meta.url), 'utf8').toLowerCase();
const hasVar = (name: string, hex: string) =>
  css.includes(`--color-${name}: ${hex.toLowerCase()};`);

describe('design tokens', () => {
  it('every base color is in the Tailwind theme with the same hex', () => {
    for (const [name, hex] of Object.entries(colors)) expect(hasVar(name, hex), name).toBe(true);
  });

  it('every group and story color is in the Tailwind theme', () => {
    for (const [key, g] of Object.entries(groupColors)) {
      expect(hasVar(`group-${key}-fill`, g.fill), key).toBe(true);
      expect(hasVar(`group-${key}-stroke`, g.stroke), key).toBe(true);
    }
    for (const [key, s] of Object.entries(storyColors)) {
      expect(hasVar(`story-${key}-tint`, s.tint), key).toBe(true);
      expect(hasVar(`story-${key}-glyph`, s.glyph), key).toBe(true);
    }
  });

  it('every text color pairing passes WCAG AA', () => {
    for (const p of textPairs) {
      expect(contrastRatio(p.text, p.bg), p.label).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('computes known contrast ratios', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 0);
    expect(contrastRatio('#FFFFFF', '#FFFFFF')).toBeCloseTo(1, 5);
  });
});
