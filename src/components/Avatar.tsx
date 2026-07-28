import React from 'react';
import {Image, StyleSheet, View, type ImageSourcePropType, type StyleProp, type ViewStyle} from 'react-native';
import {palette, radius as radii, size as sizes, toneRamp, type Tone} from '@/theme';
import {Gradient} from './primitives/Gradient';
import {Icon, type IconName} from './primitives/Icon';
import {Text} from './primitives/Text';

export type AvatarSize = 'sm' | 'md' | 'lg' | 'xl';

const DIAMETER: Record<AvatarSize, number> = {
  sm: sizes.avatarSm,
  md: sizes.avatarMd,
  lg: sizes.avatarLg,
  xl: sizes.avatarXl,
};

export type AvatarProps = {
  source?: ImageSourcePropType;
  /** Rendered as initials when there is no image. */
  name?: string;
  /** Rendered instead of initials — used for venue and faction avatars. */
  icon?: IconName;
  size?: AvatarSize;
  tone?: Tone;
  /** Neon ring around the portrait, per the profile and dashboard headers. */
  ringed?: boolean;
  /** Small level pip on the lower-left, matching the profile screen. */
  level?: number;
  /** Squircle instead of a circle — used for venue thumbnails. */
  squircle?: boolean;
  style?: StyleProp<ViewStyle>;
};

const initials = (name: string) =>
  name
    .replace(/["'“”]/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part.charAt(0))
    .join('')
    .toLocaleUpperCase('tr-TR');

/**
 * Avatar.
 *
 * Falls back through image → icon → initials, so a missing portrait never
 * leaves a hole in a list. The ring is drawn as a border on an outer view so
 * it can glow while the image itself stays clipped.
 */
export const Avatar = ({
  source,
  name,
  icon,
  size = 'md',
  tone = 'crimson',
  ringed = false,
  level,
  squircle = false,
  style,
}: AvatarProps) => {
  const diameter = DIAMETER[size];
  const ramp = toneRamp(tone);
  const corner = squircle ? Math.round(diameter * 0.3) : diameter / 2;
  const ringWidth = size === 'sm' ? 1.5 : 2;

  return (
    <View
      style={[
        {
          width: diameter,
          height: diameter,
          borderRadius: corner + ringWidth,
          padding: ringed ? ringWidth : 0,
          borderWidth: ringed ? ringWidth : 0,
          borderColor: ramp.base,
        },
        ringed && {
          shadowColor: ramp.base,
          shadowOpacity: 0.55,
          shadowRadius: diameter * 0.22,
          shadowOffset: {width: 0, height: 0},
          elevation: 8,
        },
        style,
      ]}>
      <View style={[styles.inner, {borderRadius: corner}]}>
        <Gradient
          colors={[palette.neutral.raised, palette.neutral.card]}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 1}}
          radius={corner}
        />
        {source ? (
          <Image source={source} style={[StyleSheet.absoluteFill, {borderRadius: corner}]} resizeMode="cover" />
        ) : icon ? (
          <Icon name={icon} size={diameter * 0.46} color={ramp.bright} />
        ) : name ? (
          <Text
            variant={diameter >= sizes.avatarLg ? 'numeral' : 'numeralSmall'}
            style={{color: ramp.bright}}>
            {initials(name)}
          </Text>
        ) : null}
      </View>

      {level !== undefined ? (
        <View
          style={[
            styles.levelPip,
            {
              backgroundColor: palette.neutral.void,
              borderColor: ramp.base,
              bottom: -ringWidth,
              left: -ringWidth,
            },
          ]}>
          <Text variant="caption" style={[styles.levelText, {color: ramp.bright}]}>
            {level}
          </Text>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  inner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  levelPip: {
    position: 'absolute',
    minWidth: 20,
    height: 20,
    paddingHorizontal: 4,
    borderRadius: radii.pill,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelText: {
    fontWeight: '700',
    fontSize: 10,
  },
});
