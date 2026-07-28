import React from 'react';
import {StyleSheet, View, type StyleProp, type ViewStyle} from 'react-native';
import Animated, {interpolate, useAnimatedStyle, type SharedValue} from 'react-native-reanimated';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {palette, radius as radii, size as sizes, spacing} from '@/theme';
import {absoluteFill} from './primitives/absoluteFill';
import {GlassSurface} from './primitives/GlassSurface';
import {Icon, type IconName} from './primitives/Icon';
import {PressableScale} from './primitives/PressableScale';
import {Text} from './primitives/Text';

export type HeaderAction = {
  icon: IconName;
  onPress: () => void;
  accessibilityLabel: string;
};

export type ScreenHeaderProps = {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  /** Up to two glyph buttons on the right. */
  actions?: HeaderAction[];
  /** Drives the glass backdrop fading in as content scrolls under it. */
  scrollY?: SharedValue<number>;
  /** Centres the title, as on the detail screens in the reference. */
  centered?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** How far the user scrolls before the header is fully opaque. */
const BLUR_IN_DISTANCE = 48;

/**
 * Compact navigation header.
 *
 * Transparent at rest; as content scrolls beneath it a blurred plate fades
 * in with a hairline at its lower edge. That transition is the single detail
 * that most makes a React Native screen read as a native one.
 */
export const ScreenHeader = ({
  title,
  subtitle,
  onBack,
  actions = [],
  scrollY,
  centered = true,
  style,
}: ScreenHeaderProps) => {
  const insets = useSafeAreaInsets();

  const plateStyle = useAnimatedStyle(() => ({
    opacity: scrollY
      ? interpolate(scrollY.value, [0, BLUR_IN_DISTANCE], [0, 1], 'clamp')
      : 0,
  }));

  return (
    <View style={[styles.root, {paddingTop: insets.top}, style]}>
      {/* The blur view is mounted once and never animated.
        *
        * Fading a UIVisualEffectView in and out forces iOS to re-render the
        * effect every frame of the transition. At the top of a screen the
        * content behind the header is a smooth gradient, so a constant blur
        * there is invisible anyway — what actually needs to fade in is the
        * tint and the hairline, and those are plain layers. */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <GlassSurface intensity="chrome" radius={0} bordered={false} style={absoluteFill} />
      </View>
      <Animated.View style={[StyleSheet.absoluteFill, styles.plate, plateStyle]} pointerEvents="none">
        <View style={styles.hairline} />
      </Animated.View>

      <View style={styles.bar}>
        <View style={styles.side}>
          {onBack ? (
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel="Geri"
              onPress={onBack}
              scaleTo={0.88}
              radius={radii.pill}
              style={styles.glyphButton}>
              <Icon name="back" size={sizes.iconLg} color={palette.neutral.text} />
            </PressableScale>
          ) : null}
        </View>

        <View style={[styles.titleBlock, centered ? styles.centered : styles.leading]}>
          <Text variant="navTitle" color="bright" numberOfLines={1} uppercase>
            {title}
          </Text>
          {subtitle ? (
            <Text variant="caption" color="tertiary" numberOfLines={1} style={styles.subtitle}>
              {subtitle}
            </Text>
          ) : null}
        </View>

        <View style={[styles.side, styles.actions]}>
          {actions.slice(0, 2).map(action => (
            <PressableScale
              key={action.accessibilityLabel}
              accessibilityRole="button"
              accessibilityLabel={action.accessibilityLabel}
              onPress={action.onPress}
              scaleTo={0.88}
              radius={radii.pill}
              style={styles.glyphButton}>
              <Icon name={action.icon} size={sizes.iconLg} color={palette.neutral.text} />
            </PressableScale>
          ))}
        </View>
      </View>
    </View>
  );
};

// ── Large title ──────────────────────────────────────────────────────────

export type LargeTitleProps = {
  title: string;
  subtitle?: string;
  /** Right-hand slot — a resource pill, a filter glyph, a live badge. */
  trailing?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
};

/**
 * The scrolling large title that sits at the top of a screen's content and
 * collapses into `ScreenHeader`'s compact title. Pair with
 * `useCollapseStyle` from `Screen`.
 */
export const LargeTitle = ({title, subtitle, trailing, style}: LargeTitleProps) => (
  <View style={[styles.large, style]}>
    <View style={styles.largeText}>
      <Text variant="displayLarge" color="bright" numberOfLines={2}>
        {title}
      </Text>
      {subtitle ? (
        <Text variant="bodySmall" color="secondary" numberOfLines={2} style={styles.largeSubtitle}>
          {subtitle}
        </Text>
      ) : null}
    </View>
    {trailing ? <View style={styles.largeTrailing}>{trailing}</View> : null}
  </View>
);

const GLYPH = 40;

const styles = StyleSheet.create({
  root: {
    zIndex: 10,
  },
  bar: {
    height: sizes.headerCompact,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
  },
  plate: {
    backgroundColor: palette.neutral.void,
    opacity: 0.55,
  },
  hairline: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: StyleSheet.hairlineWidth * 2,
    backgroundColor: palette.neutral.stroke,
  },
  // Fixed side widths keep a centred title optically centred regardless of
  // how many action glyphs the screen supplies.
  side: {
    width: GLYPH * 2 + spacing.xxs,
    flexDirection: 'row',
    alignItems: 'center',
  },
  actions: {
    justifyContent: 'flex-end',
  },
  glyphButton: {
    width: GLYPH,
    height: GLYPH,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBlock: {
    flex: 1,
  },
  centered: {
    alignItems: 'center',
  },
  leading: {
    alignItems: 'flex-start',
    paddingLeft: spacing.xs,
  },
  subtitle: {
    marginTop: 1,
  },
  large: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingTop: spacing.xs,
    paddingBottom: spacing.lg,
  },
  largeText: {
    flex: 1,
  },
  largeSubtitle: {
    marginTop: spacing.xxs,
  },
  largeTrailing: {
    marginLeft: spacing.md,
    paddingBottom: spacing.xxs,
  },
});
