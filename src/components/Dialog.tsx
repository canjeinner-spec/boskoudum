import React from 'react';
import {Modal as RNModal, StyleSheet, View, type StyleProp, type ViewStyle} from 'react-native';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import {palette, radius as radii, spacing, spring, timing, toneRamp, type Tone} from '@/theme';
import {Button, type ButtonVariant} from './Button';
import {GlassSurface} from './primitives/GlassSurface';
import {Icon, type IconName} from './primitives/Icon';
import {PressableScale} from './primitives/PressableScale';
import {Text} from './primitives/Text';

export type DialogAction = {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
};

export type DialogProps = {
  visible: boolean;
  onClose: () => void;
  title: string;
  message?: string;
  /** Large glyph above the title — the emotional cue for the dialog. */
  icon?: IconName;
  tone?: Tone;
  /** Rendered bottom-to-top: the first action is the primary one. */
  actions?: DialogAction[];
  children?: React.ReactNode;
  /** Blocks tap-outside dismissal, for anything destructive. */
  mandatory?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * Centre-stage modal — confirmations, rewards, level-ups.
 *
 * Enters with a scale-up spring from 0.9 rather than a fade, so it reads as
 * arriving toward the player instead of appearing on top of them.
 */
export const Dialog = ({
  visible,
  onClose,
  title,
  message,
  icon,
  tone = 'crimson',
  actions = [],
  children,
  mandatory = false,
  style,
}: DialogProps) => {
  const ramp = toneRamp(tone);
  const [mounted, setMounted] = React.useState(visible);
  const [wasVisible, setWasVisible] = React.useState(visible);
  const progress = useSharedValue(0);

  const unmount = React.useCallback(() => setMounted(false), []);

  // Derived during render rather than in an effect — see BottomSheet.
  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible) {
      setMounted(true);
    }
  }

  React.useEffect(() => {
    if (visible) {
      progress.value = 0;
      progress.value = withSpring(1, spring.bouncy);
    } else if (mounted) {
      progress.value = withTiming(0, timing.fast, finished => {
        if (finished) {
          runOnJS(unmount)();
        }
      });
    }
  }, [mounted, progress, unmount, visible]);

  const cardStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{scale: 0.9 + progress.value * 0.1}],
  }));

  const scrimStyle = useAnimatedStyle(() => ({opacity: progress.value}));

  if (!mounted) {
    return null;
  }

  return (
    <RNModal transparent visible statusBarTranslucent animationType="none" onRequestClose={onClose}>
      <View style={styles.root}>
        <Animated.View style={[StyleSheet.absoluteFill, styles.scrim, scrimStyle]}>
          {!mandatory ? (
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel="Kapat"
              onPress={onClose}
              scaleTo={1}
              dimTo={1}
              rippleColor={null}
              style={StyleSheet.absoluteFill}
            />
          ) : null}
        </Animated.View>

        <Animated.View style={[styles.card, cardStyle, style]}>
          <GlassSurface intensity="chrome" radius={radii.xxl} borderColor={ramp.line} style={styles.surface}>
            {icon ? (
              <View
                style={[
                  styles.iconWell,
                  {
                    backgroundColor: ramp.wash,
                    borderColor: ramp.line,
                    shadowColor: ramp.base,
                  },
                ]}>
                <Icon name={icon} size={30} color={ramp.bright} glow />
              </View>
            ) : null}

            <Text variant="title" color="bright" style={styles.title}>
              {title}
            </Text>
            {message ? (
              <Text variant="body" color="secondary" style={styles.message}>
                {message}
              </Text>
            ) : null}

            {children ? <View style={styles.body}>{children}</View> : null}

            {actions.length > 0 ? (
              <View style={styles.actions}>
                {actions.map((action, i) => (
                  <Button
                    key={action.label}
                    label={action.label}
                    onPress={action.onPress}
                    loading={action.loading}
                    variant={action.variant ?? (i === 0 ? 'primary' : 'secondary')}
                    emphasis={i === 0 ? 'solid' : 'tonal'}
                    size="md"
                    fullWidth
                  />
                ))}
              </View>
            ) : null}
          </GlassSurface>
        </Animated.View>
      </View>
    </RNModal>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  scrim: {
    backgroundColor: palette.glass.scrim,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    shadowColor: palette.black,
    shadowOffset: {width: 0, height: 24},
    shadowRadius: 48,
    shadowOpacity: 0.7,
    elevation: 24,
  },
  surface: {
    padding: spacing.xl,
    alignItems: 'center',
  },
  iconWell: {
    width: 64,
    height: 64,
    borderRadius: radii.lg,
    borderWidth: StyleSheet.hairlineWidth * 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
    shadowOpacity: 0.5,
    shadowRadius: 20,
    shadowOffset: {width: 0, height: 0},
    elevation: 10,
  },
  title: {
    textAlign: 'center',
  },
  message: {
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  body: {
    alignSelf: 'stretch',
    marginTop: spacing.lg,
  },
  actions: {
    alignSelf: 'stretch',
    marginTop: spacing.xl,
    gap: spacing.sm,
  },
});
