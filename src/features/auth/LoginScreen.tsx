import React from 'react';
import type {AuthStackScreenProps} from '../../app/navigation/types';
import {AppButton} from '../../shared/components/AppButton';
import {PlaceholderScreen} from '../../shared/components/PlaceholderScreen';

export function LoginScreen({navigation}: AuthStackScreenProps<'Login'>) {
  return (
    <PlaceholderScreen title="Login">
      <AppButton
        label="Go to Register"
        onPress={() => navigation.navigate('Register')}
      />
    </PlaceholderScreen>
  );
}