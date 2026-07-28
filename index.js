/**
 * PUSU — entry point.
 *
 * `registerRootComponent` calls AppRegistry.registerComponent('main', ...)
 * and additionally sets up the Expo Go / dev-client environment, so this is
 * the entry that has to be used rather than a bare AppRegistry call.
 */
import {registerRootComponent} from 'expo';
import App from './App';

registerRootComponent(App);
