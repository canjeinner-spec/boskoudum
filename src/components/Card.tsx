import React from 'react';
import {StyleSheet, View, type StyleProp, type ViewStyle} from 'react-native';
import {
  elevation as elevations,
  palette,
  pressScale,
  radius as radii,
  spacing,
  toneRamp,
  type ElevationLevel,
  type Tone,
} from '@/theme';
import {Gradient} from './primitives/Gradient';
import {GlassSurface, type GlassIntensity} from './primitives/GlassSurface';
import {PressableScale} from './primitives/PressableScale';

type BaseCardProps = {
  children?: React.ReactNode;
  /** Inner padding. Defaults to 20 (`spacing.lg`); pass 0 for edge-to-edge media. */
  padding?: number;
  radius?: number;
  /** Tints the border and adds a matching glow. */
  tone?: Tone;
  /** Draws the tone at full strength — used for the selected card in a list. */
  active?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * The base card body: fill, hairline, radius, and an optional tone edge.
 * Shared by every card variant so their geometry can never drift.
 */
const CardBody = ({
  children,
  padding = spacing.lg,
  radius = radii.xl,
  tone,
  active,
  fill,
  style,
}: BaseCardProps & {fill: string}) => {
  const ramp = tone ? toneRamp(tone) : undefined;

  return (
    <View
      style={[
        styles.body,
        {
          padding,
          borderRadius: radius,
          backgroundColor: fill,
          borderColor: ramp
            ? active
              ? ramp.base
              : ramp.line
            : palette.neutral.stroke,
          borderWidth: active ? 1.5 : StyleSheet.hairlineWidth * 2,
        },
        style,
      ]}>
      {ramp && active ? (
        // An interior wash that fades out downwards, so an active card looks
        // lit from its top edge rather than uniformly filled.
        <Gradient
          colors={[
            {offset: 0, color: ramp.base, opacity: 0.16},
            {offset: 0.7, color: ramp.base, opacity: 0},
          ]}
          start={{x: 0, y: 0}}
          end={{x: 0, y: 1}}
          radius={radius}
        />
      ) : null}
      {children}
    </View>
  );
};

/** Shadow wrapper. Kept separate because a clipping view cannot cast one on iOS. */
const Lift = ({
  level,
  tone,
  active,
  radius = radii.xl,
  fill = palette.neutral.card,
  style,
  children,
}: {
  level: ElevationLevel;
  tone?: Tone;
  active?: boolean;
  radius?: number;
  /**
   * Opaque colour behind the card. Glass variants pass the app background
   * rather than the card fill, so the translucent surface still composites
   * over near-black — what it would have seen anyway — while keeping the
   * shadow on its fast path.
   */
  fill?: string;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}) => {
  const ramp = tone && active ? toneRamp(tone) : undefined;

  return (
    <View
      style={[
        elevations[level],
        // An opaque fill and a matching radius let iOS compute the shadow
        // from a rounded rect. Without them it has to rasterise the whole
        // clipped subtree offscreen to read its alpha — once per card, per
        // frame, which is the single most expensive thing a card can do.
        {backgroundColor: fill, borderRadius: radius},
        ramp && {
          shadowColor: ramp.base,
          shadowOpacity: 0.5,
          shadowRadius: 20,
          shadowOffset: {width: 0, height: 0},
          elevation: 12,
        },
        style,
      ]}>
      {children}
    </View>
  );
};

// ── Elevated card ────────────────────────────────────────────────────────

export type ElevatedCardProps = BaseCardProps & {
  level?: ElevationLevel;
};

/**
 * The default card. Solid `#171717` fill, hairline stroke, 24 radius,
 * floating on a soft shadow.
 */
export const ElevatedCard = ({
  level = 'card',
  style,
  tone,
  active,
  ...rest
}: ElevatedCardProps) => (
  <Lift level={level} tone={tone} active={active} radius={rest.radius} style={style}>
    <CardBody {...rest} tone={tone} active={active} fill={palette.neutral.card} />
  </Lift>
);

// ── Glass card ───────────────────────────────────────────────────────────

export type GlassCardProps = BaseCardProps & {
  intensity?: GlassIntensity;
  level?: ElevationLevel;
  /**
   * Off by default: cards live in scrolling content, where a native blur
   * re-samples its backdrop every frame. See `GlassSurface.blur`.
   */
  blur?: boolean;
};

/**
 * Blurred card for anything that overlays content — map callouts, the
 * dashboard's resource pills, sheet headers.
 */
export const GlassCard = ({
  intensity = 'regular',
  level = 'card',
  padding = spacing.lg,
  radius = radii.xl,
  tone,
  active,
  blur = false,
  style,
  children,
}: GlassCardProps) => {
  const ramp = tone ? toneRamp(tone) : undefined;

  return (
    <Lift
      level={level}
      tone={tone}
      active={active}
      radius={radius}
      fill={palette.neutral.void}
      style={style}>
      <GlassSurface
        intensity={intensity}
        radius={radius}
        blur={blur}
        borderColor={ramp ? (active ? ramp.base : ramp.line) : palette.glass.stroke}
        overlayColor={ramp && active ? ramp.wash : undefined}
        style={{padding}}>
        {children}
      </GlassSurface>
    </Lift>
  );
};

// ── Interactive card ─────────────────────────────────────────────────────

export type InteractiveCardProps = ElevatedCardProps & {
  onPress?: () => void;
  onLongPress?: () => void;
  disabled?: boolean;
  accessibilityLabel?: string;
  /** Renders on glass instead of the solid card fill. */
  glass?: boolean;
  intensity?: GlassIntensity;
  /** See `GlassCard.blur`. Off by default for the same reason. */
  blur?: boolean;
};

/**
 * A card that responds to touch: spring scale, Android ripple, and a tone
 * glow while active. Used by every list row that opens a detail screen.
 */
export const InteractiveCard = ({
  onPress,
  onLongPress,
  disabled,
  accessibilityLabel,
  glass = false,
  intensity = 'regular',
  blur = false,
  level = 'card',
  padding = spacing.lg,
  radius = radii.xl,
  tone,
  active,
  style,
  children,
}: InteractiveCardProps) => {
  const ramp = tone ? toneRamp(tone) : undefined;

  return (
    <Lift
      level={level}
      tone={tone}
      active={active}
      radius={radius}
      fill={glass ? palette.neutral.void : palette.neutral.card}
      style={style}>
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{disabled}}
        disabled={disabled || !onPress}
        onPress={onPress}
        onLongPress={onLongPress}
        scaleTo={pressScale.card}
        radius={radius}
        rippleColor={ramp ? ramp.wash : palette.glass.fill}
        style={styles.pressable}>
        {glass ? (
          <GlassSurface
            intensity={intensity}
            radius={radius}
            blur={blur}
            borderColor={ramp ? (active ? ramp.base : ramp.line) : palette.glass.stroke}
            overlayColor={ramp && active ? ramp.wash : undefined}
            style={{padding}}>
            {children}
          </GlassSurface>
        ) : (
          <CardBody
            padding={padding}
            radius={radius}
            tone={tone}
            active={active}
            fill={palette.neutral.card}>
            {children}
          </CardBody>
        )}
      </PressableScale>
    </Lift>
  );
};

const styles = StyleSheet.create({
  body: {
    overflow: 'hidden',
  },
  pressable: {
    borderRadius: radii.xl,
  },
});
