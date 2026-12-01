import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {DetailsScreen} from '../../features/recipes/DetailsScreen';
import {HomeScreen} from '../../features/recipes/HomeScreen';
import type {HomeStackParamList} from './types';

const Stack = createNativeStackNavigator<HomeStackParamList>();

export function HomeStackNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="HomeList" component={HomeScreen} options={{title: 'Ceylon Spice'}} />
      <Stack.Screen name="Details" component={DetailsScreen} options={{title: 'Recipe'}} />
    </Stack.Navigator>
  );
}