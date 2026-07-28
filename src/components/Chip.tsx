import React from 'react';
import {ScrollView, StyleSheet, View, type StyleProp, type ViewStyle} from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useDerivedValue,
  withTiming,
} from 'react-native-reanimated';
import {palette, radius as radii, size as sizes, spacing, timing, toneRamp, type Tone} from '@/theme';
import {Icon, type IconName} from './primitives/Icon';
import {PressableScale} from './primitives/PressableScale';
import {Text} from './primitives/Text';

export type ChipProps = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  tone?: Tone;
  icon?: IconName;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * Chip — a tappable filter token. The selected state cross-fades its fill
 * and border rather than swapping them, so a filter row never flickers.
 */
export const Chip = ({
  label,
  selected = false,
  onPress,
  tone = 'crimson',
  icon,
  disabled,
  style,
}: ChipProps) => {
  const ramp = toneRamp(tone);
  const progress = useDerivedValue(() => withTiming(selected ? 1 : 0, timing.fast), [selected]);

  const animated = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [palette.neutral.raised, ramp.wash],
    ),
    borderColor: interpolateColor(
      progress.value,
      [0, 1],
      [palette.neutral.stroke, ramp.base],
    ),
    shadowOpacity: progress.value * 0.5,
  }));

  const labelColor = selected ? ramp.bright : palette.neutral.subtle;

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityState={{selected, disabled}}
      accessibilityLabel={label}
      disabled={disabled || !onPress}
      onPress={onPress}
      scaleTo={0.94}
      radius={radii.xs}
      rippleColor={ramp.wash}
      style={style}>
      <Animated.View
        style={[
          styles.chip,
          {
            shadowColor: ramp.base,
            shadowRadius: 10,
            shadowOffset: {width: 0, height: 0},
            elevation: selected ? 6 : 0,
          },
          animated,
        ]}>
        {icon ? <Icon name={icon} size={14} color={labelColor} style={styles.icon} /> : null}
        <Text variant="buttonSmall" style={{color: labelColor}} numberOfLines={1} uppercase>
          {label}
        </Text>
      </Animated.View>
    </PressableScale>
  );
};

// ── Chip row ─────────────────────────────────────────────────────────────

export type ChipOption<T extends string> = {
  value: T;
  label: string;
  icon?: IconName;
};

export type ChipRowProps<T extends string> = {
  options: readonly ChipOption<T>[];
  value: T;
  onChange: (value: T) => void;
  tone?: Tone;
  /** Screen padding, so the row can bleed to the edges while staying aligned. */
  edgeInset?: number;
  style?: StyleProp<ViewStyle>;
};

/**
 * Horizontally scrolling filter row — "HEPSİ / KOLAY / ORTA / ZOR".
 *
 * It bleeds past the screen gutter and re-applies the inset as content
 * padding, so chips scroll under the edge instead of stopping short of it.
 */
export const ChipRow = <T extends string>({
  options,
  value,
  onChange,
  tone = 'crimson',
  edgeInset = spacing.xl,
  style,
}: ChipRowProps<T>) => (
  <ScrollView
    horizontal
    showsHorizontalScrollIndicator={false}
    contentContainerStyle={[styles.row, {paddingHorizontal: edgeInset}]}
    style={[styles.scroll, {marginHorizontal: -edgeInset}, style]}>
    {options.map(option => (
      <Chip
        key={option.value}
        label={option.label}
        icon={option.icon}
        tone={tone}
        selected={option.value === value}
        onPress={() => onChange(option.value)}
      />
    ))}
  </ScrollView>
);

// ── Static tag ───────────────────────────────────────────────────────────

/** Non-interactive chip used for category tags inside cards. */
export const Tag = ({
  label,
  tone = 'neutral',
  style,
}: {
  label: string;
  tone?: Tone;
  style?: StyleProp<ViewStyle>;
}) => {
  const ramp = toneRamp(tone);
  return (
    <View
      style={[
        styles.chip,
        styles.tag,
        {backgroundColor: ramp.wash, borderColor: ramp.line},
        style,
      ]}>
      <Text variant="caption" style={{color: ramp.bright}} uppercase>
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  chip: {
    height: sizes.chip,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    borderRadius: radii.xs,
    borderWidth: StyleSheet.hairlineWidth * 2,
  },
  tag: {
    height: 24,
    paddingHorizontal: spacing.xs,
    alignSelf: 'flex-start',
  },
  icon: {
    marginRight: spacing.xxs + 2,
  },
  scroll: {
    flexGrow: 0,
  },
  row: {
    gap: spacing.xs,
    alignItems: 'center',
  },
});
