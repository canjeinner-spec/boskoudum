import React from 'react';
import {ScrollView, StyleSheet, View, type StyleProp, type ViewStyle} from 'react-native';
import {palette, radius as radii, spacing, toneRamp} from '@/theme';
import type {BattlePass, BattlePassTier} from '@/data/types';
import {Badge} from './Badge';
import {ElevatedCard} from './Card';
import {ProgressBar} from './ProgressBar';
import {Icon} from './primitives/Icon';
import {PressableScale} from './primitives/PressableScale';
import {Text} from './primitives/Text';

export type BattlePassCardProps = {
  pass: BattlePass;
  onClaim: (tier: BattlePassTier) => void;
  /** Level currently being claimed, so only that node spins. */
  claimingLevel?: number | null;
  /** Opens the full season screen. */
  onOpen?: () => void;
  style?: StyleProp<ViewStyle>;
};

/**
 * Battle Pass — the season progression track.
 *
 * The tiers scroll horizontally and the track auto-centres on the player's
 * current level, so opening the dashboard always shows what is claimable
 * right now rather than tier one. A node's state is legible without reading
 * any label: claimed is dimmed with a tick, claimable pulses in its tone,
 * locked is grey, premium carries a gold ring.
 */
export const BattlePassCard = React.memo(({
  pass,
  onClaim,
  claimingLevel = null,
  onOpen,
  style,
}: BattlePassCardProps) => {
  const scrollRef = React.useRef<ScrollView>(null);
  const daysLeft = Math.max(0, Math.ceil((pass.endsAt - Date.now()) / (1000 * 60 * 60 * 24)));

  // Centre on the current level once the track has laid out. Tiers are a
  // fixed width, so the offset is arithmetic rather than a measurement.
  const currentIndex = Math.max(
    0,
    pass.tiers.findIndex(tier => tier.level === pass.level),
  );

  React.useEffect(() => {
    const offset = Math.max(0, (currentIndex - 1) * (TIER_WIDTH + spacing.xs));
    // A frame's delay: the ScrollView has no content width before layout.
    const id = setTimeout(() => scrollRef.current?.scrollTo({x: offset, animated: false}), 0);
    return () => clearTimeout(id);
  }, [currentIndex]);

  return (
    <ElevatedCard padding={0} tone="gold" style={style}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <View style={styles.seasonRow}>
            <Icon name="trophy" size={14} tone="gold" glow />
            <Text variant="sectionLabel" color="gold" uppercase style={styles.seasonLabel}>
              {`Sezon ${pass.seasonNumber} · ${pass.season}`}
            </Text>
          </View>
          <Text variant="numeral" color="bright" style={styles.level}>
            {`Seviye ${pass.level}`}
            <Text variant="caption" color="tertiary">
              {` / ${pass.maxLevel}`}
            </Text>
          </Text>
        </View>

        <Badge
          label={pass.premium ? 'Premium' : `${daysLeft} gün`}
          tone={pass.premium ? 'gold' : 'neutral'}
          icon={pass.premium ? 'star' : 'clock'}
          size="sm"
        />
      </View>

      <View style={styles.progress}>
        <ProgressBar value={pass.xp / pass.xpPerLevel} tone="gold" height={5} />
        <View style={styles.progressLabels}>
          <Text variant="caption" color="tertiary">
            {`${pass.xp} / ${pass.xpPerLevel} SP`}
          </Text>
          <Text variant="caption" color="tertiary">
            {`Sonraki: Seviye ${pass.level + 1}`}
          </Text>
        </View>
      </View>

      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.track}>
        {pass.tiers.map(tier => (
          <TierNode
            key={tier.level}
            tier={tier}
            reached={tier.level <= pass.level}
            premiumOwned={pass.premium}
            claiming={claimingLevel === tier.level}
            onPress={() => onClaim(tier)}
          />
        ))}
      </ScrollView>

      {onOpen ? (
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Sezonu aç"
          onPress={onOpen}
          scaleTo={0.98}
          radius={radii.xl}
          style={styles.footer}>
          <Text variant="caption" color="secondary" uppercase>
            Tüm Ödülleri Gör
          </Text>
          <Icon name="forward" size={12} color={palette.neutral.dim} />
        </PressableScale>
      ) : null}
    </ElevatedCard>
  );
});

BattlePassCard.displayName = 'BattlePassCard';

const TierNode = ({
  tier,
  reached,
  premiumOwned,
  claiming,
  onPress,
}: {
  tier: BattlePassTier;
  reached: boolean;
  premiumOwned: boolean;
  claiming: boolean;
  onPress: () => void;
}) => {
  const lockedByPremium = tier.premium && !premiumOwned;
  const claimable = reached && !tier.claimed && !lockedByPremium;
  const ramp = toneRamp(claimable || tier.claimed ? tier.tone : 'neutral');

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`Seviye ${tier.level}: ${tier.reward}`}
      accessibilityState={{disabled: !claimable}}
      onPress={onPress}
      scaleTo={0.92}
      radius={radii.md}
      rippleColor={ramp.wash}
      style={styles.tier}>
      <View
        style={[
          styles.tierNode,
          {
            backgroundColor: claimable ? ramp.wash : palette.neutral.raised,
            borderColor: tier.premium ? palette.gold.base : ramp.line,
            borderWidth: tier.premium ? 1.5 : StyleSheet.hairlineWidth * 2,
          },
          claimable && {
            shadowColor: ramp.base,
            shadowOpacity: 0.6,
            shadowRadius: 12,
            shadowOffset: {width: 0, height: 0},
            elevation: 8,
          },
        ]}>
        <Icon
          name={lockedByPremium ? 'lock' : tier.icon}
          size={20}
          color={claimable || tier.claimed ? ramp.bright : palette.neutral.dim}
          glow={claimable}
        />

        {tier.claimed ? (
          <View style={[styles.tick, {backgroundColor: ramp.base}]}>
            <Icon name="check" size={9} color={palette.neutral.void} strokeWidth={3} />
          </View>
        ) : null}

        {claiming ? <View style={styles.busy} /> : null}
      </View>

      <Text
        variant="caption"
        color={claimable ? 'bright' : 'tertiary'}
        numberOfLines={1}
        style={styles.tierLevel}>
        {tier.level}
      </Text>
      <Text
        variant="caption"
        color="tertiary"
        numberOfLines={2}
        style={styles.tierReward}>
        {tier.reward}
      </Text>
    </PressableScale>
  );
};

const TIER_WIDTH = 68;

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
  },
  headerText: {
    flex: 1,
    paddingRight: spacing.sm,
  },
  seasonRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  seasonLabel: {
    marginLeft: spacing.xs,
    flex: 1,
  },
  level: {
    marginTop: spacing.xxs,
  },
  progress: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.xxs,
  },
  track: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    gap: spacing.xs,
  },
  tier: {
    width: TIER_WIDTH,
    alignItems: 'center',
  },
  tierNode: {
    width: 48,
    height: 48,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tick: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 16,
    height: 16,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  busy: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: palette.glass.scrim,
    borderRadius: radii.md,
  },
  tierLevel: {
    marginTop: spacing.xs,
    fontWeight: '700',
  },
  tierReward: {
    marginTop: 1,
    textAlign: 'center',
    lineHeight: 13,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth * 2,
    borderTopColor: palette.neutral.stroke,
  },
});
