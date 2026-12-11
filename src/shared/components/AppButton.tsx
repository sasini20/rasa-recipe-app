import React from 'react';
import {Pressable, StyleSheet, Text} from 'react-native';
import {MIN_TOUCH_TARGET, radius, spacing, typography, useTheme} from '../theme';

type Props = {
  label: string;
  accessibilityLabel?: string;
  onPress: () => void;
};

export function AppButton({label, accessibilityLabel = label, onPress}: Props) {
  const {colors: themeColors} = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({pressed}) => [
        styles.button,
        {
          backgroundColor: pressed ? themeColors.primaryDark : themeColors.primary,
        },
      ]}
    >
      <Text style={[styles.label, {color: themeColors.onPrimary}]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {...typography.heading},
});
