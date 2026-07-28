import React from 'react';
import {StyleSheet, View, useWindowDimensions} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import Animated, {FadeInDown, useSharedValue} from 'react-native-reanimated';
import {
  Avatar,
  Badge,
  Button,
  Dialog,
  Divider,
  ElevatedCard,
  Icon,
  ListItem,
  Rating,
  RingProgress,
  Screen,
  ScreenHeader,
  SectionHeader,
  Sparkline,
  Text,
  VenueArt,
  useToast,
} from '@/components';
import {palette, radius, spacing, toneRamp} from '@/theme';
import {money, moneyCompact, percent} from '@/utils/format';
import {useGameActions, useVenue} from '@/data/GameProvider';
import {VENUE_CATEGORY_LABEL} from '@/data/types';
import {refusalMessage} from '@/utils/refusal';
import type {RootStackParamList} from '@/navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'VenueDetail'>;

/**
 * Screen 7 — Şirket Detayı.
 *
 * Hero panel with the efficiency dial, three-up stat strip, management
 * roster, income sparkline, then the two-button action bar. The screen is
 * reached by a native push from the venue list, so the back-swipe is the
 * platform's own.
 */
export const VenueDetailScreen = ({route, navigation}: Props) => {
  const toast = useToast();
  const scrollY = useSharedValue(0);
  const {width} = useWindowDimensions();
  const venue = useVenue(route.params.venueId);
  const {collectIncome, upgradeVenue} = useGameActions();
  const [upgrading, setUpgrading] = React.useState(false);
  const [busy, setBusy] = React.useState(false);

  // A venue can disappear from under this screen — sold, seized in a raid.
  // Popping is the right response; rendering a stale copy is not.
  React.useEffect(() => {
    if (!venue) {
      navigation.goBack();
    }
  }, [navigation, venue]);

  if (!venue) {
    return null;
  }

  const ramp = toneRamp(venue.tone);

  const collect = async () => {
    setBusy(true);
    const result = await collectIncome(venue.id);
    setBusy(false);

    if (!result.ok) {
      toast.show({
        title: 'Gelir toplanamadı',
        message: refusalMessage(result.reason),
        tone: 'amber',
        icon: 'info',
      });
      return;
    }

    toast.show({
      title: 'Gelir toplandı',
      message: `${money(result.collected)} kasana eklendi.`,
      tone: 'green',
      icon: 'cash',
    });
  };

  const upgrade = async () => {
    setBusy(true);
    const result = await upgradeVenue(venue.id);
    setBusy(false);
    setUpgrading(false);

    if (!result.ok) {
      toast.show({
        title: 'Yükseltme yapılamadı',
        message: refusalMessage(result.reason),
        tone: 'amber',
        icon: 'info',
      });
      return;
    }

    toast.show({
      title: 'Seviye atlandı',
      message: `${venue.name} artık seviye ${result.newLevel}.`,
      tone: 'gold',
      icon: 'trophy',
    });
  };

  return (
    <>
      <Screen
        scrollY={scrollY}
        tabBarInset={false}
        header={
          <ScreenHeader
            title={venue.name}
            subtitle={`Seviye ${venue.level}`}
            onBack={navigation.goBack}
            scrollY={scrollY}
          />
        }>
        <Animated.View entering={FadeInDown.duration(420)}>
          <ElevatedCard padding={0} tone={venue.tone} active style={styles.hero}>
            <VenueArt
              kind={venue.scene}
              tone={venue.tone}
              source={venue.artwork}
              style={styles.heroArt}>
              <View style={styles.heroArtTop}>
                <View style={[styles.heroChip, {borderColor: ramp.line}]}>
                  <Icon name={venue.icon} size={13} color={ramp.bright} />
                  <Text variant="caption" style={[styles.heroChipLabel, {color: ramp.bright}]}>
                    {`SEVİYE ${venue.level}`}
                  </Text>
                </View>
                <Rating value={venue.rating} size={13} tone="gold" showValue />
              </View>
            </VenueArt>

            <View style={styles.heroBody}>
              <View style={styles.heroText}>
                <Text variant="title" color="bright" numberOfLines={1}>
                  {venue.name}
                </Text>
                <Text variant="caption" color="tertiary" style={styles.heroLevel}>
                  {`Seviye ${venue.level} · ${VENUE_CATEGORY_LABEL[venue.category]}`}
                </Text>
                <View style={styles.heroBadges}>
                  <Badge label={`${venue.staff}/${venue.staffMax} Çalışan`} tone="cyan" icon="users" size="sm" />
                  {venue.pending > 0 ? (
                    <Badge label={`${moneyCompact(venue.pending)} Hazır`} tone="gold" icon="wallet" size="sm" pulse />
                  ) : null}
                </View>
              </View>

              <RingProgress
                value={venue.efficiency}
                size={84}
                thickness={6}
                tone={venue.efficiency >= 0.85 ? 'green' : 'amber'}
                caption="Doluluk"
              />
            </View>
          </ElevatedCard>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(60).duration(420)} style={styles.statStrip}>
          <StatCell label="Saatlik Gelir" value={money(venue.hourlyIncome)} tone="green" />
          <Divider style={styles.statDivider} />
          <StatCell label="Günlük Gelir" value={money(venue.dailyIncome)} tone="green" />
          <Divider style={styles.statDivider} />
          <StatCell label="Çalışanlar" value={`${venue.staff} / ${venue.staffMax}`} tone="cyan" />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(120).duration(420)}>
          <SectionHeader title="Yönetim" />
          <ElevatedCard padding={spacing.md} style={styles.card}>
            {venue.manager ? (
              <ListItem
                title={venue.manager.name}
                subtitle="Müdür"
                leading={
                  <Avatar
                    name={venue.manager.name}
                    size="md"
                    tone="gold"
                    ringed
                    style={styles.managerAvatar}
                  />
                }
                trailing={
                  <Button
                    label="Değiştir"
                    variant="primary"
                    emphasis="tonal"
                    size="sm"
                    onPress={() =>
                      toast.show({
                        title: 'Müdür değişimi',
                        message: 'Uygun adaylar aile listenden seçilir.',
                        tone: 'crimson',
                        icon: 'users',
                      })
                    }
                  />
                }
                value={`Seviye ${venue.manager.level}`}
                divider
              />
            ) : (
              <ListItem
                title="Müdür atanmamış"
                subtitle="Müdür atadığında verim %15 artar."
                icon="users"
                tone="amber"
                divider
              />
            )}

            {venue.departments.map((dept, i) => (
              <ListItem
                key={dept.id}
                title={dept.label}
                subtitle={`Seviye ${dept.level}`}
                icon={dept.icon}
                tone={dept.tone}
                trailing={
                  <Button
                    label="Yükselt"
                    variant="golden"
                    size="sm"
                    onPress={() =>
                      toast.show({
                        title: `${dept.label} yükseltildi`,
                        message: `Seviye ${dept.level} → ${dept.level + 1}`,
                        tone: 'gold',
                        icon: 'trendUp',
                      })
                    }
                  />
                }
                divider={i < venue.departments.length - 1}
              />
            ))}
          </ElevatedCard>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(180).duration(420)}>
          <SectionHeader title="Gelir Geçmişi" />
          <ElevatedCard padding={spacing.md} style={styles.card}>
            <View style={styles.chartHead}>
              <Text variant="caption" color="tertiary" uppercase>
                Son 14 Gün
              </Text>
              <Text variant="numeralSmall" color="green">
                {`Bugün: ${money(venue.dailyIncome)}`}
              </Text>
            </View>
            <Sparkline
              data={venue.history}
              width={width - spacing.xl * 2 - spacing.md * 2}
              height={96}
              tone="green"
              style={styles.chart}
            />
            <View style={styles.chartFooter}>
              <Text variant="caption" color="tertiary">
                {moneyCompact(Math.min(...venue.history) * 1000)}
              </Text>
              <Text variant="caption" color="tertiary">
                {moneyCompact(Math.max(...venue.history) * 1000)}
              </Text>
            </View>
          </ElevatedCard>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(240).duration(420)} style={styles.actions}>
          <Button
            label="Geliri Topla"
            caption={money(venue.pending)}
            variant="success"
            size="md"
            icon="cash"
            onPress={collect}
            loading={busy}
            disabled={venue.pending === 0}
            style={styles.action}
          />
          <Button
            label="Seviye Atlat"
            caption={money(venue.upgradeCost)}
            variant="golden"
            size="md"
            icon="trendUp"
            onPress={() => setUpgrading(true)}
            style={styles.action}
          />
        </Animated.View>
      </Screen>

      <Dialog
        visible={upgrading}
        onClose={() => setUpgrading(false)}
        title="Seviye Atlat"
        message={`${venue.name} seviye ${venue.level} → ${venue.level + 1}. Saatlik gelir yaklaşık %22 artar.`}
        icon="trendUp"
        tone="gold"
        actions={[
          {
            label: `${money(venue.upgradeCost)} Öde`,
            variant: 'golden',
            loading: busy,
            onPress: upgrade,
          },
          {label: 'Vazgeç', variant: 'secondary', onPress: () => setUpgrading(false)},
        ]}>
        <ElevatedCard padding={spacing.md}>
          <ListItem title="Mevcut doluluk" icon="chart" tone="cyan" value={percent(venue.efficiency)} />
          <Divider gap={spacing.xs} />
          <ListItem
            title="Yeni saatlik gelir"
            icon="cash"
            tone="green"
            value={money(Math.round(venue.hourlyIncome * 1.22))}
            valueTone="green"
          />
        </ElevatedCard>
      </Dialog>
    </>
  );
};

const StatCell = ({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: 'green' | 'cyan';
}) => (
  <View style={styles.statCell}>
    <Text variant="caption" color="tertiary" uppercase numberOfLines={1} style={styles.statLabel}>
      {label}
    </Text>
    <Text variant="numeral" color={tone} numberOfLines={1}>
      {value}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  hero: {
    marginBottom: spacing.md,
  },
  heroArt: {
    // Taller than the poster card's art: this is the venue's own screen, so
    // the artwork gets to be the first thing the player sees.
    height: 200,
    justifyContent: 'flex-start',
  },
  heroArtTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
  },
  heroChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.xs,
    paddingVertical: 4,
    borderRadius: radius.xs,
    borderWidth: StyleSheet.hairlineWidth * 2,
    backgroundColor: 'rgba(9, 9, 9, 0.6)',
  },
  heroChipLabel: {
    marginLeft: 4,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  heroBody: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
  },
  heroText: {
    flex: 1,
    paddingRight: spacing.sm,
  },
  heroLevel: {
    marginTop: 2,
  },
  heroBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  statStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: palette.neutral.card,
    borderRadius: radius.xl,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: palette.neutral.stroke,
    paddingVertical: spacing.md,
    marginBottom: spacing.xl,
  },
  statCell: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: spacing.xs,
  },
  statLabel: {
    marginBottom: spacing.xxs,
  },
  statDivider: {
    width: StyleSheet.hairlineWidth * 2,
    height: 32,
    marginVertical: 0,
    marginHorizontal: 0,
  },
  card: {
    marginBottom: spacing.xl,
  },
  managerAvatar: {
    marginRight: spacing.sm,
  },
  chartHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  chart: {
    marginTop: spacing.sm,
  },
  chartFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  action: {
    flex: 1,
  },
});
