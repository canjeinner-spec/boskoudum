import React from 'react';
import {StyleSheet, View, type StyleProp, type ViewStyle} from 'react-native';
import Animated, {
  useAnimatedProps,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import Svg, {Circle, Defs, LinearGradient, Stop} from 'react-native-svg';
import {palette, timing, toneRamp, type Tone} from '@/theme';
import {absoluteFill} from './primitives/absoluteFill';
import {Text} from './primitives/Text';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export type RingProgressProps = {
  /** 0 → 1. */
  value: number;
  /** Outer diameter. */
  size?: number;
  thickness?: number;
  tone?: Tone;
  /** Centre label. Pass `null` to leave the ring empty. */
  label?: string | null;
  caption?: string;
  delay?: number;
  style?: StyleProp<ViewStyle>;
};

/**
 * Circular progress ring — the occupancy / efficiency dial used on venue
 * cards and the company detail header.
 *
 * The sweep is driven by `strokeDashoffset` through an animated prop, so
 * the whole animation stays on the UI thread with no per-frame re-render.
 */
export const RingProgress = ({
  value,
  size = 72,
  thickness = 6,
  tone = 'green',
  label,
  caption,
  delay = 0,
  style,
}: RingProgressProps) => {
  // useId gives a stable per-instance id; the colons it contains are
  // not valid inside an SVG url(#…) reference, so they are stripped.
  const id = `ring-${React.useId().replace(/:/g, '')}`;
  const ramp = toneRamp(tone);
  const target = Math.min(Math.max(value, 0), 1);

  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = useSharedValue(0);

  React.useEffect(() => {
    progress.value = withDelay(delay, withTiming(target, timing.slow));
  }, [delay, progress, target]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - progress.value),
  }));

  return (
    <View
      style={[{width: size, height: size}, styles.container, style]}
      accessibilityRole="progressbar"
      accessibilityValue={{min: 0, max: 100, now: Math.round(target * 100)}}>
      <View
        style={[
          StyleSheet.absoluteFill,
          {
            shadowColor: ramp.base,
            shadowOpacity: 0.55,
            shadowRadius: size * 0.18,
            shadowOffset: {width: 0, height: 0},
            elevation: 8,
            borderRadius: size / 2,
          },
        ]}
      />
      {/* -90° rotation puts 0% at twelve o'clock. */}
      <Svg width={size} height={size} style={styles.svg}>
        <Defs>
          <LinearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0" stopColor={ramp.base} />
            <Stop offset="1" stopColor={ramp.bright} />
          </LinearGradient>
        </Defs>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={palette.neutral.raised}
          strokeWidth={thickness}
          fill="none"
        />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={`url(#${id})`}
          strokeWidth={thickness}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={circumference}
          animatedProps={animatedProps}
        />
      </Svg>
      {label !== null ? (
        <View style={styles.center} pointerEvents="none">
          <Text
            variant={size >= 96 ? 'numeralLarge' : size >= 64 ? 'numeral' : 'numeralSmall'}
            style={{color: ramp.bright}}>
            {label ?? `%${Math.round(target * 100)}`}
          </Text>
          {caption ? (
            <Text variant="caption" color="tertiary" uppercase style={styles.caption}>
              {caption}
            </Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  svg: {
    transform: [{rotate: '-90deg'}],
  },
  center: {
    ...absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  caption: {
    marginTop: 2,
  },
});
