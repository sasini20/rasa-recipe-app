import React from 'react';
import {ActivityIndicator} from 'react-native';
import {Provider} from 'react-redux';
import TestRenderer, {act} from 'react-test-renderer';
import {createAppStore} from '../../../app/store';
import {LoginScreen} from '../LoginScreen';

describe('LoginScreen', () => {
  it('keeps the Sign In button disabled with an in-button spinner while submitting', () => {
    const store = createAppStore({
      auth: {
        user: null,
        isRestoring: false,
        restoreError: null,
        isSubmitting: true,
        error: null,
      },
    });
    let renderer!: TestRenderer.ReactTestRenderer;

    act(() => {
      renderer = TestRenderer.create(
        <Provider store={store}>
          <LoginScreen
            navigation={{navigate: jest.fn(), goBack: jest.fn()} as never}
            route={{key: 'Login', name: 'Login'} as never}
          />
        </Provider>,
      );
    });

    const signInButton = renderer.root.findByProps({accessibilityLabel: 'Signing in'});
    expect(signInButton.props.disabled).toBe(true);
    expect(signInButton.findByType(ActivityIndicator).props.color).toBeTruthy();
    expect(signInButton.findByProps({children: 'Sign In'})).toBeTruthy();

    act(() => renderer.unmount());
  });
});
