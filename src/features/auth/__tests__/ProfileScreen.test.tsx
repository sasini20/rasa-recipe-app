import React from 'react';
import {Provider} from 'react-redux';
import TestRenderer, {act} from 'react-test-renderer';
import {createAppStore} from '../../../app/store';
import {ProfileScreen} from '../ProfileScreen';
import * as authApi from '../authApi';
import * as profileStorage from '../profileStorage';
import * as secureToken from '../secureToken';

jest.mock('../authApi', () => ({
  ...jest.requireActual('../authApi'),
  getCurrentUser: jest.fn(),
  updatePassword: jest.fn(),
  updateProfile: jest.fn(),
  verifyCredentials: jest.fn(),
}));
jest.mock('../profileStorage', () => ({
  ...jest.requireActual('../profileStorage'),
  saveProfileOverride: jest.fn(),
}));
jest.mock('../secureToken', () => ({
  ...jest.requireActual('../secureToken'),
  getToken: jest.fn(),
}));

const user = {
  id: 7,
  username: 'testchef',
  email: 'chef@example.com',
  firstName: 'Test',
  lastName: 'Chef',
  image: 'https://example.com/avatar.jpg',
};

function renderProfile() {
  const store = createAppStore({
    auth: {
      user,
      isRestoring: false,
      restoreError: null,
      isSubmitting: false,
      error: null,
    },
    favourites: {items: []},
    theme: {mode: 'dark'},
  });
  let renderer!: TestRenderer.ReactTestRenderer;
  act(() => {
    renderer = TestRenderer.create(
      <Provider store={store}>
        <ProfileScreen
          navigation={{navigate: jest.fn()} as never}
          route={{key: 'ProfileTab', name: 'ProfileTab'} as never}
        />
      </Provider>,
    );
  });
  return {renderer, store};
}

function getText(renderer: TestRenderer.ReactTestRenderer): string[] {
  const collect = (node: unknown): string[] => {
    if (typeof node === 'string') {
      return [node];
    }
    if (Array.isArray(node)) {
      return node.flatMap(collect);
    }
    if (node && typeof node === 'object' && 'children' in node) {
      return collect(node.children);
    }
    return [];
  };
  return collect(renderer.toJSON());
}

describe('ProfileScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (authApi.getCurrentUser as jest.Mock).mockResolvedValue(user);
    (authApi.updatePassword as jest.Mock).mockResolvedValue(undefined);
    (authApi.updateProfile as jest.Mock).mockResolvedValue(undefined);
    (authApi.verifyCredentials as jest.Mock).mockResolvedValue(undefined);
    (profileStorage.saveProfileOverride as jest.Mock).mockImplementation(() => undefined);
    (secureToken.getToken as jest.Mock).mockResolvedValue('secure-session-token');
  });

  it('displays account details and persists edited names', async () => {
    const {renderer, store} = renderProfile();
    const initialText = getText(renderer);
    expect(initialText).toContain('Test Chef');
    expect(initialText.join('')).toContain('@testchef');
    expect(initialText).toEqual(
      expect.arrayContaining(['chef@example.com', 'Recipe member', '0', 'Dark mode']),
    );
    expect(renderer.root.findByProps({accessibilityLabel: 'Switch to Light Mode'})).toBeTruthy();
    expect(renderer.root.findByProps({accessibilityLabel: 'Open Favourites'})).toBeTruthy();
    expect(renderer.root.findByProps({accessibilityLabel: 'Log Out'})).toBeTruthy();

    act(() => {
      renderer.root.findByProps({accessibilityLabel: 'Edit Profile'}).props.onPress();
    });
    act(() => {
      renderer.root.findByProps({accessibilityLabel: 'First name'}).props.onChangeText(' Ada ');
      renderer.root.findByProps({accessibilityLabel: 'Last name'}).props.onChangeText('Lovelace ');
    });

    await act(async () => {
      await renderer.root.findByProps({accessibilityLabel: 'Save Profile'}).props.onPress();
    });

    expect(authApi.updateProfile).toHaveBeenCalledWith(
      user.id,
      {firstName: 'Ada', lastName: 'Lovelace'},
      'secure-session-token',
    );
    expect(profileStorage.saveProfileOverride).toHaveBeenCalledWith(user.id, {
      firstName: 'Ada',
      lastName: 'Lovelace',
    });
    expect(store.getState().auth.user).toMatchObject({
      firstName: 'Ada',
      lastName: 'Lovelace',
    });
    expect(getText(renderer)).toContain('Ada Lovelace');
    act(() => renderer.unmount());
  });

  it('validates password fields and keeps password values out of Redux and MMKV', async () => {
    const {renderer, store} = renderProfile();
    act(() => {
      renderer.root.findByProps({accessibilityLabel: 'Change Password'}).props.onPress();
    });
    act(() => {
      renderer.root.findByProps({accessibilityLabel: 'Current password'}).props.onChangeText(
        'current-password',
      );
      renderer.root.findByProps({accessibilityLabel: 'New password'}).props.onChangeText('short');
      renderer.root.findByProps({accessibilityLabel: 'Confirm new password'}).props.onChangeText(
        'short',
      );
    });
    await act(async () => {
      await renderer.root.findByProps({accessibilityLabel: 'Update Password'}).props.onPress();
    });

    expect(authApi.verifyCredentials).not.toHaveBeenCalled();
    expect(authApi.updatePassword).not.toHaveBeenCalled();
    expect(getText(renderer)).toContain('New password must be at least 8 characters');

    act(() => {
      renderer.root.findByProps({accessibilityLabel: 'New password'}).props.onChangeText(
        'new-password-123',
      );
      renderer.root.findByProps({accessibilityLabel: 'Confirm new password'}).props.onChangeText(
        'new-password-123',
      );
    });
    await act(async () => {
      await renderer.root.findByProps({accessibilityLabel: 'Update Password'}).props.onPress();
    });

    expect(authApi.verifyCredentials).toHaveBeenCalledWith(user.username, 'current-password');
    expect(authApi.updatePassword).toHaveBeenCalledWith(
      user.id,
      'new-password-123',
      'secure-session-token',
    );
    expect(JSON.stringify(store.getState())).not.toContain('current-password');
    expect(JSON.stringify(store.getState())).not.toContain('new-password-123');
    expect(profileStorage.saveProfileOverride).not.toHaveBeenCalled();
    expect(getText(renderer).join(' ')).toContain('DummyJSON accepted the demo password update');
    act(() => renderer.unmount());
  });
});
