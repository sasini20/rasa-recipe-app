import React, {useEffect} from 'react';
import {ActivityIndicator, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {restoreSession, selectIsSignedIn} from '../../features/auth/authSlice';
import Feather from 'react-native-vector-icons/Feather';
import {MIN_TOUCH_TARGET, spacing, typography, useTheme} from '../../shared/theme';
import {useAppDispatch, useAppSelector} from '../hooks';
import {AuthNavigator} from './AuthNavigator';
import {MainTabs} from './MainTabs';

export function RootNavigator() {
  const dispatch = useAppDispatch();
  const isRestoring = useAppSelector(state => state.auth.isRestoring);
  const restoreError = useAppSelector(state => state.auth.restoreError);
  const isSignedIn = useAppSelector(selectIsSignedIn);
  const {colors: themeColors} = useTheme();

  // On app start, check Keychain for a saved token and restore the session.
  useEffect(() => {
    dispatch(restoreSession());
  }, [dispatch]);

  if (isRestoring) {
    return (
      <View style={[styles.center, {backgroundColor: themeColors.background}]}>
        <ActivityIndicator size="large" color={themeColors.primary} />
      </View>
    );
  }

  if (restoreError) {
    return (
      <View style={[styles.center, styles.errorContainer, {backgroundColor: themeColors.background}]}>
        <Feather name="wifi-off" size={32} color={themeColors.textSecondary} />
        <Text style={[styles.errorText, {color: themeColors.textPrimary}]}>
          We couldn't verify your saved session. Please try again.
        </Text>
        <TouchableOpacity
          style={[styles.retryButton, {backgroundColor: themeColors.primary}]}
          onPress={() => dispatch(restoreSession())}
          accessibilityRole="button"
          accessibilityLabel="Retry session check"
        >
          <Text style={[styles.retryText, {color: themeColors.onPrimary}]}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return isSignedIn ? <MainTabs /> : <AuthNavigator />;
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorContainer: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  errorText: {
    ...typography.body,
    textAlign: 'center',
  },
  retryButton: {
    minHeight: MIN_TOUCH_TARGET,
    minWidth: MIN_TOUCH_TARGET,
    paddingHorizontal: spacing.xl,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryText: {
    ...typography.body,
    fontWeight: '700',
  },
});