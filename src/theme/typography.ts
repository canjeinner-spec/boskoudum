import {Platform, type TextStyle} from 'react-native';

/**
 * Typography.
 *
 * iOS renders in SF Pro Display (the system face) so the app is
 * indistinguishable from SwiftUI. Android falls back to the Roboto family,
 * which keeps Material 3's metrics. Neither platform ships a bundled font —
 * using the system face is what makes this read as native rather than as a
 * cross-platform app with a custom webfont.
 */

const family = Platform.select({
  ios: {
    regular: 'SF Pro Display',
    medium: 'SF Pro Display',
    semibold: 'SF Pro Display',
    bold: 'SF Pro Display',
    /** Tabular numerals for money columns. */
    mono: 'SF Mono',
  },
  default: {
    regular: 'Roboto',
    medium: 'Roboto-Medium',
    semibold: 'Roboto-Medium',
    bold: 'Roboto-Bold',
    mono: 'RobotoMono-Regular',
  },
})!;

const weight = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
  heavy: '800',
} as const satisfies Record<string, TextStyle['fontWeight']>;

/**
 * On iOS the system face is selected by weight, not by family name, so we
 * only pass fontFamily on Android where the named files exist.
 */
const face = (w: keyof typeof weight): TextStyle =>
  Platform.OS === 'ios'
    ? {fontWeight: weight[w]}
    : {fontFamily: family[w === 'heavy' ? 'bold' : w], fontWeight: weight[w]};

export const typography = {
  /** Splash wordmark — wide-tracked, the loudest type in the app. */
  wordmark: {
    ...face('heavy'),
    fontSize: 44,
    lineHeight: 52,
    letterSpacing: 14,
  },
  /** Large title on scroll-top headers (iOS Large Title behaviour). */
  displayLarge: {
    ...face('bold'),
    fontSize: 34,
    lineHeight: 41,
    letterSpacing: 0.37,
  },
  /** Screen titles — "SOKAK SUÇLARI", "MEKAN İMPARATORLUĞU". */
  title: {
    ...face('bold'),
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: 0.5,
  },
  /** Compact navigation-bar title. */
  navTitle: {
    ...face('semibold'),
    fontSize: 17,
    lineHeight: 22,
    letterSpacing: 0.2,
  },
  /** Card titles — medium weight per the spec. */
  cardTitle: {
    ...face('medium'),
    fontSize: 17,
    lineHeight: 22,
    letterSpacing: 0.1,
  },
  /** Section eyebrow — "SON OLAYLAR", "YÖNETİM". Always uppercase. */
  sectionLabel: {
    ...face('semibold'),
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 1.4,
  },
  /** Body copy. */
  body: {
    ...face('regular'),
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: 0,
  },
  /** Secondary body — subtitles under a card title. */
  bodySmall: {
    ...face('regular'),
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0,
  },
  /** Metadata, timestamps, "Seviye 12". */
  caption: {
    ...face('regular'),
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.2,
  },
  /** Button labels. */
  button: {
    ...face('semibold'),
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: 0.8,
  },
  /** Small button / chip label. */
  buttonSmall: {
    ...face('semibold'),
    fontSize: 13,
    lineHeight: 16,
    letterSpacing: 0.6,
  },
  /** Hero numerals — "$1,250,000". Bold, per the spec. */
  numeralLarge: {
    ...face('bold'),
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.4,
  },
  /** Standard numerals in stat rows. */
  numeral: {
    ...face('bold'),
    fontSize: 17,
    lineHeight: 22,
    letterSpacing: -0.2,
  },
  /** Dense numerals inside pills and list cells. */
  numeralSmall: {
    ...face('bold'),
    fontSize: 13,
    lineHeight: 17,
    letterSpacing: -0.1,
  },
  /** Countdown timers — tabular so digits don't jitter as they tick. */
  timer: {
    ...face('semibold'),
    fontSize: 13,
    lineHeight: 17,
    letterSpacing: 0.4,
    fontVariant: ['tabular-nums'],
  },
  /** Bottom-navigation labels. */
  tabLabel: {
    ...face('medium'),
    fontSize: 10,
    lineHeight: 13,
    letterSpacing: 0.5,
  },
} as const satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof typography;
