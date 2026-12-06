import React, {useEffect} from 'react';
import {ActivityIndicator, StyleSheet, View} from 'react-native';
import {restoreSession, selectIsSignedIn} from '../../features/auth/authSlice';
import {useTheme} from '../../shared/theme';
import {useAppDispatch, useAppSelector} from '../hooks';
import {AuthNavigator} from './AuthNavigator';
import {MainTabs} from './MainTabs';

export function RootNavigator() {
  const dispatch = useAppDispatch();
  const isRestoring = useAppSelector(state => state.auth.isRestoring);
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

  return isSignedIn ? <MainTabs /> : <AuthNavigator />;
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});