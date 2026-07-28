import type {ViewStyle} from 'react-native';

/**
 * `StyleSheet.absoluteFill` is a registered style ID, which cannot be spread
 * into a style object or handed to a prop typed as `ViewStyle`. This is the
 * plain-object equivalent for those cases.
 */
export const absoluteFill: ViewStyle = {
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
};
