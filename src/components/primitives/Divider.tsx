import React from 'react';
import {StyleSheet, View, type StyleProp, type ViewStyle} from 'react-native';
import {palette, spacing} from '@/theme';

export type DividerProps = {
  /** Insets the rule from both edges so it reads as a group separator. */
  inset?: number;
  /** Vertical breathing room around the rule. */
  gap?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
};

/** Hairline rule used between rows inside a card. */
export const Divider = ({
  inset = 0,
  gap = spacing.sm,
  color = palette.neutral.stroke,
  style,
}: DividerProps) => (
  <View
    style={[
      styles.rule,
      {marginHorizontal: inset, marginVertical: gap, backgroundColor: color},
      style,
    ]}
  />
);

const styles = StyleSheet.create({
  rule: {
    height: StyleSheet.hairlineWidth * 2,
    width: '100%',
  },
});
