import React from 'react';
import {StyleSheet, TouchableOpacity} from 'react-native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import Feather from 'react-native-vector-icons/Feather';
import {LoginScreen} from '../../features/auth/LoginScreen';
import {RegisterScreen} from '../../features/auth/RegisterScreen';
import {WelcomeScreen} from '../../features/auth/WelcomeScreen';
import {toggleTheme} from '../../features/theme/themeSlice';
import {MIN_TOUCH_TARGET, radius, useTheme} from '../../shared/theme';
import {useAppDispatch} from '../hooks';
import type {AuthStackParamList} from './types';

const Stack = createNativeStackNavigator<AuthStackParamList>();

function RegisterHeaderRight() {
  const dispatch = useAppDispatch();
  const {mode, colors: themeColors} = useTheme();

  return (
    <TouchableOpacity
      style={[
        styles.headerThemeToggle,
        {
          backgroundColor: themeColors.badgeNeutralBg,
          borderColor: themeColors.border,
        },
      ]}
      onPress={() => dispatch(toggleTheme())}
      accessibilityRole="button"
      accessibilityLabel={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      hitSlop={{top: 4, bottom: 4, left: 4, right: 4}}
    >
      <Feather name={mode === 'dark' ? 'sun' : 'moon'} size={20} color={themeColors.primary} />
    </TouchableOpacity>
  );
}

export function AuthNavigator() {
  const {colors: themeColors} = useTheme();

  return (
    <Stack.Navigator
      initialRouteName="Welcome"
      screenOptions={{
        headerStyle: {backgroundColor: themeColors.surface},
        headerTintColor: themeColors.textPrimary,
        headerShadowVisible: false,
        contentStyle: {backgroundColor: themeColors.background},
      }}
    >
      <Stack.Screen name="Welcome" component={WelcomeScreen} options={{headerShown: false}} />
      <Stack.Screen name="Login" component={LoginScreen} options={{headerShown: false}} />
      <Stack.Screen
        name="Register"
        component={RegisterScreen}
        options={{
          title: 'Create Account',
          headerRight: RegisterHeaderRight,
        }}
      />
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  headerThemeToggle: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    borderRadius: radius.md,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
