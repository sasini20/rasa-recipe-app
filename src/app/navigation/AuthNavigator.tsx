import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {LoginScreen} from '../../features/auth/LoginScreen';
import {RegisterScreen} from '../../features/auth/RegisterScreen';
import {WelcomeScreen} from '../../features/auth/WelcomeScreen';
import {useTheme} from '../../shared/theme';
import type {AuthStackParamList} from './types';

const Stack = createNativeStackNavigator<AuthStackParamList>();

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
        options={{title: 'Create Account'}}
      />
    </Stack.Navigator>
  );
}
