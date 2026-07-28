import {Easing, ReduceMotion, type WithSpringConfig, type WithTimingConfig} from 'react-native-reanimated';

/**
 * Motion.
 *
 * Nothing in PUSU snaps. Every transition is either a spring (anything the
 * finger drives) or an eased timing curve (anything the system drives).
 * All configs honour the OS "reduce motion" switch.
 *
 * The springs are defined with duration + dampingRatio rather than
 * stiffness/mass so they behave identically at 60 Hz and 120 Hz.
 */

export const spring = {
  /** Card press-in / press-out. Quick, barely any overshoot. */
  press: {
    duration: 260,
    dampingRatio: 0.82,
    reduceMotion: ReduceMotion.System,
  },
  /** Default UI spring — chips, segmented thumb, badges. */
  standard: {
    duration: 420,
    dampingRatio: 0.78,
    reduceMotion: ReduceMotion.System,
  },
  /** Playful — FAB, toast entry, reward reveals. A visible bounce. */
  bouncy: {
    duration: 520,
    dampingRatio: 0.6,
    reduceMotion: ReduceMotion.System,
  },
  /** Heavy surfaces — bottom sheets, modals. Settles with no wobble. */
  sheet: {
    duration: 480,
    dampingRatio: 0.92,
    reduceMotion: ReduceMotion.System,
  },
  /** Hero transitions between a list cell and its detail screen. */
  hero: {
    duration: 560,
    dampingRatio: 0.86,
    reduceMotion: ReduceMotion.System,
  },
} as const satisfies Record<string, WithSpringConfig>;

export const timing = {
  /** 120 ms — opacity swaps, ripple fade. */
  instant: {
    duration: 120,
    easing: Easing.out(Easing.quad),
    reduceMotion: ReduceMotion.System,
  },
  /** 220 ms — the default fade. */
  fast: {
    duration: 220,
    easing: Easing.bezier(0.2, 0, 0, 1),
    reduceMotion: ReduceMotion.System,
  },
  /** 320 ms — cross-fades between tab content. */
  base: {
    duration: 320,
    easing: Easing.bezier(0.2, 0, 0, 1),
    reduceMotion: ReduceMotion.System,
  },
  /** 520 ms — progress bars filling, income counters. */
  slow: {
    duration: 520,
    easing: Easing.bezier(0.33, 0, 0.15, 1),
    reduceMotion: ReduceMotion.System,
  },
  /** 1600 ms — one half of a glow-pulse cycle. */
  pulse: {
    duration: 1600,
    easing: Easing.inOut(Easing.sin),
    reduceMotion: ReduceMotion.System,
  },
  /** 900 ms — shimmer sweep across a skeleton. */
  shimmer: {
    duration: 900,
    easing: Easing.inOut(Easing.quad),
    reduceMotion: ReduceMotion.System,
  },
} as const satisfies Record<string, WithTimingConfig>;

/** Scale factors used by press feedback, kept consistent app-wide. */
export const pressScale = {
  /** Large surfaces move least — a big card scaling 0.96 looks broken. */
  card: 0.975,
  button: 0.96,
  tile: 0.94,
  icon: 0.9,
} as const;

/** Opacity applied alongside the press scale. */
export const pressOpacity = {
  card: 0.92,
  button: 0.9,
  icon: 0.7,
} as const;
