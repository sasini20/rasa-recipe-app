/* global jest */
// Mock react-native-mmkv with in-memory Map
const mockMMKVStorage = new Map();

jest.mock('react-native-mmkv', () => {
  return {
    createMMKV: jest.fn(() => ({
      getString: jest.fn((key) => mockMMKVStorage.get(key)),
      set: jest.fn((key, value) => mockMMKVStorage.set(key, value)),
      delete: jest.fn((key) => mockMMKVStorage.delete(key)),
      remove: jest.fn((key) => mockMMKVStorage.delete(key)),
      clearAll: jest.fn(() => mockMMKVStorage.clear()),
    })),
  };
});

// Mock react-native-keychain
jest.mock('react-native-keychain', () => ({
  setGenericPassword: jest.fn(() => Promise.resolve(true)),
  getGenericPassword: jest.fn(() => Promise.resolve({ username: 'test', password: 'test' })),
  resetGenericPassword: jest.fn(() => Promise.resolve(true)),
}));

// Mock react-native-vector-icons/Feather
jest.mock('react-native-vector-icons/Feather', () => 'Feather');

// Mock react-native-safe-area-context
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaProvider: ({ children }) => children,
  SafeAreaView: ({ children }) => children,
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
