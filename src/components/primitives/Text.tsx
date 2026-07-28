import React from 'react';
import {Text as RNText, StyleSheet, type TextProps as RNTextProps} from 'react-native';
import {palette, typography, toneRamp, type Tone, type TypographyVariant} from '@/theme';

export type TextColor =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'bright'
  | 'inverse'
  | Tone;

const resolveColor = (color: TextColor): string => {
  switch (color) {
    case 'primary':
      return palette.neutral.text;
    case 'secondary':
      return palette.neutral.subtle;
    case 'tertiary':
      return palette.neutral.dim;
    case 'bright':
      return palette.neutral.bright;
    case 'inverse':
      return palette.neutral.void;
    default:
      return toneRamp(color).base;
  }
};

export type TextProps = RNTextProps & {
  variant?: TypographyVariant;
  color?: TextColor;
  /** Uppercases the content — used by section labels and button captions. */
  uppercase?: boolean;
  /** Adds a soft neon glow behind the glyphs. Reserve it for numerals. */
  glow?: boolean;
};

/**
 * The only text component in the app.
 *
 * Screens pick a `variant` and a semantic `color`; they never reach for a
 * raw fontSize or hex. `allowFontScaling` is capped rather than disabled so
 * the app respects accessibility settings without the card layouts blowing
 * apart at the largest sizes.
 */
export const Text = ({
  variant = 'body',
  color = 'primary',
  uppercase,
  glow,
  style,
  children,
  ...rest
}: TextProps) => {
  const resolved = resolveColor(color);

  return (
    <RNText
      allowFontScaling
      maxFontSizeMultiplier={1.3}
      {...rest}
      style={[
        typography[variant],
        {color: resolved},
        uppercase && styles.uppercase,
        glow && {
          textShadowColor: resolved,
          textShadowOffset: {width: 0, height: 0},
          textShadowRadius: 12,
        },
        style,
      ]}>
      {uppercase && typeof children === 'string' ? children.toLocaleUpperCase('tr-TR') : children}
    </RNText>
  );
};

const styles = StyleSheet.create({
  uppercase: {
    textTransform: 'uppercase',
  },
});
