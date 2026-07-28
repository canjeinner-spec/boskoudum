import React from 'react';
import {ActivityIndicator, StyleSheet, View, type StyleProp, type ViewStyle} from 'react-native';
import {
  palette,
  radius as radii,
  size as sizes,
  spacing,
  toneRamp,
  type Tone,
} from '@/theme';
import {absoluteFill} from './primitives/absoluteFill';
import {Gradient} from './primitives/Gradient';
import {GlassSurface} from './primitives/GlassSurface';
import {Icon, type IconName} from './primitives/Icon';
import {PressableScale} from './primitives/PressableScale';
import {Text} from './primitives/Text';

/**
 * The six named button variants from the design spec. `variant` picks the
 * colour story; `emphasis` picks how loudly it is painted.
 */
export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'glass'
  | 'danger'
  | 'success'
  | 'golden';

export type ButtonEmphasis =
  /** Filled gradient + glow. One per screen, at most. */
  | 'solid'
  /** Dark toned fill + toned hairline + soft glow. The workhorse. */
  | 'tonal'
  /** Transparent with a toned hairline. */
  | 'outline'
  /** No chrome at all — for tertiary actions inside a card. */
  | 'ghost';

export type ButtonSize = 'sm' | 'md' | 'lg';

export type ButtonProps = {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  emphasis?: ButtonEmphasis;
  size?: ButtonSize;
  icon?: IconName;
  /** Puts the icon after the label — used for "devam" style affordances. */
  iconPosition?: 'leading' | 'trailing';
  /** A second line under the label, e.g. a price on an upgrade button. */
  caption?: string;
  loading?: boolean;
  disabled?: boolean;
  /** Stretches to the container width. Default for `lg`. */
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
};

const VARIANT_TONE: Record<ButtonVariant, Tone> = {
  primary: 'crimson',
  secondary: 'neutral',
  glass: 'neutral',
  danger: 'danger',
  success: 'green',
  golden: 'gold',
};

const DEFAULT_EMPHASIS: Record<ButtonVariant, ButtonEmphasis> = {
  primary: 'solid',
  secondary: 'tonal',
  glass: 'ghost',
  danger: 'tonal',
  success: 'tonal',
  golden: 'tonal',
};

const METRICS: Record<ButtonSize, {height: number; padding: number; radius: number; icon: number}> = {
  sm: {height: sizes.buttonSm, padding: spacing.sm, radius: radii.sm, icon: sizes.iconSm},
  md: {height: sizes.buttonMd, padding: spacing.lg, radius: radii.lg, icon: sizes.iconMd},
  lg: {height: sizes.buttonLg, padding: spacing.xl, radius: radii.lg, icon: sizes.iconLg},
};

/**
 * PremiumButton.
 *
 * Every tappable call-to-action in PUSU is this component. It carries the
 * press spring, the ripple, the glow and the gradient so screens never
 * assemble a button by hand — which is what keeps the ten screens from
 * drifting apart.
 */
export const Button = ({
  label,
  onPress,
  variant = 'primary',
  emphasis = DEFAULT_EMPHASIS[variant],
  size = 'md',
  icon,
  iconPosition = 'leading',
  caption,
  loading = false,
  disabled = false,
  fullWidth = size === 'lg',
  style,
  accessibilityHint,
}: ButtonProps) => {
  const tone = VARIANT_TONE[variant];
  const ramp = toneRamp(tone);
  const metrics = METRICS[size];
  const inert = disabled || loading;

  // Solid buttons print their label on the gradient, so they need the
  // brightest neutral; every other emphasis tints the label with the tone.
  const labelColor =
    emphasis === 'solid'
      ? palette.neutral.bright
      : tone === 'neutral'
        ? palette.neutral.text
        : ramp.bright;

  const container: ViewStyle[] = [
    styles.base,
    {
      height: caption ? metrics.height + spacing.md : metrics.height,
      paddingHorizontal: metrics.padding,
      borderRadius: metrics.radius,
    },
    fullWidth ? styles.fullWidth : styles.hugContent,
  ];

  if (emphasis === 'tonal') {
    container.push({
      backgroundColor: tone === 'neutral' ? palette.neutral.raised : ramp.wash,
      borderWidth: StyleSheet.hairlineWidth * 2,
      borderColor: ramp.line,
    });
  } else if (emphasis === 'outline') {
    container.push({
      backgroundColor: palette.transparent,
      borderWidth: StyleSheet.hairlineWidth * 2,
      borderColor: ramp.line,
    });
  }

  const content = (
    <View style={styles.row} pointerEvents="none">
      {loading ? (
        <ActivityIndicator size="small" color={labelColor} />
      ) : (
        <>
          {icon && iconPosition === 'leading' ? (
            <Icon name={icon} size={metrics.icon} color={labelColor} style={styles.leadingIcon} />
          ) : null}
          <View style={styles.labels}>
            <Text
              variant={size === 'sm' ? 'buttonSmall' : 'button'}
              style={{color: labelColor}}
              numberOfLines={1}
              uppercase>
              {label}
            </Text>
            {caption ? (
              <Text variant="caption" color="secondary" numberOfLines={1} style={styles.caption}>
                {caption}
              </Text>
            ) : null}
          </View>
          {icon && iconPosition === 'trailing' ? (
            <Icon name={icon} size={metrics.icon} color={labelColor} style={styles.trailingIcon} />
          ) : null}
        </>
      )}
    </View>
  );

  const body = (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{disabled: inert, busy: loading}}
      disabled={inert}
      onPress={onPress}
      scaleTo={0.96}
      dimTo={0.92}
      radius={metrics.radius}
      rippleColor={emphasis === 'solid' ? 'rgba(255,255,255,0.18)' : ramp.wash}
      style={container}>
      {emphasis === 'solid' ? (
        <Gradient
          colors={[ramp.deep, ramp.base, ramp.bright]}
          start={{x: 0, y: 1}}
          end={{x: 1, y: 0}}
          radius={metrics.radius}
        />
      ) : null}
      {emphasis === 'solid' ? (
        // A highlight along the top edge; this is what stops the gradient
        // from looking like a flat swatch.
        <Gradient
          colors={[
            {offset: 0, color: palette.white, opacity: 0.22},
            {offset: 0.45, color: palette.white, opacity: 0},
          ]}
          start={{x: 0, y: 0}}
          end={{x: 0, y: 1}}
          radius={metrics.radius}
        />
      ) : null}
      {variant === 'glass' ? (
        <GlassSurface
          intensity="regular"
          radius={metrics.radius}
          style={absoluteFill}
        />
      ) : null}
      {content}
    </PressableScale>
  );

  // The glow lives on a wrapper: iOS cannot draw a shadow on a view that
  // clips its children, and the gradient fill requires clipping.
  if (inert || emphasis === 'ghost' || tone === 'neutral') {
    return <View style={[fullWidth && styles.fullWidth, style]}>{body}</View>;
  }

  return (
    <View
      style={[
        fullWidth && styles.fullWidth,
        {
          shadowColor: ramp.base,
          shadowOffset: {width: 0, height: emphasis === 'solid' ? 6 : 0},
          shadowRadius: emphasis === 'solid' ? 18 : 12,
          shadowOpacity: emphasis === 'solid' ? 0.6 : 0.35,
          elevation: emphasis === 'solid' ? 10 : 4,
        },
        style,
      ]}>
      {body}
    </View>
  );
};

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  fullWidth: {
    alignSelf: 'stretch',
    width: '100%',
  },
  hugContent: {
    alignSelf: 'flex-start',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  labels: {
    alignItems: 'center',
  },
  caption: {
    marginTop: 2,
  },
  leadingIcon: {
    marginRight: spacing.xs,
  },
  trailingIcon: {
    marginLeft: spacing.xs,
  },
});
