import React from 'react';
import {StyleSheet, View, type StyleProp, type ViewStyle} from 'react-native';
import {palette, radius as radii, spacing, toneRamp, type Tone} from '@/theme';
import {Icon, type IconName} from './primitives/Icon';
import {PressableScale} from './primitives/PressableScale';
import {Text} from './primitives/Text';

export type ListItemProps = {
  title: string;
  subtitle?: string;
  /** Leading glyph in a toned well. */
  icon?: IconName;
  tone?: Tone;
  /** Anything custom on the left — an Avatar, a rank number. */
  leading?: React.ReactNode;
  /** Right-hand value, e.g. a price or a timestamp. */
  value?: string;
  valueTone?: Tone;
  valueCaption?: string;
  /** Shows the disclosure chevron. Implied when `onPress` is set. */
  chevron?: boolean;
  /** Anything custom on the right — a Button, a Badge, a switch. */
  trailing?: React.ReactNode;
  onPress?: () => void;
  /** Hairline under the row; the last row in a group should omit it. */
  divider?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * List row.
 *
 * Used inside cards for grouped content: event feeds, market rows, profile
 * stat tables. It is deliberately *not* a card — rows live in a card, cards
 * do not live in rows.
 */
export const ListItem = React.memo(({
  title,
  subtitle,
  icon,
  tone = 'neutral',
  leading,
  value,
  valueTone,
  valueCaption,
  chevron,
  trailing,
  onPress,
  divider = false,
  style,
}: ListItemProps) => {
  const ramp = toneRamp(tone);
  const showChevron = chevron ?? (!!onPress && !trailing);

  const body = (
    <View style={[styles.row, divider && styles.divider, style]}>
      {leading ?? (
        icon ? (
          <View style={[styles.iconWell, {backgroundColor: ramp.wash, borderColor: ramp.line}]}>
            <Icon name={icon} size={16} color={ramp.bright} />
          </View>
        ) : null
      )}

      <View style={styles.body}>
        <Text variant="body" color="primary" numberOfLines={2}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="caption" color="tertiary" numberOfLines={1} style={styles.subtitle}>
            {subtitle}
          </Text>
        ) : null}
      </View>

      {value ? (
        <View style={styles.valueBlock}>
          <Text
            variant="numeralSmall"
            style={valueTone ? {color: toneRamp(valueTone).bright} : undefined}
            color={valueTone ? undefined : 'bright'}
            numberOfLines={1}>
            {value}
          </Text>
          {valueCaption ? (
            <Text variant="caption" color="tertiary" numberOfLines={1} style={styles.subtitle}>
              {valueCaption}
            </Text>
          ) : null}
        </View>
      ) : null}

      {trailing}

      {showChevron ? (
        <Icon name="forward" size={16} color={palette.neutral.dim} style={styles.chevron} />
      ) : null}
    </View>
  );

  if (!onPress) {
    return body;
  }

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      scaleTo={0.985}
      dimTo={0.85}
      radius={radii.sm}
      rippleColor={palette.glass.fill}>
      {body}
    </PressableScale>
  );
});

ListItem.displayName = 'ListItem';

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  divider: {
    borderBottomWidth: StyleSheet.hairlineWidth * 2,
    borderBottomColor: palette.neutral.stroke,
  },
  iconWell: {
    width: 32,
    height: 32,
    borderRadius: radii.xs,
    borderWidth: StyleSheet.hairlineWidth * 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  body: {
    flex: 1,
  },
  subtitle: {
    marginTop: 2,
  },
  valueBlock: {
    alignItems: 'flex-end',
    marginLeft: spacing.sm,
  },
  chevron: {
    marginLeft: spacing.xs,
  },
});
