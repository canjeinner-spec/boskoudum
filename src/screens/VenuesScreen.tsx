import React from 'react';
import {StyleSheet, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import Animated, {FadeInDown, useSharedValue} from 'react-native-reanimated';
import {
  Badge,
  ChipRow,
  ElevatedCard,
  FloatingAction,
  Icon,
  InteractiveCard,
  RingProgress,
  Screen,
  ScreenHeader,
  Text,
  useToast,
} from '@/components';
import {radius, spacing, toneRamp} from '@/theme';
import {money, perHour} from '@/utils/format';
import {useVenues} from '@/data/GameProvider';
import {VENUE_CATEGORY_LABEL, type Venue, type VenueCategory} from '@/data/types';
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
 * Total hourly income up top, then one card per venue with its efficiency
 * ring. The ring is what makes the list scannable: the player reads six
 * dials before they read a single number.
 */
export const VenuesScreen = () => {
  const navigation = useNavigation<Nav>();
  const toast = useToast();
  const scrollY = useSharedValue(0);
  const venues = useVenues();
  const [filter, setFilter] = React.useState<Filter>('hepsi');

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
              <Badge label={`${money(totalPending)} Bekliyor`} tone="gold" icon="wallet" size="sm" pulse />
            </View>
          </ElevatedCard>
        </Animated.View>

        <ChipRow options={FILTERS} value={filter} onChange={setFilter} style={styles.filters} />

        {visible.map((venue, i) => (
          <Animated.View key={venue.id} entering={FadeInDown.delay(60 + i * 50).duration(400)}>
            <VenueCard
              venue={venue}
              index={i}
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

const VenueCard = ({
  venue,
  index,
  onPress,
}: {
  venue: Venue;
  index: number;
  onPress: () => void;
}) => {
  const ramp = toneRamp(venue.tone);

  return (
    <InteractiveCard
      padding={spacing.md}
      tone={venue.tone}
      onPress={onPress}
      accessibilityLabel={`${venue.name}, seviye ${venue.level}`}
      style={styles.venueCard}>
      <View style={styles.venueRow}>
        <View style={[styles.venueIcon, {backgroundColor: ramp.wash, borderColor: ramp.line}]}>
          <Icon name={venue.icon} size={26} tone={venue.tone} glow />
        </View>

        <View style={styles.venueBody}>
          <Text variant="cardTitle" color="bright" numberOfLines={1}>
            {venue.name}
          </Text>
          <Text variant="caption" color="tertiary" style={styles.venueLevel}>
            {`Seviye ${venue.level} · ${VENUE_CATEGORY_LABEL[venue.category]}`}
          </Text>
          <Text variant="numeralSmall" color="green" style={styles.venueIncome}>
            {perHour(venue.hourlyIncome)}
          </Text>
        </View>

        <RingProgress
          value={venue.efficiency}
          size={56}
          thickness={5}
          tone={venue.efficiency >= 0.85 ? 'green' : venue.efficiency >= 0.7 ? 'amber' : 'danger'}
          delay={index * 60}
        />
      </View>

      {venue.pending > 0 ? (
        <View style={styles.venuePending}>
          <Icon name="wallet" size={12} tone="gold" />
          <Text variant="caption" color="gold" style={styles.venuePendingLabel}>
            {`${money(venue.pending)} toplanmayı bekliyor`}
          </Text>
        </View>
      ) : null}
    </InteractiveCard>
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
  filters: {
    marginBottom: spacing.md,
  },
  venueCard: {
    marginBottom: spacing.sm,
  },
  venueRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  venueIcon: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth * 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  venueBody: {
    flex: 1,
    paddingRight: spacing.sm,
  },
  venueLevel: {
    marginTop: 2,
  },
  venueIncome: {
    marginTop: spacing.xs,
  },
  venuePending: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  venuePendingLabel: {
    marginLeft: spacing.xxs + 2,
  },
});
