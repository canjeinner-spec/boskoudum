import React from 'react';
import {StyleSheet, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import Animated, {FadeInDown} from 'react-native-reanimated';
import {
  Avatar,
  Badge,
  Divider,
  ElevatedCard,
  Icon,
  InteractiveCard,
  ListItem,
  ProgressBar,
  ResourcePill,
  Screen,
  SectionHeader,
  SegmentedProgress,
  Text,
  useToast,
} from '@/components';
import {palette, radius, spacing} from '@/theme';
import {money, perHour, relativeTime} from '@/utils/format';
import {
  useActiveResearch,
  useDailyTasks,
  useEvents,
  usePlayer,
  useQuickActions,
} from '@/data/GameProvider';
import {useCountdown} from '@/hooks/useCountdown';
import type {Player} from '@/data/types';
import type {RootStackParamList} from '@/navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

/** Stagger between cards as the screen enters. */
const STEP = 55;

/**
 * Screen 3 — Dashboard (Ana Sayfa).
 *
 * The reference's vertical rhythm: identity header with resource pills,
 * event feed, daily tasks, a two-up summary row, then quick actions. Cards
 * cascade in on mount, each one 55 ms behind the last.
 */
export const DashboardScreen = () => {
  const navigation = useNavigation<Nav>();
  const toast = useToast();
  const player = usePlayer();
  const events = useEvents();
  const dailyTasks = useDailyTasks();
  const quickActions = useQuickActions();
  const activeResearch = useActiveResearch();

  const research = activeResearch[0];
  const countdown = useCountdown(research?.endsAt);
  const researchProgress =
    research?.durationMs ? 1 - countdown.remainingMs / research.durationMs : 0;

  return (
    <Screen>
      <Animated.View entering={FadeInDown.duration(420)} style={styles.header}>
        <PlayerHeader player={player} onPress={() => navigation.navigate('Profile')} />
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(STEP).duration(420)}>
        <ElevatedCard padding={spacing.md} style={styles.card}>
          <SectionHeader
            title="Son Olaylar"
            action={{label: 'Tümünü Gör', onPress: () => navigation.navigate('Profile')}}
          />
          {events.map((event, i) => (
            <ListItem
              key={event.id}
              title={event.message}
              icon={event.icon}
              tone={event.tone}
              value={relativeTime(event.minutesAgo)}
              valueTone={event.tone === 'danger' ? 'danger' : 'neutral'}
              divider={i < events.length - 1}
            />
          ))}
        </ElevatedCard>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(STEP * 2).duration(420)}>
        <InteractiveCard
          padding={spacing.md}
          tone="crimson"
          onPress={() =>
            toast.show({
              title: 'Günlük görevler',
              message: `${dailyTasks.completed}/${dailyTasks.total} tamamlandı · Ödül ${money(dailyTasks.reward)}`,
              tone: 'crimson',
              icon: 'target',
            })
          }
          style={styles.card}>
          <SectionHeader
            title="Günlük Görevler"
            action={{label: 'Görevleri Gör', onPress: () => {}}}
          />
          <View style={styles.taskRow}>
            <Text variant="numeralSmall" color="crimson">
              {`${dailyTasks.completed}/${dailyTasks.total} TAMAMLANDI`}
            </Text>
            <Text variant="caption" color="gold">
              {money(dailyTasks.reward)}
            </Text>
          </View>
          <SegmentedProgress
            filled={dailyTasks.completed}
            total={dailyTasks.total}
            tone="crimson"
            style={styles.taskBar}
          />
        </InteractiveCard>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(STEP * 3).duration(420)} style={styles.summaryRow}>
        <InteractiveCard
          padding={spacing.md}
          onPress={() => navigation.navigate('Main', {screen: 'Venues'})}
          style={styles.summaryCard}>
          <Text variant="sectionLabel" color="tertiary" uppercase numberOfLines={1}>
            Şirket Özeti
          </Text>
          <Text variant="caption" color="tertiary" style={styles.summaryCaption}>
            Saatlik Pasif Gelir
          </Text>
          <Text variant="numeralLarge" color="green" style={styles.summaryValue} numberOfLines={1}>
            {money(player.hourlyIncome)}
          </Text>
          <Text variant="caption" color="secondary">
            / Saat
          </Text>
          <View style={styles.summaryFooter}>
            <Text variant="caption" color="tertiary">
              Detaylar
            </Text>
            <Icon name="forward" size={12} color={palette.neutral.dim} />
          </View>
        </InteractiveCard>

        <InteractiveCard
          padding={spacing.md}
          tone="cyan"
          onPress={() => navigation.navigate('Research')}
          style={styles.summaryCard}>
          <View style={styles.researchHead}>
            <Icon name="lab" size={14} tone="cyan" />
            <Text variant="sectionLabel" color="cyan" uppercase style={styles.researchLabel} numberOfLines={1}>
              Ar-Ge Merkezi
            </Text>
          </View>
          <Text variant="caption" color="tertiary" style={styles.summaryCaption}>
            Aktif Araştırma
          </Text>
          <Text variant="cardTitle" color="bright" numberOfLines={2} style={styles.researchName}>
            {research?.name ?? 'Aktif araştırma yok'}
          </Text>
          <View style={styles.researchTimer}>
            <Icon name="clock" size={12} tone="cyan" />
            <Text variant="timer" color="cyan" style={styles.researchTime}>
              {research ? countdown.label : '--:--'}
            </Text>
          </View>
          <ProgressBar value={researchProgress} tone="cyan" animated style={styles.researchBar} />
        </InteractiveCard>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(STEP * 4).duration(420)}>
        <SectionHeader title="Hızlı Aksiyonlar" />
        <View style={styles.actionGrid}>
          {quickActions.map(action => (
            <InteractiveCard
              key={action.id}
              padding={spacing.sm}
              radius={radius.md}
              tone={action.tone}
              onPress={() =>
                toast.show({
                  title: action.label,
                  message: action.caption,
                  tone: action.tone,
                  icon: action.icon,
                })
              }
              style={styles.actionCard}>
              <View style={styles.actionInner}>
                <Icon name={action.icon} size={24} tone={action.tone} glow />
                <Text
                  variant="caption"
                  color="primary"
                  numberOfLines={1}
                  style={styles.actionLabel}>
                  {action.label}
                </Text>
                <Text variant="caption" color="tertiary" numberOfLines={1} style={styles.actionCaption}>
                  {action.caption}
                </Text>
              </View>
            </InteractiveCard>
          ))}
        </View>
      </Animated.View>
    </Screen>
  );
};

/**
 * The identity block: portrait, name, level, XP bar, and the three resource
 * read-outs stacked to its right — the exact arrangement in the reference.
 */
const PlayerHeader = ({player, onPress}: {player: Player; onPress: () => void}) => (
  <InteractiveCard
    glass
    padding={spacing.md}
    intensity="regular"
    tone="crimson"
    onPress={onPress}
    accessibilityLabel={`${player.name}, seviye ${player.level}. Profili aç.`}>
    <View style={styles.identityRow}>
      <View style={styles.identity}>
        <Avatar name={player.name} size="lg" tone="crimson" ringed level={player.level} />
        <View style={styles.identityText}>
          <Text variant="cardTitle" color="bright" numberOfLines={1}>
            {player.name}
          </Text>
          <Text variant="caption" color="crimson" style={styles.identityLevel}>
            {`Seviye ${player.level}`}
          </Text>
        </View>
      </View>

      <View style={styles.pills}>
        <ResourcePill icon="cash" value={money(player.cash)} label="Nakit Para" tone="green" />
        <ResourcePill
          icon="energy"
          value={`${player.energy} / ${player.energyMax}`}
          label="Enerji"
          tone="amber"
          fill={player.energy / player.energyMax}
        />
        <ResourcePill
          icon="heart"
          value={`${player.health} / ${player.healthMax}`}
          label="Sağlık"
          tone="danger"
          fill={player.health / player.healthMax}
        />
      </View>
    </View>

    <Divider gap={spacing.sm} />

    <View style={styles.xpRow}>
      <Text variant="caption" color="tertiary" uppercase>
        Tecrübe
      </Text>
      <Text variant="caption" color="secondary">
        {`${player.xp.toLocaleString('en-US')} / ${player.xpToNext.toLocaleString('en-US')} XP`}
      </Text>
    </View>
    <ProgressBar value={player.xp / player.xpToNext} tone="crimson" style={styles.xpBar} />

    <View style={styles.headerFooter}>
      <Badge label={perHour(player.hourlyIncome)} tone="green" icon="trendUp" size="sm" />
      <Badge label={player.family} tone="gold" icon="users" size="sm" />
      <Badge label="Profili Aç" tone="neutral" icon="forward" size="sm" />
    </View>
  </InteractiveCard>
);

const styles = StyleSheet.create({
  header: {
    marginBottom: spacing.md,
  },
  card: {
    marginBottom: spacing.md,
  },
  identityRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  identity: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: spacing.sm,
  },
  identityText: {
    flex: 1,
    marginLeft: spacing.sm,
  },
  identityLevel: {
    marginTop: 2,
  },
  pills: {
    width: 148,
    gap: spacing.xxs + 2,
  },
  xpRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  xpBar: {
    marginBottom: spacing.sm,
  },
  headerFooter: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  taskBar: {
    marginTop: spacing.sm,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  summaryCard: {
    flex: 1,
  },
  summaryCaption: {
    marginTop: spacing.xs,
  },
  summaryValue: {
    marginTop: 2,
  },
  summaryFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    marginTop: spacing.sm,
  },
  researchHead: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  researchLabel: {
    marginLeft: spacing.xxs,
    flex: 1,
  },
  researchName: {
    marginTop: 2,
  },
  researchTimer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
    marginTop: spacing.sm,
  },
  researchTime: {
    marginLeft: 2,
  },
  researchBar: {
    marginTop: spacing.xs,
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  actionCard: {
    // Two-up on narrow phones, four-up on tablets: the basis is just under
    // half the row so the gap always has room.
    flexGrow: 1,
    flexBasis: '46%',
  },
  actionInner: {
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  actionLabel: {
    marginTop: spacing.xs,
    fontWeight: '600',
  },
  actionCaption: {
    marginTop: 1,
  },
});
