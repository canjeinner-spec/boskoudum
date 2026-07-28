import React from 'react';
import {StyleSheet, View} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import Animated, {FadeInDown, useSharedValue} from 'react-native-reanimated';
import {
  Badge,
  BottomSheet,
  Button,
  ChipRow,
  Divider,
  DotBadge,
  ElevatedCard,
  Icon,
  ListItem,
  PressableScale,
  Screen,
  ScreenHeader,
  SearchBar,
  Text,
  useToast,
} from '@/components';
import {palette, radius, spacing, toneRamp} from '@/theme';
import {money, number as formatNumber, percent, signedPercent} from '@/utils/format';
import {
  useGameActions,
  useMarketGoods,
  useMarketRefreshAt,
  usePlayer,
} from '@/data/GameProvider';
import {MARKET_COMMISSION} from '@/data/mockSource';
import {refusalMessage} from '@/utils/refusal';
import type {MarketGood} from '@/data/types';
import {useCountdown} from '@/hooks/useCountdown';
import type {RootStackParamList} from '@/navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'BlackMarket'>;
type Filter = 'hepsi' | MarketGood['category'];

const FILTERS = [
  {value: 'hepsi' as const, label: 'Hepsi'},
  {value: 'silah' as const, label: 'Silah'},
  {value: 'malzeme' as const, label: 'Malzeme'},
  {value: 'diger' as const, label: 'Diğer'},
];

/**
 * Screen 9 — Karaborsa.
 *
 * A live price table. Rows are dense by design — the player is comparing
 * numbers down a column, so each row is a single line with the delta right-
 * aligned, not a card.
 */
export const BlackMarketScreen = ({navigation}: Props) => {
  const toast = useToast();
  const scrollY = useSharedValue(0);
  const marketGoods = useMarketGoods();
  const marketRefreshAt = useMarketRefreshAt();
  const player = usePlayer();
  const {trade} = useGameActions();
  const countdown = useCountdown(marketRefreshAt);
  const [filter, setFilter] = React.useState<Filter>('hepsi');
  const [query, setQuery] = React.useState('');
  const [searching, setSearching] = React.useState(false);
  const [selected, setSelected] = React.useState<MarketGood | null>(null);
  const [busy, setBusy] = React.useState(false);

  const visible = React.useMemo(() => {
    const needle = query.trim().toLocaleLowerCase('tr-TR');
    return marketGoods.filter(good => {
      const matchesCategory = filter === 'hepsi' || good.category === filter;
      const matchesQuery =
        needle.length === 0 || good.name.toLocaleLowerCase('tr-TR').includes(needle);
      return matchesCategory && matchesQuery;
    });
  }, [filter, marketGoods, query]);

  const runTrade = async (good: MarketGood, side: 'buy' | 'sell') => {
    setBusy(true);
    const result = await trade(good.id, side, 1);
    setBusy(false);

    if (!result.ok) {
      toast.show({
        title: side === 'buy' ? 'Alım yapılamadı' : 'Satış yapılamadı',
        message: refusalMessage(result.reason),
        tone: 'amber',
        icon: 'info',
      });
      return;
    }

    setSelected(null);
    toast.show({
      title: side === 'buy' ? `${good.name} alındı` : `${good.name} satıldı`,
      message: `${money(Math.abs(result.total))} · ${
        side === 'buy' ? 'kasadan düşüldü' : 'kasana eklendi'
      }`,
      tone: side === 'buy' ? 'crimson' : 'green',
      icon: side === 'buy' ? 'market' : 'cash',
    });
  };

  return (
    <>
      <Screen
        scrollY={scrollY}
        tabBarInset={false}
        header={
          <ScreenHeader
            title="Karaborsa"
            onBack={navigation.goBack}
            scrollY={scrollY}
            actions={[
              {
                icon: searching ? 'close' : 'search',
                accessibilityLabel: searching ? 'Aramayı kapat' : 'Ürün ara',
                onPress: () => {
                  setSearching(v => !v);
                  setQuery('');
                },
              },
            ]}
          />
        }>
        <Animated.View entering={FadeInDown.duration(400)}>
          <ElevatedCard padding={spacing.md} tone="green" style={styles.tickerCard}>
            <View style={styles.tickerRow}>
              <View style={styles.tickerLive}>
                <DotBadge tone="green" size={7} />
                <Text variant="caption" color="green" uppercase style={styles.tickerLabel}>
                  Piyasa Canlı
                </Text>
              </View>
              <View style={styles.tickerRefresh}>
                <Text variant="caption" color="tertiary" uppercase>
                  Yenilenecek:{' '}
                </Text>
                <Text variant="timer" color="secondary">
                  {countdown.label}
                </Text>
              </View>
            </View>
            <Divider gap={spacing.sm} />
            <View style={styles.tickerRow}>
              <Text variant="caption" color="tertiary" uppercase>
                Kasandaki Para
              </Text>
              <Text variant="numeralSmall" color="green">
                {money(player.cash)}
              </Text>
            </View>
          </ElevatedCard>
        </Animated.View>

        {searching ? (
          <Animated.View entering={FadeInDown.duration(240)}>
            <SearchBar
              value={query}
              onChangeText={setQuery}
              placeholder="Ürün ara…"
              autoFocus
              style={styles.search}
            />
          </Animated.View>
        ) : null}

        <ChipRow options={FILTERS} value={filter} onChange={setFilter} style={styles.filters} />

        <ElevatedCard padding={spacing.md}>
          <View style={styles.tableHead}>
            <Text variant="caption" color="tertiary" uppercase style={styles.colName}>
              Ürün
            </Text>
            <Text variant="caption" color="tertiary" uppercase style={styles.colPrice}>
              Fiyat
            </Text>
            <Text variant="caption" color="tertiary" uppercase style={styles.colChange}>
              Değişim
            </Text>
          </View>
          <Divider gap={spacing.xs} />

          {visible.length === 0 ? (
            <View style={styles.empty}>
              <Icon name="search" size={24} color={palette.neutral.dim} />
              <Text variant="bodySmall" color="tertiary" style={styles.emptyLabel}>
                Bu filtreyle eşleşen ürün yok.
              </Text>
            </View>
          ) : (
            visible.map((good, i) => (
              <MarketRow
                key={good.id}
                good={good}
                divider={i < visible.length - 1}
                onPress={() => setSelected(good)}
              />
            ))
          )}
        </ElevatedCard>
      </Screen>

      <BottomSheet
        visible={selected !== null}
        onClose={() => setSelected(null)}
        title={selected?.name}
        subtitle={selected ? `Birim fiyat ${money(selected.price)}` : undefined}
        height={0.5}>
        {selected ? (
          <View style={styles.sheet}>
            <View style={styles.sheetBadges}>
              <Badge
                label={`${selected.change >= 0 ? '▲' : '▼'} ${signedPercent(selected.change)}`}
                tone={selected.change >= 0 ? 'green' : 'danger'}
              />
              <Badge label={`Elinde: ${formatNumber(selected.owned)}`} tone="cyan" icon="box" />
            </View>

            <ElevatedCard padding={spacing.md}>
              <ListItem
                title="Alış fiyatı"
                icon="market"
                tone="crimson"
                value={money(selected.price)}
                valueTone="crimson"
              />
              <Divider gap={spacing.xs} />
              <ListItem
                title="Satış fiyatı"
                subtitle={`Karaborsa komisyonu ${percent(MARKET_COMMISSION)}`}
                icon="cash"
                tone="green"
                value={money(Math.round(selected.price * (1 - MARKET_COMMISSION)))}
                valueTone="green"
              />
              <Divider gap={spacing.xs} />
              <ListItem
                title="Portföy değerin"
                icon="wallet"
                tone="gold"
                value={money(selected.price * selected.owned)}
                valueTone="gold"
              />
            </ElevatedCard>

            <View style={styles.sheetActions}>
              <Button
                label="Satın Al"
                variant="primary"
                size="md"
                icon="plus"
                loading={busy}
                onPress={() => runTrade(selected, 'buy')}
                style={styles.sheetAction}
              />
              <Button
                label="Sat"
                variant="success"
                size="md"
                icon="minus"
                loading={busy}
                disabled={selected.owned === 0}
                onPress={() => runTrade(selected, 'sell')}
                style={styles.sheetAction}
              />
            </View>
          </View>
        ) : null}
      </BottomSheet>
    </>
  );
};

/** One price row: glyph, name, price, signed delta. */
const MarketRow = ({
  good,
  divider,
  onPress,
}: {
  good: MarketGood;
  divider: boolean;
  onPress: () => void;
}) => {
  const ramp = toneRamp(good.tone);
  const up = good.change >= 0;

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`${good.name}, ${money(good.price)}, ${up ? 'artış' : 'düşüş'} ${signedPercent(good.change)}`}
      onPress={onPress}
      scaleTo={0.985}
      dimTo={0.85}
      radius={radius.sm}
      rippleColor={ramp.wash}>
      <View style={[styles.row, divider && styles.rowDivider]}>
        <View style={styles.colName}>
          <View style={[styles.rowIcon, {backgroundColor: ramp.wash}]}>
            <Icon name={good.icon} size={16} color={ramp.bright} />
          </View>
          <View style={styles.rowText}>
            <Text variant="body" color="primary" numberOfLines={1}>
              {good.name}
            </Text>
            {good.owned > 0 ? (
              <Text variant="caption" color="tertiary" numberOfLines={1}>
                {`Elinde ${formatNumber(good.owned)}`}
              </Text>
            ) : null}
          </View>
        </View>

        <Text variant="numeralSmall" color="bright" style={styles.colPrice} numberOfLines={1}>
          {money(good.price)}
        </Text>

        <View style={[styles.colChange, styles.changeCell]}>
          <Icon name={up ? 'trendUp' : 'trendDown'} size={12} tone={up ? 'green' : 'danger'} />
          <Text
            variant="numeralSmall"
            color={up ? 'green' : 'danger'}
            style={styles.changeLabel}
            numberOfLines={1}>
            {signedPercent(good.change)}
          </Text>
        </View>
      </View>
    </PressableScale>
  );
};

const styles = StyleSheet.create({
  tickerCard: {
    marginBottom: spacing.md,
  },
  tickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tickerLive: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tickerLabel: {
    marginLeft: spacing.xs,
    letterSpacing: 1.2,
  },
  tickerRefresh: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  search: {
    marginBottom: spacing.md,
  },
  filters: {
    marginBottom: spacing.md,
  },
  tableHead: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  rowDivider: {
    borderBottomWidth: StyleSheet.hairlineWidth * 2,
    borderBottomColor: palette.neutral.stroke,
  },
  rowIcon: {
    width: 32,
    height: 32,
    borderRadius: radius.xs,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  rowText: {
    flex: 1,
  },
  // Column widths are fixed so the header and every row stay aligned.
  colName: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  colPrice: {
    width: 88,
    textAlign: 'right',
  },
  colChange: {
    width: 72,
    textAlign: 'right',
  },
  changeCell: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  changeLabel: {
    marginLeft: 3,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  emptyLabel: {
    marginTop: spacing.sm,
  },
  sheet: {
    flex: 1,
  },
  sheetBadges: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  sheetActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: 'auto',
  },
  sheetAction: {
    flex: 1,
  },
});
