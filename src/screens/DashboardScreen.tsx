import React from 'react';
import {ScrollView, StyleSheet, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import Animated, {FadeInDown} from 'react-native-reanimated';
import {
  Avatar,
  Badge,
  BattlePassCard,
  Button,
  Divider,
  ElevatedCard,
  Icon,
  InteractiveCard,
  ListItem,
  NewsCard,
  ProgressBar,
  ProgressCard,
  ResourcePill,
  Screen,
  SectionHeader,
  SegmentedProgress,
  StatsCard,
  Text,
  useToast,
} from '@/components';
import {palette, radius, spacing} from '@/theme';
import {money, moneyCompact, percent, perHour, relativeTime, signedPercent} from '@/utils/format';
import {
  useActiveResearch,
  useAttacks,
  useBattlePass,
  useCityEconomy,
  useDailyTasks,
  useEvents,
  useGameActions,
  useNews,
  usePendingIncome,
  usePlayer,
  useProductions,
  useQuickActions,
} from '@/data/GameProvider';
import {refusalMessage} from '@/utils/refusal';
import {ATTACK_LABEL, ATTACK_TONE, type BattlePassTier, type Player} from '@/data/types';
import type {RootStackParamList} from '@/navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

/** Stagger between sections as the screen enters. */
const STEP = 50;

/**
 * Screen 3 — Dashboard (Ana Sayfa).
 *
 * The command centre. Sections are ordered by how urgently they want the
 * player's thumb, not by how interesting they are: money waiting to be
 * collected first, then the two progression hooks, then work in flight,
 * then the world. Quick actions sit last because they are always there.
 */
export const DashboardScreen = () => {
  const navigation = useNavigation<Nav>();
  const toast = useToast();

  const player = usePlayer();
  const events = useEvents();
  const dailyTasks = useDailyTasks();
  const quickActions = useQuickActions();
  const activeResearch = useActiveResearch();
  const battlePass = useBattlePass();
  const productions = useProductions();
  const attacks = useAttacks();
  const news = useNews();
  const economy = useCityEconomy();
  const pendingIncome = usePendingIncome();
  const {collectAllIncome, claimBattlePassTier, collectProduction} = useGameActions();

  const [sweeping, setSweeping] = React.useState(false);
  const [claimingTier, setClaimingTier] = React.useState<number | null>(null);
  const [collectingRun, setCollectingRun] = React.useState<string | null>(null);

  const openAttacks = attacks.filter(a => a.outcome === 'devam').length;

  const sweepIncome = async () => {
    setSweeping(true);
    const result = await collectAllIncome();
    setSweeping(false);
    toast.show(
      result.ok
        ? {
            title: 'Gelirler toplandı',
            message: `${money(result.collected)} kasana eklendi.`,
            tone: 'green',
            icon: 'wallet',
          }
        : {title: 'Toplanamadı', message: refusalMessage(result.reason), tone: 'amber', icon: 'info'},
    );
  };

  const claimTier = async (tier: BattlePassTier) => {
    setClaimingTier(tier.level);
    const result = await claimBattlePassTier(tier.level);
    setClaimingTier(null);
    toast.show(
      result.ok
        ? {title: 'Sezon ödülü alındı', message: result.reward, tone: tier.tone, icon: tier.icon}
        : {title: 'Ödül alınamadı', message: refusalMessage(result.reason), tone: 'amber', icon: 'info'},
    );
  };

  const collectRun = async (productionId: string) => {
    setCollectingRun(productionId);
    const result = await collectProduction(productionId);
    setCollectingRun(null);
    toast.show(
      result.ok
        ? {
            title: 'Üretim depoya alındı',
            message: `${result.quantity}× ${result.product}`,
            tone: 'green',
            icon: 'box',
          }
        : {title: 'Alınamadı', message: refusalMessage(result.reason), tone: 'amber', icon: 'info'},
    );
  };

  return (
    <Screen>
      <Animated.View entering={FadeInDown.duration(420)} style={styles.section}>
        <PlayerHeader player={player} onPress={() => navigation.navigate('Profile')} />
      </Animated.View>

      {/* 1 — Money waiting. The single most valuable tap on the screen. */}
      {pendingIncome > 0 ? (
        <Animated.View entering={FadeInDown.delay(STEP).duration(420)} style={styles.section}>
          <ElevatedCard padding={spacing.md} tone="gold" active>
            <View style={styles.pendingRow}>
              <View style={styles.pendingIcon}>
                <Icon name="wallet" size={22} tone="gold" glow />
              </View>
              <View style={styles.pendingBody}>
                <Text variant="sectionLabel" color="tertiary" uppercase>
                  Bekleyen Gelir
                </Text>
                <Text variant="numeralLarge" color="gold" numberOfLines={1} glow>
                  {money(pendingIncome)}
                </Text>
              </View>
            </View>
            <Button
              label="Tümünü Topla"
              variant="golden"
              size="md"
              icon="cash"
              fullWidth
              loading={sweeping}
              onPress={sweepIncome}
              style={styles.pendingButton}
            />
          </ElevatedCard>
        </Animated.View>
      ) : null}

      {/* 2 — Battle Pass. */}
      <Animated.View entering={FadeInDown.delay(STEP * 2).duration(420)} style={styles.section}>
        <BattlePassCard
          pass={battlePass}
          claimingLevel={claimingTier}
          onClaim={claimTier}
          onOpen={() =>
            toast.show({
              title: battlePass.season,
              message: `Sezon ${battlePass.seasonNumber} · ${battlePass.maxLevel} seviye ödül.`,
              tone: 'gold',
              icon: 'trophy',
            })
          }
        />
      </Animated.View>

      {/* 3 — Daily tasks. */}
      <Animated.View entering={FadeInDown.delay(STEP * 3).duration(420)} style={styles.section}>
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
          }>
          <SectionHeader title="Günlük Görevler" action={{label: 'Görevleri Gör', onPress: () => {}}} />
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

      {/* 4 — Everything in flight: production runs and research. */}
      <Animated.View entering={FadeInDown.delay(STEP * 4).duration(420)}>
        <SectionHeader
          title="Devam Edenler"
          action={{label: 'Ar-Ge', onPress: () => navigation.navigate('Research')}}
        />

        {productions.map(run => (
          <ProgressCard
            key={run.id}
            title={`${run.quantity}× ${run.product}`}
            category={run.venueName}
            icon={run.icon}
            tone={run.tone}
            endsAt={run.endsAt}
            durationMs={run.durationMs}
            trailing="Üretim"
            onPress={() => collectRun(run.id)}
            style={collectingRun === run.id ? styles.dimmed : styles.stackedCard}
          />
        ))}

        {activeResearch.map(project => (
          <ProgressCard
            key={project.id}
            title={project.name}
            category={project.category}
            icon={project.icon}
            tone={project.tone}
            endsAt={project.endsAt}
            durationMs={project.durationMs}
            trailing="Ar-Ge"
            onPress={() => navigation.navigate('Research')}
            style={styles.stackedCard}
          />
        ))}

        {productions.length === 0 && activeResearch.length === 0 ? (
          <ElevatedCard padding={spacing.md} style={styles.section}>
            <Text variant="bodySmall" color="tertiary">
              Devam eden üretim veya araştırma yok.
            </Text>
          </ElevatedCard>
        ) : null}
      </Animated.View>

      {/* 5 — Raids against the player. */}
      <Animated.View entering={FadeInDown.delay(STEP * 5).duration(420)} style={styles.section}>
        <SectionHeader
          title="Son Saldırılar"
          action={{label: 'Şehir', onPress: () => navigation.navigate('Main', {screen: 'City'})}}
        />
        <ElevatedCard padding={spacing.md} tone={openAttacks > 0 ? 'danger' : undefined}>
          {openAttacks > 0 ? (
            <Badge
              label={`${openAttacks} saldırı sürüyor`}
              tone="danger"
              icon="swords"
              size="sm"
              pulse
              style={styles.attackAlert}
            />
          ) : null}

          {attacks.map((attack, i) => (
            <ListItem
              key={attack.id}
              title={`${attack.attacker} · ${attack.family}`}
              subtitle={`${attack.districtName} · ${relativeTime(attack.minutesAgo)}`}
              icon="swords"
              tone={ATTACK_TONE[attack.outcome]}
              value={
                attack.lossAmount > 0
                  ? `-${moneyCompact(attack.lossAmount)}`
                  : ATTACK_LABEL[attack.outcome]
              }
              valueTone={ATTACK_TONE[attack.outcome]}
              divider={i < attacks.length - 1}
              onPress={() => navigation.navigate('Main', {screen: 'City'})}
            />
          ))}
        </ElevatedCard>
      </Animated.View>

      {/* 6 — City economy. StatsCard already renders a signed delta, so the
              strip is composition rather than a new component. */}
      <Animated.View entering={FadeInDown.delay(STEP * 6).duration(420)} style={styles.section}>
        <SectionHeader title="Şehir Ekonomisi" />
        <ElevatedCard padding={spacing.md} tone="cyan" style={styles.economyHeader}>
          <View style={styles.economyRow}>
            <View style={styles.economyBody}>
              <Text variant="caption" color="tertiary" uppercase>
                Ekonomik Durum
              </Text>
              <Text variant="numeral" color="cyan" style={styles.economyPhase}>
                {economy.phase}
              </Text>
            </View>
            <Text variant="numeral" color="cyan">
              {percent(economy.health)}
            </Text>
          </View>
          <ProgressBar value={economy.health} tone="cyan" animated style={styles.economyBar} />
        </ElevatedCard>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.rail}
          contentContainerStyle={styles.railContent}>
          {economy.indices.map(index => (
            <StatsCard
              key={index.id}
              label={index.label}
              value={index.value}
              icon={index.icon}
              tone={index.tone}
              delta={{
                value: signedPercent(index.change),
                direction: index.change >= 0 ? 'up' : 'down',
              }}
              style={styles.economyCard}
            />
          ))}
        </ScrollView>
      </Animated.View>

      {/* 7 — World news. */}
      <Animated.View entering={FadeInDown.delay(STEP * 7).duration(420)} style={styles.section}>
        <SectionHeader title="Haber Akışı" />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.rail}
          contentContainerStyle={styles.railContent}>
          {news.map(item => (
            <NewsCard
              key={item.id}
              item={item}
              onPress={() =>
                toast.show({
                  title: item.headline,
                  message: item.body,
                  tone: item.tone,
                  icon: item.icon,
                })
              }
            />
          ))}
        </ScrollView>
      </Animated.View>

      {/* 8 — The player's own recent history. */}
      <Animated.View entering={FadeInDown.delay(STEP * 8).duration(420)} style={styles.section}>
        <ElevatedCard padding={spacing.md}>
          <SectionHeader
            title="Son Olaylar"
            action={{label: 'Tümünü Gör', onPress: () => navigation.navigate('Profile')}}
          />
          {events.slice(0, 4).map((event, i, list) => (
            <ListItem
              key={event.id}
              title={event.message}
              icon={event.icon}
              tone={event.tone}
              value={relativeTime(event.minutesAgo)}
              divider={i < list.length - 1}
            />
          ))}
        </ElevatedCard>
      </Animated.View>

      {/* 9 — Always-available shortcuts. */}
      <Animated.View entering={FadeInDown.delay(STEP * 9).duration(420)}>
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
                <Text variant="caption" color="primary" numberOfLines={1} style={styles.actionLabel}>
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

/** Identity block: portrait, level, XP, and the three resource read-outs. */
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
    </View>
  </InteractiveCard>
);

const styles = StyleSheet.create({
  section: {
    marginBottom: spacing.xl,
  },
  stackedCard: {
    marginBottom: spacing.sm,
  },
  dimmed: {
    marginBottom: spacing.sm,
    opacity: 0.6,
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
  pendingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pendingIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.gold.wash,
    marginRight: spacing.sm,
  },
  pendingBody: {
    flex: 1,
  },
  pendingButton: {
    marginTop: spacing.md,
  },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  taskBar: {
    marginTop: spacing.sm,
  },
  attackAlert: {
    marginBottom: spacing.xs,
  },
  economyHeader: {
    marginBottom: spacing.sm,
  },
  economyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  economyBody: {
    flex: 1,
  },
  economyPhase: {
    marginTop: 2,
  },
  economyBar: {
    marginTop: spacing.sm,
  },
  // Rails bleed past the screen gutter and re-apply it as content padding,
  // so cards scroll under the edge instead of stopping short of it.
  rail: {
    flexGrow: 0,
    marginHorizontal: -spacing.xl,
  },
  railContent: {
    paddingHorizontal: spacing.xl,
    gap: spacing.sm,
  },
  economyCard: {
    width: 168,
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  actionCard: {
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
