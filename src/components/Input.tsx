import React from 'react';
import {
  StyleSheet,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import {palette, radius as radii, size as sizes, spacing, timing, toneRamp, typography, type Tone} from '@/theme';
import {Icon, type IconName} from './primitives/Icon';
import {PressableScale} from './primitives/PressableScale';
import {Text} from './primitives/Text';

export type InputProps = Omit<TextInputProps, 'style' | 'placeholderTextColor'> & {
  /** Uppercase label above the field — "E-POSTA", "ŞİFRE". */
  label?: string;
  icon?: IconName;
  /** Turns the border red and prints the message underneath. */
  error?: string;
  /** Renders the eye toggle and masks the value. */
  secure?: boolean;
  tone?: Tone;
  /** Right-aligned tappable text, e.g. "Şifremi Unuttum?". */
  action?: {label: string; onPress: () => void};
  containerStyle?: StyleProp<ViewStyle>;
};

/**
 * Text field.
 *
 * The border cross-fades to the tone on focus — the whole field does not
 * change fill, because a field that lights up on focus reads as a button.
 */
export const Input = ({
  label,
  icon,
  error,
  secure = false,
  tone = 'crimson',
  action,
  containerStyle,
  onFocus,
  onBlur,
  ...rest
}: InputProps) => {
  const ramp = toneRamp(error ? 'danger' : tone);
  const [focused, setFocused] = React.useState(false);
  const [revealed, setRevealed] = React.useState(false);
  const focus = useSharedValue(0);

  React.useEffect(() => {
    focus.value = withTiming(focused || !!error ? 1 : 0, timing.fast);
  }, [error, focus, focused]);

  const animated = useAnimatedStyle(() => ({
    borderColor: interpolateColor(
      focus.value,
      [0, 1],
      [error ? ramp.base : palette.neutral.stroke, ramp.base],
    ),
    shadowOpacity: focus.value * 0.35,
  }));

  return (
    <View style={containerStyle}>
      {label || action ? (
        <View style={styles.labelRow}>
          {label ? (
            <Text variant="sectionLabel" color="tertiary" uppercase style={styles.label}>
              {label}
            </Text>
          ) : (
            <View style={styles.label} />
          )}
          {action ? (
            <PressableScale onPress={action.onPress} scaleTo={0.95} rippleColor={null} dimTo={0.6}>
              <Text variant="caption" color="secondary">
                {action.label}
              </Text>
            </PressableScale>
          ) : null}
        </View>
      ) : null}

      <Animated.View
        style={[
          styles.field,
          {shadowColor: ramp.base},
          animated,
        ]}>
        {icon ? <Icon name={icon} size={18} color={palette.neutral.dim} style={styles.icon} /> : null}
        <TextInput
          {...rest}
          secureTextEntry={secure && !revealed}
          placeholderTextColor={palette.neutral.dim}
          selectionColor={ramp.base}
          cursorColor={ramp.base}
          style={styles.input}
          onFocus={event => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={event => {
            setFocused(false);
            onBlur?.(event);
          }}
        />
        {secure ? (
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel={revealed ? 'Şifreyi gizle' : 'Şifreyi göster'}
            onPress={() => setRevealed(v => !v)}
            scaleTo={0.9}
            dimTo={0.6}
            rippleColor={null}
            style={styles.trailing}>
            <Icon name={revealed ? 'eyeOff' : 'eye'} size={18} color={palette.neutral.dim} />
          </PressableScale>
        ) : null}
      </Animated.View>

      {error ? (
        <Text variant="caption" color="danger" style={styles.error}>
          {error}
        </Text>
      ) : null}
    </View>
  );
};

// ── Search ───────────────────────────────────────────────────────────────

export type SearchBarProps = {
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  onSubmit?: () => void;
  autoFocus?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** Search field — market, roster and territory lookups. */
export const SearchBar = ({
  value,
  onChangeText,
  placeholder = 'Ara…',
  onSubmit,
  autoFocus,
  style,
}: SearchBarProps) => (
  <View style={[styles.field, styles.search, style]}>
    <Icon name="search" size={18} color={palette.neutral.dim} style={styles.icon} />
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={palette.neutral.dim}
      selectionColor={palette.crimson.base}
      cursorColor={palette.crimson.base}
      returnKeyType="search"
      autoFocus={autoFocus}
      onSubmitEditing={onSubmit}
      clearButtonMode="while-editing"
      style={styles.input}
    />
    {value.length > 0 ? (
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel="Aramayı temizle"
        onPress={() => onChangeText('')}
        scaleTo={0.9}
        dimTo={0.6}
        rippleColor={null}
        style={styles.trailing}>
        <Icon name="close" size={16} color={palette.neutral.dim} />
      </PressableScale>
    ) : null}
  </View>
);

const styles = StyleSheet.create({
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  label: {
    flex: 1,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    height: sizes.input,
    paddingHorizontal: spacing.md,
    borderRadius: radii.sm,
    backgroundColor: palette.neutral.card,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: palette.neutral.stroke,
    shadowRadius: 12,
    shadowOffset: {width: 0, height: 0},
  },
  search: {
    backgroundColor: palette.neutral.surface,
    borderRadius: radii.md,
  },
  icon: {
    marginRight: spacing.sm,
  },
  input: {
    flex: 1,
    height: '100%',
    color: palette.neutral.bright,
    padding: 0,
    ...typography.body,
  },
  trailing: {
    paddingLeft: spacing.xs,
  },
  error: {
    marginTop: spacing.xxs + 2,
  },
});
