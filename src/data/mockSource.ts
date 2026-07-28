import * as fixtures from './mock';
import type {GameSnapshot, GameSource, TradeSide} from './source';
import type {GameEvent} from './types';

/**
 * In-memory implementation of `GameSource`, backed by the fixtures in
 * `mock.ts`.
 *
 * It holds a mutable copy of the snapshot so mutations actually stick for
 * the length of a session — a "collect income" that leaves the pending
 * figure untouched is worse than no mutation at all, because it teaches the
 * UI a lie about how the real source will behave.
 *
 * Latency is simulated so the loading and disabled states get exercised
 * during development rather than discovered when Supabase is wired up.
 */

/** Round-trip delay applied to every call. */
const LATENCY_MS = 180;

const delay = <T>(value: T): Promise<T> =>
  new Promise(resolve => setTimeout(() => resolve(value), LATENCY_MS));

/** Deep-ish clone: the fixtures are plain data, so this is sufficient. */
const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

const buildInitialSnapshot = (): GameSnapshot => ({
  player: clone(fixtures.player),
  events: clone(fixtures.events),
  quickActions: clone(fixtures.quickActions),
  dailyTasks: clone(fixtures.dailyTasks),
  crimes: clone(fixtures.crimes),
  districts: clone(fixtures.districts),
  cityControl: fixtures.cityControl,
  venues: clone(fixtures.venues),
  activeResearch: clone(fixtures.activeResearch),
  availableResearch: clone(fixtures.availableResearch),
  marketGoods: clone(fixtures.marketGoods),
  marketRefreshAt: fixtures.marketRefreshAt,
  profileStats: clone(fixtures.profileStats),
  achievements: clone(fixtures.achievements),
  profileHistory: clone(fixtures.profileHistory),
  battlePass: clone(fixtures.battlePass),
  productions: clone(fixtures.productions),
  attacks: clone(fixtures.attacks),
  news: clone(fixtures.news),
  cityEconomy: clone(fixtures.cityEconomy),
});

let state: GameSnapshot = buildInitialSnapshot();

/** Pushes an entry onto the event feed, newest first, capped at 12. */
const pushEvent = (event: Omit<GameEvent, 'id' | 'minutesAgo'>) => {
  state.events = [
    {...event, id: `e-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, minutesAgo: 0},
    ...state.events,
  ].slice(0, 12);
};

const recomputeHourlyIncome = () => {
  state.player.hourlyIncome = state.venues.reduce((sum, v) => sum + v.hourlyIncome, 0);
};

export const mockSource: GameSource = {
  async load() {
    return delay(clone(state));
  },

  async commitCrime(crimeId) {
    const crime = state.crimes.find(c => c.id === crimeId);
    if (!crime) {
      return delay({ok: false, reason: 'locked', success: false, payout: 0, energySpent: 0, xpGained: 0});
    }
    if (state.player.energy < crime.energyCost) {
      return delay({
        ok: false,
        reason: 'insufficient-energy' as const,
        success: false,
        payout: 0,
        energySpent: 0,
        xpGained: 0,
      });
    }

    const success = Math.random() < crime.successRate;
    const payout = success ? crime.payout : 0;
    // Failure still costs the energy — that is the risk being priced.
    const xpGained = success ? Math.round(crime.payout / 50) : Math.round(crime.payout / 200);

    state.player.energy -= crime.energyCost;
    state.player.cash += payout;
    state.player.xp = Math.min(state.player.xp + xpGained, state.player.xpToNext);

    pushEvent({
      message: success
        ? `${crime.name} başarıyla tamamlandı.`
        : `${crime.name} sırasında yakalandın.`,
      icon: success ? 'check' : 'handcuffs',
      tone: success ? 'green' : 'danger',
    });

    return delay({
      ok: true,
      success,
      payout,
      energySpent: crime.energyCost,
      xpGained,
      patch: {player: clone(state.player), events: clone(state.events)},
    });
  },

  async collectIncome(venueId) {
    const venue = state.venues.find(v => v.id === venueId);
    if (!venue) {
      return delay({ok: false, reason: 'locked' as const, collected: 0});
    }
    if (venue.pending <= 0) {
      return delay({ok: false, reason: 'nothing-to-collect' as const, collected: 0});
    }

    const collected = venue.pending;
    venue.pending = 0;
    state.player.cash += collected;

    pushEvent({
      message: `${venue.name} gelirinden toplandı.`,
      icon: 'cash',
      tone: 'green',
    });

    return delay({
      ok: true,
      collected,
      patch: {player: clone(state.player), venues: clone(state.venues), events: clone(state.events)},
    });
  },

  async collectAllIncome() {
    const collected = state.venues.reduce((sum, v) => sum + v.pending, 0);
    if (collected <= 0) {
      return delay({ok: false, reason: 'nothing-to-collect' as const, collected: 0});
    }

    state.venues.forEach(v => {
      v.pending = 0;
    });
    state.player.cash += collected;

    pushEvent({message: 'Tüm mekanlardan gelir toplandı.', icon: 'wallet', tone: 'green'});

    return delay({
      ok: true,
      collected,
      patch: {player: clone(state.player), venues: clone(state.venues), events: clone(state.events)},
    });
  },

  async upgradeVenue(venueId) {
    const venue = state.venues.find(v => v.id === venueId);
    if (!venue) {
      return delay({ok: false, reason: 'locked' as const, cost: 0, newLevel: 0});
    }
    if (state.player.cash < venue.upgradeCost) {
      return delay({
        ok: false,
        reason: 'insufficient-funds' as const,
        cost: venue.upgradeCost,
        newLevel: venue.level,
      });
    }

    const cost = venue.upgradeCost;
    state.player.cash -= cost;
    venue.level += 1;
    // Each level lifts throughput ~22% and raises the next level's price.
    venue.hourlyIncome = Math.round(venue.hourlyIncome * 1.22);
    venue.dailyIncome = venue.hourlyIncome * 24;
    venue.efficiency = Math.min(1, venue.efficiency + 0.03);
    venue.upgradeCost = Math.round(cost * 1.55);
    venue.history = [...venue.history.slice(1), Math.round(venue.dailyIncome / 1000)];
    recomputeHourlyIncome();

    pushEvent({
      message: `${venue.name} seviye ${venue.level}'e yükseltildi.`,
      icon: 'trendUp',
      tone: 'gold',
    });

    return delay({
      ok: true,
      cost,
      newLevel: venue.level,
      patch: {player: clone(state.player), venues: clone(state.venues), events: clone(state.events)},
    });
  },

  async startResearch(researchId) {
    const project = state.availableResearch.find(r => r.id === researchId);
    if (!project) {
      return delay({ok: false, reason: 'locked' as const, cost: 0});
    }
    if (state.activeResearch.length >= RESEARCH_SLOTS) {
      return delay({ok: false, reason: 'no-research-slot' as const, cost: project.cost});
    }
    if (state.player.cash < project.cost) {
      return delay({ok: false, reason: 'insufficient-funds' as const, cost: project.cost});
    }

    state.player.cash -= project.cost;
    state.availableResearch = state.availableResearch.filter(r => r.id !== researchId);

    const durationMs = 1000 * 60 * 90;
    state.activeResearch = [
      ...state.activeResearch,
      {...project, endsAt: Date.now() + durationMs, durationMs},
    ];

    pushEvent({message: `${project.name} araştırması başladı.`, icon: project.icon, tone: project.tone});

    return delay({
      ok: true,
      cost: project.cost,
      patch: {
        player: clone(state.player),
        activeResearch: clone(state.activeResearch),
        availableResearch: clone(state.availableResearch),
        events: clone(state.events),
      },
    });
  },

  async trade(goodId, side: TradeSide, quantity) {
    const good = state.marketGoods.find(g => g.id === goodId);
    if (!good || quantity <= 0) {
      return delay({ok: false, reason: 'locked' as const, total: 0, quantity: 0});
    }

    if (side === 'buy') {
      const total = good.price * quantity;
      if (state.player.cash < total) {
        return delay({ok: false, reason: 'insufficient-funds' as const, total, quantity});
      }
      state.player.cash -= total;
      good.owned += quantity;
      pushEvent({message: `${quantity}× ${good.name} satın alındı.`, icon: 'market', tone: 'crimson'});
      return delay({
        ok: true,
        total: -total,
        quantity,
        patch: {player: clone(state.player), marketGoods: clone(state.marketGoods), events: clone(state.events)},
      });
    }

    if (good.owned < quantity) {
      return delay({ok: false, reason: 'insufficient-stock' as const, total: 0, quantity});
    }
    // The black market takes its cut on the way out, never on the way in.
    const total = Math.round(good.price * quantity * (1 - MARKET_COMMISSION));
    state.player.cash += total;
    good.owned -= quantity;
    pushEvent({message: `${quantity}× ${good.name} satıldı.`, icon: 'cash', tone: 'green'});

    return delay({
      ok: true,
      total,
      quantity,
      patch: {player: clone(state.player), marketGoods: clone(state.marketGoods), events: clone(state.events)},
    });
  },

  async claimDistrict(districtId) {
    const district = state.districts.find(d => d.id === districtId);
    if (!district) {
      return delay({ok: false, reason: 'locked' as const, control: 0});
    }
    if (district.locked) {
      return delay({ok: false, reason: 'locked' as const, control: district.control});
    }

    // A push gains ground but never takes the whole district in one go.
    district.control = Math.min(1, district.control + 0.08 + Math.random() * 0.07);
    state.cityControl =
      state.districts.reduce((sum, d) => sum + d.control, 0) / state.districts.length;

    pushEvent({
      message: `${district.name} bölgesinde ilerleme sağlandı.`,
      icon: 'swords',
      tone: 'crimson',
    });

    return delay({
      ok: true,
      control: district.control,
      patch: {
        districts: clone(state.districts),
        cityControl: state.cityControl,
        events: clone(state.events),
      },
    });
  },

  async claimBattlePassTier(level) {
    const tier = state.battlePass.tiers.find(t => t.level === level);
    if (!tier) {
      return delay({ok: false, reason: 'locked' as const, reward: ''});
    }
    if (tier.claimed) {
      return delay({ok: false, reason: 'already-claimed' as const, reward: tier.reward});
    }
    // The tier has to be behind the player, not ahead of them.
    if (level > state.battlePass.level) {
      return delay({ok: false, reason: 'not-ready' as const, reward: tier.reward});
    }
    if (tier.premium && !state.battlePass.premium) {
      return delay({ok: false, reason: 'premium-required' as const, reward: tier.reward});
    }

    tier.claimed = true;
    pushEvent({
      message: `Sezon ödülü alındı: ${tier.reward}.`,
      icon: tier.icon,
      tone: tier.tone,
    });

    return delay({
      ok: true,
      reward: tier.reward,
      patch: {battlePass: clone(state.battlePass), events: clone(state.events)},
    });
  },

  async collectProduction(productionId) {
    const run = state.productions.find(p => p.id === productionId);
    if (!run) {
      return delay({ok: false, reason: 'locked' as const, product: '', quantity: 0});
    }
    if (Date.now() < run.endsAt) {
      return delay({
        ok: false,
        reason: 'not-ready' as const,
        product: run.product,
        quantity: run.quantity,
      });
    }

    state.productions = state.productions.filter(p => p.id !== productionId);
    pushEvent({
      message: `${run.venueName}: ${run.quantity}× ${run.product} depoya alındı.`,
      icon: run.icon,
      tone: run.tone,
    });

    return delay({
      ok: true,
      product: run.product,
      quantity: run.quantity,
      patch: {productions: clone(state.productions), events: clone(state.events)},
    });
  },
};

/** How many research projects can run at once. */
export const RESEARCH_SLOTS = 4;

/** Black-market commission taken on every sale. */
export const MARKET_COMMISSION = 0.04;

/** Test seam — drops every mutation made during a session. */
export const resetMockSource = () => {
  state = buildInitialSnapshot();
};
