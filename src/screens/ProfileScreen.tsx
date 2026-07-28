import React from 'react';
import {StyleSheet, View} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import Animated, {FadeIn, FadeInDown, useSharedValue} from 'react-native-reanimated';
import {
  Avatar,
  Badge,
  Divider,
  ElevatedCard,
  Gradient,
  Icon,
  ListItem,
  ProgressBar,
  RingProgress,
  Screen,
  ScreenHeader,
  SegmentedControl,
  Text,
} from '@/components';
import {palette, radius, spacing, toneRamp} from '@/theme';
import {number as formatNumber, relativeTime} from '@/utils/format';
import {
  useAchievements,
  usePlayer,
  useProfileHistory,
  useProfileStats,
} from '@/data/GameProvider';
import type {Achievement} from '@/data/types';
import type {RootStackParamList} from '@/navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Profile'>;
type Tab = 'istatistikler' | 'rozetler' | 'gecmis';

const TABS = [
  {value: 'istatistikler' as const, label: 'İstatistikler'},
  {value: 'rozetler' as const, label: 'Rozetler'},
  {value: 'gecmis' as const, label: 'Geçmiş'},
];

/**
 * Screen 10 — Profil.
 *
 * Identity hero, then three tabbed panes. The tabs swap content in place
 * rather than pushing a screen, so the hero never leaves the viewport and
 * the player keeps their sense of place.
 */
export const ProfileScreen = ({navigation}: Props) => {
  const scrollY = useSharedValue(0);
  const player = usePlayer();
  const profileStats = useProfileStats();
  const achievements = useAchievements();
  const profileHistory = useProfileHistory();
  const [tab, setTab] = React.useState<Tab>('istatistikler');

  const unlocked = achievements.filter(a => a.unlocked).length;

  return (
    <Screen
      scrollY={scrollY}
      tabBarInset={false}
      header={
        <ScreenHeader
          title="Profil"
          onBack={navigation.goBack}
          scrollY={scrollY}
          actions={[
            {icon: 'share', accessibilityLabel: 'Profili paylaş', onPress: () => {}},
            {icon: 'settings', accessibilityLabel: 'Ayarlar', onPress: () => {}},
          ]}
        />
      }>
      <Animated.View entering={FadeInDown.duration(420)}>
        <ElevatedCard padding={0} tone="crimson" active style={styles.hero}>
          <View style={styles.heroGlow} pointerEvents="none">
            <Gradient
              colors={[
                {offset: 0, color: palette.crimson.base, opacity: 0.22},
                {offset: 0.7, color: palette.crimson.deep, opacity: 0.04},
                {offset: 1, color: palette.neutral.card, opacity: 0},
              ]}
              start={{x: 0.5, y: 0}}
              end={{x: 0.5, y: 1}}
            />
          </View>

          <View style={styles.heroBody}>
            <Avatar name={player.name} size="xl" tone="crimson" ringed style={styles.heroAvatar} />

            <Text variant="title" color="bright" numberOfLines={1} style={styles.heroName}>
              {player.name}
            </Text>
            <Text variant="caption" color="crimson" style={styles.heroLevel}>
              {`Seviye ${player.level}`}
            </Text>

            <View style={styles.heroXpRow}>
              <ProgressBar value={player.xp / player.xpToNext} tone="crimson" style={styles.heroXpBar} />
              <Text variant="caption" color="secondary" style={styles.heroXpLabel}>
                {`${formatNumber(player.xp)} / ${formatNumber(player.xpToNext)} XP`}
              </Text>
            </View>

            <Divider gap={spacing.md} />

            <View style={styles.identityRow}>
              <View style={styles.identityCell}>
                <Text variant="caption" color="tertiary" uppercase>
                  Ünvan
                </Text>
                <Text variant="cardTitle" color="crimson" numberOfLines={1} style={styles.identityValue}>
                  {player.title}
                </Text>
              </View>
              <View style={styles.identityDivider} />
              <View style={styles.identityCell}>
                <Text variant="caption" color="tertiary" uppercase>
                  Aile
                </Text>
                <View style={styles.familyRow}>
                  <Text variant="cardTitle" color="bright" numberOfLines={1}>
                    {player.family}
                  </Text>
                  <Icon name="crime" size={14} tone="crimson" style={styles.familyGlyph} />
                </View>
              </View>
            </View>
          </View>
        </ElevatedCard>
      </Animated.View>

      <SegmentedControl options={TABS} value={tab} onChange={setTab} style={styles.tabs} />

      {tab === 'istatistikler' ? (
        <Animated.View entering={FadeIn.duration(280)}>
          <ElevatedCard padding={spacing.md}>
            {profileStats.map((stat, i) => (
              <ListItem
                key={stat.label}
                title={stat.label}
                value={stat.value}
                valueTone={stat.tone}
                divider={i < profileStats.length - 1}
              />
            ))}
          </ElevatedCard>
        </Animated.View>
      ) : null}

      {tab === 'rozetler' ? (
        <Animated.View entering={FadeIn.duration(280)}>
          <ElevatedCard padding={spacing.md} tone="gold" style={styles.badgeSummary}>
            <View style={styles.badgeSummaryRow}>
              <RingProgress
                value={unlocked / achievements.length}
                size={56}
                thickness={5}
                tone="gold"
              />
              <View style={styles.badgeSummaryText}>
                <Text variant="sectionLabel" color="tertiary" uppercase>
                  Kazanılan Rozetler
                </Text>
                <Text variant="numeral" color="gold" style={styles.badgeSummaryValue}>
                  {`${unlocked} / ${achievements.length}`}
                </Text>
              </View>
            </View>
          </ElevatedCard>

          <View style={styles.badgeGrid}>
            {achievements.map((achievement, i) => (
              <AchievementTile key={achievement.id} achievement={achievement} index={i} />
            ))}
          </View>
        </Animated.View>
      ) : null}

      {tab === 'gecmis' ? (
        <Animated.View entering={FadeIn.duration(280)}>
          <ElevatedCard padding={spacing.md}>
            {profileHistory.map((event, i) => (
              <ListItem
                key={event.id}
                title={event.message}
                icon={event.icon}
                tone={event.tone}
                value={relativeTime(event.minutesAgo)}
                divider={i < profileHistory.length - 1}
              />
            ))}
          </ElevatedCard>
        </Animated.View>
      ) : null}
    </Screen>
  );
};

const AchievementTile = ({achievement, index}: {achievement: Achievement; index: number}) => {
  const ramp = toneRamp(achievement.unlocked ? achievement.tone : 'neutral');

  return (
    <Animated.View entering={FadeInDown.delay(index * 45).duration(360)} style={styles.badgeTile}>
      <ElevatedCard
        padding={spacing.md}
        radius={radius.md}
        tone={achievement.unlocked ? achievement.tone : undefined}
        active={achievement.unlocked}>
        <View style={styles.badgeTileInner}>
          <View style={[styles.badgeIcon, {backgroundColor: ramp.wash, borderColor: ramp.line}]}>
            <Icon
              name={achievement.unlocked ? achievement.icon : 'lock'}
              size={22}
              color={ramp.bright}
              glow={achievement.unlocked}
            />
          </View>
          <Text variant="caption" color="bright" numberOfLines={1} style={styles.badgeName}>
            {achievement.name}
          </Text>
          <Text variant="caption" color="tertiary" numberOfLines={2} style={styles.badgeDesc}>
            {achievement.description}
          </Text>

          {achievement.unlocked ? (
            <Badge label="Kazanıldı" tone={achievement.tone} icon="check" size="sm" style={styles.badgeChip} />
          ) : (
            <ProgressBar
              value={achievement.progress}
              tone="neutral"
              height={4}
              delay={index * 45}
              style={styles.badgeBar}
            />
          )}
        </View>
      </ElevatedCard>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  hero: {
    marginBottom: spacing.lg,
  },
  heroGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 160,
  },
  heroBody: {
    padding: spacing.lg,
    alignItems: 'center',
  },
  heroAvatar: {
    marginTop: spacing.xs,
  },
  heroName: {
    marginTop: spacing.md,
    textAlign: 'center',
  },
  heroLevel: {
    marginTop: 2,
  },
  heroXpRow: {
    alignSelf: 'stretch',
    marginTop: spacing.md,
  },
  heroXpBar: {
    marginBottom: spacing.xs,
  },
  heroXpLabel: {
    textAlign: 'right',
  },
  identityRow: {
    flexDirection: 'row',
    alignSelf: 'stretch',
    alignItems: 'center',
  },
  identityCell: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: spacing.xs,
  },
  identityDivider: {
    width: StyleSheet.hairlineWidth * 2,
    height: 32,
    backgroundColor: palette.neutral.stroke,
  },
  identityValue: {
    marginTop: spacing.xxs,
  },
  familyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xxs,
  },
  familyGlyph: {
    marginLeft: spacing.xxs,
  },
  tabs: {
    marginBottom: spacing.md,
  },
  badgeSummary: {
    marginBottom: spacing.md,
  },
  badgeSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  badgeSummaryText: {
    flex: 1,
    marginLeft: spacing.md,
  },
  badgeSummaryValue: {
    marginTop: 2,
  },
  badgeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  badgeTile: {
    flexGrow: 1,
    flexBasis: '46%',
  },
  badgeTileInner: {
    alignItems: 'center',
  },
  badgeIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth * 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeName: {
    marginTop: spacing.sm,
    fontWeight: '700',
    textAlign: 'center',
  },
  badgeDesc: {
    marginTop: 2,
    textAlign: 'center',
    lineHeight: 14,
    minHeight: 28,
  },
  badgeChip: {
    marginTop: spacing.xs,
  },
  badgeBar: {
    marginTop: spacing.sm,
  },
});
