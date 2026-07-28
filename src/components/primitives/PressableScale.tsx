import React from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  View,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import {palette, pressOpacity, pressScale, radius as radii, spring, timing} from '@/theme';

export type PressableScaleProps = Omit<PressableProps, 'style'> & {
  /** How far the surface sinks. Big surfaces should sink less than small ones. */
  scaleTo?: number;
  /** Dim applied together with the scale. */
  dimTo?: number;
  style?: StyleProp<ViewStyle>;
  /** Android ripple colour. Pass null to suppress it (e.g. on glass). */
  rippleColor?: string | null;
  /** Needed for the ripple mask to follow the surface's corners. */
  radius?: number;
  children?: React.ReactNode;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/**
 * The single press primitive.
 *
 * Every tappable surface in PUSU routes through this so the feel is
 * identical everywhere: a spring scale-down on press-in, a spring back on
 * release, plus a native ripple on Android. The scale runs on the UI thread,
 * so it stays smooth at 120 Hz even while the JS thread is busy.
 */
export const PressableScale = ({
  scaleTo = pressScale.card,
  dimTo = pressOpacity.card,
  rippleColor = palette.glass.fillStrong,
  radius = radii.xl,
  style,
  onPressIn,
  onPressOut,
  disabled,
  children,
  ...rest
}: PressableScaleProps) => {
  const progress = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{scale: 1 - progress.value * (1 - scaleTo)}],
    opacity: 1 - progress.value * (1 - dimTo),
  }));

  return (
    <AnimatedPressable
      {...rest}
      disabled={disabled}
      onPressIn={event => {
        progress.value = withTiming(1, timing.instant);
        onPressIn?.(event);
      }}
      onPressOut={event => {
        progress.value = withSpring(0, spring.press);
        onPressOut?.(event);
      }}
      android_ripple={
        rippleColor && Platform.OS === 'android'
          ? {color: rippleColor, borderless: false, foreground: true}
          : undefined
      }
      style={[style, animatedStyle, disabled && styles.disabled]}>
      {children}
      {/* Keeps the ripple clipped to the surface's radius on Android. */}
      {Platform.OS === 'android' ? (
        <View pointerEvents="none" style={[StyleSheet.absoluteFill, {borderRadius: radius}]} />
      ) : null}
    </AnimatedPressable>
  );
};

const styles = StyleSheet.create({
  disabled: {
    opacity: 0.45,
  },
});
