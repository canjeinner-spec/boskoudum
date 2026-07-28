import React from 'react';
import {Platform, StyleSheet, View, type ViewProps, type ViewStyle} from 'react-native';
import {BlurView} from 'expo-blur';
import {palette, radius as radii} from '@/theme';

export type GlassIntensity = 'thin' | 'regular' | 'thick' | 'chrome';

/**
 * Blur intensity on expo-blur's 0–100 scale, tuned per platform.
 *
 * iOS runs a real UIVisualEffectView, so these map onto Apple's own material
 * ladder. Android's Dimezis render-effect blur reads noticeably weaker at the
 * same value, hence the higher numbers.
 */
const blurIntensity: Record<GlassIntensity, number> = Platform.select({
  ios: {thin: 22, regular: 42, thick: 62, chrome: 82},
  default: {thin: 30, regular: 52, thick: 74, chrome: 94},
})!;

/** Tint painted over the blur so glass stays noir instead of turning milky. */
const tintOpacity: Record<GlassIntensity, number> = {
  thin: 0.28,
  regular: 0.42,
  thick: 0.58,
  chrome: 0.7,
};

export type GlassSurfaceProps = ViewProps & {
  intensity?: GlassIntensity;
  radius?: number;
  /** Hairline border. On by default — glass without an edge looks like fog. */
  bordered?: boolean;
  borderColor?: string;
  /** Extra fill over the blur, e.g. a tone wash on a selected surface. */
  overlayColor?: string;
  /**
   * Whether to run a real native blur.
   *
   * Reserve it for surfaces that content actually passes *under* — the tab
   * bar, the nav header, sheets and dialogs. A blurred surface inside a
   * scrolling list has to re-sample its backdrop every frame, and against a
   * near-black background it buys almost nothing visually: the tint, the
   * white film and the hairline already read as glass. The city map had
   * thirteen blurred surfaces inside one ScrollView before this switch
   * existed.
   */
  blur?: boolean;
  style?: ViewStyle | ViewStyle[];
};

/**
 * Glassmorphism surface: native blur + 10% white fill + hairline stroke.
 *
 * Android needs `experimentalBlurMethod` to blur at all — without it
 * expo-blur draws a flat translucent overlay. Below API 31 there is no
 * render-effect blur to opt into, so that path keeps the overlay and raises
 * the tint instead, which holds contrast even with no real blur behind it.
 */
export const GlassSurface = ({
  intensity = 'regular',
  radius = radii.xl,
  bordered = true,
  borderColor = palette.glass.stroke,
  overlayColor,
  blur = true,
  style,
  children,
  ...rest
}: GlassSurfaceProps) => {
  const androidFallback = Platform.OS === 'android' && Number(Platform.Version) < 31;
  const useNativeBlur = blur && !androidFallback;

  return (
    <View
      {...rest}
      style={[
        styles.container,
        {borderRadius: radius},
        bordered && {borderWidth: StyleSheet.hairlineWidth * 2, borderColor},
        style,
      ]}>
      {useNativeBlur ? (
        <BlurView
          style={StyleSheet.absoluteFill}
          tint="dark"
          intensity={blurIntensity[intensity]}
          experimentalBlurMethod="dimezisBlurView"
        />
      ) : null}
      <View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          {
            backgroundColor: palette.neutral.void,
            // With no blur behind it the tint carries the whole surface, so
            // it has to sit heavier to keep contrast against content.
            opacity: useNativeBlur ? tintOpacity[intensity] : tintOpacity[intensity] + 0.22,
          },
        ]}
      />
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.sheen]} />
      {overlayColor ? (
        <View pointerEvents="none" style={[StyleSheet.absoluteFill, {backgroundColor: overlayColor}]} />
      ) : null}
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    backgroundColor: palette.transparent,
  },
  /** The 10% white lift from the spec, applied as a flat film over the blur. */
  sheen: {
    backgroundColor: palette.glass.fill,
  },
});
