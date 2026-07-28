import React from 'react';
import {StyleSheet, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import Animated, {FadeInDown, useSharedValue} from 'react-native-reanimated';
import {
  Avatar,
  Badge,
  Divider,
  ElevatedCard,
  Icon,
  InteractiveCard,
  ListItem,
  Screen,
  ScreenHeader,
  SectionHeader,
  Text,
  useToast,
} from '@/components';
import {radius, spacing, toneRamp, type Tone} from '@/theme';
import {money, perHour} from '@/utils/format';
import {usePlayer} from '@/data/GameProvider';
import type {IconName} from '@/components';
import type {RootStackParamList} from '@/navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

type Destination = {
  id: string;
  label: string;
  caption: string;
  icon: IconName;
  tone: Tone;
  /** Present when the tile opens a built screen. Both take no params. */
  route?: 'BlackMarket' | 'Research';
  badge?: string;
};

/**
 * The "Daha Fazlası" hub — the fifth tab.
 *
 * The game has more systems than a five-slot bar can hold, so everything
 * that is not a primary loop lives here as a tile grid. Tiles that already
 * have a screen navigate; the rest announce themselves and stay honest
 * about not being built yet.
 */
const EMPIRE: Destination[] = [
  {
    id: 'market',
    label: 'Karaborsa',
    caption: 'Açık pazarda ticaret',
    icon: 'market',
    tone: 'crimson',
    route: 'BlackMarket',
    badge: 'Canlı',
  },
  {
    id: 'research',
    label: 'Ar-Ge Merkezi',
    caption: 'Teknoloji araştır',
    icon: 'lab',
    tone: 'cyan',
    route: 'Research',
    badge: '3 Aktif',
  },
  {
    id: 'holding',
    label: 'Holding',
    caption: 'Şirket satın al',
    icon: 'building',
    tone: 'gold',
  },
  {
    id: 'stocks',
    label: 'Borsa',
    caption: 'Hisse al ve sat',
    icon: 'chart',
    tone: 'green',
  },
  {
    id: 'logistics',
    label: 'Lojistik',
    caption: 'Sevkiyat ağı kur',
    icon: 'logistics',
    tone: 'amber',
  },
  {
    id: 'launder',
    label: 'Kara Para Aklama',
    caption: 'Parayı temizle',
    icon: 'launder',
    tone: 'green',
  },
];

const SOCIAL: Destination[] = [
  {id: 'family', label: 'Mafya Ailesi', caption: 'Aileni yönet', icon: 'users', tone: 'crimson'},
  {id: 'pvp', label: 'PvP Arena', caption: 'Rakiplerle savaş', icon: 'swords', tone: 'danger'},
  {id: 'leaderboard', label: 'Sıralama', caption: 'Şehrin en güçlüleri', icon: 'trophy', tone: 'gold'},
  {id: 'security', label: 'Güvenlik Şirketi', caption: 'Koruma sağla', icon: 'security', tone: 'violet'},
];

export const MoreScreen = () => {
  const navigation = useNavigation<Nav>();
  const toast = useToast();
  const scrollY = useSharedValue(0);
  const player = usePlayer();

  const open = (destination: Destination) => {
    if (destination.route) {
      navigation.navigate(destination.route);
      return;
    }
    toast.show({
      title: destination.label,
      message: `${destination.caption} · Bu sistem yapım aşamasında.`,
      tone: destination.tone,
      icon: destination.icon,
    });
  };

  return (
    <Screen scrollY={scrollY} header={<ScreenHeader title="Daha Fazlası" scrollY={scrollY} />}>
      <Animated.View entering={FadeInDown.duration(400)}>
        <InteractiveCard
          glass
          padding={spacing.md}
          tone="crimson"
          onPress={() => navigation.navigate('Profile')}
          accessibilityLabel="Profili aç"
          style={styles.identity}>
          <View style={styles.identityRow}>
            <Avatar name={player.name} size="lg" tone="crimson" ringed level={player.level} />
            <View style={styles.identityText}>
              <Text variant="cardTitle" color="bright" numberOfLines={1}>
                {player.name}
              </Text>
              <Text variant="caption" color="tertiary" numberOfLines={1} style={styles.identityMeta}>
                {`${player.title} · ${player.family}`}
              </Text>
            </View>
            <Icon name="forward" size={18} tone="neutral" />
          </View>

          <Divider gap={spacing.sm} />

          <View style={styles.identityStats}>
            <Badge label={money(player.cash)} tone="green" icon="cash" size="sm" />
            <Badge label={perHour(player.hourlyIncome)} tone="gold" icon="trendUp" size="sm" />
          </View>
        </InteractiveCard>
      </Animated.View>

      <SectionHeader title="İmparatorluk" />
      <View style={styles.grid}>
        {EMPIRE.map((destination, i) => (
          <DestinationTile key={destination.id} destination={destination} index={i} onPress={open} />
        ))}
      </View>

      <SectionHeader title="Sosyal" style={styles.socialHeader} />
      <ElevatedCard padding={spacing.md}>
        {SOCIAL.map((destination, i) => (
          <ListItem
            key={destination.id}
            title={destination.label}
            subtitle={destination.caption}
            icon={destination.icon}
            tone={destination.tone}
            onPress={() => open(destination)}
            divider={i < SOCIAL.length - 1}
          />
        ))}
      </ElevatedCard>
    </Screen>
  );
};

const DestinationTile = ({
  destination,
  index,
  onPress,
}: {
  destination: Destination;
  index: number;
  onPress: (destination: Destination) => void;
}) => {
  const ramp = toneRamp(destination.tone);

  return (
    <Animated.View entering={FadeInDown.delay(60 + index * 45).duration(400)} style={styles.tile}>
      <InteractiveCard
        padding={spacing.md}
        radius={radius.md}
        tone={destination.tone}
        onPress={() => onPress(destination)}
        accessibilityLabel={destination.label}>
        <View style={[styles.tileIcon, {backgroundColor: ramp.wash, borderColor: ramp.line}]}>
          <Icon name={destination.icon} size={22} tone={destination.tone} glow />
        </View>
        <Text variant="cardTitle" color="bright" numberOfLines={1} style={styles.tileLabel}>
          {destination.label}
        </Text>
        <Text variant="caption" color="tertiary" numberOfLines={1}>
          {destination.caption}
        </Text>
        {destination.badge ? (
          <Badge
            label={destination.badge}
            tone={destination.tone}
            size="sm"
            pulse={destination.badge === 'Canlı'}
            style={styles.tileBadge}
          />
        ) : null}
      </InteractiveCard>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  identity: {
    marginBottom: spacing.xl,
  },
  identityRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  identityText: {
    flex: 1,
    marginHorizontal: spacing.sm,
  },
  identityMeta: {
    marginTop: 2,
  },
  identityStats: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  tile: {
    flexGrow: 1,
    flexBasis: '46%',
  },
  tileIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.xs,
    borderWidth: StyleSheet.hairlineWidth * 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  tileLabel: {
    marginBottom: 2,
  },
  tileBadge: {
    marginTop: spacing.xs,
  },
  socialHeader: {
    marginTop: spacing.xs,
  },
});
