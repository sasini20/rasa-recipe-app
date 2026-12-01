import React from 'react';
import type {AuthStackScreenProps} from '../../app/navigation/types';
import {AppButton} from '../../shared/components/AppButton';
import {PlaceholderScreen} from '../../shared/components/PlaceholderScreen';

export function RegisterScreen({navigation}: AuthStackScreenProps<'Register'>) {
  return (
    <PlaceholderScreen title="Register">
      <AppButton
        label="Back to Login"
        onPress={() => navigation.navigate('Login')}
      />
    </PlaceholderScreen>
  );
}