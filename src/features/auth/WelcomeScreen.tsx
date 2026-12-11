import React from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import type {AuthStackScreenProps} from '../../app/navigation/types';
import {AppButton} from '../../shared/components/AppButton';
import {MIN_TOUCH_TARGET, radius, spacing, typography, useTheme} from '../../shared/theme';

export function WelcomeScreen({navigation}: AuthStackScreenProps<'Welcome'>) {
  const {colors: themeColors} = useTheme();

  return (
    <View style={[styles.container, {backgroundColor: themeColors.background}]}>
      <View style={styles.content}>
        <View
          style={[
            styles.heroCard,
            {
              backgroundColor: themeColors.surfaceElevated,
              borderColor: themeColors.border,
            },
          ]}
        >
          <View style={styles.emblem}>
            <View style={[styles.emblemHalo, {backgroundColor: themeColors.badgeBg}]} />
            <View
              style={[
                styles.emblemDisc,
                {
                  backgroundColor: themeColors.surface,
                  borderColor: themeColors.border,
                },
              ]}
            >
              <Feather name="coffee" size={38} color={themeColors.primary} />
            </View>
            <View
              style={[styles.emblemSpark, styles.sparkTop, {backgroundColor: themeColors.primary}]}
            />
            <View
              style={[
                styles.emblemSpark,
                styles.sparkBottom,
                {backgroundColor: themeColors.border},
              ]}
            />
          </View>
          <Text style={[styles.brand, {color: themeColors.textPrimary}]}>Ceylon Spice</Text>
          <Text style={[styles.tagline, {color: themeColors.textSecondary}]}>
            A little inspiration for every meal.
          </Text>

          <View style={styles.highlights}>
            <View style={styles.highlightRow}>
              <View style={[styles.highlightIcon, {backgroundColor: themeColors.badgeBg}]}>
                <Feather name="globe" size={15} color={themeColors.primary} />
              </View>
              <Text style={[styles.highlightText, {color: themeColors.textPrimary}]}>
                Sri Lankan favourites & global flavours
              </Text>
            </View>
            <View style={styles.highlightRow}>
              <View style={[styles.highlightIcon, {backgroundColor: themeColors.badgeBg}]}>
                <Feather name="heart" size={15} color={themeColors.primary} />
              </View>
              <Text style={[styles.highlightText, {color: themeColors.textPrimary}]}>
                Keep your favourite recipes offline
              </Text>
            </View>
            <View style={styles.highlightRow}>
              <View style={[styles.highlightIcon, {backgroundColor: themeColors.badgeBg}]}>
                <Feather name="moon" size={15} color={themeColors.primary} />
              </View>
              <Text style={[styles.highlightText, {color: themeColors.textPrimary}]}>
                Make it yours with Dark Mode
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.actions}>
          <AppButton
            label="Get Started"
            accessibilityLabel="Get started and sign in"
            onPress={() => navigation.navigate('Login')}
          />
          <TouchableOpacity
            style={[
              styles.secondaryButton,
              {
                backgroundColor: themeColors.surface,
                borderColor: themeColors.border,
              },
            ]}
            onPress={() => navigation.navigate('Register')}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel="Create an account"
          >
            <Text style={[styles.secondaryButtonText, {color: themeColors.primary}]}>
              Create an Account
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  content: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },
  heroCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
  emblem: {
    width: 96,
    height: 96,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  emblemHalo: {
    position: 'absolute',
    width: 92,
    height: 92,
    borderRadius: 46,
  },
  emblemDisc: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  emblemSpark: {
    position: 'absolute',
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  sparkTop: {
    top: 8,
    right: 12,
  },
  sparkBottom: {
    bottom: 8,
    left: 12,
  },
  brand: {
    ...typography.title,
    fontSize: 28,
    marginBottom: spacing.xs,
  },
  tagline: {
    ...typography.body,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  highlights: {
    alignSelf: 'stretch',
    gap: spacing.sm,
  },
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  highlightIcon: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  highlightText: {
    ...typography.caption,
    flex: 1,
    fontWeight: '600',
  },
  actions: {
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  secondaryButton: {
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    ...typography.body,
    fontWeight: '700',
  },
});
