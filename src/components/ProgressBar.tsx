import React from 'react';
import {StyleSheet, View, type StyleProp, type ViewStyle} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import {palette, size as sizes, timing, toneRamp, type Tone} from '@/theme';
import {Gradient} from './primitives/Gradient';

export type ProgressBarProps = {
  /** 0 → 1. Values outside the range are clamped. */
  value: number;
  tone?: Tone;
  height?: number;
  /** Delays the fill animation so staggered lists cascade. */
  delay?: number;
  /**
   * Milliseconds until the bar should reach 1. Set this for anything driven
   * by a deadline: the fill then sweeps on the UI thread for the whole
   * remaining duration, so a countdown costs zero JS work per second.
   */
  sweepMs?: number;
  /** A travelling highlight, for bars that represent live activity. */
  animated?: boolean;
  /** Removes the track behind the fill. */
  trackless?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * Progress bar.
 *
 * The fill animates on the UI thread from 0 to its value on mount and on
 * every subsequent change, so a research timer ticking up never stutters
 * when the JS thread is busy rendering a list.
 */
export const ProgressBar = ({
  value,
  tone = 'crimson',
  height = sizes.progressBar,
  delay = 0,
  sweepMs,
  animated = false,
  trackless = false,
  style,
}: ProgressBarProps) => {
  const ramp = toneRamp(tone);
  const fillColors = React.useMemo(() => [ramp.deep, ramp.base, ramp.bright], [ramp]);
  const target = Math.min(Math.max(value, 0), 1);
  const progress = useSharedValue(0);
  const shimmer = useSharedValue(0);

  React.useEffect(() => {
    if (sweepMs !== undefined && sweepMs > 0) {
      // Jump to where the deadline currently sits, then run out the rest in
      // real time. Linear, because a deadline does not ease.
      progress.value = target;
      progress.value = withTiming(1, {duration: sweepMs, easing: Easing.linear});
      return;
    }
    progress.value = withDelay(delay, withTiming(target, timing.slow));
  }, [delay, progress, sweepMs, target]);

  React.useEffect(() => {
    if (!animated) {
      return;
    }
    shimmer.value = withRepeat(
      withSequence(withTiming(1, timing.pulse), withTiming(0, timing.pulse)),
      -1,
      false,
    );
  }, [animated, shimmer]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
  }));

  const glowOpacity = useDerivedValue(() => 0.35 + shimmer.value * 0.45);
  const glowStyle = useAnimatedStyle(() => ({
    opacity: animated ? glowOpacity.value : 0.4,
  }));

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{min: 0, max: 100, now: Math.round(target * 100)}}
      style={[
        styles.track,
        {
          height,
          borderRadius: height / 2,
          backgroundColor: trackless ? palette.transparent : palette.neutral.raised,
        },
        style,
      ]}>
      <Animated.View style={[styles.fill, {borderRadius: height / 2}, fillStyle]}>
        <Gradient
          colors={fillColors}
          start={{x: 0, y: 0.5}}
          end={{x: 1, y: 0.5}}
          radius={height / 2}
        />
        {/* Neon bleed at the leading edge of the fill. */}
        <Animated.View
          style={[
            styles.leadingGlow,
            {backgroundColor: ramp.bright, width: height * 1.5, borderRadius: height},
            glowStyle,
          ]}
        />
      </Animated.View>
    </View>
  );
};

// ── Segmented progress ───────────────────────────────────────────────────

export type SegmentedProgressProps = {
  /** How many segments are lit. */
  filled: number;
  total: number;
  tone?: Tone;
  height?: number;
  style?: StyleProp<ViewStyle>;
};

/**
 * Discrete progress — daily tasks ("3/5 tamamlandı"), research tiers.
 * Reads as countable at a glance where a continuous bar would not.
 */
export const SegmentedProgress = ({
  filled,
  total,
  tone = 'crimson',
  height = sizes.progressBar,
  style,
}: SegmentedProgressProps) => {
  const ramp = toneRamp(tone);

  return (
    <View style={[styles.segments, style]} accessibilityRole="progressbar">
      {Array.from({length: total}, (_, i) => (
        <View
          key={i}
          style={[
            styles.segment,
            {
              height,
              borderRadius: height / 2,
              backgroundColor: i < filled ? ramp.base : palette.neutral.raised,
            },
            i < filled && {
              shadowColor: ramp.base,
              shadowOpacity: 0.7,
              shadowRadius: 6,
              shadowOffset: {width: 0, height: 0},
              elevation: 4,
            },
          ]}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  track: {
    width: '100%',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    overflow: 'hidden',
  },
  leadingGlow: {
    position: 'absolute',
    right: -2,
    top: 0,
    bottom: 0,
  },
  segments: {
    flexDirection: 'row',
    gap: 4,
    width: '100%',
  },
  segment: {
    flex: 1,
  },
});
