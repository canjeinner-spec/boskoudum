import React from 'react';
import type {StyleProp, TextStyle} from 'react-native';
import {Text, type TextColor} from './primitives/Text';
import {useCountdown} from '@/hooks/useCountdown';

export type CountdownLabelProps = {
  /** Epoch ms. */
  endsAt?: number;
  color?: TextColor;
  /** Rendered once the deadline passes. */
  doneLabel?: string;
  style?: StyleProp<TextStyle>;
};

/**
 * A ticking timer, isolated as a leaf.
 *
 * The countdown re-renders once a second, so it has to be the smallest
 * possible subtree — otherwise every card that shows a timer rebuilds its
 * whole tree every second, which on a screen with five of them is a
 * measurable share of the frame budget.
 *
 * Anything else that depends on the deadline (a progress fill, say) should
 * be driven on the UI thread instead of re-rendering with this.
 */
export const CountdownLabel = React.memo(
  ({endsAt, color = 'secondary', doneLabel = 'HAZIR', style}: CountdownLabelProps) => {
    const countdown = useCountdown(endsAt);

    return (
      <Text variant="timer" color={color} style={style}>
        {countdown.done ? doneLabel : countdown.label}
      </Text>
    );
  },
);

CountdownLabel.displayName = 'CountdownLabel';
