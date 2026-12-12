import React from 'react';
import {
  ImageBackground,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Feather from 'react-native-vector-icons/Feather';
import type {AuthStackScreenProps} from '../../app/navigation/types';
import {MIN_TOUCH_TARGET, radius, spacing, typography, useTheme} from '../../shared/theme';
import {useAppDispatch} from '../../app/hooks';
import {toggleTheme} from '../../features/theme/themeSlice';

export function WelcomeScreen({navigation}: AuthStackScreenProps<'Welcome'>) {
  const {mode, colors: themeColors} = useTheme();
  const dispatch = useAppDispatch();
  const insets = useSafeAreaInsets();
  const isDark = mode === 'dark';

  const handleToggleTheme = () => {
    dispatch(toggleTheme());
  };

  const backgroundImageSource = require('../../assets/welcome-bg.png');

  return (
    <ImageBackground
      source={backgroundImageSource}
      style={styles.container}
      resizeMode="cover"
      onError={() => {
        // Silently handle image load errors - fallback to solid background
      }}>
      <View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          isDark ? styles.washDark : styles.washLight,
        ]}
      />

      <View
        style={[
          styles.contentLayout,
          {paddingBottom: Math.max(insets.bottom, 14)},
        ]}>
        {/* Minimal Top-Right Theme Toggle */}
        <View style={[styles.topBar, {paddingTop: insets.top + spacing.sm}]}>
          <TouchableOpacity
            style={[
              styles.themeToggle,
              isDark ? styles.themeToggleDark : styles.themeToggleLight,
              {borderColor: themeColors.border},
            ]}
            onPress={handleToggleTheme}
            hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel={`Switch to ${isDark ? 'light' : 'dark'} mode`}>
            <Feather
              name={isDark ? 'sun' : 'moon'}
              size={20}
              color={themeColors.primary}
            />
          </TouchableOpacity>
        </View>

        {/* Centered Editorial Brand & Hero Stack in Open Middle Canvas */}
        <View style={styles.heroSection}>
          {/* Wordmark + Tagline */}
          <View style={styles.brandBlock}>
            <Text style={[styles.brandWordmark, {color: themeColors.textPrimary}]}>
              Ceylon <Text style={{color: themeColors.primary}}>Spice</Text>
            </Text>
            <Text style={[styles.brandTagline, {color: themeColors.textSecondary}]}>
              COOK · SAVOUR · SHARE
            </Text>
          </View>

          {/* Main Headline */}
          <Text style={[styles.headline, {color: themeColors.textPrimary}]}>
            Discover Flavours Worth Savouring
          </Text>

          {/* Concise Subtitle */}
          <Text style={[styles.subtitle, {color: themeColors.textSecondary}]}>
            Explore authentic Sri Lankan &amp; global recipes, save favourites, and cook anytime.
          </Text>

          {/* Compact Single-Line Feature Row */}
          <View
            style={[
              styles.featureRow,
              isDark ? styles.featureRowDark : styles.featureRowLight,
              {borderColor: themeColors.border},
            ]}>
            <View style={styles.featureItem}>
              <Feather name="globe" size={12} color={themeColors.primary} />
              <Text style={[styles.featureText, {color: themeColors.textPrimary}]} numberOfLines={1}>
                Sri Lankan
              </Text>
            </View>
            <Text style={[styles.featureDot, {color: themeColors.textSecondary}]}>•</Text>
            <View style={styles.featureItem}>
              <Feather name="clock" size={12} color={themeColors.primary} />
              <Text style={[styles.featureText, {color: themeColors.textPrimary}]} numberOfLines={1}>
                Quick {'<'} 30m
              </Text>
            </View>
            <Text style={[styles.featureDot, {color: themeColors.textSecondary}]}>•</Text>
            <View style={styles.featureItem}>
              <Feather name="heart" size={12} color={themeColors.primary} />
              <Text style={[styles.featureText, {color: themeColors.textPrimary}]} numberOfLines={1}>
                Offline Ready
              </Text>
            </View>
          </View>

          <View style={styles.actionSpacer} />

          {/* Cohesive Tactile Button Pair Above Clay Pots */}
          <View style={styles.actions}>
            <TouchableOpacity
              style={[
                styles.primaryButton,
                {
                  backgroundColor: themeColors.primary,
                  shadowColor: themeColors.primary,
                },
              ]}
              onPress={() => navigation.navigate('Login')}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel="Get started and sign in">
              <Text style={[styles.primaryButtonText, {color: themeColors.onPrimary}]}>
                Get Started
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.secondaryButton,
                isDark ? styles.secondaryButtonDark : styles.secondaryButtonLight,
                {borderColor: themeColors.border},
              ]}
              onPress={() => navigation.navigate('Register')}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="Create an account">
              <Text style={[styles.secondaryButtonText, {color: themeColors.textPrimary}]}>
                Create an Account
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Subtle Bottom Micro-Tagline */}
        <View style={styles.footer}>
          <View
            style={[
              styles.footerPill,
              isDark ? styles.footerPillDark : styles.footerPillLight,
              {borderColor: themeColors.border},
            ]}>
            <Text style={[styles.footerText, {color: themeColors.textSecondary}]}>
              Fresh spices, timeless traditions
            </Text>
          </View>
        </View>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  washLight: {
    backgroundColor: 'rgba(255, 249, 245, 0.22)',
  },
  washDark: {
    backgroundColor: 'rgba(14, 11, 10, 0.52)',
  },
  contentLayout: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  themeToggle: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    borderRadius: MIN_TOUCH_TARGET / 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  themeToggleLight: {
    backgroundColor: 'rgba(255, 251, 247, 0.8)',
  },
  themeToggleDark: {
    backgroundColor: 'rgba(24, 19, 17, 0.78)',
  },
  heroSection: {
    flex: 1,
    marginTop: 20,
    alignItems: 'center',
    gap: 10,
  },
  brandBlock: {
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: 2,
  },
  brandWordmark: {
    ...typography.title,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '800',
    letterSpacing: -0.3,
    textAlign: 'center',
  },
  brandTagline: {
    ...typography.caption,
    fontSize: 11.5,
    fontWeight: '700',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  headline: {
    ...typography.title,
    fontSize: 26,
    lineHeight: 32,
    marginTop: 24,
    fontWeight: '700',
    textAlign: 'center',
  },
  subtitle: {
    ...typography.body,
    fontSize: 14,
    lineHeight: 20,
    maxWidth: 310,
    textAlign: 'center',
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  featureRowLight: {
    backgroundColor: 'rgba(255, 251, 247, 0.7)',
  },
  featureRowDark: {
    backgroundColor: 'rgba(24, 19, 17, 0.72)',
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  featureText: {
    ...typography.caption,
    fontSize: 12,
    fontWeight: '600',
  },
  featureDot: {
    fontSize: 12,
    fontWeight: '700',
    opacity: 0.7,
  },
  actionSpacer: {
    flexGrow: 1,
    maxHeight: spacing.md,
  },
  actions: {
    width: '100%',
    gap: 10,
    marginTop: spacing.xs,
  },
  primaryButton: {
    width: '100%',
    height: 50,
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: {width: 0, height: 6},
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 5,
  },
  primaryButtonText: {
    ...typography.body,
    fontWeight: '700',
  },
  secondaryButton: {
    width: '100%',
    height: MIN_TOUCH_TARGET,
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: 16,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonLight: {
    backgroundColor: 'rgba(255, 251, 247, 0.72)',
  },
  secondaryButtonDark: {
    backgroundColor: 'rgba(24, 19, 17, 0.78)',
  },
  secondaryButtonText: {
    ...typography.body,
    fontWeight: '700',
  },
  footer: {
    marginTop: 'auto',
    alignItems: 'center',
  },
  footerPill: {
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: radius.lg,
  },
  footerPillLight: {
    backgroundColor: 'rgba(255, 251, 247, 0.72)',
  },
  footerPillDark: {
    backgroundColor: 'rgba(24, 19, 17, 0.72)',
    borderWidth: 1,
  },
  footerText: {
    ...typography.caption,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.4,
    textAlign: 'center',
  },
});
