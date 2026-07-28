import type {
  Achievement,
  Attack,
  BattlePass,
  CityEconomy,
  Crime,
  District,
  GameEvent,
  MarketGood,
  NewsItem,
  Player,
  Production,
  ProfileStat,
  QuickAction,
  Research,
  Venue,
} from './types';

/**
 * The data seam.
 *
 * Everything the UI knows about game state passes through `GameSource`.
 * Screens never import a data module directly — they read from the hooks in
 * `GameProvider`, which read from whichever source is installed.
 *
 * That indirection exists for exactly one reason: swapping `mockSource` for
 * a Supabase-backed source must touch one line of app code and zero screens.
 * Every method is therefore async and every mutation returns a *domain*
 * result — no colours, no icon names, no copy. Presentation mapping is the
 * screen's job, because a server will never return a toast tone.
 */

/** One complete read of game state. Maps 1:1 onto the Supabase tables. */
export type GameSnapshot = {
  player: Player;
  events: GameEvent[];
  quickActions: QuickAction[];
  dailyTasks: {completed: number; total: number; reward: number};
  crimes: Crime[];
  districts: District[];
  /** 0 → 1 share of the city held by the player. */
  cityControl: number;
  venues: Venue[];
  activeResearch: Research[];
  availableResearch: Research[];
  marketGoods: MarketGood[];
  /** Epoch ms of the next market tick. */
  marketRefreshAt: number;
  profileStats: ProfileStat[];
  achievements: Achievement[];
  profileHistory: GameEvent[];

  /** Seasonal progression track. */
  battlePass: BattlePass;
  /** Production runs in flight across every venue. */
  productions: Production[];
  /** Raids against the player, newest first. */
  attacks: Attack[];
  /** World news — not player-specific. */
  news: NewsItem[];
  cityEconomy: CityEconomy;
};

/** A mutation's effect on the snapshot, applied by the provider. */
export type GamePatch = Partial<GameSnapshot>;

/** Every way a mutation can be refused. Screens map these to copy. */
export type RefusalReason =
  | 'insufficient-funds'
  | 'insufficient-energy'
  | 'insufficient-stock'
  | 'no-research-slot'
  | 'locked'
  | 'nothing-to-collect'
  | 'not-ready'
  | 'already-claimed'
  | 'premium-required'
  | 'network';

type Refusable = {
  ok: boolean;
  reason?: RefusalReason;
  /** Present on every result so the provider can apply it uniformly. */
  patch?: GamePatch;
};

export type CrimeResult = Refusable & {
  /** False means the crime ran and failed — distinct from `ok: false`, which
   *  means it never ran at all. */
  success: boolean;
  payout: number;
  energySpent: number;
  xpGained: number;
};

export type CollectResult = Refusable & {
  collected: number;
};

export type UpgradeResult = Refusable & {
  cost: number;
  newLevel: number;
};

export type ResearchStartResult = Refusable & {
  cost: number;
};

export type TradeResult = Refusable & {
  /** Total cash moved, positive on a sale and negative on a purchase. */
  total: number;
  quantity: number;
};

export type ClaimResult = Refusable & {
  /** The player's new share of the district, 0 → 1. */
  control: number;
};

export type TierClaimResult = Refusable & {
  /** What the tier paid out, for the confirmation copy. */
  reward: string;
};

export type ProductionCollectResult = Refusable & {
  product: string;
  quantity: number;
};

export type TradeSide = 'buy' | 'sell';

export interface GameSource {
  /** Full read. Called once on mount and on pull-to-refresh. */
  load(): Promise<GameSnapshot>;

  commitCrime(crimeId: string): Promise<CrimeResult>;
  collectIncome(venueId: string): Promise<CollectResult>;
  /** Omit `venueId` to sweep every venue at once. */
  collectAllIncome(): Promise<CollectResult>;
  upgradeVenue(venueId: string): Promise<UpgradeResult>;
  startResearch(researchId: string): Promise<ResearchStartResult>;
  trade(goodId: string, side: TradeSide, quantity: number): Promise<TradeResult>;
  claimDistrict(districtId: string): Promise<ClaimResult>;
  claimBattlePassTier(level: number): Promise<TierClaimResult>;
  collectProduction(productionId: string): Promise<ProductionCollectResult>;
}
