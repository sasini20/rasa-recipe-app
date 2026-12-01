import React from 'react';
import {Text} from 'react-native';
import type {HomeStackScreenProps} from '../../app/navigation/types';
import {PlaceholderScreen} from '../../shared/components/PlaceholderScreen';
import {colors, typography} from '../../shared/theme';

export function DetailsScreen({route}: HomeStackScreenProps<'Details'>) {
  return (
    <PlaceholderScreen title="Details">
      <Text style={{...typography.body, color: colors.textSecondary}}>
        Recipe ID: {route.params.recipeId}
      </Text>
    </PlaceholderScreen>
  );
}