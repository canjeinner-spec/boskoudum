import React from 'react';
import {StyleSheet, View, type StyleProp, type ViewStyle} from 'react-native';
import {radius as radii, spacing, toneRamp, type Tone} from '@/theme';
import {ElevatedCard, InteractiveCard} from './Card';
import {ProgressBar} from './ProgressBar';
import {Icon, type IconName} from './primitives/Icon';
import {Text} from './primitives/Text';
import {useCountdown} from '@/hooks/useCountdown';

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
 * When given `endsAt` it owns its own countdown, so a screen can render a
 * list of twelve of them without wiring up a single timer itself.
 */
export const ProgressCard = ({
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
  const countdown = useCountdown(endsAt);

  const value =
    endsAt !== undefined && durationMs
      ? 1 - Math.min(Math.max(countdown.remainingMs / durationMs, 0), 1)
      : (progress ?? 0);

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
          {endsAt !== undefined ? (
            <Text variant="timer" style={{color: ramp.bright}}>
              {countdown.label}
            </Text>
          ) : null}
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

      <ProgressBar value={value} tone={tone} animated={endsAt !== undefined} style={styles.bar} />
    </Container>
  );
};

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
