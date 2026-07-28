import React from 'react';
import {Image, StyleSheet, View, type StyleProp, type ViewStyle} from 'react-native';
import Svg, {Defs, LinearGradient, Path, RadialGradient, Rect, Stop} from 'react-native-svg';
import {palette, toneRamp, type Tone} from '@/theme';
import {SCENES, SCENE_LIGHTING, type SceneDepth, type SceneKind} from './scenes';

export type VenueArtProps = {
  kind: SceneKind;
  tone?: Tone;
  /** Remote artwork. When set it replaces the procedural scene entirely. */
  source?: {uri: string};
  /** Fades the lower edge into the card so the title sits on darkness. */
  scrim?: boolean;
  /** Dims everything — for locked or offline venues. */
  dimmed?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
};

/**
 * Cinematic venue artwork.
 *
 * Draws the scene for a venue kind, tinted by its tone, filling whatever box
 * it is given. Scenes live in `scenes.ts`; this component only knows how to
 * light them.
 *
 * **Forward compatibility:** pass `source` and the whole procedural stack is
 * skipped in favour of a real image. That is the single seam through which
 * commissioned artwork (a Supabase Storage URL on `Venue.artwork`) will
 * arrive — no screen changes, no layout changes.
 */
export const VenueArt = ({
  kind,
  tone = 'crimson',
  source,
  scrim = true,
  dimmed = false,
  style,
  children,
}: VenueArtProps) => {
  const uid = React.useId().replace(/:/g, '');
  const ramp = toneRamp(tone);
  const scene = SCENES[kind];

  return (
    <View style={[styles.root, style]}>
      {source ? (
        <Image source={source} style={StyleSheet.absoluteFill} resizeMode="cover" />
      ) : (
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 100 60"
          preserveAspectRatio="xMidYMid slice"
          style={StyleSheet.absoluteFill}>
          <Defs>
            {/* The room light: tone at the top falling to void at the floor. */}
            <LinearGradient id={`sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={ramp.base} stopOpacity={SCENE_LIGHTING.skyTop} />
              <Stop
                offset={SCENE_LIGHTING.skyMidOffset}
                stopColor={ramp.deep}
                stopOpacity={SCENE_LIGHTING.skyMid}
              />
              <Stop offset="1" stopColor={palette.neutral.void} stopOpacity={SCENE_LIGHTING.skyBottom} />
            </LinearGradient>

            {/* Corner falloff. Without it the frame reads as a flat panel. */}
            <RadialGradient id={`vignette-${uid}`} cx="50%" cy="45%" r="72%">
              <Stop offset="0.45" stopColor={palette.black} stopOpacity={0} />
              <Stop offset="1" stopColor={palette.black} stopOpacity={SCENE_LIGHTING.vignette} />
            </RadialGradient>

            {/* Point-light falloff, reused by every light in the scene. */}
            <RadialGradient id={`glow-${uid}`} cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor={ramp.bright} stopOpacity={0.9} />
              <Stop offset="0.5" stopColor={ramp.base} stopOpacity={0.32} />
              <Stop offset="1" stopColor={ramp.base} stopOpacity={0} />
            </RadialGradient>

            {/* Shafts fade out before they reach the floor, or they read as walls. */}
            <LinearGradient id={`shaft-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={ramp.bright} stopOpacity={0.34} />
              <Stop offset="1" stopColor={ramp.bright} stopOpacity={0} />
            </LinearGradient>

            <LinearGradient id={`scrim-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <Stop offset={SCENE_LIGHTING.scrimStart} stopColor={palette.neutral.void} stopOpacity={0} />
              <Stop
                offset={SCENE_LIGHTING.scrimMidOffset}
                stopColor={palette.neutral.void}
                stopOpacity={SCENE_LIGHTING.scrimMid}
              />
              <Stop offset="1" stopColor={palette.neutral.void} stopOpacity={SCENE_LIGHTING.scrimBottom} />
            </LinearGradient>
          </Defs>

          <Rect x={0} y={0} width={100} height={60} fill={`url(#sky-${uid})`} />

          {/* Shafts sit behind the silhouettes so solids occlude them. */}
          {scene.shafts?.map(([x, halfWidth], i) => (
            <Path
              key={`shaft-${i}`}
              d={`M${x - halfWidth * 0.25} 0 L${x + halfWidth * 0.25} 0 L${x + halfWidth} 48 L${x - halfWidth} 48 Z`}
              fill={`url(#shaft-${uid})`}
            />
          ))}

          {scene.lights?.map(([x, y, r, opacity], i) => (
            <Rect
              key={`light-${i}`}
              x={x - r}
              y={y - r}
              width={r * 2}
              height={r * 2}
              rx={r}
              fill={`url(#glow-${uid})`}
              opacity={opacity}
            />
          ))}

          {scene.shapes.map((shape, i) => (
            <Path
              key={`shape-${i}`}
              d={shape.d}
              fill={DEPTH_FILL[shape.depth]}
              opacity={shape.opacity ?? 1}
            />
          ))}

          {scene.neon.map((neon, i) => {
            const color = neon.accent ? ramp.bright : ramp.base;
            return (
              <Path
                key={`neon-${i}`}
                d={neon.d}
                fill={neon.filled ? color : 'none'}
                stroke={neon.filled ? 'none' : color}
                strokeWidth={neon.width ?? 1}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={neon.opacity ?? 1}
              />
            );
          })}

          <Rect x={0} y={0} width={100} height={60} fill={`url(#vignette-${uid})`} />
          {scrim ? <Rect x={0} y={0} width={100} height={60} fill={`url(#scrim-${uid})`} /> : null}
        </Svg>
      )}

      {/* Applied over real photography too, so both paths seat identically. */}
      {source && scrim ? (
        <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} pointerEvents="none">
          <Defs>
            <LinearGradient id={`photoscrim-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={palette.neutral.void} stopOpacity={0.1} />
              <Stop offset="0.55" stopColor={palette.neutral.void} stopOpacity={0.45} />
              <Stop offset="1" stopColor={palette.neutral.void} stopOpacity={0.96} />
            </LinearGradient>
          </Defs>
          <Rect x={0} y={0} width="100%" height="100%" fill={`url(#photoscrim-${uid})`} />
        </Svg>
      ) : null}

      {dimmed ? <View pointerEvents="none" style={styles.dim} /> : null}

      {children}
    </View>
  );
};

/** Atmospheric perspective — see `SCENE_LIGHTING.depth`. */
const DEPTH_FILL: Record<SceneDepth, string> = SCENE_LIGHTING.depth;

const styles = StyleSheet.create({
  root: {
    overflow: 'hidden',
    backgroundColor: palette.neutral.void,
  },
  dim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: palette.neutral.void,
    opacity: 0.55,
  },
});
