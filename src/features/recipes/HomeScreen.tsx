import React from 'react';
import type {HomeStackScreenProps} from '../../app/navigation/types';
import {AppButton} from '../../shared/components/AppButton';
import {PlaceholderScreen} from '../../shared/components/PlaceholderScreen';

export function HomeScreen({navigation}: HomeStackScreenProps<'HomeList'>) {
  return (
    <PlaceholderScreen title="Home">
      <AppButton
        label="Open sample recipe"
        onPress={() => navigation.navigate('Details', {recipeId: 1})}
      />
    </PlaceholderScreen>
  );
}