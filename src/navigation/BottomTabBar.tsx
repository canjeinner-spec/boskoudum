import React from 'react';
import {StyleSheet, View} from 'react-native';
import type {BottomTabBarProps} from '@react-navigation/bottom-tabs';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useDerivedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {GlassSurface, Icon, PressableScale} from '@/components';
import {palette, radius as radii, size as sizes, spacing, spring, timing} from '@/theme';
import {TABS, type TabRouteName} from './types';

/**
 * Floating bottom navigation.
 *
 * Glass plate lifted clear of the screen edge, five slots, active icon in
 * crimson neon and inactive in grey — exactly as the reference specifies.
 *
 * The active slot's glow and lift are driven by Reanimated rather than by
 * re-rendering on focus change, so switching tabs never drops a frame even
 * while the incoming screen is still mounting.
 */
export const BottomTabBar = ({state, navigation}: BottomTabBarProps) => {
  const insets = useSafeAreaInsets();

  return (
    <View
      pointerEvents="box-none"
      style={[styles.host, {paddingBottom: insets.bottom + sizes.tabBarFloat}]}>
      <View style={styles.shadow}>
        <GlassSurface intensity="chrome" radius={radii.xl} style={styles.plate}>
          {TABS.map((tab, index) => {
            const route = state.routes[index];
            const focused = state.index === index;

            return (
              <TabSlot
                key={tab.name}
                name={tab.name}
                label={tab.label}
                icon={tab.icon}
                focused={focused}
                onPress={() => {
                  const event = navigation.emit({
                    type: 'tabPress',
                    target: route?.key,
                    canPreventDefault: true,
                  });
                  if (!focused && !event.defaultPrevented) {
                    navigation.navigate(tab.name);
                  }
                }}
                onLongPress={() => {
                  navigation.emit({type: 'tabLongPress', target: route?.key});
                }}
              />
            );
          })}
        </GlassSurface>
      </View>
    </View>
  );
};

type TabSlotProps = {
  name: TabRouteName;
  label: string;
  icon: Parameters<typeof Icon>[0]['name'];
  focused: boolean;
  onPress: () => void;
  onLongPress: () => void;
};

const TabSlot = ({label, icon, focused, onPress, onLongPress}: TabSlotProps) => {
  // Springs on the way in (arriving feels responsive), eases on the way out
  // (leaving should not draw attention to itself).
  const progress = useDerivedValue(
    () => (focused ? withSpring(1, spring.standard) : withTiming(0, timing.fast)),
    [focused],
  );

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{translateY: progress.value * -2}, {scale: 1 + progress.value * 0.08}],
  }));

  const haloStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{scale: 0.6 + progress.value * 0.4}],
  }));

  const labelStyle = useAnimatedStyle(() => ({
    color: interpolateColor(
      progress.value,
      [0, 1],
      [palette.neutral.dim, palette.crimson.bright],
    ),
  }));

  return (
    <PressableScale
      accessibilityRole="tab"
      accessibilityState={{selected: focused}}
      accessibilityLabel={label}
      onPress={onPress}
      onLongPress={onLongPress}
      scaleTo={0.9}
      dimTo={1}
      rippleColor={palette.crimson.wash}
      radius={radii.md}
      style={styles.slot}>
      <View style={styles.iconWrap}>
        <Animated.View style={[styles.halo, haloStyle]} pointerEvents="none" />
        <Animated.View style={iconStyle}>
          <Icon
            name={icon}
            size={sizes.iconLg}
            color={focused ? palette.crimson.bright : palette.neutral.dim}
            glow={focused}
          />
        </Animated.View>
      </View>
      <Animated.Text
        numberOfLines={1}
        maxFontSizeMultiplier={1.2}
        style={[styles.label, labelStyle]}>
        {label.toLocaleUpperCase('tr-TR')}
      </Animated.Text>
    </PressableScale>
  );
};

const styles = StyleSheet.create({
  host: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: spacing.md,
  },
  // The plate clips its blur, so the drop shadow has to live one level up.
  shadow: {
    shadowColor: palette.black,
    shadowOffset: {width: 0, height: 12},
    shadowRadius: 28,
    shadowOpacity: 0.6,
    elevation: 20,
    borderRadius: radii.xl,
  },
  plate: {
    flexDirection: 'row',
    alignItems: 'center',
    height: sizes.tabBar,
    paddingHorizontal: spacing.xxs,
  },
  slot: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.md,
    paddingTop: 2,
  },
  iconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  halo: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    backgroundColor: palette.crimson.wash,
  },
  label: {
    marginTop: 3,
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
});
