import React from 'react';
import {StyleSheet, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import Animated, {FadeInDown, useSharedValue} from 'react-native-reanimated';
import {
  Badge,
  Button,
  ChipRow,
  ElevatedCard,
  FloatingAction,
  Screen,
  ScreenHeader,
  Text,
  VenuePosterCard,
  useToast,
} from '@/components';
import {spacing} from '@/theme';
import {money} from '@/utils/format';
import {useGameActions, useVenues} from '@/data/GameProvider';
import {refusalMessage} from '@/utils/refusal';
import {VENUE_CATEGORY_LABEL, type VenueCategory} from '@/data/types';
import type {RootStackParamList} from '@/navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;
type Filter = 'hepsi' | VenueCategory;

const FILTERS = [
  {value: 'hepsi' as const, label: 'Hepsi'},
  {value: 'uretim' as const, label: VENUE_CATEGORY_LABEL.uretim},
  {value: 'eglence' as const, label: VENUE_CATEGORY_LABEL.eglence},
  {value: 'hizmet' as const, label: VENUE_CATEGORY_LABEL.hizmet},
  {value: 'diger' as const, label: VENUE_CATEGORY_LABEL.diger},
];

/**
 * Screen 6 — Mekan İmparatorluğu.
 *
 * Venues are presented as posters rather than list rows: full-bleed
 * cinematic art, name and rating over it, the numbers and the collect action
 * beneath. The player is browsing properties they own, not scanning a table.
 */
export const VenuesScreen = () => {
  const navigation = useNavigation<Nav>();
  const toast = useToast();
  const scrollY = useSharedValue(0);
  const venues = useVenues();
  const {collectIncome, collectAllIncome} = useGameActions();
  const [filter, setFilter] = React.useState<Filter>('hepsi');
  const [collectingId, setCollectingId] = React.useState<string | null>(null);
  const [sweeping, setSweeping] = React.useState(false);

  const visible = React.useMemo(
    () => (filter === 'hepsi' ? venues : venues.filter(v => v.category === filter)),
    [filter, venues],
  );

  const totalHourly = React.useMemo(
    () => venues.reduce((sum, venue) => sum + venue.hourlyIncome, 0),
    [venues],
  );
  const totalPending = React.useMemo(
    () => venues.reduce((sum, venue) => sum + venue.pending, 0),
    [venues],
  );

  const collectOne = async (venueId: string, name: string) => {
    setCollectingId(venueId);
    const result = await collectIncome(venueId);
    setCollectingId(null);

    toast.show(
      result.ok
        ? {
            title: `${name} geliri toplandı`,
            message: `${money(result.collected)} kasana eklendi.`,
            tone: 'green',
            icon: 'cash',
          }
        : {
            title: 'Toplanamadı',
            message: refusalMessage(result.reason),
            tone: 'amber',
            icon: 'info',
          },
    );
  };

  const collectEverything = async () => {
    setSweeping(true);
    const result = await collectAllIncome();
    setSweeping(false);

    toast.show(
      result.ok
        ? {
            title: 'Tüm gelirler toplandı',
            message: `${money(result.collected)} kasana eklendi.`,
            tone: 'green',
            icon: 'wallet',
          }
        : {
            title: 'Toplanamadı',
            message: refusalMessage(result.reason),
            tone: 'amber',
            icon: 'info',
          },
    );
  };

  return (
    <>
      <Screen
        scrollY={scrollY}
        header={<ScreenHeader title="Mekan İmparatorluğu" scrollY={scrollY} />}>
        <Animated.View entering={FadeInDown.duration(400)}>
          <ElevatedCard padding={spacing.lg} tone="green" style={styles.totalCard}>
            <Text variant="sectionLabel" color="tertiary" uppercase>
              Toplam Saatlik Gelir
            </Text>
            <Text variant="numeralLarge" color="green" style={styles.totalValue} glow>
              {money(totalHourly)}
            </Text>
            <Text variant="caption" color="secondary">
              / Saat
            </Text>

            <View style={styles.totalBadges}>
              <Badge label={`${venues.length} Mekan`} tone="cyan" icon="venue" size="sm" />
              {totalPending > 0 ? (
                <Badge
                  label={`${money(totalPending)} Bekliyor`}
                  tone="gold"
                  icon="wallet"
                  size="sm"
                  pulse
                />
              ) : null}
            </View>

            <Button
              label="Tümünü Topla"
              caption={totalPending > 0 ? money(totalPending) : undefined}
              variant="success"
              size="md"
              icon="wallet"
              fullWidth
              loading={sweeping}
              disabled={totalPending === 0}
              onPress={collectEverything}
              style={styles.sweep}
            />
          </ElevatedCard>
        </Animated.View>

        <ChipRow options={FILTERS} value={filter} onChange={setFilter} style={styles.filters} />

        {visible.map((venue, i) => (
          <Animated.View key={venue.id} entering={FadeInDown.delay(60 + i * 60).duration(420)}>
            <VenuePosterCard
              venue={venue}
              index={i}
              collecting={collectingId === venue.id}
              onCollect={() => collectOne(venue.id, venue.name)}
              onPress={() => navigation.navigate('VenueDetail', {venueId: venue.id})}
            />
          </Animated.View>
        ))}
      </Screen>

      <FloatingAction
        icon="plus"
        label="Yeni Mekan"
        onPress={() =>
          toast.show({
            title: 'Yeni mekan',
            message: 'Satın alınabilir mekanlar bölge kontrolüne göre açılır.',
            tone: 'crimson',
            icon: 'building',
          })
        }
      />
    </>
  );
};

const styles = StyleSheet.create({
  totalCard: {
    marginBottom: spacing.md,
  },
  totalValue: {
    marginTop: spacing.xs,
  },
  totalBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: spacing.md,
  },
  sweep: {
    marginTop: spacing.md,
  },
  filters: {
    marginBottom: spacing.md,
  },
});
