import React from 'react';
import {View, type StyleProp, type ViewStyle} from 'react-native';
import Svg, {Path} from 'react-native-svg';
import {palette, size as sizes, toneRamp, type Tone} from '@/theme';
import {FILLED_ICONS, ICON_PATHS, type IconName} from './icons';

export type {IconName};

export type IconProps = {
  name: IconName;
  /** Defaults to 20 (`size.iconMd`) — the app's standard inline icon. */
  size?: number;
  /** A tone, or an explicit colour when the icon is inheriting from a parent. */
  tone?: Tone;
  color?: string;
  /** Thicker strokes for large display icons, thinner for dense rows. */
  strokeWidth?: number;
  /** Neon bloom behind the glyph. */
  glow?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * SVG icon renderer.
 *
 * All glyphs live on a 24×24 grid, so stroke weight stays optically even as
 * the rendered size changes: we scale the stroke down slightly on large
 * icons and up on small ones instead of letting the transform do it.
 */
export const Icon = ({
  name,
  size = sizes.iconMd,
  tone,
  color,
  strokeWidth,
  glow,
  style,
}: IconProps) => {
  const resolved = color ?? (tone ? toneRamp(tone).base : palette.neutral.text);
  const path = ICON_PATHS[name];
  const filled = FILLED_ICONS.has(name);

  // Optical compensation: keep the on-screen stroke close to 1.5–1.9 px
  // regardless of the box size.
  const weight = strokeWidth ?? (size >= 32 ? 1.5 : size <= 16 ? 2 : 1.75);

  return (
    <View style={style}>
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        {/* Bloom.
         *
         * Drawn as a fat, faint copy of the glyph underneath the real one,
         * inside the same Svg. A `shadowRadius` on a wrapping View would
         * look marginally softer, but iOS has to rasterise the subtree
         * offscreen to derive a shadow from its alpha — and this prop is
         * used on around forty glyphs across the app, so that was forty
         * offscreen passes per frame. Two paths in one existing Svg cost
         * nothing extra. */}
        {glow ? (
          <>
            <Path
              d={path}
              stroke={filled ? 'none' : resolved}
              strokeWidth={filled ? 0 : weight * 3.2}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill={filled ? resolved : 'none'}
              opacity={0.16}
            />
            <Path
              d={path}
              stroke={filled ? 'none' : resolved}
              strokeWidth={filled ? 0 : weight * 1.9}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill={filled ? resolved : 'none'}
              opacity={0.24}
            />
          </>
        ) : null}
        <Path
          d={path}
          stroke={filled ? 'none' : resolved}
          strokeWidth={filled ? 0 : weight}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill={filled ? resolved : 'none'}
        />
      </Svg>
    </View>
  );
};
