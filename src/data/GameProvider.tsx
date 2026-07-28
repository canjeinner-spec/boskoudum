import React from 'react';
import {StyleSheet, View} from 'react-native';
import {mockSource} from './mockSource';
import type {
  ClaimResult,
  CollectResult,
  CrimeResult,
  GamePatch,
  GameSnapshot,
  GameSource,
  ProductionCollectResult,
  ResearchStartResult,
  TierClaimResult,
  TradeResult,
  TradeSide,
  UpgradeResult,
} from './source';
import {palette} from '@/theme';

/**
 * Game state provider.
 *
 * Holds one snapshot, hands it to the tree through hooks, and routes every
 * mutation to the installed `GameSource`, applying the patch each one
 * returns. Screens therefore never hold game state of their own and never
 * import a data module.
 *
 * Installing Supabase is a one-line change here — pass `supabaseSource` as
 * the `source` prop. Nothing else in the app moves.
 */

type Actions = {
  refresh: () => Promise<void>;
  commitCrime: (crimeId: string) => Promise<CrimeResult>;
  collectIncome: (venueId: string) => Promise<CollectResult>;
  collectAllIncome: () => Promise<CollectResult>;
  upgradeVenue: (venueId: string) => Promise<UpgradeResult>;
  startResearch: (researchId: string) => Promise<ResearchStartResult>;
  trade: (goodId: string, side: TradeSide, quantity: number) => Promise<TradeResult>;
  claimDistrict: (districtId: string) => Promise<ClaimResult>;
  claimBattlePassTier: (level: number) => Promise<TierClaimResult>;
  collectProduction: (productionId: string) => Promise<ProductionCollectResult>;
};

type GameContextValue = {
  state: GameSnapshot;
  /** True while a refresh is in flight; the initial load is gated instead. */
  refreshing: boolean;
  actions: Actions;
};

const GameContext = React.createContext<GameContextValue | null>(null);

export type GameProviderProps = {
  children: React.ReactNode;
  /** Swap this for a Supabase-backed source. That is the whole migration. */
  source?: GameSource;
  /** Rendered while the first load is in flight. */
  fallback?: React.ReactNode;
};

export const GameProvider = ({
  children,
  source = mockSource,
  fallback = <View style={styles.boot} />,
}: GameProviderProps) => {
  const [state, setState] = React.useState<GameSnapshot | null>(null);
  const [refreshing, setRefreshing] = React.useState(false);

  const applyPatch = React.useCallback((patch?: GamePatch) => {
    if (!patch) {
      return;
    }
    setState(current => (current ? {...current, ...patch} : current));
  }, []);

  const refresh = React.useCallback(async () => {
    setRefreshing(true);
    try {
      setState(await source.load());
    } finally {
      setRefreshing(false);
    }
  }, [source]);

  React.useEffect(() => {
    let cancelled = false;
    source.load().then(snapshot => {
      if (!cancelled) {
        setState(snapshot);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [source]);

  // Every mutation follows the same shape: call the source, apply whatever
  // patch came back, hand the domain result to the caller so it can decide
  // what to say about it.
  const actions = React.useMemo<Actions>(() => {
    const run = <A extends unknown[], R extends {patch?: GamePatch}>(
      method: (...args: A) => Promise<R>,
    ) => async (...args: A): Promise<R> => {
      const result = await method(...args);
      applyPatch(result.patch);
      return result;
    };

    return {
      refresh,
      commitCrime: run(source.commitCrime.bind(source)),
      collectIncome: run(source.collectIncome.bind(source)),
      collectAllIncome: run(source.collectAllIncome.bind(source)),
      upgradeVenue: run(source.upgradeVenue.bind(source)),
      startResearch: run(source.startResearch.bind(source)),
      trade: run(source.trade.bind(source)),
      claimDistrict: run(source.claimDistrict.bind(source)),
      claimBattlePassTier: run(source.claimBattlePassTier.bind(source)),
      collectProduction: run(source.collectProduction.bind(source)),
    };
  }, [applyPatch, refresh, source]);

  const value = React.useMemo<GameContextValue | null>(
    () => (state ? {state, refreshing, actions} : null),
    [actions, refreshing, state],
  );

  if (!value) {
    return <>{fallback}</>;
  }

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
};

const useGame = (): GameContextValue => {
  const value = React.useContext(GameContext);
  if (!value) {
    throw new Error('Game hooks must be used inside <GameProvider>.');
  }
  return value;
};

// ── Read hooks ───────────────────────────────────────────────────────────
// Narrow hooks rather than one fat `useGameState`, so a screen re-renders
// only for the slice it actually reads.

export const useGameState = () => useGame().state;
export const useGameActions = () => useGame().actions;
export const useGameRefreshing = () => useGame().refreshing;

export const usePlayer = () => useGame().state.player;
export const useEvents = () => useGame().state.events;
export const useQuickActions = () => useGame().state.quickActions;
export const useDailyTasks = () => useGame().state.dailyTasks;
export const useCrimes = () => useGame().state.crimes;
export const useDistricts = () => useGame().state.districts;
export const useCityControl = () => useGame().state.cityControl;
export const useVenues = () => useGame().state.venues;
export const useActiveResearch = () => useGame().state.activeResearch;
export const useAvailableResearch = () => useGame().state.availableResearch;
export const useMarketGoods = () => useGame().state.marketGoods;
export const useMarketRefreshAt = () => useGame().state.marketRefreshAt;
export const useProfileStats = () => useGame().state.profileStats;
export const useAchievements = () => useGame().state.achievements;
export const useProfileHistory = () => useGame().state.profileHistory;
export const useBattlePass = () => useGame().state.battlePass;
export const useProductions = () => useGame().state.productions;
export const useAttacks = () => useGame().state.attacks;
export const useNews = () => useGame().state.news;
export const useCityEconomy = () => useGame().state.cityEconomy;

/** A single venue by id, or undefined once it stops existing. */
export const useVenue = (venueId: string) =>
  useGame().state.venues.find(venue => venue.id === venueId);

/** Total income sitting uncollected across every venue. */
export const usePendingIncome = () =>
  useGame().state.venues.reduce((sum, venue) => sum + venue.pending, 0);

const styles = StyleSheet.create({
  boot: {
    flex: 1,
    backgroundColor: palette.neutral.void,
  },
});
