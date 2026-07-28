/**
 * 8pt grid. Nothing in PUSU is laid out off-grid — the only exceptions are
 * hairlines and optical nudges on icons, which are documented where used.
 */

export const spacing = {
  /** 2 — hairline gaps inside a chip. */
  hairline: 2,
  /** 4 — icon-to-label in dense rows. */
  xxs: 4,
  /** 8 — the grid unit. */
  xs: 8,
  /** 12 — inside compact cards. */
  sm: 12,
  /** 16 — default gutter between stacked cards. */
  md: 16,
  /** 20 — card padding on primary content. */
  lg: 20,
  /** 24 — screen horizontal padding, large card padding. */
  xl: 24,
  /** 32 — section break. */
  xxl: 32,
  /** 40 — hero break. */
  xxxl: 40,
  /** 56 — splash-scale breathing room. */
  huge: 56,
} as const;

export const radius = {
  /** 8 — chips, tiny badges. */
  xs: 8,
  /** 12 — inputs, segmented segments. */
  sm: 12,
  /** 16 — inner tiles nested in a card. */
  md: 16,
  /** 20 — buttons. */
  lg: 20,
  /** 24 — the signature card radius. */
  xl: 24,
  /** 32 — bottom sheets, hero cards. */
  xxl: 32,
  /** Fully round. */
  pill: 999,
} as const;

/** Fixed heights so every screen's rhythm matches the mockup exactly. */
export const size = {
  buttonSm: 40,
  buttonMd: 52,
  buttonLg: 60,
  input: 52,
  segmented: 40,
  chip: 32,
  tabBar: 64,
  /** Distance the floating tab bar sits above the safe-area edge. */
  tabBarFloat: 12,
  headerLarge: 96,
  headerCompact: 56,
  avatarSm: 32,
  avatarMd: 44,
  avatarLg: 56,
  avatarXl: 72,
  iconSm: 16,
  iconMd: 20,
  iconLg: 24,
  iconXl: 28,
  progressBar: 6,
  progressBarThick: 10,
  /** Hairline that survives on 3x screens. */
  hairline: 1,
} as const;

export type Spacing = typeof spacing;
export type Radius = typeof radius;
export type Size = typeof size;
