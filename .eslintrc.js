module.exports = {
  root: true,
  extends: '@react-native',
  rules: {
    // The design system deliberately keeps inline tone-derived styles next
    // to the markup they colour; extracting them to StyleSheet would hide
    // which token a surface is using.
    'react-native/no-inline-styles': 'off',
  },
};
