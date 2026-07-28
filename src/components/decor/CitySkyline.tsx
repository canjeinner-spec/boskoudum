import React from 'react';
import {StyleSheet, View, type DimensionValue, type StyleProp, type ViewStyle} from 'react-native';
import Svg, {Defs, LinearGradient, Rect, Stop} from 'react-native-svg';
import {palette} from '@/theme';

export type CitySkylineProps = {
  /** Accepts a percentage so the skyline can span a fraction of a screen. */
  height?: DimensionValue;
  /** Deterministic layout seed — the same seed always draws the same city. */
  seed?: number;
  /** Colour of the haze behind the towers. */
  tone?: string;
  style?: StyleProp<ViewStyle>;
};

/**
 * The noir skyline behind the splash and auth screens.
 *
 * Drawn procedurally rather than shipped as a bitmap: it is a few hundred
 * bytes instead of a few hundred kilobytes, it is resolution-independent on
 * every device, and the lit windows can be re-tinted with the theme.
 */
export const CitySkyline = ({
  height = 320,
  seed = 7,
  tone = palette.crimson.base,
  style,
}: CitySkylineProps) => {
  const {towers, windows} = React.useMemo(() => buildCity(seed), [seed]);

  return (
    <View pointerEvents="none" style={[{height}, styles.root, style]}>
      <Svg width="100%" height="100%" viewBox="0 0 100 60" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={tone} stopOpacity={0.28} />
            <Stop offset="0.55" stopColor={tone} stopOpacity={0.08} />
            <Stop offset="1" stopColor={palette.neutral.void} stopOpacity={0} />
          </LinearGradient>
          <LinearGradient id="tower" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#1A1013" />
            <Stop offset="1" stopColor={palette.neutral.void} />
          </LinearGradient>
        </Defs>

        {/* Haze first, so the towers cut into it as silhouettes. */}
        <Rect x={0} y={0} width={100} height={60} fill="url(#sky)" />

        {towers.map((tower, i) => (
          <Rect
            key={`t-${i}`}
            x={tower.x}
            y={tower.y}
            width={tower.width}
            height={60 - tower.y}
            fill="url(#tower)"
          />
        ))}

        {windows.map((win, i) => (
          <Rect
            key={`w-${i}`}
            x={win.x}
            y={win.y}
            width={win.size}
            height={win.size * 1.4}
            fill={tone}
            opacity={win.opacity}
          />
        ))}
      </Svg>
    </View>
  );
};

type Tower = {x: number; y: number; width: number};
type Window = {x: number; y: number; size: number; opacity: number};

/**
 * A small linear-congruential generator. `Math.random` would reshuffle the
 * skyline on every re-render, which is visible as a flicker.
 */
const rng = (seed: number) => {
  let state = seed * 9301 + 49297;
  return () => {
    state = (state * 9301 + 49297) % 233280;
    return state / 233280;
  };
};

const buildCity = (seed: number) => {
  const random = rng(seed);
  const towers: Tower[] = [];
  const windows: Window[] = [];

  let x = -2;
  while (x < 100) {
    const width = 4 + random() * 7;
    // Taller towers cluster toward the centre of the frame.
    const centreBias = 1 - Math.abs(x + width / 2 - 50) / 50;
    const height = 14 + random() * 22 + centreBias * 16;
    const y = 60 - height;

    towers.push({x, y, width});

    // Window grid, skipping roughly half the cells so the towers read as
    // partly occupied rather than uniformly lit.
    const cols = Math.max(1, Math.floor(width / 2.2));
    const rows = Math.max(1, Math.floor(height / 3));
    for (let c = 0; c < cols; c += 1) {
      for (let r = 0; r < rows; r += 1) {
        if (random() > 0.42) {
          continue;
        }
        windows.push({
          x: x + 0.8 + c * (width / cols),
          y: y + 1.6 + r * (height / rows),
          size: 0.55,
          opacity: 0.18 + random() * 0.6,
        });
      }
    }

    x += width + 0.6 + random() * 1.6;
  }

  return {towers, windows};
};

const styles = StyleSheet.create({
  root: {
    width: '100%',
    overflow: 'hidden',
  },
});
