import React from 'react';

export type Countdown = {
  remainingMs: number;
  /** "02:45:18" while hours remain, otherwise "45:18". */
  label: string;
  done: boolean;
};

const pad = (n: number) => String(Math.floor(n)).padStart(2, '0');

export const formatDuration = (ms: number): string => {
  const total = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  return hours > 0
    ? `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
    : `${pad(minutes)}:${pad(seconds)}`;
};

/**
 * A one-second countdown to an epoch timestamp.
 *
 * A single interval per instance is fine at the list sizes PUSU renders;
 * the alternative — one shared clock in context — costs a re-render of every
 * subscriber each tick, which is worse. The interval clears itself the
 * moment the target passes, so finished cards stop costing anything.
 */
export const useCountdown = (endsAt?: number): Countdown => {
  const [now, setNow] = React.useState(() => Date.now());

  React.useEffect(() => {
    if (endsAt === undefined) {
      return;
    }
    setNow(Date.now());
    const id = setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= endsAt) {
        clearInterval(id);
      }
    }, 1000);
    return () => clearInterval(id);
  }, [endsAt]);

  if (endsAt === undefined) {
    return {remainingMs: 0, label: '', done: true};
  }

  const remainingMs = Math.max(0, endsAt - now);
  return {
    remainingMs,
    label: formatDuration(remainingMs),
    done: remainingMs === 0,
  };
};
