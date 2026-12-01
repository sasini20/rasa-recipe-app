import React from 'react';
import {Pressable, StyleSheet, Text} from 'react-native';
import {colors, MIN_TOUCH_TARGET, radius, spacing, typography} from '../theme';

type Props = {
  label: string;
  onPress: () => void;
};

export function AppButton({label, onPress}: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({pressed}) => [styles.button, pressed && styles.pressed]}>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {backgroundColor: colors.primaryDark},
  label: {...typography.heading, color: colors.surface},
});