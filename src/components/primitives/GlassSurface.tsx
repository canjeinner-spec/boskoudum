import React from 'react';
import {Platform, StyleSheet, View, type ViewProps, type ViewStyle} from 'react-native';
import {BlurView} from '@react-native-community/blur';
import {palette, radius as radii} from '@/theme';

export type GlassIntensity = 'thin' | 'regular' | 'thick' | 'chrome';

/**
 * Blur amounts, tuned per platform.
 *
 * iOS runs a real UIVisualEffectView, so the numbers map onto Apple's own
 * material scale. Android's implementation is a render-effect blur that
 * reads noticeably weaker at the same value, hence the higher amounts.
 */
const blurAmount: Record<GlassIntensity, number> = Platform.select({
  ios: {thin: 12, regular: 22, thick: 34, chrome: 46},
  default: {thin: 16, regular: 26, thick: 40, chrome: 54},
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
  style?: ViewStyle | ViewStyle[];
};

/**
 * Glassmorphism surface: native blur + 10% white fill + hairline stroke.
 *
 * Android below API 31 has no render-effect blur, so `BlurView` degrades to
 * a plain overlay there. We compensate by raising the tint opacity, which
 * keeps contrast correct even when the backdrop isn't actually blurred.
 */
export const GlassSurface = ({
  intensity = 'regular',
  radius = radii.xl,
  bordered = true,
  borderColor = palette.glass.stroke,
  overlayColor,
  style,
  children,
  ...rest
}: GlassSurfaceProps) => {
  const androidFallback = Platform.OS === 'android' && Platform.Version < 31;

  return (
    <View
      {...rest}
      style={[
        styles.container,
        {borderRadius: radius},
        bordered && {borderWidth: StyleSheet.hairlineWidth * 2, borderColor},
        style,
      ]}>
      {!androidFallback && (
        <BlurView
          style={StyleSheet.absoluteFill}
          blurType="dark"
          blurAmount={blurAmount[intensity]}
          // Only consulted on the pre-API-31 path, but harmless to always set.
          reducedTransparencyFallbackColor={palette.neutral.surface}
        />
      )}
      <View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          {
            backgroundColor: palette.neutral.void,
            opacity: androidFallback ? tintOpacity[intensity] + 0.22 : tintOpacity[intensity],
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
