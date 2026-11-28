// Written with Claude Code
// Literal Tailwind classes per group color (Tailwind can't see built-up names).
import type { GroupColorKey, PictureKey } from '@/styles/tokens';

export const groupClasses: Record<GroupColorKey, { box: string; dot: string; chip: string }> = {
  why: {
    box: 'bg-group-why-fill border-group-why-stroke',
    dot: 'bg-group-why-stroke',
    chip: 'bg-group-why-fill',
  },
  community: {
    box: 'bg-group-community-fill border-group-community-stroke',
    dot: 'bg-group-community-stroke',
    chip: 'bg-group-community-fill',
  },
  intellectual: {
    box: 'bg-group-intellectual-fill border-group-intellectual-stroke',
    dot: 'bg-group-intellectual-stroke',
    chip: 'bg-group-intellectual-fill',
  },
  identity: {
    box: 'bg-group-identity-fill border-group-identity-stroke',
    dot: 'bg-group-identity-stroke',
    chip: 'bg-group-identity-fill',
  },
  challenge: {
    box: 'bg-group-challenge-fill border-group-challenge-stroke',
    dot: 'bg-group-challenge-stroke',
    chip: 'bg-group-challenge-fill',
  },
  short: {
    box: 'bg-group-short-fill border-group-short-stroke',
    dot: 'bg-group-short-stroke',
    chip: 'bg-group-short-fill',
  },
};

/** Light story tints for filled grid cells. */
export const storyTintClass: Record<PictureKey, string> = {
  water: 'bg-story-water-tint',
  shop: 'bg-story-shop-tint',
  teach: 'bg-story-teach-tint',
  pagume: 'bg-story-pagume-tint',
  radio: 'bg-story-radio-tint',
};
