import React from 'react';
import {StyleSheet, View} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import Animated, {FadeInDown, useSharedValue} from 'react-native-reanimated';
import {
  Badge,
  Button,
  Dialog,
  Divider,
  ElevatedCard,
  GlassCard,
  Icon,
  ListItem,
  ProgressCard,
  Screen,
  ScreenHeader,
  SectionHeader,
  Text,
  useToast,
} from '@/components';
import {radius, spacing, toneRamp} from '@/theme';
import {money} from '@/utils/format';
import {
  useActiveResearch,
  useAvailableResearch,
  useGameActions,
  usePlayer,
} from '@/data/GameProvider';
import {RESEARCH_SLOTS} from '@/data/mockSource';
import {refusalMessage} from '@/utils/refusal';
import type {Research} from '@/data/types';
import type {RootStackParamList} from '@/navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Research'>;

/**
 * Screen 8 — Ar-Ge Merkezi.
 *
 * Two lists: projects already running (each with a live countdown), and
 * projects that can be started. `ProgressCard` owns its own timer, so this
 * screen holds no clock state of its own.
 */
export const ResearchScreen = ({navigation}: Props) => {
  const toast = useToast();
  const scrollY = useSharedValue(0);
  const activeResearch = useActiveResearch();
  const availableResearch = useAvailableResearch();
  const player = usePlayer();
  const {startResearch} = useGameActions();
  const [starting, setStarting] = React.useState<Research | null>(null);
  const [busy, setBusy] = React.useState(false);

  const slotsUsed = activeResearch.length;
  const slotsTotal = RESEARCH_SLOTS;

  return (
    <>
      <Screen
        scrollY={scrollY}
        tabBarInset={false}
        header={
          <ScreenHeader
            title="Ar-Ge Merkezi"
            onBack={navigation.goBack}
            scrollY={scrollY}
            actions={[
              {
                icon: 'info',
                accessibilityLabel: 'Ar-Ge bilgisi',
                onPress: () =>
                  toast.show({
                    title: 'Araştırma yuvaları',
                    message: `Aynı anda ${slotsTotal} proje yürütebilirsin.`,
                    tone: 'cyan',
                    icon: 'lab',
                  }),
              },
            ]}
          />
        }>
        <Animated.View entering={FadeInDown.duration(400)}>
          <GlassCard padding={spacing.md} tone="cyan" style={styles.summary}>
            <View style={styles.summaryRow}>
              <View style={styles.summaryIcon}>
                <Icon name="lab" size={24} tone="cyan" glow />
              </View>
              <View style={styles.summaryBody}>
                <Text variant="sectionLabel" color="tertiary" uppercase>
                  Araştırma Yuvaları
                </Text>
                <Text variant="numeral" color="cyan" style={styles.summaryValue}>
                  {`${slotsUsed} / ${slotsTotal}`}
                </Text>
              </View>
              <Badge label={money(player.cash)} tone="green" icon="cash" />
            </View>
          </GlassCard>
        </Animated.View>

        <SectionHeader title="Aktif Araştırmalar" />
        {activeResearch.map((project, i) => (
          <Animated.View key={project.id} entering={FadeInDown.delay(60 + i * 50).duration(400)}>
            <ProgressCard
              title={project.name}
              category={project.category}
              icon={project.icon}
              tone={project.tone}
              endsAt={project.endsAt}
              durationMs={project.durationMs}
              trailing={`Seviye ${project.level}/${project.maxLevel}`}
              onPress={() =>
                toast.show({
                  title: project.name,
                  message: project.description,
                  tone: project.tone,
                  icon: project.icon,
                })
              }
              style={styles.card}
            />
          </Animated.View>
        ))}

        <SectionHeader title="Mevcut Araştırmalar" style={styles.availableHeader} />
        {availableResearch.map((project, i) => (
          <Animated.View
            key={project.id}
            entering={FadeInDown.delay(220 + i * 50).duration(400)}>
            <AvailableCard project={project} onStart={() => setStarting(project)} />
          </Animated.View>
        ))}
      </Screen>

      <Dialog
        visible={starting !== null}
        onClose={() => setStarting(null)}
        title={starting?.name ?? ''}
        message={starting?.description}
        icon={starting?.icon}
        tone={starting?.tone}
        actions={
          starting
            ? [
                {
                  label: `${money(starting.cost)} Öde ve Başlat`,
                  variant: 'primary',
                  loading: busy,
                  onPress: async () => {
                    const project = starting;
                    setBusy(true);
                    const result = await startResearch(project.id);
                    setBusy(false);
                    setStarting(null);

                    if (!result.ok) {
                      toast.show({
                        title: 'Araştırma başlatılamadı',
                        message: refusalMessage(result.reason),
                        tone: 'amber',
                        icon: 'info',
                      });
                      return;
                    }

                    toast.show({
                      title: 'Araştırma başlatıldı',
                      message: `${project.name} yuvaya alındı.`,
                      tone: project.tone,
                      icon: project.icon,
                    });
                  },
                },
                {label: 'Vazgeç', variant: 'secondary', onPress: () => setStarting(null)},
              ]
            : []
        }>
        {starting ? (
          <ElevatedCard padding={spacing.md}>
            <ListItem title="Kategori" icon="grid" tone={starting.tone} value={starting.category} />
            <Divider gap={spacing.xs} />
            <ListItem
              title="Maliyet"
              icon="cash"
              tone="gold"
              value={money(starting.cost)}
              valueTone="gold"
            />
            <Divider gap={spacing.xs} />
            <ListItem
              title="Kasandaki para"
              icon="wallet"
              tone="green"
              value={money(player.cash)}
              valueTone={player.cash >= starting.cost ? 'green' : 'danger'}
            />
          </ElevatedCard>
        ) : null}
      </Dialog>
    </>
  );
};

/** A project that can be started — glyph, name, category, cost, start button. */
const AvailableCard = ({project, onStart}: {project: Research; onStart: () => void}) => {
  const ramp = toneRamp(project.tone);

  return (
    <ElevatedCard padding={spacing.md} style={styles.card}>
      <View style={styles.availableRow}>
        <View style={[styles.availableIcon, {backgroundColor: ramp.wash, borderColor: ramp.line}]}>
          <Icon name={project.icon} size={22} tone={project.tone} glow />
        </View>

        <View style={styles.availableBody}>
          <Text variant="cardTitle" color="bright" numberOfLines={1}>
            {project.name}
          </Text>
          <Text variant="caption" color="tertiary" uppercase numberOfLines={1} style={styles.availableCategory}>
            {project.category}
          </Text>
          <Text variant="caption" color="secondary" numberOfLines={1} style={styles.availableLevel}>
            {`Seviye ${project.level}/${project.maxLevel}`}
          </Text>
        </View>

        <Button
          label="Başlat"
          caption={money(project.cost)}
          variant="primary"
          emphasis="tonal"
          size="sm"
          onPress={onStart}
          style={styles.availableButton}
        />
      </View>
    </ElevatedCard>
  );
};

const styles = StyleSheet.create({
  summary: {
    marginBottom: spacing.xl,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  summaryBody: {
    flex: 1,
  },
  summaryValue: {
    marginTop: 2,
  },
  card: {
    marginBottom: spacing.sm,
  },
  availableHeader: {
    marginTop: spacing.lg,
  },
  availableRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  availableIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.xs,
    borderWidth: StyleSheet.hairlineWidth * 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  availableBody: {
    flex: 1,
    paddingRight: spacing.xs,
  },
  availableCategory: {
    marginTop: 2,
  },
  availableLevel: {
    marginTop: 2,
  },
  availableButton: {
    minWidth: 96,
  },
});
