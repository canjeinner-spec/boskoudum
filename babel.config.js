module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      [
        'module-resolver',
        {
          root: ['./'],
          extensions: [
            '.ios.tsx',
            '.android.tsx',
            '.tsx',
            '.ios.ts',
            '.android.ts',
            '.ts',
            '.json',
          ],
          alias: {
            '@': './src',
          },
        },
      ],
      // Reanimated 4 ships its worklet transform in react-native-worklets.
      // This plugin has to stay last in the list.
      'react-native-worklets/plugin',
    ],
  };
};
