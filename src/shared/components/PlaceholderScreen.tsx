import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {spacing, typography, useTheme} from '../theme';

type Props = {
  title: string;
  children?: React.ReactNode;
};

export function PlaceholderScreen({title, children}: Props) {
  const {colors: themeColors} = useTheme();

  return (
    <View style={[styles.container, {backgroundColor: themeColors.background}]}>
      <Text accessibilityRole="header" style={[styles.title, {color: themeColors.textPrimary}]}>
        {title}
      </Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  title: {...typography.title},
});
