import React from 'react';
import {AuthNavigator} from './AuthNavigator';
import {MainTabs} from './MainTabs';

// TEMPORARY: replaced by real auth state (Redux) in the auth commit.
// Flip to true to preview the tabs.
const isSignedIn = false;

export function RootNavigator() {
  return isSignedIn ? <MainTabs /> : <AuthNavigator />;
}