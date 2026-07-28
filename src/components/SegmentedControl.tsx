import React from 'react';
import {StyleSheet, View, type LayoutChangeEvent, type StyleProp, type ViewStyle} from 'react-native';
import Animated, {useAnimatedStyle, useSharedValue, withSpring} from 'react-native-reanimated';
import {palette, radius as radii, size as sizes, spacing, spring, toneRamp, type Tone} from '@/theme';
import {PressableScale} from './primitives/PressableScale';
import {Text} from './primitives/Text';

export type SegmentOption<T extends string> = {
  value: T;
  label: string;
};

export type SegmentedControlProps<T extends string> = {
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  tone?: Tone;
  style?: StyleProp<ViewStyle>;
};

/**
 * Segmented control — "İSTATİSTİKLER / ROZETLER / GEÇMİŞ".
 *
 * A single thumb springs between slots rather than each segment fading its
 * own background, which is what makes it feel like UISegmentedControl
 * instead of a row of buttons.
 */
export const SegmentedControl = <T extends string>({
  options,
  value,
  onChange,
  tone = 'crimson',
  style,
}: SegmentedControlProps<T>) => {
  const ramp = toneRamp(tone);
  const [width, setWidth] = React.useState(0);
  const index = Math.max(
    0,
    options.findIndex(o => o.value === value),
  );

  const segmentWidth = width > 0 ? (width - PADDING * 2) / options.length : 0;
  const offset = useSharedValue(0);

  React.useEffect(() => {
    offset.value = withSpring(index * segmentWidth, spring.standard);
  }, [index, offset, segmentWidth]);

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{translateX: offset.value}],
    width: segmentWidth,
  }));

  const onLayout = (event: LayoutChangeEvent) => {
    const next = event.nativeEvent.layout.width;
    if (next !== width) {
      // Skip the spring on the very first measurement so the thumb doesn't
      // slide in from the left edge on mount.
      offset.value = index * ((next - PADDING * 2) / options.length);
      setWidth(next);
    }
  };

  return (
    <View style={[styles.container, style]} onLayout={onLayout}>
      {segmentWidth > 0 ? (
        <Animated.View
          style={[
            styles.thumb,
            {
              backgroundColor: ramp.wash,
              borderColor: ramp.line,
              shadowColor: ramp.base,
            },
            thumbStyle,
          ]}
        />
      ) : null}
      {options.map(option => {
        const selected = option.value === value;
        return (
          <PressableScale
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{selected}}
            accessibilityLabel={option.label}
            onPress={() => onChange(option.value)}
            scaleTo={0.97}
            dimTo={1}
            rippleColor={null}
            style={styles.segment}>
            <Text
              variant="buttonSmall"
              color={selected ? 'bright' : 'tertiary'}
              style={selected ? {color: ramp.bright} : undefined}
              numberOfLines={1}
              uppercase>
              {option.label}
            </Text>
          </PressableScale>
        );
      })}
    </View>
  );
};

const PADDING = 4;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    height: sizes.segmented + PADDING * 2,
    padding: PADDING,
    borderRadius: radii.sm,
    backgroundColor: palette.neutral.surface,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: palette.neutral.stroke,
  },
  thumb: {
    position: 'absolute',
    top: PADDING,
    left: PADDING,
    bottom: PADDING,
    borderRadius: radii.sm - PADDING / 2,
    borderWidth: StyleSheet.hairlineWidth * 2,
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: {width: 0, height: 0},
    elevation: 4,
  },
  segment: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xxs,
  },
});
