import React from 'react';
import {StyleSheet} from 'react-native';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {ToastProvider} from '@/components';
import {GameProvider} from '@/data/GameProvider';
import {RootNavigator} from '@/navigation/RootNavigator';

/**
 * PUSU.
 *
 * Provider order matters: gesture handler has to be the outermost native
 * view, safe-area insets have to resolve before any screen measures itself,
 * and the toast host sits above both the game state and the navigator so a
 * toast raised from a screen still floats over pushed routes and sheets.
 */
const App = () => (
  <GestureHandlerRootView style={styles.root}>
    <SafeAreaProvider>
      <ToastProvider>
        <GameProvider>
          <RootNavigator />
        </GameProvider>
      </ToastProvider>
    </SafeAreaProvider>
  </GestureHandlerRootView>
);

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});

export default App;
