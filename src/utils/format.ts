/**
 * Formatting helpers.
 *
 * The reference prints money as `$1,250,000` — a `$` prefix with
 * comma-grouped digits — regardless of device locale, because in-game
 * currency is not the player's local currency. Everything else (relative
 * times, percentages) follows Turkish conventions.
 */

/** `$1,250,000` */
export const money = (value: number): string =>
  `$${Math.round(value).toLocaleString('en-US')}`;

/** `$1.25M` — for tight slots where the full figure will not fit. */
export const moneyCompact = (value: number): string => {
  const abs = Math.abs(value);
  if (abs >= 1_000_000_000) {
    return `$${(value / 1_000_000_000).toFixed(abs >= 10_000_000_000 ? 0 : 1)}B`;
  }
  if (abs >= 1_000_000) {
    return `$${(value / 1_000_000).toFixed(abs >= 10_000_000 ? 0 : 1)}M`;
  }
  if (abs >= 1_000) {
    return `$${(value / 1_000).toFixed(abs >= 10_000 ? 0 : 1)}K`;
  }
  return `$${Math.round(value)}`;
};

/** `8,450` */
export const number = (value: number): string => Math.round(value).toLocaleString('en-US');

/** `%78.5` — Turkish puts the sign first. */
export const percent = (fraction: number, decimals = 0): string =>
  `%${(fraction * 100).toFixed(decimals)}`;

/** `▲ %5.2` content, sign included, for market deltas. */
export const signedPercent = (change: number, decimals = 1): string =>
  `%${Math.abs(change).toFixed(decimals)}`;

/** `2dk önce`, `1sa önce`, `3g önce` */
export const relativeTime = (minutesAgo: number): string => {
  if (minutesAgo < 60) {
    return `${Math.max(1, Math.round(minutesAgo))}dk önce`;
  }
  if (minutesAgo < 60 * 24) {
    return `${Math.round(minutesAgo / 60)}sa önce`;
  }
  return `${Math.round(minutesAgo / (60 * 24))}g önce`;
};

/** `$50,000 / Saat` */
export const perHour = (value: number): string => `${money(value)} / Saat`;
