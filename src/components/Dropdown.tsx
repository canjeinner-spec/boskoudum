import React from 'react';
import {StyleSheet, View, type StyleProp, type ViewStyle} from 'react-native';
import Animated, {useAnimatedStyle, useDerivedValue, withTiming} from 'react-native-reanimated';
import {palette, radius as radii, size as sizes, spacing, timing, toneRamp, type Tone} from '@/theme';
import {BottomSheet} from './BottomSheet';
import {Divider} from './primitives/Divider';
import {Icon, type IconName} from './primitives/Icon';
import {PressableScale} from './primitives/PressableScale';
import {Text} from './primitives/Text';

export type DropdownOption<T extends string> = {
  value: T;
  label: string;
  caption?: string;
  icon?: IconName;
};

export type DropdownProps<T extends string> = {
  options: readonly DropdownOption<T>[];
  value: T;
  onChange: (value: T) => void;
  label?: string;
  placeholder?: string;
  tone?: Tone;
  /** Sheet title. Defaults to `label`. */
  title?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * Dropdown.
 *
 * Opens a bottom sheet rather than an anchored popover: on a phone a
 * floating menu near the bottom of the screen ends up under the thumb, and
 * the sheet is also the pattern both platforms use natively.
 */
export const Dropdown = <T extends string>({
  options,
  value,
  onChange,
  label,
  placeholder = 'Seç',
  tone = 'crimson',
  title,
  disabled,
  style,
}: DropdownProps<T>) => {
  const [open, setOpen] = React.useState(false);
  const ramp = toneRamp(tone);
  const selected = options.find(option => option.value === value);

  const rotation = useDerivedValue(() => withTiming(open ? 1 : 0, timing.fast), [open]);
  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{rotate: `${rotation.value * 180}deg`}],
  }));

  return (
    <View style={style}>
      {label ? (
        <Text variant="sectionLabel" color="tertiary" uppercase style={styles.label}>
          {label}
        </Text>
      ) : null}

      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={label ?? placeholder}
        accessibilityValue={{text: selected?.label}}
        accessibilityState={{disabled, expanded: open}}
        disabled={disabled}
        onPress={() => setOpen(true)}
        scaleTo={0.98}
        radius={radii.sm}
        style={styles.trigger}>
        {selected?.icon ? (
          <Icon name={selected.icon} size={18} color={ramp.bright} style={styles.triggerIcon} />
        ) : null}
        <Text
          variant="body"
          color={selected ? 'primary' : 'tertiary'}
          numberOfLines={1}
          style={styles.triggerLabel}>
          {selected?.label ?? placeholder}
        </Text>
        <Animated.View style={chevronStyle}>
          <Icon name="chevronDown" size={18} color={palette.neutral.dim} />
        </Animated.View>
      </PressableScale>

      <BottomSheet
        visible={open}
        onClose={() => setOpen(false)}
        title={title ?? label ?? placeholder}
        height={Math.min(0.8, 0.24 + options.length * 0.09)}>
        {options.map((option, i) => {
          const active = option.value === value;
          return (
            <View key={option.value}>
              <PressableScale
                accessibilityRole="menuitem"
                accessibilityState={{selected: active}}
                accessibilityLabel={option.label}
                onPress={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                scaleTo={0.98}
                radius={radii.sm}
                style={styles.option}>
                {option.icon ? (
                  <View
                    style={[
                      styles.optionIcon,
                      {backgroundColor: active ? ramp.wash : palette.neutral.raised},
                    ]}>
                    <Icon
                      name={option.icon}
                      size={18}
                      color={active ? ramp.bright : palette.neutral.subtle}
                    />
                  </View>
                ) : null}
                <View style={styles.optionBody}>
                  <Text variant="body" color={active ? 'bright' : 'primary'} numberOfLines={1}>
                    {option.label}
                  </Text>
                  {option.caption ? (
                    <Text variant="caption" color="tertiary" numberOfLines={1} style={styles.optionCaption}>
                      {option.caption}
                    </Text>
                  ) : null}
                </View>
                {active ? <Icon name="check" size={18} color={ramp.bright} /> : null}
              </PressableScale>
              {i < options.length - 1 ? <Divider gap={0} /> : null}
            </View>
          );
        })}
      </BottomSheet>
    </View>
  );
};

const styles = StyleSheet.create({
  label: {
    marginBottom: spacing.xs,
  },
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    height: sizes.input,
    paddingHorizontal: spacing.md,
    borderRadius: radii.sm,
    backgroundColor: palette.neutral.card,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: palette.neutral.stroke,
  },
  triggerIcon: {
    marginRight: spacing.sm,
  },
  triggerLabel: {
    flex: 1,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  optionIcon: {
    width: 36,
    height: 36,
    borderRadius: radii.xs,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  optionBody: {
    flex: 1,
  },
  optionCaption: {
    marginTop: 2,
  },
});
