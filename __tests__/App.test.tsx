/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';

jest.mock('../src/features/auth/secureToken', () => ({
  getToken: jest.fn().mockRejectedValue(new Error('Keychain unavailable')),
  clearToken: jest.fn().mockResolvedValue(undefined),
  saveToken: jest.fn().mockResolvedValue(undefined),
}));

test('renders correctly', async () => {
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<App />);
    await Promise.resolve();
  });
  await ReactTestRenderer.act(async () => {
    renderer.unmount();
  });
});
