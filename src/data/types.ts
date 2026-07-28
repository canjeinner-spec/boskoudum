import type {IconName} from '@/components';
import type {SceneKind} from '@/components/decor/scenes';
import type {Tone} from '@/theme';

export type Difficulty = 'kolay' | 'orta' | 'zor';

/** Difficulty maps to a tone once, here, so every screen agrees. */
export const DIFFICULTY_TONE: Record<Difficulty, Tone> = {
  kolay: 'green',
  orta: 'amber',
  zor: 'danger',
};

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  kolay: 'Kolay',
  orta: 'Orta',
  zor: 'Zor',
};

export type Player = {
  id: string;
  name: string;
  level: number;
  xp: number;
  xpToNext: number;
  cash: number;
  energy: number;
  energyMax: number;
  health: number;
  healthMax: number;
  title: string;
  family: string;
  /** Passive income across every owned venue, per hour. */
  hourlyIncome: number;
};

export type GameEvent = {
  id: string;
  message: string;
  icon: IconName;
  tone: Tone;
  /** Minutes since the event fired. */
  minutesAgo: number;
};

export type QuickAction = {
  id: string;
  label: string;
  caption: string;
  icon: IconName;
  tone: Tone;
};

export type Crime = {
  id: string;
  name: string;
  icon: IconName;
  difficulty: Difficulty;
  energyCost: number;
  payout: number;
  /** 0 → 1. Drives the risk read-out on the crime sheet. */
  successRate: number;
  /** Seconds the player is locked out of this crime after running it. */
  cooldownSeconds: number;
  description: string;
};

export type District = {
  id: string;
  name: string;
  level: number;
  icon: IconName;
  tone: Tone;
  /** 0 → 1 share of the district the player holds. */
  control: number;
  /** Locked districts show a padlock and cannot be entered. */
  locked: boolean;
  /** Unit-square position on the isometric map. */
  position: {x: number; y: number};
  /** Hourly income the district yields at full control. */
  yield: number;
};

export type VenueCategory = 'uretim' | 'eglence' | 'hizmet' | 'diger';

export const VENUE_CATEGORY_LABEL: Record<VenueCategory, string> = {
  uretim: 'Üretim',
  eglence: 'Eğlence',
  hizmet: 'Hizmet',
  diger: 'Diğer',
};

export type Venue = {
  id: string;
  name: string;
  category: VenueCategory;
  icon: IconName;
  tone: Tone;
  /** Which cinematic scene stands in until real artwork exists. */
  scene: SceneKind;
  /**
   * Commissioned artwork. When set it replaces the procedural scene
   * everywhere the venue is drawn. This is the slot a Supabase Storage URL
   * lands in — one field, no screen changes.
   */
  artwork?: {uri: string};
  /** 0 → 5 star rating shown on the poster card. */
  rating: number;
  level: number;
  hourlyIncome: number;
  dailyIncome: number;
  /** 0 → 1 occupancy / efficiency. */
  efficiency: number;
  staff: number;
  staffMax: number;
  /** Cost of the next level. */
  upgradeCost: number;
  /** Income sitting uncollected. */
  pending: number;
  manager?: {name: string; level: number};
  /** Named upgrade tracks shown on the detail screen. */
  departments: {id: string; label: string; icon: IconName; level: number; tone: Tone}[];
  /** Fourteen days of daily income, for the sparkline. */
  history: number[];
};

export type Research = {
  id: string;
  name: string;
  category: string;
  icon: IconName;
  tone: Tone;
  level: number;
  maxLevel: number;
  cost: number;
  /** Present only while the project is running. */
  endsAt?: number;
  durationMs?: number;
  description: string;
};

export type MarketGood = {
  id: string;
  name: string;
  icon: IconName;
  tone: Tone;
  category: 'silah' | 'malzeme' | 'diger';
  price: number;
  /** Signed percentage move since the last tick. */
  change: number;
  /** Units the player currently holds. */
  owned: number;
};

export type ProfileStat = {
  label: string;
  value: string;
  tone?: Tone;
};

export type Achievement = {
  id: string;
  name: string;
  description: string;
  icon: IconName;
  tone: Tone;
  unlocked: boolean;
  /** 0 → 1 for locked achievements. */
  progress: number;
};
