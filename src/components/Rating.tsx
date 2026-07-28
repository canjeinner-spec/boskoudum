import React from 'react';
import {StyleSheet, View, type StyleProp, type ViewStyle} from 'react-native';
import Svg, {Defs, LinearGradient, Path, Stop} from 'react-native-svg';
import {palette, toneRamp, type Tone} from '@/theme';
import {Text} from './primitives/Text';

export type RatingProps = {
  /** 0 → `max`. Halves render as half-filled stars. */
  value: number;
  max?: number;
  size?: number;
  tone?: Tone;
  /** Prints the numeric value after the stars. */
  showValue?: boolean;
  style?: StyleProp<ViewStyle>;
};

const STAR = 'M12 2.6 15 9l7 1-5 4.9 1.2 7L12 18.6 5.8 21.9 7 14.9 2 10l7-1z';

/**
 * Star rating.
 *
 * Half stars are drawn with a gradient that flips from filled to empty at
 * the midpoint rather than by clipping — a clip path on a shape this small
 * lands on a half-pixel and shimmers as the list scrolls.
 */
export const Rating = ({
  value,
  max = 5,
  size = 12,
  tone = 'gold',
  showValue = false,
  style,
}: RatingProps) => {
  const uid = React.useId().replace(/:/g, '');
  const ramp = toneRamp(tone);
  const clamped = Math.min(Math.max(value, 0), max);

  return (
    <View
      style={[styles.row, style]}
      accessibilityRole="image"
      accessibilityLabel={`${clamped} / ${max} yıldız`}>
      <Svg width={size * max + (max - 1) * 2} height={size} viewBox={`0 0 ${max * 26} 24`}>
        <Defs>
          <LinearGradient id={`half-${uid}`} x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0.5" stopColor={ramp.base} />
            <Stop offset="0.5" stopColor={palette.neutral.muted} />
          </LinearGradient>
        </Defs>
        {Array.from({length: max}, (_, i) => {
          const remaining = clamped - i;
          const fill =
            remaining >= 1
              ? ramp.base
              : remaining >= 0.5
                ? `url(#half-${uid})`
                : palette.neutral.muted;
          return <Path key={i} d={STAR} fill={fill} transform={`translate(${i * 26} 0)`} />;
        })}
      </Svg>
      {showValue ? (
        <Text variant="caption" style={[styles.value, {color: ramp.bright}]}>
          {clamped.toFixed(1)}
        </Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  value: {
    marginLeft: 5,
    fontWeight: '700',
  },
});
