import React from 'react';
import {StyleSheet, View, type StyleProp, type ViewStyle} from 'react-native';
import {palette, radius as radii, spacing, toneRamp} from '@/theme';
import type {Venue} from '@/data/types';
import {money, perHour, percent} from '@/utils/format';
import {VENUE_CATEGORY_LABEL} from '@/data/types';
import {Badge} from './Badge';
import {Button} from './Button';
import {InteractiveCard} from './Card';
import {ProgressBar} from './ProgressBar';
import {Rating} from './Rating';
import {VenueArt} from './decor/VenueArt';
import {Icon} from './primitives/Icon';
import {Text} from './primitives/Text';

export type VenuePosterCardProps = {
  venue: Venue;
  onPress: () => void;
  /** Fires the inline collect button. Omit to hide it. */
  onCollect?: () => void;
  collecting?: boolean;
  /** Stagger index for the efficiency bar's fill animation. */
  index?: number;
  style?: StyleProp<ViewStyle>;
};

/** Art height as a share of the card. The reference brief asked for ~30–40%. */
const ART_HEIGHT = 148;

/**
 * The venue poster.
 *
 * A venue is not a list row — it is a property the player owns, so it gets
 * presented the way a streaming service presents a title: full-bleed art,
 * name and rating over the artwork, facts and the primary action beneath.
 *
 * The art block is `VenueArt`, which draws a procedural scene today and will
 * render commissioned artwork the moment `venue.artwork` is populated. The
 * card does not know or care which it got.
 */
export const VenuePosterCard = React.memo(({
  venue,
  onPress,
  onCollect,
  collecting = false,
  index = 0,
  style,
}: VenuePosterCardProps) => {
  const ramp = toneRamp(venue.tone);
  const efficiencyTone =
    venue.efficiency >= 0.85 ? 'green' : venue.efficiency >= 0.7 ? 'amber' : 'danger';

  return (
    <InteractiveCard
      padding={0}
      tone={venue.tone}
      onPress={onPress}
      accessibilityLabel={`${venue.name}, seviye ${venue.level}, ${perHour(venue.hourlyIncome)}`}
      style={[styles.card, style]}>
      <VenueArt
        kind={venue.scene}
        tone={venue.tone}
        source={venue.artwork}
        style={styles.art}>
        {/* Level chip rides the top-left corner of the art. */}
        <View style={styles.artTop}>
          <View style={[styles.levelChip, {borderColor: ramp.line}]}>
            <Icon name={venue.icon} size={12} color={ramp.bright} />
            <Text variant="caption" style={[styles.levelLabel, {color: ramp.bright}]}>
              {`SEVİYE ${venue.level}`}
            </Text>
          </View>

          {venue.pending > 0 ? (
            <Badge
              label={money(venue.pending)}
              tone="gold"
              icon="wallet"
              size="sm"
              emphasis="solid"
              pulse
            />
          ) : null}
        </View>

        {/* Title block sits on the scrim at the foot of the art. */}
        <View style={styles.artBottom}>
          <Text variant="title" color="bright" numberOfLines={1} style={styles.title}>
            {venue.name}
          </Text>
          <View style={styles.titleMeta}>
            <Rating value={venue.rating} size={11} tone="gold" />
            <Text variant="caption" color="secondary" style={styles.category}>
              {VENUE_CATEGORY_LABEL[venue.category].toLocaleUpperCase('tr-TR')}
            </Text>
          </View>
        </View>
      </VenueArt>

      <View style={styles.body}>
        <View style={styles.statRow}>
          <Stat label="Saatlik Gelir" value={perHour(venue.hourlyIncome)} tone="green" />
          <View style={styles.statDivider} />
          <Stat label="Doluluk" value={percent(venue.efficiency)} tone={efficiencyTone} />
          <View style={styles.statDivider} />
          <Stat label="Personel" value={`${venue.staff}/${venue.staffMax}`} tone="cyan" />
        </View>

        <ProgressBar
          value={venue.efficiency}
          tone={efficiencyTone}
          height={4}
          delay={index * 70}
          style={styles.efficiencyBar}
        />

        {onCollect ? (
          <Button
            label={venue.pending > 0 ? 'Geliri Topla' : 'Toplanacak Gelir Yok'}
            caption={venue.pending > 0 ? money(venue.pending) : undefined}
            variant="success"
            size="sm"
            icon="cash"
            fullWidth
            loading={collecting}
            disabled={venue.pending === 0}
            onPress={onCollect}
            style={styles.collect}
          />
        ) : null}
      </View>
    </InteractiveCard>
  );
});

VenuePosterCard.displayName = 'VenuePosterCard';

const Stat = ({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: 'green' | 'amber' | 'danger' | 'cyan';
}) => (
  <View style={styles.stat}>
    <Text variant="caption" color="tertiary" uppercase numberOfLines={1}>
      {label}
    </Text>
    <Text variant="numeralSmall" color={tone} numberOfLines={1} style={styles.statValue}>
      {value}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  card: {
    marginBottom: spacing.md,
  },
  art: {
    height: ART_HEIGHT,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    justifyContent: 'space-between',
  },
  artTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    padding: spacing.sm,
  },
  levelChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.xs,
    paddingVertical: 3,
    borderRadius: radii.xs,
    borderWidth: StyleSheet.hairlineWidth * 2,
    backgroundColor: 'rgba(9, 9, 9, 0.6)',
  },
  levelLabel: {
    marginLeft: 4,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  artBottom: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
  },
  title: {
    // Keeps the name legible even where the scrim meets a bright neon run.
    textShadowColor: palette.black,
    textShadowOffset: {width: 0, height: 1},
    textShadowRadius: 8,
  },
  titleMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xxs,
  },
  category: {
    marginLeft: spacing.xs,
    letterSpacing: 1,
  },
  body: {
    padding: spacing.md,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stat: {
    flex: 1,
  },
  statValue: {
    marginTop: 2,
  },
  statDivider: {
    width: StyleSheet.hairlineWidth * 2,
    height: 26,
    backgroundColor: palette.neutral.stroke,
    marginHorizontal: spacing.xs,
  },
  efficiencyBar: {
    marginTop: spacing.sm,
  },
  collect: {
    marginTop: spacing.md,
  },
});
