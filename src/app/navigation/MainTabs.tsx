import React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {FavouritesScreen} from '../../features/favourites/FavouritesScreen';
import {colors} from '../../shared/theme';
import {HomeStackNavigator} from './HomeStackNavigator';
import type {MainTabParamList} from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

export function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
      }}>
      <Tab.Screen
        name="HomeTab"
        component={HomeStackNavigator}
        options={{title: 'Home'}}
      />
      <Tab.Screen
        name="FavouritesTab"
        component={FavouritesScreen}
        options={{title: 'Favourites', headerShown: true}}
      />
    </Tab.Navigator>
  );
}