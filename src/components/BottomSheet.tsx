import React from 'react';
import {
  BackHandler,
  Modal as RNModal,
  StyleSheet,
  View,
  useWindowDimensions,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import {Gesture, GestureDetector} from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {palette, radius as radii, spacing, spring, timing} from '@/theme';
import {GlassSurface} from './primitives/GlassSurface';
import {Icon} from './primitives/Icon';
import {PressableScale} from './primitives/PressableScale';
import {Text} from './primitives/Text';

export type BottomSheetProps = {
  visible: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children?: React.ReactNode;
  /** Fraction of the screen the sheet occupies. */
  height?: number;
  /** Hides the grabber and disables the swipe-down gesture. */
  locked?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** Past this much drag (or this fast a flick) the sheet commits to closing. */
const DISMISS_DISTANCE = 120;
const DISMISS_VELOCITY = 900;

/**
 * Bottom sheet.
 *
 * Glass over a scrim, dragged by the finger with a rubber-banded top edge,
 * and released into a spring. The pan runs entirely on the UI thread; JS
 * only hears about it once, when the sheet commits to closing.
 */
export const BottomSheet = ({
  visible,
  onClose,
  title,
  subtitle,
  children,
  height = 0.6,
  locked = false,
  style,
}: BottomSheetProps) => {
  const {height: screenHeight} = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const sheetHeight = screenHeight * height + insets.bottom;

  // Kept mounted for the duration of the exit animation.
  const [mounted, setMounted] = React.useState(visible);
  const [wasVisible, setWasVisible] = React.useState(visible);
  const translateY = useSharedValue(sheetHeight);
  const scrim = useSharedValue(0);

  const unmount = React.useCallback(() => setMounted(false), []);

  // Mounting on the way in is derived during render, not in an effect:
  // setting it from an effect would render the sheet's first frame unmounted
  // and then cascade a second render to show it.
  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible) {
      setMounted(true);
    }
  }

  React.useEffect(() => {
    if (visible) {
      translateY.value = sheetHeight;
      translateY.value = withSpring(0, spring.sheet);
      scrim.value = withTiming(1, timing.base);
    } else if (mounted) {
      scrim.value = withTiming(0, timing.fast);
      translateY.value = withTiming(sheetHeight, timing.fast, finished => {
        if (finished) {
          runOnJS(unmount)();
        }
      });
    }
  }, [mounted, scrim, sheetHeight, translateY, unmount, visible]);

  React.useEffect(() => {
    if (!visible) {
      return;
    }
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => sub.remove();
  }, [onClose, visible]);

  const pan = Gesture.Pan()
    .enabled(!locked)
    .onChange(event => {
      // Rubber-band anything dragged above the resting position.
      const next = translateY.value + event.changeY;
      translateY.value = next < 0 ? next * 0.25 : next;
    })
    .onEnd(event => {
      if (event.translationY > DISMISS_DISTANCE || event.velocityY > DISMISS_VELOCITY) {
        runOnJS(onClose)();
      } else {
        translateY.value = withSpring(0, spring.sheet);
      }
    });

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{translateY: translateY.value}],
  }));

  const scrimStyle = useAnimatedStyle(() => ({opacity: scrim.value}));

  if (!mounted) {
    return null;
  }

  return (
    <RNModal transparent visible statusBarTranslucent animationType="none" onRequestClose={onClose}>
      <View style={styles.root}>
        <Animated.View style={[StyleSheet.absoluteFill, styles.scrim, scrimStyle]}>
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel="Kapat"
            onPress={onClose}
            scaleTo={1}
            dimTo={1}
            rippleColor={null}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>

        <GestureDetector gesture={pan}>
          <Animated.View
            style={[
              styles.sheet,
              {height: sheetHeight, paddingBottom: insets.bottom + spacing.md},
              sheetStyle,
              style,
            ]}>
            <GlassSurface intensity="chrome" radius={radii.xxl} style={styles.surface}>
              {!locked ? <View style={styles.grabber} /> : null}

              {title ? (
                <View style={styles.header}>
                  <View style={styles.headerText}>
                    <Text variant="title" color="bright" numberOfLines={1}>
                      {title}
                    </Text>
                    {subtitle ? (
                      <Text variant="bodySmall" color="secondary" numberOfLines={2} style={styles.subtitle}>
                        {subtitle}
                      </Text>
                    ) : null}
                  </View>
                  <PressableScale
                    accessibilityRole="button"
                    accessibilityLabel="Kapat"
                    onPress={onClose}
                    scaleTo={0.9}
                    radius={radii.pill}
                    style={styles.close}>
                    <Icon name="close" size={18} color={palette.neutral.subtle} />
                  </PressableScale>
                </View>
              ) : null}

              <View style={styles.content}>{children}</View>
            </GlassSurface>
          </Animated.View>
        </GestureDetector>
      </View>
    </RNModal>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  scrim: {
    backgroundColor: palette.glass.scrim,
  },
  sheet: {
    // The radius lives on the GlassSurface; this view only casts the shadow.
    shadowColor: palette.black,
    shadowOffset: {width: 0, height: -12},
    shadowRadius: 40,
    shadowOpacity: 0.7,
    elevation: 24,
  },
  surface: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
  },
  grabber: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: radii.pill,
    backgroundColor: palette.neutral.muted,
    marginBottom: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.lg,
  },
  headerText: {
    flex: 1,
  },
  subtitle: {
    marginTop: spacing.xxs,
  },
  close: {
    width: 32,
    height: 32,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.glass.fillStrong,
    marginLeft: spacing.md,
  },
  content: {
    flex: 1,
  },
});
