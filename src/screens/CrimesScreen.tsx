import React from 'react';
import {StyleSheet, View} from 'react-native';
import Animated, {FadeInDown, useSharedValue} from 'react-native-reanimated';
import {
  Badge,
  BottomSheet,
  Button,
  ChipRow,
  Divider,
  ElevatedCard,
  Icon,
  InteractiveCard,
  ListItem,
  ProgressBar,
  Screen,
  ScreenHeader,
  Text,
  useToast,
} from '@/components';
import {palette, radius, spacing, toneRamp} from '@/theme';
import {money, percent} from '@/utils/format';
import {useCrimes, useGameActions, usePlayer} from '@/data/GameProvider';
import {refusalMessage} from '@/utils/refusal';
import {DIFFICULTY_LABEL, DIFFICULTY_TONE, type Crime, type Difficulty} from '@/data/types';

type Filter = 'hepsi' | Difficulty;

const FILTERS = [
  {value: 'hepsi' as const, label: 'Hepsi'},
  {value: 'kolay' as const, label: 'Kolay'},
  {value: 'orta' as const, label: 'Orta'},
  {value: 'zor' as const, label: 'Zor'},
];

/**
 * Screen 4 — Sokak Suçları.
 *
 * A filtered list of crime cards. Each card carries its own energy cost,
 * difficulty and payout, and dims when the player cannot afford it — the
 * affordability check is the screen's whole job, so it is visible on the
 * card rather than hidden behind a failed tap.
 */
export const CrimesScreen = () => {
  const toast = useToast();
  const scrollY = useSharedValue(0);
  const crimes = useCrimes();
  const player = usePlayer();
  const {commitCrime} = useGameActions();
  const [filter, setFilter] = React.useState<Filter>('hepsi');
  const [selected, setSelected] = React.useState<Crime | null>(null);
  const [busy, setBusy] = React.useState(false);

  const visible = React.useMemo(
    () => (filter === 'hepsi' ? crimes : crimes.filter(c => c.difficulty === filter)),
    [crimes, filter],
  );

  const commit = async (crime: Crime) => {
    setBusy(true);
    const result = await commitCrime(crime.id);
    setBusy(false);
    setSelected(null);

    if (!result.ok) {
      toast.show({
        title: 'Suç işlenemedi',
        message: refusalMessage(result.reason),
        tone: 'amber',
        icon: 'info',
      });
      return;
    }

    toast.show({
      title: result.success ? `${crime.name} başarılı` : `${crime.name} başarısız`,
      message: result.success
        ? `${money(result.payout)} kazandın · ${result.energySpent} enerji harcandı`
        : `Yakalandın. ${result.energySpent} enerji gitti, kazanç yok.`,
      tone: result.success ? 'green' : 'danger',
      icon: result.success ? 'check' : 'handcuffs',
    });
  };

  return (
    <>
      <Screen scrollY={scrollY} header={<ScreenHeader title="Sokak Suçları" scrollY={scrollY} />}>
        <Animated.View entering={FadeInDown.duration(380)}>
          <ElevatedCard padding={spacing.md} tone="amber" style={styles.energyCard}>
            <View style={styles.energyRow}>
              <View style={styles.energyLabel}>
                <Icon name="energy" size={16} tone="amber" glow />
                <Text variant="sectionLabel" color="tertiary" uppercase style={styles.energyText}>
                  Kalan Enerji
                </Text>
              </View>
              <Text variant="numeral" color="amber">
                {`${player.energy} / ${player.energyMax}`}
              </Text>
            </View>
            <ProgressBar
              value={player.energy / player.energyMax}
              tone="amber"
              animated
              style={styles.energyBar}
            />
          </ElevatedCard>
        </Animated.View>

        <ChipRow options={FILTERS} value={filter} onChange={setFilter} style={styles.filters} />

        {visible.map((crime, i) => (
          <Animated.View key={crime.id} entering={FadeInDown.delay(60 + i * 50).duration(400)}>
            <CrimeCard
              crime={crime}
              affordable={player.energy >= crime.energyCost}
              onPress={() => setSelected(crime)}
            />
          </Animated.View>
        ))}
      </Screen>

      <BottomSheet
        visible={selected !== null}
        onClose={() => setSelected(null)}
        title={selected?.name}
        subtitle={selected?.description}
        height={0.56}>
        {selected ? (
          <CrimeBriefing crime={selected} busy={busy} onCommit={() => commit(selected)} />
        ) : null}
      </BottomSheet>
    </>
  );
};

/** One crime, laid out exactly as the reference: icon, name, difficulty, cost, payout, CTA. */
const CrimeCard = ({
  crime,
  affordable,
  onPress,
}: {
  crime: Crime;
  affordable: boolean;
  onPress: () => void;
}) => {
  const tone = DIFFICULTY_TONE[crime.difficulty];
  const ramp = toneRamp(tone);

  return (
    <InteractiveCard
      padding={spacing.md}
      tone="crimson"
      active={affordable}
      disabled={!affordable}
      onPress={onPress}
      accessibilityLabel={`${crime.name}, ${DIFFICULTY_LABEL[crime.difficulty]}, ${crime.energyCost} enerji`}
      style={styles.crimeCard}>
      <View style={styles.crimeRow}>
        <View style={[styles.crimeIcon, {backgroundColor: ramp.wash, borderColor: ramp.line}]}>
          <Icon name={crime.icon} size={24} tone={tone} glow />
        </View>

        <View style={styles.crimeBody}>
          <Text variant="cardTitle" color="bright" numberOfLines={1}>
            {crime.name}
          </Text>
          <View style={styles.crimeMeta}>
            <Text variant="caption" color="tertiary">
              Zorluk:{' '}
            </Text>
            <Text variant="caption" color={tone}>
              {DIFFICULTY_LABEL[crime.difficulty]}
            </Text>
          </View>
        </View>

        <View style={styles.crimeStats}>
          <View style={styles.crimeStatRow}>
            <Text variant="caption" color="tertiary">
              Enerji:{' '}
            </Text>
            <Text variant="numeralSmall" color="bright">
              {crime.energyCost}
            </Text>
            <Icon name="energy" size={11} tone="amber" style={styles.crimeBolt} />
          </View>
          <Text variant="caption" color="tertiary" style={styles.crimePayoutLabel}>
            Kazanç:
          </Text>
          <Text variant="numeralSmall" color="green">
            {money(crime.payout)}
          </Text>
        </View>
      </View>

      <Button
        label={affordable ? 'Suçu İşle' : 'Yeterli Enerji Yok'}
        onPress={onPress}
        variant="primary"
        emphasis="tonal"
        size="sm"
        disabled={!affordable}
        fullWidth
        style={styles.crimeButton}
      />
    </InteractiveCard>
  );
};

/** The confirmation sheet: odds, cost, reward, and the commit button. */
const CrimeBriefing = ({
  crime,
  busy,
  onCommit,
}: {
  crime: Crime;
  busy: boolean;
  onCommit: () => void;
}) => {
  const tone = DIFFICULTY_TONE[crime.difficulty];

  return (
    <View style={styles.sheet}>
      <View style={styles.sheetBadges}>
        <Badge label={DIFFICULTY_LABEL[crime.difficulty]} tone={tone} icon="target" />
        <Badge label={`${crime.energyCost} Enerji`} tone="amber" icon="energy" />
        <Badge label={money(crime.payout)} tone="green" icon="cash" />
      </View>

      <ElevatedCard padding={spacing.md} style={styles.sheetCard}>
        <Text variant="sectionLabel" color="tertiary" uppercase>
          Başarı Şansı
        </Text>
        <View style={styles.sheetOdds}>
          <Text variant="numeralLarge" color={tone}>
            {percent(crime.successRate, 1)}
          </Text>
          <Text variant="caption" color="tertiary" style={styles.sheetOddsCaption}>
            {`Bekleme: ${Math.round(crime.cooldownSeconds / 60)} dk`}
          </Text>
        </View>
        <ProgressBar value={crime.successRate} tone={tone} style={styles.sheetBar} />

        <Divider gap={spacing.md} />

        <ListItem
          title="Yakalanırsan"
          subtitle="Enerji harcanır, kazanç alınmaz, hapis riski doğar."
          icon="handcuffs"
          tone="danger"
        />
      </ElevatedCard>

      <Button
        label="Suçu İşle"
        onPress={onCommit}
        loading={busy}
        variant="primary"
        size="lg"
        style={styles.sheetButton}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  energyCard: {
    marginBottom: spacing.md,
  },
  energyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  energyLabel: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  energyText: {
    marginLeft: spacing.xs,
  },
  energyBar: {
    marginTop: spacing.sm,
  },
  filters: {
    marginBottom: spacing.md,
  },
  crimeCard: {
    marginBottom: spacing.sm,
  },
  crimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  crimeIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth * 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  crimeBody: {
    flex: 1,
  },
  crimeMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 3,
  },
  crimeStats: {
    alignItems: 'flex-end',
    marginLeft: spacing.xs,
  },
  crimeStatRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  crimeBolt: {
    marginLeft: 3,
  },
  crimePayoutLabel: {
    marginTop: spacing.xs,
  },
  crimeButton: {
    marginTop: spacing.md,
  },
  sheet: {
    flex: 1,
  },
  sheetBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  sheetCard: {
    backgroundColor: palette.neutral.card,
  },
  sheetOdds: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: spacing.xxs,
  },
  sheetOddsCaption: {
    marginLeft: spacing.sm,
  },
  sheetBar: {
    marginTop: spacing.sm,
  },
  sheetButton: {
    marginTop: 'auto',
  },
});
