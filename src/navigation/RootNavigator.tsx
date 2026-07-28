import React from 'react';
import {NavigationContainer, type Theme as NavTheme} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {createBottomTabNavigator, type BottomTabBarProps} from '@react-navigation/bottom-tabs';
import {palette, typography} from '@/theme';
import {BottomTabBar} from './BottomTabBar';
import {TABS, type MainTabParamList, type RootStackParamList} from './types';

import {SplashScreen} from '@/screens/SplashScreen';
import {AuthScreen} from '@/screens/AuthScreen';
import {DashboardScreen} from '@/screens/DashboardScreen';
import {CrimesScreen} from '@/screens/CrimesScreen';
import {CityMapScreen} from '@/screens/CityMapScreen';
import {VenuesScreen} from '@/screens/VenuesScreen';
import {VenueDetailScreen} from '@/screens/VenueDetailScreen';
import {ResearchScreen} from '@/screens/ResearchScreen';
import {BlackMarketScreen} from '@/screens/BlackMarketScreen';
import {ProfileScreen} from '@/screens/ProfileScreen';
import {MoreScreen} from '@/screens/MoreScreen';

const RootStack = createNativeStackNavigator<RootStackParamList>();
const Tabs = createBottomTabNavigator<MainTabParamList>();

/**
 * Navigation theme.
 *
 * The container background matters more than it looks: it is what shows
 * through during a push transition, so anything other than the app's void
 * black produces a pale flash mid-gesture.
 */
const navigationTheme: NavTheme = {
  dark: true,
  colors: {
    primary: palette.crimson.base,
    background: palette.neutral.void,
    card: palette.neutral.surface,
    text: palette.neutral.text,
    border: palette.neutral.stroke,
    notification: palette.crimson.base,
  },
  fonts: {
    regular: {fontFamily: 'System', fontWeight: '400'},
    medium: {fontFamily: 'System', fontWeight: '500'},
    bold: {fontFamily: 'System', fontWeight: '700'},
    heavy: {fontFamily: 'System', fontWeight: '800'},
  },
};

/**
 * Defined at module scope: an inline arrow here would be a new component
 * type on every render, which remounts the tab bar and kills its animations.
 */
const renderTabBar = (props: BottomTabBarProps) => <BottomTabBar {...props} />;

const MainTabs = () => (
  <Tabs.Navigator
    tabBar={renderTabBar}
    screenOptions={{
      headerShown: false,
      // Screens draw their own background and sit under the floating bar.
      sceneStyle: {backgroundColor: palette.neutral.void},
      // Detaching keeps memory flat; the dashboard and map are heavy scenes.
      lazy: true,
      // 'shift' translates and cross-fades the whole scene at the same time
      // as the incoming screen mounts, which is where tab-switch stutter
      // comes from. A plain fade composites one layer instead.
      animation: 'fade',
    }}>
    <Tabs.Screen name="Dashboard" component={DashboardScreen} />
    <Tabs.Screen name="Crimes" component={CrimesScreen} />
    <Tabs.Screen name="City" component={CityMapScreen} />
    <Tabs.Screen name="Venues" component={VenuesScreen} />
    <Tabs.Screen name="More" component={MoreScreen} />
  </Tabs.Navigator>
);

export const RootNavigator = () => (
  <NavigationContainer theme={navigationTheme}>
    <RootStack.Navigator
      initialRouteName="Splash"
      screenOptions={{
        headerShown: false,
        contentStyle: {backgroundColor: palette.neutral.void},
        // Native push/pop: the interactive back-swipe and its rubber-band
        // are what a JS-driven stack cannot reproduce convincingly.
        animation: 'slide_from_right',
        gestureEnabled: true,
        fullScreenGestureEnabled: true,
      }}>
      <RootStack.Screen
        name="Splash"
        component={SplashScreen}
        options={{animation: 'fade', gestureEnabled: false}}
      />
      <RootStack.Screen
        name="Auth"
        component={AuthScreen}
        options={{animation: 'fade', gestureEnabled: false}}
      />
      <RootStack.Screen
        name="Main"
        component={MainTabs}
        options={{animation: 'fade', gestureEnabled: false}}
      />
      <RootStack.Screen name="VenueDetail" component={VenueDetailScreen} />
      <RootStack.Screen name="Research" component={ResearchScreen} />
      <RootStack.Screen name="BlackMarket" component={BlackMarketScreen} />
      <RootStack.Screen name="Profile" component={ProfileScreen} />
    </RootStack.Navigator>
  </NavigationContainer>
);

export {TABS, navigationTheme, typography as navigationTypography};
