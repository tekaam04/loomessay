// Written with Claude Code
// Design tokens from BUILD_GUIDE section 4. These values are mirrored in the
// Tailwind @theme block in ./index.css (a unit test checks the two agree).

export const colors = {
  paper: '#FAF6F0',
  white: '#FFFFFF',
  ink: '#2B2420',
  muted: '#6B5F55',
  'muted-strong': '#514740',
  subtle: '#F2EBE1',
  border: '#E3D8C9',
  edge: '#A39586',
  teal: '#0F766E',
  'teal-dark': '#115E59',
  // From the Figma component library (Button v5): pressed primary and disabled fill.
  'teal-pressed': '#0D4A45',
  disabled: '#EAE1D5',
  'teal-tint': '#E6F4F1',
  marigold: '#E8A33D',
  'marigold-tint': '#F6E3C7',
  'marigold-text': '#7A4B0B',
  terracotta: '#B4441C',
  'terracotta-fill': '#FCEDE6',
  green: '#15803D',
  'green-fill': '#F0FDF4',
  'green-text': '#166534',
} as const;

export type ColorName = keyof typeof colors;

export const colorLabels: Record<ColorName, string> = {
  paper: 'Paper (page background)',
  white: 'White (cards)',
  ink: 'Ink (main text)',
  muted: 'Muted text',
  'muted-strong': 'Strong muted',
  subtle: 'Subtle fill',
  border: 'Border',
  edge: 'Edge',
  teal: 'Teal (primary)',
  'teal-dark': 'Teal dark (hover)',
  'teal-pressed': 'Teal pressed (Figma)',
  disabled: 'Disabled fill (Figma)',
  'teal-tint': 'Teal tint',
  marigold: 'Marigold',
  'marigold-tint': 'Marigold tint',
  'marigold-text': 'Marigold text',
  terracotta: 'Terracotta (errors, repeats)',
  'terracotta-fill': 'Terracotta fill',
  green: 'Green (success)',
  'green-fill': 'Green fill',
  'green-text': 'Green text',
};

/** The six prompt group colors. Custom groups cycle through these in order. */
export const groupColors = {
  why: { name: 'Why us?', fill: '#E6F4F1', stroke: '#0F766E' },
  community: { name: 'Community', fill: '#F6E3C7', stroke: '#C98A1E' },
  intellectual: { name: 'Intellectual interest', fill: '#E8E6F4', stroke: '#7B6FB0' },
  identity: { name: 'Identity', fill: '#F3E1EC', stroke: '#9C5B85' },
  challenge: { name: 'Challenge', fill: '#E7F0E4', stroke: '#4E7D45' },
  short: { name: 'Short answers', fill: '#F2EBE1', stroke: '#A39586' },
} as const;

export type GroupColorKey = keyof typeof groupColors;
export const groupColorOrder: GroupColorKey[] = [
  'why',
  'community',
  'intellectual',
  'identity',
  'challenge',
  'short',
];
export const colorKeyForIndex = (i: number): GroupColorKey =>
  groupColorOrder[i % groupColorOrder.length]!;

/**
 * Story pictures (tint / glyph). Keys match the Figma component names and
 * stories.picture_key: water, shop (notebook), teach (chalkboard),
 * pagume (calendar "13") and radio. Radio's colors come from Figma.
 */
export const storyColors = {
  water: { name: 'Water drop', tint: '#DCE6F2', glyph: '#3F6EA5' },
  shop: { name: 'Notebook (shop)', tint: '#D5ECE8', glyph: '#0F766E' },
  teach: { name: 'Chalkboard (teach)', tint: '#F6E3C7', glyph: '#A8701A' },
  pagume: { name: 'Calendar "13" (pagume)', tint: '#F0DDE9', glyph: '#9C5B85' },
  radio: { name: 'Radio', tint: '#FAE0E0', glyph: '#B33845' },
} as const;

export type PictureKey = keyof typeof storyColors;
export const pictureKeys = Object.keys(storyColors) as PictureKey[];
export const pictureName = (k: PictureKey) => storyColors[k].name;

/** Inter UI sizes (px) with their line heights, and the two weights. */
export const uiSizes = [
  { name: '12', size: 12, lineHeight: 16 },
  { name: '13', size: 13, lineHeight: 18 },
  { name: '14', size: 14, lineHeight: 20 },
  { name: '16', size: 16, lineHeight: 24 },
  { name: '18', size: 18, lineHeight: 26 },
] as const;

/** Source Serif 4 sizes: titles (SemiBold) and draft text (Regular 16/26). */
export const serifSizes = [
  { name: 'draft', size: 16, lineHeight: 26, use: 'Essay draft text' },
  { name: 'title-sm', size: 20, lineHeight: 28, use: 'Card and panel titles' },
  { name: 'title', size: 30, lineHeight: 38, use: 'Page titles (Figma: 30, line height 1.25)' },
] as const;

export const weights = [
  { name: 'Regular', value: 400, className: 'font-normal' },
  { name: 'Semi Bold', value: 600, className: 'font-semibold' },
] as const;

/**
 * Every text-on-background pairing the UI uses. Each must pass WCAG AA
 * (4.5:1 for normal text). Checked by tokens.test.ts and shown on /styles.
 */
export const textPairs: { text: string; bg: string; label: string }[] = [
  { label: 'Ink on paper', text: colors.ink, bg: colors.paper },
  { label: 'Ink on white', text: colors.ink, bg: colors.white },
  { label: 'Ink on subtle', text: colors.ink, bg: colors.subtle },
  { label: 'Muted on paper', text: colors.muted, bg: colors.paper },
  { label: 'Muted on white', text: colors.muted, bg: colors.white },
  { label: 'Muted on subtle', text: colors.muted, bg: colors.subtle },
  { label: 'Strong muted on subtle', text: colors['muted-strong'], bg: colors.subtle },
  { label: 'Teal on paper (links)', text: colors.teal, bg: colors.paper },
  { label: 'Teal on white', text: colors.teal, bg: colors.white },
  { label: 'Teal dark on teal tint', text: colors['teal-dark'], bg: colors['teal-tint'] },
  { label: 'White on teal (primary button)', text: colors.white, bg: colors.teal },
  { label: 'White on teal dark (hover)', text: colors.white, bg: colors['teal-dark'] },
  { label: 'White on teal pressed', text: colors.white, bg: colors['teal-pressed'] },
  {
    label: 'Strong muted on disabled (disabled primary)',
    text: colors['muted-strong'],
    bg: colors.disabled,
  },
  { label: 'Muted on white (disabled secondary)', text: colors.muted, bg: colors.white },
  {
    label: 'Marigold text on marigold tint',
    text: colors['marigold-text'],
    bg: colors['marigold-tint'],
  },
  { label: 'Marigold text on white', text: colors['marigold-text'], bg: colors.white },
  {
    label: 'Terracotta on terracotta fill',
    text: colors.terracotta,
    bg: colors['terracotta-fill'],
  },
  { label: 'Terracotta on white', text: colors.terracotta, bg: colors.white },
  { label: 'Green text on green fill', text: colors['green-text'], bg: colors['green-fill'] },
  { label: 'White on ink (toast)', text: colors.white, bg: colors.ink },
  ...Object.values(groupColors).map((g) => ({
    label: `Ink on ${g.name} fill`,
    text: colors.ink,
    bg: g.fill,
  })),
];
