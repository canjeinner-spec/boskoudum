// https://docs.expo.dev/guides/using-eslint/
const {defineConfig} = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*', 'node_modules/*', '.expo/*'],
  },
  {
    rules: {
      // The design system deliberately keeps tone-derived styles next to the
      // markup they colour; extracting them to a StyleSheet would hide which
      // token a surface is using.
      'react-native/no-inline-styles': 'off',

      // Reanimated's `useSharedValue` returns a deliberately mutable box, and
      // writing `.value` from a gesture worklet, an onLayout or an event
      // handler is its documented API. The React Compiler rule cannot model
      // that and flags every such write, so it is off project-wide.
      //
      // This does NOT license mutation during render: shared values are still
      // only ever written from callbacks, worklets and effects in this
      // codebase, which is what the rule would have enforced anyway.
      'react-hooks/immutability': 'off',
    },
  },
]);
