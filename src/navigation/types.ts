import type {NavigatorScreenParams} from '@react-navigation/native';
import type {IconName} from '@/components';

/** Screens reachable from anywhere, stacked above the tab bar. */
export type RootStackParamList = {
  Splash: undefined;
  Auth: undefined;
  Main: NavigatorScreenParams<MainTabParamList>;
  VenueDetail: {venueId: string};
  Research: undefined;
  BlackMarket: undefined;
  Profile: {playerId?: string} | undefined;
};

/** The five bottom-navigation destinations. */
export type MainTabParamList = {
  Dashboard: undefined;
  Crimes: undefined;
  City: undefined;
  Venues: undefined;
  More: undefined;
};

export type TabRouteName = keyof MainTabParamList;

export type TabDescriptor = {
  name: TabRouteName;
  label: string;
  icon: IconName;
};

/**
 * Tab order and labels, matching the reference exactly. Kept here rather
 * than inline in the navigator so the tab bar and the navigator can never
 * disagree about what the five slots are.
 */
export const TABS: readonly TabDescriptor[] = [
  {name: 'Dashboard', label: 'Ana Sayfa', icon: 'home'},
  {name: 'Crimes', label: 'Suçlar', icon: 'crime'},
  {name: 'City', label: 'Şehir', icon: 'city'},
  {name: 'Venues', label: 'Mekanlar', icon: 'venue'},
  {name: 'More', label: 'Daha Fazlası', icon: 'more'},
];

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
