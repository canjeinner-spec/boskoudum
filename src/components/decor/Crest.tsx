import React from 'react';
import {View, type StyleProp, type ViewStyle} from 'react-native';
import Svg, {Defs, LinearGradient, Path, Stop} from 'react-native-svg';
import {palette} from '@/theme';

export type CrestProps = {
  size?: number;
  tone?: string;
  glow?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * The PUSU crown mark that sits above the wordmark.
 *
 * A five-point crown with a hollow band — heavy enough to read at 28 pt on
 * a splash screen and still legible at 20 pt in a header.
 */
export const Crest = ({size = 44, tone = palette.crimson.base, glow = true, style}: CrestProps) => {
  // useId gives a stable per-instance id; the colons it contains are
  // not valid inside an SVG url(#…) reference, so they are stripped.
  const id = `crest-${React.useId().replace(/:/g, '')}`;

  return (
    <View
      style={[
        glow && {
          shadowColor: tone,
          shadowOffset: {width: 0, height: 0},
          shadowRadius: size * 0.45,
          shadowOpacity: 0.9,
          elevation: 12,
        },
        style,
      ]}>
      <Svg width={size} height={size * 0.72} viewBox="0 0 44 32" fill="none">
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={palette.crimson.hot} />
            <Stop offset="0.55" stopColor={tone} />
            <Stop offset="1" stopColor={palette.crimson.deep} />
          </LinearGradient>
        </Defs>

        {/* Crown body: outer points, inner valleys, then the band. */}
        <Path
          d="M3 8.5 10.5 15 22 2.5 33.5 15 41 8.5 37.5 25.5h-31zM6.5 29.5h31"
          stroke={`url(#${id})`}
          strokeWidth={2.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        {/* Centre jewel. */}
        <Path
          d="M22 18.5a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8Z"
          fill={palette.crimson.hot}
        />
      </Svg>
    </View>
  );
};
