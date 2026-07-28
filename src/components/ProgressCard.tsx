import React from 'react';
import {StyleSheet, View, type StyleProp, type ViewStyle} from 'react-native';
import {radius as radii, spacing, toneRamp, type Tone} from '@/theme';
import {ElevatedCard, InteractiveCard} from './Card';
import {CountdownLabel} from './CountdownLabel';
import {ProgressBar} from './ProgressBar';
import {Icon, type IconName} from './primitives/Icon';
import {Text} from './primitives/Text';

export type ProgressCardProps = {
  title: string;
  /** Uppercase eyebrow under the title — "GÜVENLİK", "SİLAH TEKNOLOJİSİ". */
  category?: string;
  icon?: IconName;
  tone?: Tone;
  /** 0 → 1. Ignored when `endsAt` is supplied. */
  progress?: number;
  /** Epoch ms. Drives both the countdown label and the bar. */
  endsAt?: number;
  /** Total duration in ms; needed to derive progress from `endsAt`. */
  durationMs?: number;
  /** Right-hand figure — a percentage, a payout, a level. */
  trailing?: string;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
};

/**
 * Progress card — an in-flight job: a research project, a construction
 * timer, a laundering run.
 *
 * The card itself never ticks. It reads the deadline once at mount, hands
 * the remaining milliseconds to `ProgressBar` (which sweeps on the UI
 * thread) and the deadline to `CountdownLabel` (a memoised leaf). A screen
 * can therefore render a dozen of these without any of them re-rendering
 * per second.
 */
export const ProgressCard = React.memo(
  ({
    title,
    category,
    icon,
    tone = 'crimson',
    progress,
    endsAt,
    durationMs,
    trailing,
    onPress,
    style,
  }: ProgressCardProps) => {
    const ramp = toneRamp(tone);

    // Sampled once per mount, not per tick — the bar animates the rest.
    const {value, sweepMs} = React.useMemo(() => {
      if (endsAt === undefined || !durationMs) {
        return {value: progress ?? 0, sweepMs: undefined};
      }
      const remaining = Math.max(0, endsAt - Date.now());
      return {
        value: 1 - Math.min(remaining / durationMs, 1),
        sweepMs: remaining,
      };
    }, [durationMs, endsAt, progress]);

    const Container = onPress ? InteractiveCard : ElevatedCard;

    return (
      <Container padding={spacing.md} radius={radii.md} onPress={onPress} style={style}>
        <View style={styles.row}>
          {icon ? (
            <View style={[styles.iconWell, {backgroundColor: ramp.wash, borderColor: ramp.line}]}>
              <Icon name={icon} size={18} color={ramp.bright} />
            </View>
          ) : null}

          <View style={styles.body}>
            <Text variant="cardTitle" color="bright" numberOfLines={1}>
              {title}
            </Text>
            {category ? (
              <Text variant="caption" color="tertiary" uppercase numberOfLines={1} style={styles.category}>
                {category}
              </Text>
            ) : null}
          </View>

          <View style={styles.trailing}>
            {endsAt !== undefined ? <CountdownLabel endsAt={endsAt} color={tone} /> : null}
            {trailing ? (
              <Text
                variant={endsAt !== undefined ? 'caption' : 'numeralSmall'}
                color={endsAt !== undefined ? 'tertiary' : undefined}
                style={endsAt === undefined ? {color: ramp.bright} : styles.trailingCaption}>
                {trailing}
              </Text>
            ) : null}
          </View>
        </View>

        <ProgressBar value={value} sweepMs={sweepMs} tone={tone} style={styles.bar} />
      </Container>
    );
  },
);

ProgressCard.displayName = 'ProgressCard';

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconWell: {
    width: 36,
    height: 36,
    borderRadius: radii.xs,
    borderWidth: StyleSheet.hairlineWidth * 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  body: {
    flex: 1,
  },
  category: {
    marginTop: 2,
  },
  trailing: {
    alignItems: 'flex-end',
    marginLeft: spacing.xs,
  },
  trailingCaption: {
    marginTop: 2,
  },
  bar: {
    marginTop: spacing.sm,
  },
});
