import {Platform, type ViewStyle} from 'react-native';
import {palette} from './palette';

/**
 * Soft shadows + soft glow.
 *
 * Cards must read as floating, never as flat rectangles glued to the
 * background. On Android we pair a real `elevation` with a coloured
 * `shadowColor` (API 28+) so the native shadow renderer matches iOS instead
 * of drawing the default grey box.
 */

type Shadow = {
  offsetY: number;
  blur: number;
  opacity: number;
  color: string;
  elevation: number;
};

const build = ({offsetY, blur, opacity, color, elevation}: Shadow): ViewStyle =>
  Platform.select<ViewStyle>({
    ios: {
      shadowColor: color,
      shadowOffset: {width: 0, height: offsetY},
      shadowRadius: blur,
      shadowOpacity: opacity,
    },
    default: {
      elevation,
      shadowColor: color,
    },
  })!;

export const elevation = {
  /** No lift — flush tiles nested inside an already-elevated card. */
  none: {} as ViewStyle,

  /** Level 1 — list cells, chips. */
  soft: build({
    offsetY: 4,
    blur: 12,
    opacity: 0.35,
    color: palette.black,
    elevation: 2,
  }),

  /** Level 2 — the default card lift. */
  card: build({
    offsetY: 8,
    blur: 24,
    opacity: 0.45,
    color: palette.black,
    elevation: 6,
  }),

  /** Level 3 — hero cards, floating tab bar, FAB. */
  floating: build({
    offsetY: 16,
    blur: 36,
    opacity: 0.55,
    color: palette.black,
    elevation: 12,
  }),

  /** Level 4 — modals and bottom sheets over the scrim. */
  overlay: build({
    offsetY: 24,
    blur: 48,
    opacity: 0.65,
    color: palette.black,
    elevation: 24,
  }),
} as const;

/** Coloured glow, layered *under* a component to make neon read as light. */
export const glow = {
  crimson: build({
    offsetY: 0,
    blur: 20,
    opacity: 0.75,
    color: palette.crimson.base,
    elevation: 10,
  }),
  crimsonSoft: build({
    offsetY: 0,
    blur: 14,
    opacity: 0.45,
    color: palette.crimson.base,
    elevation: 6,
  }),
  gold: build({
    offsetY: 0,
    blur: 18,
    opacity: 0.6,
    color: palette.gold.base,
    elevation: 8,
  }),
  green: build({
    offsetY: 0,
    blur: 18,
    opacity: 0.6,
    color: palette.green.base,
    elevation: 8,
  }),
  amber: build({
    offsetY: 0,
    blur: 18,
    opacity: 0.6,
    color: palette.amber.base,
    elevation: 8,
  }),
  danger: build({
    offsetY: 0,
    blur: 18,
    opacity: 0.6,
    color: palette.danger.base,
    elevation: 8,
  }),
  violet: build({
    offsetY: 0,
    blur: 18,
    opacity: 0.6,
    color: palette.violet.base,
    elevation: 8,
  }),
  cyan: build({
    offsetY: 0,
    blur: 18,
    opacity: 0.6,
    color: palette.cyan.base,
    elevation: 8,
  }),
} as const;

export type ElevationLevel = keyof typeof elevation;
export type GlowTone = keyof typeof glow;
