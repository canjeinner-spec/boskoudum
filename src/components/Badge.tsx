import React from 'react';
import {StyleSheet, View, type StyleProp, type ViewStyle} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import {palette, radius as radii, spacing, timing, toneRamp, type Tone} from '@/theme';
import {Icon, type IconName} from './primitives/Icon';
import {Text} from './primitives/Text';

export type BadgeProps = {
  label: string;
  tone?: Tone;
  icon?: IconName;
  /** Filled reads louder than the default tonal wash. */
  emphasis?: 'tonal' | 'solid' | 'outline';
  size?: 'sm' | 'md';
  /** Breathes a glow in and out. Reserve it for live/urgent state. */
  pulse?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * Badge — a small non-interactive status marker.
 *
 * "Zorluk: Kolay", "PİYASA CANLI", tier labels. Never tappable; if it needs
 * to be tapped it is a `Chip`.
 */
export const Badge = ({
  label,
  tone = 'crimson',
  icon,
  emphasis = 'tonal',
  size = 'md',
  pulse = false,
  style,
}: BadgeProps) => {
  const ramp = toneRamp(tone);
  const beat = useSharedValue(0);

  React.useEffect(() => {
    if (!pulse) {
      return;
    }
    beat.value = withRepeat(
      withSequence(withTiming(1, timing.pulse), withTiming(0, timing.pulse)),
      -1,
      false,
    );
  }, [beat, pulse]);

  const pulseStyle = useAnimatedStyle(() => ({
    shadowOpacity: pulse ? 0.2 + beat.value * 0.6 : 0,
    opacity: pulse ? 0.75 + beat.value * 0.25 : 1,
  }));

  const labelColor = emphasis === 'solid' ? palette.neutral.void : ramp.bright;

  return (
    <Animated.View
      style={[
        styles.base,
        size === 'sm' ? styles.sm : styles.md,
        {
          backgroundColor:
            emphasis === 'solid'
              ? ramp.base
              : emphasis === 'outline'
                ? palette.transparent
                : ramp.wash,
          borderColor: ramp.line,
          shadowColor: ramp.base,
          shadowRadius: 10,
          shadowOffset: {width: 0, height: 0},
        },
        pulseStyle,
        style,
      ]}>
      {icon ? (
        <Icon name={icon} size={size === 'sm' ? 11 : 13} color={labelColor} style={styles.icon} />
      ) : null}
      <Text variant="caption" style={[styles.label, {color: labelColor}]} numberOfLines={1}>
        {label}
      </Text>
    </Animated.View>
  );
};

// ── Dot ──────────────────────────────────────────────────────────────────

export type DotBadgeProps = {
  tone?: Tone;
  size?: number;
  pulse?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** The bare status dot — live-market indicators, unread markers. */
export const DotBadge = ({tone = 'green', size = 6, pulse = true, style}: DotBadgeProps) => {
  const ramp = toneRamp(tone);
  const beat = useSharedValue(1);

  React.useEffect(() => {
    if (!pulse) {
      return;
    }
    beat.value = withRepeat(
      withSequence(withTiming(0.35, timing.pulse), withTiming(1, timing.pulse)),
      -1,
      false,
    );
  }, [beat, pulse]);

  const animated = useAnimatedStyle(() => ({opacity: beat.value}));

  return (
    <Animated.View
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: ramp.base,
          shadowColor: ramp.base,
          shadowOpacity: 0.9,
          shadowRadius: size,
          shadowOffset: {width: 0, height: 0},
          elevation: 4,
        },
        animated,
        style,
      ]}
    />
  );
};

// ── Count bubble ─────────────────────────────────────────────────────────

export type CountBadgeProps = {
  count: number;
  tone?: Tone;
  /** Anything above this renders as "N+". */
  max?: number;
  style?: StyleProp<ViewStyle>;
};

/** Numeric bubble for tab icons and list rows. */
export const CountBadge = ({count, tone = 'crimson', max = 99, style}: CountBadgeProps) => {
  if (count <= 0) {
    return null;
  }
  const ramp = toneRamp(tone);

  return (
    <View
      style={[
        styles.count,
        {
          backgroundColor: ramp.base,
          shadowColor: ramp.base,
          shadowOpacity: 0.8,
          shadowRadius: 8,
          shadowOffset: {width: 0, height: 0},
          elevation: 6,
        },
        style,
      ]}>
      <Text variant="caption" style={styles.countLabel}>
        {count > max ? `${max}+` : count}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderRadius: radii.xs,
  },
  sm: {
    paddingHorizontal: spacing.xs - 2,
    paddingVertical: 2,
  },
  md: {
    paddingHorizontal: spacing.xs,
    paddingVertical: 4,
  },
  icon: {
    marginRight: 4,
  },
  label: {
    letterSpacing: 0.6,
    fontWeight: '600',
  },
  count: {
    minWidth: 18,
    height: 18,
    paddingHorizontal: 5,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countLabel: {
    color: palette.neutral.bright,
    fontWeight: '700',
    fontSize: 10,
  },
});
