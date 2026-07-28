import React from 'react';
import {View, type StyleProp, type ViewStyle} from 'react-native';
import Svg, {Circle, Defs, LinearGradient, Path, Stop} from 'react-native-svg';
import {toneRamp, type Tone} from '@/theme';

export type SparklineProps = {
  /** Series in chronological order. Needs at least two points. */
  data: readonly number[];
  width?: number;
  height?: number;
  tone?: Tone;
  /** Fills the area under the line with a fading gradient. */
  filled?: boolean;
  /** Marks the last point with a glowing dot. */
  marker?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * Income history chart — the "GELİR GEÇMİŞİ" panel on a venue.
 *
 * Points are joined with Catmull-Rom-derived cubic segments rather than
 * straight lines, so the curve reads as a trend instead of a sawtooth.
 */
export const Sparkline = ({
  data,
  width = 300,
  height = 90,
  tone = 'green',
  filled = true,
  marker = true,
  style,
}: SparklineProps) => {
  // useId gives a stable per-instance id; the colons it contains are
  // not valid inside an SVG url(#…) reference, so they are stripped.
  const id = `spark-${React.useId().replace(/:/g, '')}`;
  const ramp = toneRamp(tone);

  const {line, area, last} = React.useMemo(
    () => buildPath(data, width, height),
    [data, height, width],
  );

  if (!line) {
    return <View style={[{width, height}, style]} />;
  }

  return (
    <View style={[{width, height}, style]} pointerEvents="none">
      <Svg width={width} height={height}>
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={ramp.base} stopOpacity={0.34} />
            <Stop offset="1" stopColor={ramp.base} stopOpacity={0} />
          </LinearGradient>
        </Defs>

        {filled && area ? <Path d={area} fill={`url(#${id})`} /> : null}
        <Path
          d={line}
          stroke={ramp.base}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        {marker && last ? (
          <>
            <Circle cx={last.x} cy={last.y} r={5} fill={ramp.base} opacity={0.25} />
            <Circle cx={last.x} cy={last.y} r={2.5} fill={ramp.bright} />
          </>
        ) : null}
      </Svg>
    </View>
  );
};

const buildPath = (data: readonly number[], width: number, height: number) => {
  if (data.length < 2) {
    return {line: '', area: '', last: null};
  }

  const min = Math.min(...data);
  const max = Math.max(...data);
  // A flat series would divide by zero; give it a nominal range instead.
  const range = max - min || 1;
  const padding = 6;
  const usable = height - padding * 2;

  const points = data.map((value, i) => ({
    x: (i / (data.length - 1)) * width,
    y: padding + (1 - (value - min) / range) * usable,
  }));

  let line = `M${points[0]!.x} ${points[0]!.y}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i - 1] ?? points[i]!;
    const p1 = points[i]!;
    const p2 = points[i + 1]!;
    const p3 = points[i + 2] ?? p2;

    // Catmull-Rom → cubic Bézier control points, tension 1/6.
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;

    line += ` C${c1x} ${c1y}, ${c2x} ${c2y}, ${p2.x} ${p2.y}`;
  }

  const area = `${line} L${width} ${height} L0 ${height} Z`;

  return {line, area, last: points[points.length - 1]!};
};
