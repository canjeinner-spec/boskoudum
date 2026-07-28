import React from 'react';
import {StyleSheet, View, type StyleProp, type ViewStyle} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {palette, radius as radii, size as sizes, spacing, timing, toneRamp, type Tone} from '@/theme';
import {Gradient} from './primitives/Gradient';
import {Icon, type IconName} from './primitives/Icon';
import {PressableScale} from './primitives/PressableScale';
import {Text} from './primitives/Text';

export type FloatingActionProps = {
  icon: IconName;
  onPress: () => void;
  /** Turns the circle into an extended pill. */
  label?: string;
  tone?: Tone;
  accessibilityLabel?: string;
  /** Lifts the button clear of the floating tab bar. */
  aboveTabBar?: boolean;
  /** Breathes the glow — for an action the player is being nudged toward. */
  pulse?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * Floating action button.
 *
 * Anchored bottom-right and lifted above the tab bar by default, so it never
 * lands on a navigation target.
 */
export const FloatingAction = ({
  icon,
  onPress,
  label,
  tone = 'crimson',
  accessibilityLabel,
  aboveTabBar = true,
  pulse = false,
  style,
}: FloatingActionProps) => {
  const insets = useSafeAreaInsets();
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

  const glowStyle = useAnimatedStyle(() => ({
    shadowOpacity: pulse ? 0.4 + beat.value * 0.5 : 0.6,
    shadowRadius: pulse ? 18 + beat.value * 14 : 20,
  }));

  const bottom =
    insets.bottom +
    spacing.md +
    (aboveTabBar ? sizes.tabBar + sizes.tabBarFloat + spacing.xs : 0);

  return (
    <Animated.View
      style={[
        styles.host,
        {bottom, shadowColor: ramp.base},
        glowStyle,
        style,
      ]}>
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? label ?? 'Aksiyon'}
        onPress={onPress}
        scaleTo={0.9}
        radius={radii.pill}
        rippleColor="rgba(255,255,255,0.2)"
        style={[styles.button, label ? styles.extended : styles.circle]}>
        <Gradient
          colors={[ramp.deep, ramp.base, ramp.bright]}
          start={{x: 0, y: 1}}
          end={{x: 1, y: 0}}
          radius={radii.pill}
        />
        <View style={styles.content} pointerEvents="none">
          <Icon name={icon} size={sizes.iconLg} color={palette.neutral.bright} />
          {label ? (
            <Text variant="button" color="bright" uppercase style={styles.label} numberOfLines={1}>
              {label}
            </Text>
          ) : null}
        </View>
      </PressableScale>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  host: {
    position: 'absolute',
    right: spacing.xl,
    shadowOffset: {width: 0, height: 8},
    elevation: 16,
  },
  button: {
    height: 56,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  circle: {
    width: 56,
  },
  extended: {
    paddingHorizontal: spacing.lg,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  label: {
    marginLeft: spacing.xs,
  },
});
