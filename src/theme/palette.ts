/**
 * PUSU — Cyber Noir palette.
 *
 * Every value here is sampled from the master mockup. Screens must never
 * hardcode a hex value; if a colour is missing, it gets added here first.
 */

export const palette = {
  /** Neon Crimson — the primary brand energy. */
  crimson: {
    /** Faint wash used behind selected chips / active tab pills. */
    wash: 'rgba(226, 20, 47, 0.10)',
    /** Hairline borders on interactive crimson surfaces. */
    line: 'rgba(226, 20, 47, 0.38)',
    /** Deep base of the primary button gradient. */
    deep: '#7E0C1B',
    /** Core brand red. */
    base: '#E2142F',
    /** Highlight edge of the primary gradient / active icon tint. */
    bright: '#FF2E4D',
    /** Hot centre of a glow pulse. */
    hot: '#FF6274',
    /** Outer glow colour for shadows. */
    glow: 'rgba(255, 46, 77, 0.55)',
  },

  /** Accent Gold — money, prestige, upgrades. */
  gold: {
    wash: 'rgba(232, 178, 58, 0.10)',
    line: 'rgba(232, 178, 58, 0.38)',
    deep: '#7A5A12',
    base: '#E8B23A',
    bright: '#F7CE63',
    glow: 'rgba(247, 206, 99, 0.45)',
  },

  /** Success Green — income, gains, completed states. */
  green: {
    wash: 'rgba(45, 212, 126, 0.10)',
    line: 'rgba(45, 212, 126, 0.34)',
    deep: '#0C6B3C',
    base: '#2DD47E',
    bright: '#5BEFA0',
    glow: 'rgba(45, 212, 126, 0.42)',
  },

  /** Warning Amber — cooldowns, risk, "orta" difficulty. */
  amber: {
    wash: 'rgba(255, 176, 32, 0.10)',
    line: 'rgba(255, 176, 32, 0.34)',
    deep: '#7A5209',
    base: '#FFB020',
    bright: '#FFC85C',
    glow: 'rgba(255, 176, 32, 0.40)',
  },

  /** Danger Red — losses, destructive actions, "zor" difficulty. */
  danger: {
    wash: 'rgba(255, 59, 48, 0.10)',
    line: 'rgba(255, 59, 48, 0.36)',
    deep: '#7A1C17',
    base: '#FF3B30',
    bright: '#FF6A61',
    glow: 'rgba(255, 59, 48, 0.42)',
  },

  /** Cool violet used by the map's nightlife district and rare-tier badges. */
  violet: {
    wash: 'rgba(167, 106, 255, 0.10)',
    line: 'rgba(167, 106, 255, 0.34)',
    base: '#A76AFF',
    bright: '#C79BFF',
    glow: 'rgba(167, 106, 255, 0.40)',
  },

  /** Cyan used by tech / research districts and data readouts. */
  cyan: {
    wash: 'rgba(56, 208, 255, 0.10)',
    line: 'rgba(56, 208, 255, 0.34)',
    base: '#38D0FF',
    bright: '#7FE2FF',
    glow: 'rgba(56, 208, 255, 0.40)',
  },

  /** Neutral ramp — the noir substrate. */
  neutral: {
    /** App background. */
    void: '#090909',
    /** Secondary surface — sheets, headers, grouped sections. */
    surface: '#131313',
    /** Card fill. */
    card: '#171717',
    /** Raised card / pressed-state fill. */
    raised: '#1E1E1E',
    /** Hairline stroke. */
    stroke: '#2A2A2A',
    /** Stronger stroke for separated groups. */
    strokeStrong: '#383838',
    /** Disabled fills. */
    muted: '#4A4A4A',
    /** Tertiary text, inactive tab icons. */
    dim: '#6E6E6E',
    /** Secondary text. */
    subtle: '#9A9A9A',
    /** Primary body text. */
    text: '#E8E8E8',
    /** Titles and numerals. */
    bright: '#FFFFFF',
  },

  /** Glass — blur tint + 10% opacity, per the spec. */
  glass: {
    fill: 'rgba(255, 255, 255, 0.06)',
    fillStrong: 'rgba(255, 255, 255, 0.10)',
    stroke: 'rgba(255, 255, 255, 0.12)',
    strokeStrong: 'rgba(255, 255, 255, 0.18)',
    /** Tint painted under a native blur view so it stays noir. */
    tint: 'rgba(9, 9, 9, 0.55)',
    /** Scrim behind modals and sheets. */
    scrim: 'rgba(4, 4, 4, 0.72)',
  },

  /** Pure values kept out of the neutral ramp so intent stays readable. */
  black: '#000000',
  white: '#FFFFFF',
  transparent: 'transparent',
} as const;

export type Palette = typeof palette;
