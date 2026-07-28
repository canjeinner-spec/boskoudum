import React from 'react';
import {StyleSheet, View, type ViewProps} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';

export type GradientStop = {
  /** 0 → 1 along the gradient axis. */
  offset: number;
  color: string;
  opacity?: number;
};

export type GradientProps = ViewProps & {
  colors: readonly string[] | readonly GradientStop[];
  /** Unit-square start point. Default is top-left → bottom-right. */
  start?: {x: number; y: number};
  end?: {x: number; y: number};
  /** Matches the parent's borderRadius so the fill doesn't square off corners. */
  radius?: number;
};

/**
 * Absolutely-positioned gradient fill.
 *
 * Backed by `expo-linear-gradient`, which is a single native gradient layer
 * (CAGradientLayer on iOS). The previous implementation drew an `<Svg>` with
 * a `<Rect>`, and since this component sits behind every button, progress
 * bar, card and screen backdrop, that meant fifteen-plus rasterising SVG
 * views on a screen like the dashboard. Swapping the implementation while
 * keeping the props identical fixed that everywhere at once.
 *
 * It fills its parent, so the parent needs `overflow: 'hidden'` and a
 * position context. Children render above the fill.
 */
export const Gradient = ({
  colors,
  start = {x: 0, y: 0},
  end = {x: 1, y: 1},
  radius = 0,
  style,
  children,
  ...rest
}: GradientProps) => {
  const {resolved, locations} = React.useMemo(() => normalize(colors), [colors]);

  return (
    <View pointerEvents="box-none" {...rest} style={[StyleSheet.absoluteFill, style]}>
      <LinearGradient
        // The cast is required because expo types the tuple as at-least-two
        // colours; a one-stop gradient is legal and we guarantee two below.
        colors={resolved as [string, string, ...string[]]}
        locations={locations as [number, number, ...number[]]}
        start={start}
        end={end}
        style={[StyleSheet.absoluteFill, {borderRadius: radius}]}
      />
      {children}
    </View>
  );
};

/**
 * Folds per-stop opacity into the colour, because a native gradient has no
 * per-stop alpha channel separate from the colour itself.
 */
const withOpacity = (color: string, opacity?: number): string => {
  if (opacity === undefined || opacity === 1) {
    return color;
  }

  const hex = color.trim();
  if (hex.startsWith('#')) {
    const body = hex.slice(1);
    const full =
      body.length === 3
        ? body
            .split('')
            .map(c => c + c)
            .join('')
        : body.slice(0, 6);
    const r = parseInt(full.slice(0, 2), 16);
    const g = parseInt(full.slice(2, 4), 16);
    const b = parseInt(full.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
  }

  // Already rgb()/rgba(): multiply into the existing alpha.
  const match = hex.match(/rgba?\(([^)]+)\)/);
  if (match) {
    const parts = match[1]!.split(',').map(p => p.trim());
    const [r, g, b] = parts;
    const existing = parts[3] !== undefined ? Number(parts[3]) : 1;
    return `rgba(${r}, ${g}, ${b}, ${existing * opacity})`;
  }

  return color;
};

const normalize = (colors: GradientProps['colors']) => {
  if (colors.length === 0) {
    return {resolved: ['transparent', 'transparent'], locations: [0, 1]};
  }

  const stops: GradientStop[] =
    typeof colors[0] === 'string'
      ? (colors as readonly string[]).map((color, i, list) => ({
          color,
          offset: list.length === 1 ? 0 : i / (list.length - 1),
        }))
      : [...(colors as readonly GradientStop[])];

  const resolved = stops.map(stop => withOpacity(stop.color, stop.opacity));
  const locations = stops.map(stop => stop.offset);

  // A native gradient needs at least two stops; duplicate a lone one.
  if (resolved.length === 1) {
    return {resolved: [resolved[0]!, resolved[0]!], locations: [0, 1]};
  }

  return {resolved, locations};
};
