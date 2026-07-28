import React from 'react';
import {StyleSheet, View, type StyleProp, type ViewStyle} from 'react-native';
import {palette, spacing} from '@/theme';
import {Icon} from './primitives/Icon';
import {PressableScale} from './primitives/PressableScale';
import {Text} from './primitives/Text';

export type SectionHeaderProps = {
  title: string;
  /** Right-hand affordance — "TÜMÜNÜ GÖR ›", "Görevleri Gör". */
  action?: {label: string; onPress: () => void};
  style?: StyleProp<ViewStyle>;
};

/**
 * The uppercase eyebrow that opens each section — "SON OLAYLAR",
 * "HIZLI AKSİYONLAR", "YÖNETİM".
 */
export const SectionHeader = ({title, action, style}: SectionHeaderProps) => (
  <View style={[styles.row, style]}>
    <Text variant="sectionLabel" color="tertiary" uppercase style={styles.title} numberOfLines={1}>
      {title}
    </Text>
    {action ? (
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={action.label}
        onPress={action.onPress}
        scaleTo={0.95}
        dimTo={0.6}
        rippleColor={null}
        style={styles.action}>
        <Text variant="caption" color="secondary" uppercase numberOfLines={1}>
          {action.label}
        </Text>
        <Icon name="forward" size={12} color={palette.neutral.dim} style={styles.chevron} />
      </PressableScale>
    ) : null}
  </View>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  title: {
    flex: 1,
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: spacing.sm,
  },
  chevron: {
    marginLeft: 2,
  },
});
