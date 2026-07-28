import React from 'react';
import {StyleSheet, View, useWindowDimensions} from 'react-native';
import Animated, {FadeIn, useSharedValue} from 'react-native-reanimated';
import Svg, {Circle, Defs, Line, RadialGradient, Stop} from 'react-native-svg';
import {
  Avatar,
  Badge,
  BottomSheet,
  Button,
  Divider,
  GlassCard,
  Icon,
  ListItem,
  PressableScale,
  ProgressBar,
  Screen,
  ScreenHeader,
  Text,
  useToast,
} from '@/components';
import {palette, radius, spacing, toneRamp} from '@/theme';
import {money, percent} from '@/utils/format';
import {
  useCityControl,
  useDistricts,
  useGameActions,
  usePlayer,
} from '@/data/GameProvider';
import {refusalMessage} from '@/utils/refusal';
import type {District} from '@/data/types';

/**
 * Screen 5 — Şehir Haritası.
 *
 * A node map rather than a scrollable tile map: six districts positioned on
 * a unit square, joined by supply lines, over a radial haze. Node positions
 * are fractions of the canvas, so the map composes correctly from a small
 * phone up to a tablet without a second layout.
 */
export const CityMapScreen = () => {
  const toast = useToast();
  const scrollY = useSharedValue(0);
  const {width} = useWindowDimensions();
  const districts = useDistricts();
  const cityControl = useCityControl();
  const player = usePlayer();
  const {claimDistrict} = useGameActions();
  const [selected, setSelected] = React.useState<District | null>(null);
  const [busy, setBusy] = React.useState(false);

  const canvasWidth = width - spacing.xl * 2;
  const canvasHeight = canvasWidth * 1.15;

  return (
    <>
      <Screen
        scrollY={scrollY}
        header={
          <ScreenHeader
            title="Şehir Haritası"
            scrollY={scrollY}
            actions={[
              {
                icon: 'info',
                accessibilityLabel: 'Harita bilgisi',
                onPress: () =>
                  toast.show({
                    title: 'Bölge kontrolü',
                    message: 'Bölgeleri ele geçirdikçe saatlik gelirin artar.',
                    tone: 'cyan',
                    icon: 'info',
                  }),
              },
            ]}
          />
        }>
        <Animated.View entering={FadeIn.duration(420)}>
          <GlassCard padding={spacing.md} tone="crimson" style={styles.controlCard}>
            <View style={styles.controlRow}>
              <Avatar name={player.name} size="md" tone="crimson" ringed />
              <View style={styles.controlText}>
                <Text variant="sectionLabel" color="tertiary" uppercase>
                  Bölge Kontrolü
                </Text>
                <Text variant="numeral" color="crimson" style={styles.controlValue}>
                  {percent(cityControl)}
                </Text>
              </View>
              <View style={styles.controlMeta}>
                <Badge label={`${districts.filter(d => !d.locked).length} Bölge`} tone="cyan" icon="city" size="sm" />
                <Badge label="1 Kilitli" tone="neutral" icon="lock" size="sm" />
              </View>
            </View>
            <ProgressBar value={cityControl} tone="crimson" animated style={styles.controlBar} />
          </GlassCard>
        </Animated.View>

        <View style={[styles.canvas, {height: canvasHeight}]}>
          <MapBackdrop width={canvasWidth} height={canvasHeight} districts={districts} />

          {districts.map((district, i) => (
            <Animated.View
              key={district.id}
              entering={FadeIn.delay(120 + i * 70).duration(420)}
              style={[
                styles.node,
                {
                  left: district.position.x * canvasWidth,
                  top: district.position.y * canvasHeight,
                },
              ]}>
              <DistrictNode district={district} onPress={() => setSelected(district)} />
            </Animated.View>
          ))}
        </View>

        <Text variant="sectionLabel" color="tertiary" uppercase style={styles.listLabel}>
          Bölgeler
        </Text>

        {districts.map(district => (
          <GlassCard key={district.id} padding={spacing.sm} style={styles.listCard}>
            <ListItem
              title={district.name}
              subtitle={
                district.locked
                  ? 'Kilitli · Seviye yetersiz'
                  : `Seviye ${district.level} · ${percent(district.control)} kontrol`
              }
              icon={district.locked ? 'lock' : district.icon}
              tone={district.locked ? 'neutral' : district.tone}
              value={district.locked ? '—' : money(district.yield)}
              valueTone={district.locked ? 'neutral' : 'green'}
              valueCaption={district.locked ? undefined : '/ Saat'}
              onPress={() => setSelected(district)}
            />
          </GlassCard>
        ))}
      </Screen>

      <BottomSheet
        visible={selected !== null}
        onClose={() => setSelected(null)}
        title={selected?.name}
        subtitle={selected ? `Seviye ${selected.level}` : undefined}
        height={0.52}>
        {selected ? (
          <DistrictBriefing
            district={selected}
            busy={busy}
            onAttack={async () => {
              const target = selected;
              setBusy(true);
              const result = await claimDistrict(target.id);
              setBusy(false);
              setSelected(null);

              if (!result.ok) {
                toast.show({
                  title: 'Saldırı başlatılamadı',
                  message: refusalMessage(result.reason),
                  tone: 'amber',
                  icon: 'info',
                });
                return;
              }

              toast.show({
                title: `${target.name} bölgesinde ilerleme`,
                message: `Kontrol payın ${percent(result.control)} oldu.`,
                tone: 'crimson',
                icon: 'swords',
              });
            }}
          />
        ) : null}
      </BottomSheet>
    </>
  );
};

/** Radial haze plus the supply lines that join the districts. */
const MapBackdrop = ({
  width,
  height,
  districts,
}: {
  width: number;
  height: number;
  districts: District[];
}) => (
  <View pointerEvents="none" style={styles.backdrop}>
    <Svg width={width} height={height}>
      <Defs>
        <RadialGradient id="cityHaze" cx="50%" cy="45%" r="65%">
          <Stop offset="0" stopColor={palette.crimson.base} stopOpacity={0.16} />
          <Stop offset="0.6" stopColor={palette.violet.base} stopOpacity={0.06} />
          <Stop offset="1" stopColor={palette.neutral.void} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={width / 2} cy={height * 0.45} r={width * 0.62} fill="url(#cityHaze)" />

      {/* Supply lines follow the district order, then close the loop. */}
      {districts.map((from, i) => {
        const to = districts[(i + 1) % districts.length]!;
        return (
          <Line
            key={`link-${from.id}`}
            x1={from.position.x * width}
            y1={from.position.y * height}
            x2={to.position.x * width}
            y2={to.position.y * height}
            stroke={palette.neutral.stroke}
            strokeWidth={1}
            strokeDasharray="4 6"
            opacity={from.locked || to.locked ? 0.3 : 0.7}
          />
        );
      })}
    </Svg>
  </View>
);

/** A single map node — glass pill with the district's glyph, name and level. */
const DistrictNode = ({district, onPress}: {district: District; onPress: () => void}) => {
  const ramp = toneRamp(district.locked ? 'neutral' : district.tone);

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`${district.name}, seviye ${district.level}`}
      onPress={onPress}
      scaleTo={0.92}
      radius={radius.md}
      rippleColor={ramp.wash}>
      <GlassCard
        padding={spacing.xs}
        radius={radius.md}
        tone={district.locked ? 'neutral' : district.tone}
        active={!district.locked}
        intensity="thick"
        level="floating">
        <View style={styles.nodeInner}>
          <View style={[styles.nodeIcon, {backgroundColor: ramp.wash}]}>
            <Icon
              name={district.locked ? 'lock' : district.icon}
              size={14}
              color={ramp.bright}
              glow={!district.locked}
            />
          </View>
          <View>
            <Text variant="caption" color="bright" numberOfLines={1} style={styles.nodeName}>
              {district.name.toLocaleUpperCase('tr-TR')}
            </Text>
            <Text variant="caption" color="tertiary" numberOfLines={1}>
              {`Seviye ${district.level}`}
            </Text>
          </View>
        </View>
      </GlassCard>
    </PressableScale>
  );
};

const DistrictBriefing = ({
  district,
  busy,
  onAttack,
}: {
  district: District;
  busy: boolean;
  onAttack: () => void;
}) => (
  <View style={styles.sheet}>
    <View style={styles.sheetBadges}>
      <Badge label={`Seviye ${district.level}`} tone={district.tone} icon={district.icon} />
      <Badge
        label={district.locked ? 'Kilitli' : `${percent(district.control)} kontrol`}
        tone={district.locked ? 'neutral' : 'crimson'}
        icon={district.locked ? 'lock' : 'target'}
      />
      <Badge label={`${money(district.yield)} / Saat`} tone="green" icon="cash" />
    </View>

    <GlassCard padding={spacing.md}>
      <Text variant="sectionLabel" color="tertiary" uppercase>
        Kontrol Payın
      </Text>
      <ProgressBar
        value={district.control}
        tone={district.locked ? 'neutral' : district.tone}
        animated
        style={styles.sheetBar}
      />
      <Divider gap={spacing.md} />
      <ListItem
        title={district.locked ? 'Bölge kilitli' : 'Rakip aile: X Çetesi'}
        subtitle={
          district.locked
            ? `Seviye ${district.level} gerekiyor.`
            : `Kalan kontrol: ${percent(1 - district.control)}`
        }
        icon={district.locked ? 'lock' : 'users'}
        tone={district.locked ? 'neutral' : 'danger'}
      />
    </GlassCard>

    <Button
      label={district.locked ? 'Kilitli' : 'Bölgeyi Ele Geçir'}
      onPress={onAttack}
      loading={busy}
      variant="primary"
      size="lg"
      disabled={district.locked}
      style={styles.sheetButton}
    />
  </View>
);

const styles = StyleSheet.create({
  controlCard: {
    marginBottom: spacing.md,
  },
  controlRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  controlText: {
    flex: 1,
    marginLeft: spacing.sm,
  },
  controlValue: {
    marginTop: 2,
  },
  controlMeta: {
    alignItems: 'flex-end',
    gap: spacing.xxs,
  },
  controlBar: {
    marginTop: spacing.sm,
  },
  canvas: {
    width: '100%',
    marginBottom: spacing.lg,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  node: {
    position: 'absolute',
    // Nodes are anchored by their centre, not their top-left corner.
    transform: [{translateX: -56}, {translateY: -22}],
  },
  nodeInner: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  nodeIcon: {
    width: 24,
    height: 24,
    borderRadius: radius.xs,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.xs,
  },
  nodeName: {
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  listLabel: {
    marginBottom: spacing.sm,
  },
  listCard: {
    marginBottom: spacing.xs,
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
  sheetBar: {
    marginTop: spacing.sm,
  },
  sheetButton: {
    marginTop: 'auto',
  },
});
