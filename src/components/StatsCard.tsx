import React from 'react';
import {StyleSheet, View, type StyleProp, type ViewStyle} from 'react-native';
import {palette, radius as radii, spacing, toneRamp, type Tone} from '@/theme';
import {ElevatedCard, GlassCard} from './Card';
import {Icon, type IconName} from './primitives/Icon';
import {Text} from './primitives/Text';

export type StatsCardProps = {
  label: string;
  value: string;
  /** Secondary line under the value — "/ Saat", "8,450 / 12,000 XP". */
  caption?: string;
  icon?: IconName;
  tone?: Tone;
  /** Signed delta rendered with an arrow, as on the black-market rows. */
  delta?: {value: string; direction: 'up' | 'down'};
  onPress?: () => void;
  glass?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * Stats card — a labelled figure.
 *
 * The figure always uses a numeral variant and the tone's bright stop, which
 * is the rule that makes money read green, gold read gold and losses read
 * red across every screen without any per-screen styling.
 */
export const StatsCard = React.memo(({
  label,
  value,
  caption,
  icon,
  tone = 'neutral',
  delta,
  glass = false,
  style,
}: StatsCardProps) => {
  const ramp = toneRamp(tone);
  const Container = glass ? GlassCard : ElevatedCard;

  return (
    <Container padding={spacing.md} radius={radii.md} style={style}>
      <View style={styles.header}>
        {icon ? (
          <View style={[styles.iconWell, {backgroundColor: ramp.wash, borderColor: ramp.line}]}>
            <Icon name={icon} size={16} color={ramp.bright} />
          </View>
        ) : null}
        <Text variant="caption" color="tertiary" uppercase numberOfLines={1} style={styles.label}>
          {label}
        </Text>
      </View>

      <View style={styles.valueRow}>
        <Text
          variant="numeral"
          style={tone === 'neutral' ? undefined : {color: ramp.bright}}
          color={tone === 'neutral' ? 'bright' : undefined}
          numberOfLines={1}>
          {value}
        </Text>
        {delta ? (
          <View style={styles.delta}>
            <Icon
              name={delta.direction === 'up' ? 'trendUp' : 'trendDown'}
              size={12}
              tone={delta.direction === 'up' ? 'green' : 'danger'}
            />
            <Text
              variant="numeralSmall"
              color={delta.direction === 'up' ? 'green' : 'danger'}
              style={styles.deltaLabel}>
              {delta.value}
            </Text>
          </View>
        ) : null}
      </View>

      {caption ? (
        <Text variant="caption" color="secondary" numberOfLines={1} style={styles.caption}>
          {caption}
        </Text>
      ) : null}
    </Container>
  );
});

StatsCard.displayName = 'StatsCard';

// ── Resource pill ────────────────────────────────────────────────────────

export type ResourcePillProps = {
  icon: IconName;
  value: string;
  /** e.g. "NAKİT PARA", "ENERJİ". Rendered as a micro-label beneath. */
  label?: string;
  tone?: Tone;
  /** Draws a thin meter under the value — used by energy and health. */
  fill?: number;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
};

/**
 * The dashboard's stacked resource read-outs: cash, energy, health.
 * Compact by design — three of these sit side by side with the avatar.
 */
export const ResourcePill = ({
  icon,
  value,
  label,
  tone = 'green',
  fill,
  style,
}: ResourcePillProps) => {
  const ramp = toneRamp(tone);

  return (
    <View
      style={[
        styles.pill,
        {borderColor: ramp.line, backgroundColor: palette.neutral.card},
        style,
      ]}>
      <View style={[styles.pillIcon, {backgroundColor: ramp.wash}]}>
        <Icon name={icon} size={14} color={ramp.bright} />
      </View>
      <View style={styles.pillBody}>
        <Text variant="numeralSmall" style={{color: ramp.bright}} numberOfLines={1}>
          {value}
        </Text>
        {label ? (
          <Text variant="caption" color="tertiary" uppercase numberOfLines={1} style={styles.pillLabel}>
            {label}
          </Text>
        ) : null}
      </View>
      {fill !== undefined ? (
        <View style={styles.pillMeterTrack}>
          <View
            style={[
              styles.pillMeterFill,
              {width: `${Math.min(Math.max(fill, 0), 1) * 100}%`, backgroundColor: ramp.base},
            ]}
          />
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  iconWell: {
    width: 26,
    height: 26,
    borderRadius: radii.xs,
    borderWidth: StyleSheet.hairlineWidth * 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.xs,
  },
  label: {
    flex: 1,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  delta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: spacing.xs,
  },
  deltaLabel: {
    marginLeft: 3,
  },
  caption: {
    marginTop: 2,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth * 2,
    overflow: 'hidden',
  },
  pillIcon: {
    width: 24,
    height: 24,
    borderRadius: radii.xs,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.xs,
  },
  pillBody: {
    flex: 1,
  },
  pillLabel: {
    marginTop: 1,
    fontSize: 9,
    letterSpacing: 0.8,
  },
  pillMeterTrack: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 2,
    backgroundColor: palette.neutral.raised,
  },
  pillMeterFill: {
    height: '100%',
  },
});
