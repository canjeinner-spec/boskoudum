import React from 'react';
import {StyleSheet, View} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import {CitySkyline, Crest, Gradient, ProgressBar, Screen, Text} from '@/components';
import {palette, spacing, spring, timing} from '@/theme';
import type {RootStackParamList} from '@/navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

/** How long the fake boot sequence runs before handing off to auth. */
const BOOT_MS = 2600;

/**
 * Screen 1 — Splash.
 *
 * Skyline, crown, wordmark, tagline, loading bar. The wordmark's letter
 * spacing opens up as it fades in, which is the single gesture that sells
 * the whole screen; everything else stays still around it.
 */
export const SplashScreen = ({navigation}: Props) => {
  const crest = useSharedValue(0);
  const mark = useSharedValue(0);
  const tagline = useSharedValue(0);
  const [progress, setProgress] = React.useState(0);

  React.useEffect(() => {
    crest.value = withDelay(120, withSpring(1, spring.bouncy));
    mark.value = withDelay(320, withTiming(1, timing.slow));
    tagline.value = withDelay(760, withTiming(1, timing.slow));

    // Drive the bar in visible steps rather than one smooth sweep — a boot
    // bar that moves evenly reads as fake.
    const steps = [0.18, 0.34, 0.51, 0.68, 0.85, 1];
    const timers = steps.map((value, i) =>
      setTimeout(() => setProgress(value), (BOOT_MS / steps.length) * (i + 1)),
    );
    const handoff = setTimeout(() => navigation.replace('Auth'), BOOT_MS + 420);

    return () => {
      timers.forEach(clearTimeout);
      clearTimeout(handoff);
    };
  }, [crest, mark, navigation, tagline]);

  const crestStyle = useAnimatedStyle(() => ({
    opacity: crest.value,
    transform: [{scale: 0.7 + crest.value * 0.3}, {translateY: (1 - crest.value) * 16}],
  }));

  const markStyle = useAnimatedStyle(() => ({
    opacity: mark.value,
    letterSpacing: 6 + mark.value * 8,
    transform: [{scale: 0.94 + mark.value * 0.06}],
  }));

  const taglineStyle = useAnimatedStyle(() => ({
    opacity: tagline.value * 0.9,
    transform: [{translateY: (1 - tagline.value) * 10}],
  }));

  return (
    <Screen scrollable={false} tabBarInset={false} ambient={false} gutter={spacing.xxl}>
      <View style={styles.backdrop} pointerEvents="none">
        <CitySkyline height="70%" seed={11} style={styles.skyline} />
        {/* Bloom over the rooftops, then a floor vignette to seat the type. */}
        <Gradient
          colors={[
            {offset: 0, color: palette.crimson.base, opacity: 0.2},
            {offset: 0.5, color: palette.neutral.void, opacity: 0.75},
            {offset: 1, color: palette.black, opacity: 1},
          ]}
          start={{x: 0.5, y: 0}}
          end={{x: 0.5, y: 1}}
        />
      </View>

      <View style={styles.stage}>
        <Animated.View style={crestStyle}>
          <Crest size={54} />
        </Animated.View>

        <Animated.Text
          accessibilityRole="header"
          allowFontScaling={false}
          style={[styles.wordmark, markStyle]}>
          PUSU
        </Animated.Text>

        <Animated.View style={[styles.taglineBlock, taglineStyle]}>
          <Text variant="caption" color="secondary" uppercase style={styles.tagline}>
            Gücünü Kur. Şehri Yönet.
          </Text>
          <Text variant="caption" color="secondary" uppercase style={styles.tagline}>
            Efsaneni Yaz.
          </Text>
        </Animated.View>
      </View>

      <View style={styles.footer}>
        <ProgressBar value={progress} tone="crimson" height={3} animated />
        <Text variant="caption" color="tertiary" style={styles.percent}>
          {`%${Math.round(progress * 100)}`}
        </Text>
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  skyline: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
  },
  stage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wordmark: {
    marginTop: spacing.lg,
    fontSize: 46,
    lineHeight: 54,
    fontWeight: '800',
    color: palette.neutral.bright,
    textShadowColor: palette.crimson.glow,
    textShadowOffset: {width: 0, height: 0},
    textShadowRadius: 28,
  },
  taglineBlock: {
    marginTop: spacing.xl,
    alignItems: 'center',
  },
  tagline: {
    letterSpacing: 2.4,
    lineHeight: 20,
  },
  footer: {
    paddingBottom: spacing.xxxl,
    alignItems: 'center',
  },
  percent: {
    marginTop: spacing.sm,
    letterSpacing: 1.2,
  },
});
