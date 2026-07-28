import React from 'react';
import {StyleSheet, View} from 'react-native';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {radius as radii, spacing, spring, timing, toneRamp, type Tone} from '@/theme';
import {GlassSurface} from './primitives/GlassSurface';
import {Icon, type IconName} from './primitives/Icon';
import {Text} from './primitives/Text';

export type ToastOptions = {
  title: string;
  message?: string;
  tone?: Tone;
  icon?: IconName;
  /** Milliseconds on screen. Defaults to 3200. */
  duration?: number;
};

type ToastContextValue = {
  show: (options: ToastOptions) => void;
  hide: () => void;
};

const ToastContext = React.createContext<ToastContextValue | null>(null);

/** Raises a toast from anywhere below `ToastProvider`. */
export const useToast = (): ToastContextValue => {
  const value = React.useContext(ToastContext);
  if (!value) {
    throw new Error('useToast must be used inside <ToastProvider>.');
  }
  return value;
};

const DEFAULT_ICON: Record<Tone, IconName> = {
  crimson: 'flame',
  gold: 'trophy',
  green: 'check',
  amber: 'info',
  danger: 'close',
  violet: 'star',
  cyan: 'info',
  neutral: 'info',
};

/**
 * Toast host.
 *
 * One toast at a time — a stack of them on a phone-sized screen buries the
 * content it is commenting on. A second `show` replaces the first, which is
 * also what makes rapid-fire feedback (collect, collect, collect) readable.
 */
export const ToastProvider = ({children}: {children: React.ReactNode}) => {
  const insets = useSafeAreaInsets();
  const [toast, setToast] = React.useState<ToastOptions | null>(null);
  const progress = useSharedValue(0);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const clear = React.useCallback(() => setToast(null), []);

  const hide = React.useCallback(() => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    progress.value = withTiming(0, timing.fast, finished => {
      if (finished) {
        runOnJS(clear)();
      }
    });
  }, [clear, progress]);

  const show = React.useCallback(
    (options: ToastOptions) => {
      if (timer.current) {
        clearTimeout(timer.current);
      }
      setToast(options);
      progress.value = withSpring(1, spring.bouncy);
      timer.current = setTimeout(hide, options.duration ?? 3200);
    },
    [hide, progress],
  );

  React.useEffect(
    () => () => {
      if (timer.current) {
        clearTimeout(timer.current);
      }
    },
    [],
  );

  const animated = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{translateY: (1 - progress.value) * -24}, {scale: 0.94 + progress.value * 0.06}],
  }));

  const value = React.useMemo(() => ({show, hide}), [hide, show]);
  const ramp = toneRamp(toast?.tone ?? 'crimson');

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast ? (
        <Animated.View
          pointerEvents="box-none"
          style={[
            styles.host,
            {top: insets.top + spacing.xs, shadowColor: ramp.base},
            animated,
          ]}>
          <GlassSurface intensity="chrome" radius={radii.lg} borderColor={ramp.line} style={styles.surface}>
            <View style={[styles.iconWell, {backgroundColor: ramp.wash, borderColor: ramp.line}]}>
              <Icon
                name={toast.icon ?? DEFAULT_ICON[toast.tone ?? 'crimson']}
                size={18}
                color={ramp.bright}
              />
            </View>
            <View style={styles.body}>
              <Text variant="cardTitle" color="bright" numberOfLines={1}>
                {toast.title}
              </Text>
              {toast.message ? (
                <Text variant="bodySmall" color="secondary" numberOfLines={2} style={styles.message}>
                  {toast.message}
                </Text>
              ) : null}
            </View>
          </GlassSurface>
        </Animated.View>
      ) : null}
    </ToastContext.Provider>
  );
};

const styles = StyleSheet.create({
  host: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    shadowOffset: {width: 0, height: 8},
    shadowRadius: 24,
    shadowOpacity: 0.4,
    elevation: 16,
  },
  surface: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
  },
  iconWell: {
    width: 36,
    height: 36,
    borderRadius: radii.sm,
    borderWidth: StyleSheet.hairlineWidth * 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  body: {
    flex: 1,
  },
  message: {
    marginTop: 2,
  },
});
