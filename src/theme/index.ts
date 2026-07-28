import {palette} from './palette';
import {spacing, radius, size} from './spacing';
import {typography} from './typography';
import {elevation, glow} from './elevation';
import {spring, timing, pressScale, pressOpacity} from './motion';

export {palette} from './palette';
export {spacing, radius, size} from './spacing';
export {typography} from './typography';
export {elevation, glow} from './elevation';
export {spring, timing, pressScale, pressOpacity} from './motion';

export type {Palette} from './palette';
export type {TypographyVariant} from './typography';
export type {ElevationLevel, GlowTone} from './elevation';

/**
 * Semantic tone.
 *
 * Components take a `tone`, never a colour. That is the single rule that
 * keeps ten screens looking like one design system: a Golden button, a gold
 * badge and a gold progress ring all resolve through the same entry here.
 */
export type Tone =
  | 'crimson'
  | 'gold'
  | 'green'
  | 'amber'
  | 'danger'
  | 'violet'
  | 'cyan'
  | 'neutral';

export type ToneRamp = {
  /** Faint fill behind a toned surface. */
  wash: string;
  /** Hairline border. */
  line: string;
  /** Darkest stop of a toned gradient. */
  deep: string;
  /** The tone itself — text, icons, progress fills. */
  base: string;
  /** Lightest stop of a toned gradient, and hover/active tint. */
  bright: string;
  /** Shadow colour for the glow layer. */
  glow: string;
};

const neutralRamp: ToneRamp = {
  wash: 'rgba(255, 255, 255, 0.05)',
  line: palette.neutral.stroke,
  deep: palette.neutral.surface,
  base: palette.neutral.subtle,
  bright: palette.neutral.text,
  glow: 'rgba(0, 0, 0, 0.5)',
};

const ramps: Record<Tone, ToneRamp> = {
  crimson: palette.crimson,
  gold: palette.gold,
  green: palette.green,
  amber: palette.amber,
  danger: palette.danger,
  violet: {...palette.violet, deep: '#3D1D6B'},
  cyan: {...palette.cyan, deep: '#0B4A63'},
  neutral: neutralRamp,
};

export const toneRamp = (tone: Tone): ToneRamp => ramps[tone];

/** Glow style for a tone, or nothing at all for `neutral`. */
export const toneGlow = (tone: Tone) => (tone === 'neutral' ? elevation.none : glow[tone]);

/**
 * The flat theme object. Screens pull from this rather than from the
 * individual modules so imports stay to one line.
 */
export const theme = {
  color: palette,
  spacing,
  radius,
  size,
  type: typography,
  elevation,
  glow,
  spring,
  timing,
  pressScale,
  pressOpacity,
  toneRamp,
  toneGlow,
} as const;

export type Theme = typeof theme;
