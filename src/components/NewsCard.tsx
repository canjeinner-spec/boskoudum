import React from 'react';
import {StyleSheet, View, type StyleProp, type ViewStyle} from 'react-native';
import {palette, radius as radii, spacing, toneRamp} from '@/theme';
import type {NewsItem} from '@/data/types';
import {NEWS_CATEGORY_LABEL} from '@/data/types';
import {relativeTime} from '@/utils/format';
import {InteractiveCard} from './Card';
import {Icon} from './primitives/Icon';
import {Text} from './primitives/Text';

export type NewsCardProps = {
  item: NewsItem;
  onPress?: () => void;
  /** Fixed width so a horizontal rail scrolls with a consistent rhythm. */
  width?: number;
  style?: StyleProp<ViewStyle>;
};

/**
 * A world news item.
 *
 * News is not player history — it is the city talking. It reads as a press
 * cutting rather than a log line: category eyebrow, headline, standfirst,
 * timestamp. Sized for a horizontal rail so the section costs one card of
 * vertical space no matter how many stories are running.
 */
export const NewsCard = React.memo(({item, onPress, width = 250, style}: NewsCardProps) => {
  const ramp = toneRamp(item.tone);

  return (
    <InteractiveCard
      padding={spacing.md}
      radius={radii.md}
      tone={item.tone}
      onPress={onPress}
      accessibilityLabel={item.headline}
      style={[{width}, style]}>
      <View style={styles.head}>
        <View style={[styles.iconWell, {backgroundColor: ramp.wash, borderColor: ramp.line}]}>
          <Icon name={item.icon} size={14} color={ramp.bright} />
        </View>
        <Text variant="caption" style={[styles.category, {color: ramp.bright}]} numberOfLines={1}>
          {NEWS_CATEGORY_LABEL[item.category].toLocaleUpperCase('tr-TR')}
        </Text>
        <Text variant="caption" color="tertiary" numberOfLines={1}>
          {relativeTime(item.minutesAgo)}
        </Text>
      </View>

      <Text variant="cardTitle" color="bright" numberOfLines={2} style={styles.headline}>
        {item.headline}
      </Text>
      <Text variant="caption" color="secondary" numberOfLines={2} style={styles.body}>
        {item.body}
      </Text>
    </InteractiveCard>
  );
});

NewsCard.displayName = 'NewsCard';

const styles = StyleSheet.create({
  head: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconWell: {
    width: 24,
    height: 24,
    borderRadius: radii.xs,
    borderWidth: StyleSheet.hairlineWidth * 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.xs,
  },
  category: {
    flex: 1,
    fontWeight: '700',
    letterSpacing: 1,
  },
  headline: {
    marginTop: spacing.sm,
    // Tighter than the default so a two-line headline stays a block.
    lineHeight: 20,
  },
  body: {
    marginTop: spacing.xxs,
    lineHeight: 15,
    color: palette.neutral.subtle,
  },
});
