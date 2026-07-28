import React from 'react';
import {StyleSheet, View, type ViewProps} from 'react-native';
import Svg, {Defs, LinearGradient as SvgLinearGradient, Rect, Stop} from 'react-native-svg';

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

const normalize = (colors: GradientProps['colors']): GradientStop[] => {
  if (colors.length === 0) {
    return [];
  }
  if (typeof colors[0] === 'string') {
    const list = colors as readonly string[];
    return list.map((color, i) => ({
      color,
      offset: list.length === 1 ? 0 : i / (list.length - 1),
    }));
  }
  return [...(colors as readonly GradientStop[])];
};

/**
 * Absolutely-positioned gradient fill, drawn with SVG so it behaves the same
 * on both platforms and stays cheap enough to sit behind every card.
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
  // useId gives a stable per-instance id; the colons it contains are
  // not valid inside an SVG url(#…) reference, so they are stripped.
  const id = `grad-${React.useId().replace(/:/g, '')}`;
  const stops = React.useMemo(() => normalize(colors), [colors]);

  return (
    <View pointerEvents="box-none" {...rest} style={[StyleSheet.absoluteFill, style]}>
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <SvgLinearGradient
            id={id}
            x1={`${start.x * 100}%`}
            y1={`${start.y * 100}%`}
            x2={`${end.x * 100}%`}
            y2={`${end.y * 100}%`}>
            {stops.map((stop, i) => (
              <Stop
                key={`${id}-${i}`}
                offset={stop.offset}
                stopColor={stop.color}
                stopOpacity={stop.opacity ?? 1}
              />
            ))}
          </SvgLinearGradient>
        </Defs>
        <Rect x={0} y={0} width="100%" height="100%" rx={radius} ry={radius} fill={`url(#${id})`} />
      </Svg>
      {children}
    </View>
  );
};
