import React from 'react';
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
  type ScrollViewProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {palette, size as sizes, spacing} from '@/theme';
import {Gradient} from './primitives/Gradient';

const AnimatedScrollView = Animated.createAnimatedComponent(ScrollView);

export type ScreenProps = {
  children: React.ReactNode;
  /** Renders above the scroll content and stays pinned. */
  header?: React.ReactNode;
  /** Content is scrollable by default; turn it off for map/canvas screens. */
  scrollable?: boolean;
  /** Horizontal gutter. 24 everywhere except full-bleed screens. */
  gutter?: number;
  /** Extra bottom padding so content clears the floating tab bar. */
  tabBarInset?: boolean;
  /** Ambient crimson bloom behind the content — the app's signature backdrop. */
  ambient?: boolean;
  /** Receives the scroll offset so headers can collapse against it. */
  scrollY?: SharedValue<number>;
  contentContainerStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
  refreshControl?: ScrollViewProps['refreshControl'];
};

/**
 * Screen shell.
 *
 * Owns the background, the safe-area insets, the status bar and the scroll
 * container, so no screen has to think about any of it. Every screen in PUSU
 * starts with this component.
 */
export const Screen = ({
  children,
  header,
  scrollable = true,
  gutter = spacing.xl,
  tabBarInset = true,
  ambient = true,
  scrollY,
  contentContainerStyle,
  style,
  refreshControl,
}: ScreenProps) => {
  const insets = useSafeAreaInsets();
  const localScrollY = useSharedValue(0);
  const offset = scrollY ?? localScrollY;

  const onScroll = useAnimatedScrollHandler(event => {
    offset.value = event.contentOffset.y;
  });

  const bottomInset =
    insets.bottom +
    spacing.xl +
    (tabBarInset ? sizes.tabBar + sizes.tabBarFloat : 0);

  // The header floats over the scroll view so content passes beneath its
  // blur. That means the scroll content has to open with the header's own
  // height, which is only known once it has laid out.
  const [headerHeight, setHeaderHeight] = React.useState(
    header ? insets.top + sizes.headerCompact : 0,
  );

  const topInset = header ? headerHeight + spacing.xs : insets.top + spacing.md;

  const content = (
    <View style={[{paddingHorizontal: gutter}, styles.content]}>{children}</View>
  );

  return (
    <View style={[styles.root, style]}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      {ambient ? <AmbientBackdrop /> : null}

      {scrollable ? (
        <AnimatedScrollView
          onScroll={onScroll}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
          refreshControl={refreshControl}
          // The header supplies the top inset itself, so the platform must
          // not add a second one on top of it.
          contentInsetAdjustmentBehavior="never"
          contentContainerStyle={[
            {paddingTop: topInset, paddingBottom: bottomInset},
            contentContainerStyle,
          ]}>
          {content}
        </AnimatedScrollView>
      ) : (
        <View style={[styles.content, {paddingTop: topInset, paddingBottom: bottomInset}]}>
          {content}
        </View>
      )}

      {header ? (
        <View
          style={styles.header}
          pointerEvents="box-none"
          onLayout={event => {
            const next = event.nativeEvent.layout.height;
            if (Math.abs(next - headerHeight) > 0.5) {
              setHeaderHeight(next);
            }
          }}>
          {header}
        </View>
      ) : null}
    </View>
  );
};

/**
 * The crimson bloom at the top of the screen and the vignette at the bottom.
 * Two flat gradients — cheap enough to sit under every screen.
 */
const AmbientBackdrop = () => (
  <View pointerEvents="none" style={StyleSheet.absoluteFill}>
    <Gradient
      colors={[
        {offset: 0, color: palette.crimson.base, opacity: 0.13},
        {offset: 0.35, color: palette.crimson.deep, opacity: 0.05},
        {offset: 0.75, color: palette.neutral.void, opacity: 0},
      ]}
      start={{x: 0.5, y: 0}}
      end={{x: 0.5, y: 1}}
    />
    <Gradient
      colors={[
        {offset: 0, color: palette.neutral.void, opacity: 0},
        {offset: 1, color: palette.black, opacity: 0.6},
      ]}
      start={{x: 0.5, y: 0.55}}
      end={{x: 0.5, y: 1}}
    />
  </View>
);

// ── Scroll-linked helpers ────────────────────────────────────────────────

/**
 * Fades and lifts content in as it is scrolled past — used by large titles.
 * Returns a style, so the caller decides what it is applied to.
 */
export const useCollapseStyle = (scrollY: SharedValue<number>, distance = 64) =>
  useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [0, distance], [1, 0], 'clamp'),
    transform: [
      {translateY: interpolate(scrollY.value, [0, distance], [0, -12], 'clamp')},
    ],
  }));

/** The inverse: reveals the compact title once the large one has gone. */
export const useRevealStyle = (scrollY: SharedValue<number>, distance = 64) =>
  useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [distance * 0.5, distance], [0, 1], 'clamp'),
  }));

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: palette.neutral.void,
  },
  content: {
    flex: 1,
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
});
