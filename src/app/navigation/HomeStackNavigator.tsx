import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {DetailsScreen} from '../../features/recipes/DetailsScreen';
import {HomeScreen} from '../../features/recipes/HomeScreen';
import {useTheme} from '../../shared/theme';
import type {HomeStackParamList} from './types';

const Stack = createNativeStackNavigator<HomeStackParamList>();

export function HomeStackNavigator() {
  const {colors: themeColors} = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {backgroundColor: themeColors.surface},
        headerTintColor: themeColors.textPrimary,
        headerShadowVisible: false,
        contentStyle: {backgroundColor: themeColors.background},
      }}>
      <Stack.Screen name="HomeList" component={HomeScreen} options={{headerShown: false}} />
      <Stack.Screen name="Details" component={DetailsScreen} options={{title: 'Recipe Details'}} />
    </Stack.Navigator>
  );
}