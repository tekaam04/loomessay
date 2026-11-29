// Written with Claude Code
// The five drawn story pictures, from the Figma component "Story picture"
// (v5 additions). Two styles: Tile (32 px, tinted, 7 px radius) and Glyph
// (20 px, no tile, used repeated inside grid cells). Keys match Figma and
// stories.picture_key: water, shop, teach, pagume, radio. Water and radio
// are Figma's own SVG files; the others are drawn from Figma's shapes.
// An uploaded picture (pictureUrl: a story-pictures path or a URL) replaces
// the drawing once its signed URL is ready.
import type { PictureKey } from '@/styles/tokens';
import waterTile from '@/assets/stories/water-tile.svg';
import waterGlyph from '@/assets/stories/water-glyph.svg';
import radioTile from '@/assets/stories/radio-tile.svg';
import radioGlyph from '@/assets/stories/radio-glyph.svg';
import { useStoryPictureSrc } from './useStoryPictureSrc';

const svgFiles: Partial<Record<PictureKey, { tile: string; glyph: string }>> = {
  water: { tile: waterTile, glyph: waterGlyph },
  radio: { tile: radioTile, glyph: radioGlyph },
};

export type PictureStyle = 'tile' | 'glyph';

const tint = (k: PictureKey) => `var(--color-story-${k}-tint)`;
const glyph = (k: PictureKey) => `var(--color-story-${k}-glyph)`;

/** Shapes in the 32 × 32 tile frame; the glyph frame is the same shapes moved up-left by 6. */
function Shapes({ k }: { k: 'shop' | 'teach' | 'pagume' }) {
  const g = { fill: glyph(k) };
  const white = { fill: 'var(--color-white)' };
  switch (k) {
    case 'shop':
      return (
        <>
          <rect x="10" y="7" width="13" height="17" rx="2" style={g} />
          <rect x="10" y="7" width="2" height="17" style={{ fill: 'rgb(0 0 0 / 0.25)' }} />
          <rect x="14" y="11" width="7" height="1.5" style={white} />
          <rect x="14" y="15" width="7" height="1.5" style={white} />
          <rect x="14" y="19" width="7" height="1.5" style={white} />
        </>
      );
    case 'teach':
      return (
        <>
          <rect x="7" y="8" width="18" height="12" rx="2" style={g} />
          <rect x="10" y="11" width="10" height="1.5" style={white} />
          <rect x="10" y="15" width="6" height="1.5" style={white} />
          <rect x="11" y="20" width="1.5" height="5" style={g} />
          <rect x="20" y="20" width="1.5" height="5" style={g} />
        </>
      );
    case 'pagume':
      return (
        <>
          {/* 16 × 16 box with a 1.5 px inside border, as in Figma */}
          <rect
            x="8.75"
            y="8.75"
            width="14.5"
            height="14.5"
            rx="2.25"
            style={{ fill: 'var(--color-white)', stroke: glyph(k), strokeWidth: 1.5 }}
          />
          <path d="M8 11a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v2H8z" style={g} />
          <text
            x="16"
            y="21.5"
            textAnchor="middle"
            fontSize="8"
            fontWeight="600"
            fontFamily="'Inter Variable', Inter, sans-serif"
            style={g}
          >
            13
          </text>
        </>
      );
  }
}

export function StoryPicture({
  pictureKey,
  pictureUrl,
  variant = 'tile',
  size = variant === 'tile' ? 32 : 20,
  label,
}: {
  pictureKey: PictureKey | null;
  pictureUrl?: string | null;
  variant?: PictureStyle;
  size?: number;
  /** Accessible name; omit when the story title is next to it. */
  label?: string;
}) {
  const a11y = label
    ? { role: 'img' as const, 'aria-label': label }
    : { 'aria-hidden': true as const };

  const uploaded = useStoryPictureSrc(pictureUrl);
  if (uploaded) {
    return (
      <img
        src={uploaded}
        alt={label ?? ''}
        width={size}
        height={size}
        className="shrink-0 rounded-[7px] object-cover"
        style={{ width: size, height: size }}
      />
    );
  }

  const k: PictureKey = pictureKey ?? 'shop';
  const file = svgFiles[k];
  if (file) {
    return (
      <img
        src={file[variant]}
        alt={label ?? ''}
        width={size}
        height={size}
        className="shrink-0"
        style={{ width: size, height: size }}
      />
    );
  }

  // Glyph = the tile's shapes without the tile, cropped to the 20 × 20 centre.
  const viewBox = variant === 'tile' ? '0 0 32 32' : '6 6 20 20';
  return (
    <svg viewBox={viewBox} width={size} height={size} className="shrink-0" {...a11y}>
      {label && <title>{label}</title>}
      {variant === 'tile' && <rect width="32" height="32" rx="7" style={{ fill: tint(k) }} />}
      <Shapes k={k as 'shop' | 'teach' | 'pagume'} />
    </svg>
  );
}
